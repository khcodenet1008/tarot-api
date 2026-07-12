import { prisma } from "@/lib/prisma";

async function main() {
  const counts = await prisma.$queryRaw<Array<{ spread_type: number; count: bigint }>>`SELECT spread_type, COUNT(*)::BIGINT AS count FROM reading_outcomes GROUP BY spread_type ORDER BY spread_type`;
  const violations = await prisma.$queryRaw<Array<{ violation: string; count: bigint }>>`
    WITH checks AS (
      SELECT ro.id, CASE
        WHEN ro.spread_type NOT IN (1,3,5) THEN 'invalid spread_type'
        WHEN cardinality(ro.card_ids) <> ro.spread_type THEN 'card_ids length mismatch'
        WHEN cardinality(ro.orientations) <> ro.spread_type THEN 'orientations length mismatch'
        WHEN EXISTS (SELECT 1 FROM unnest(ro.orientations) value WHERE value NOT IN ('upright','reversed') OR value IS NULL) THEN 'invalid orientation'
        WHEN EXISTS (SELECT 1 FROM unnest(ro.card_ids) value GROUP BY value HAVING COUNT(*) > 1) THEN 'duplicate card ID'
        WHEN EXISTS (SELECT 1 FROM unnest(ro.card_ids) value LEFT JOIN cards c ON c.id=value WHERE c.id IS NULL) THEN 'unknown card ID'
        WHEN ro.combination_key <> (SELECT ro.spread_type::TEXT || ':' || string_agg(pair.card_id || ':' || pair.orientation, '|' ORDER BY pair.ordinality) FROM unnest(ro.card_ids,ro.orientations) WITH ORDINALITY AS pair(card_id,orientation,ordinality)) THEN 'combination_key mismatch'
        ELSE NULL END AS violation FROM reading_outcomes ro
    ) SELECT violation, COUNT(*)::BIGINT AS count FROM checks WHERE violation IS NOT NULL GROUP BY violation ORDER BY violation`;
  console.log("Counts by spread:");
  for (const row of counts) console.log(`  ${row.spread_type}-card: ${row.count.toLocaleString()}`);
  if (violations.length) throw new Error(`Validation failed: ${violations.map((row) => `${row.violation}=${row.count}`).join(", ")}`);
  console.log("All reading_outcomes rows passed validation.");
}
main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
