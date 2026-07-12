import { readFile } from "node:fs/promises";
import { prisma } from "@/lib/prisma";
import { buildCombinationKey, validateOutcomeIdentity } from "@/lib/tarot/outcomes/combination";
import type { OutcomeIdentity } from "@/lib/tarot/outcomes/types";

interface ManualOutcome extends OutcomeIdentity { combinationKey?: string; combinedResult: string; source?: string }

async function main() {
  const path = process.argv[2] ?? "examples/manual-overrides.json";
  const rows = JSON.parse(await readFile(path, "utf8")) as ManualOutcome[];
  for (const [index, row] of rows.entries()) {
    validateOutcomeIdentity(row);
    const combinationKey = buildCombinationKey(row);
    if (row.combinationKey && row.combinationKey !== combinationKey) throw new Error(`Row ${index}: combinationKey must be ${combinationKey}`);
    if (!row.combinedResult.trim()) throw new Error(`Row ${index}: combinedResult is required`);
    if (await prisma.card.count({ where: { id: { in: row.cardIds } } }) !== row.cardIds.length) throw new Error(`Row ${index}: unknown card ID`);
    await prisma.readingOutcome.upsert({ where: { combinationKey }, create: { combinationKey, spreadType: row.spreadType, cardIds: row.cardIds, orientations: row.orientations, combinedResult: row.combinedResult.trim(), source: row.source ?? "manual" }, update: { combinedResult: row.combinedResult.trim(), source: row.source ?? "manual" } });
  }
  console.log(`Imported ${rows.length} manual reading outcome(s) from ${path}.`);
}
main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
