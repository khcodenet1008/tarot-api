import { prisma } from "@/lib/prisma";
import { assertCanonicalCardIds } from "@/lib/tarot/outcomes/card-ids";
import { createAffinePermutation, totalOutcomeSpace, unrankOutcome } from "@/lib/tarot/outcomes/combination";
import { renderCombinedResult } from "@/lib/tarot/outcomes/interpretation";
import type { CardSeedData, GeneratedOutcome, OutcomeOrientation, SpreadType } from "@/lib/tarot/outcomes/types";

type OneCardMode = "both" | "upright" | "alternating";
const integerEnv = (name: string, fallback: number) => { const value = process.env[name] === undefined ? fallback : Number(process.env[name]); if (!Number.isSafeInteger(value) || value < 0) throw new Error(`${name} must be a non-negative safe integer`); return value; };
const parseSpreads = (): Set<SpreadType> => {
  const values = (process.env.OUTCOME_SPREADS ?? "1,3,5").split(",").map((value) => Number(value.trim()));
  if (values.some((value) => value !== 1 && value !== 3 && value !== 5)) throw new Error("OUTCOME_SPREADS accepts only 1,3,5");
  return new Set(values as SpreadType[]);
};

async function loadCards(): Promise<CardSeedData[]> {
  const cards = await prisma.card.findMany({ orderBy: { id: "asc" }, select: { id: true, name: true, arcanaType: true, suit: true, meaningUpright: true, meaningReversed: true, simpleMeaningUpright: true, simpleMeaningReversed: true, uprightKeywords: true, reversedKeywords: true } }) as CardSeedData[];
  assertCanonicalCardIds(cards.map(({ id }) => id));
  return cards;
}

const toRow = (outcome: GeneratedOutcome) => ({ combinationKey: outcome.combinationKey, spreadType: outcome.spreadType, cardIds: outcome.cardIds, orientations: outcome.orientations, combinedResult: outcome.combinedResult, source: outcome.source });
async function insertBatch(outcomes: GeneratedOutcome[], dryRun: boolean) { if (dryRun) return outcomes.length; return (await prisma.readingOutcome.createMany({ data: outcomes.map(toRow), skipDuplicates: true })).count; }

async function main() {
  const spreads = parseSpreads();
  const oneCardMode = (process.env.OUTCOME_ONE_CARD_MODE ?? "both") as OneCardMode;
  if (!["both", "upright", "alternating"].includes(oneCardMode)) throw new Error("Invalid OUTCOME_ONE_CARD_MODE");
  const count3 = integerEnv("OUTCOME_COUNT_3", 1_000_000);
  const count5 = integerEnv("OUTCOME_COUNT_5", 1_000_000);
  const start3 = integerEnv("OUTCOME_START_3", 0);
  const start5 = integerEnv("OUTCOME_START_5", 0);
  const batchSize = integerEnv("OUTCOME_BATCH_SIZE", 500);
  if (batchSize < 1 || batchSize > 5_000) throw new Error("OUTCOME_BATCH_SIZE must be between 1 and 5000");
  const seed = process.env.OUTCOME_SEED ?? "tarot-catalog-v1";
  const source = process.env.OUTCOME_SOURCE ?? "generated-v1";
  const dryRun = process.env.OUTCOME_DRY_RUN === "true";
  const cards = await loadCards();
  const byId = new Map(cards.map((card) => [card.id, card]));
  console.log(`Loaded ${cards.length} cards. dryRun=${dryRun}, seed=${seed}, source=${source}`);

  if (spreads.has(1)) {
    const identities = oneCardMode === "both" ? cards.flatMap((card) => (["upright", "reversed"] as OutcomeOrientation[]).map((orientation) => ({ spreadType: 1 as const, cardIds: [card.id], orientations: [orientation] }))) : cards.map((card, index) => ({ spreadType: 1 as const, cardIds: [card.id], orientations: [oneCardMode === "upright" || index % 2 === 0 ? "upright" as const : "reversed" as const] }));
    const outcomes = identities.map((identity) => renderCombinedResult(identity, [byId.get(identity.cardIds[0])!], source));
    console.log(`[1-card] prepared=${outcomes.length}, inserted=${await insertBatch(outcomes, dryRun)}, mode=${oneCardMode}`);
  }

  for (const [spreadType, count, start] of [[3, count3, start3], [5, count5, start5]] as const) {
    if (!spreads.has(spreadType)) continue;
    const totalSpace = totalOutcomeSpace(cards.length, spreadType);
    if (BigInt(start) + BigInt(count) > totalSpace) throw new Error(`Requested ${spreadType}-card sample exceeds total space`);
    const permutation = createAffinePermutation(totalSpace, `${seed}:spread-${spreadType}`);
    let insertedTotal = 0;
    for (let offset = 0; offset < count; offset += batchSize) {
      const size = Math.min(batchSize, count - offset);
      const outcomes: GeneratedOutcome[] = [];
      for (let index = 0; index < size; index += 1) {
        const identity = unrankOutcome(permutation.at(BigInt(start + offset + index)), cards.map(({ id }) => id), spreadType);
        outcomes.push(renderCombinedResult(identity, identity.cardIds.map((id) => byId.get(id)!), source));
      }
      insertedTotal += await insertBatch(outcomes, dryRun);
      const completed = offset + size;
      if (completed === count || completed % Math.max(batchSize, 10_000) === 0) console.log(`[${spreadType}-card] ${completed.toLocaleString()}/${count.toLocaleString()} (${((completed / count) * 100).toFixed(2)}%), inserted=${insertedTotal.toLocaleString()}`);
    }
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
