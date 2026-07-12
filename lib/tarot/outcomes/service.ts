import type { PrismaClient } from "@prisma/client";
import { buildCombinationKey, validateOutcomeIdentity } from "./combination";
import { renderCombinedResult } from "./interpretation";
import type { CardSeedData, OutcomeIdentity } from "./types";

export async function findOrCreateReadingOutcome(prisma: PrismaClient, identity: OutcomeIdentity) {
  validateOutcomeIdentity(identity);
  const combinationKey = buildCombinationKey(identity);
  const existing = await prisma.readingOutcome.findUnique({ where: { combinationKey } });
  if (existing) return existing;

  const cardRows = await prisma.card.findMany({ where: { id: { in: identity.cardIds } }, select: { id: true, name: true, arcanaType: true, suit: true, meaningUpright: true, meaningReversed: true, simpleMeaningUpright: true, simpleMeaningReversed: true, uprightKeywords: true, reversedKeywords: true } }) as CardSeedData[];
  const byId = new Map(cardRows.map((card) => [card.id, card]));
  const cardsInDisplayOrder = identity.cardIds.map((id) => { const card = byId.get(id); if (!card) throw new Error(`Unknown card ID: ${id}`); return card; });
  const generated = renderCombinedResult(identity, cardsInDisplayOrder, "runtime-generated-v1");
  return prisma.readingOutcome.upsert({ where: { combinationKey }, update: {}, create: generated });
}
