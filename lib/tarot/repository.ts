import { prisma } from "@/lib/prisma";
import { cachedCards } from "./cache";
import type { Orientation, TarotCard } from "./types";

export async function findCardsInOrder(ids: string[]): Promise<TarotCard[]> {
  const cards = await cachedCards(() => prisma.card.findMany({
    select: {
      id: true,
      name: true,
      arcanaType: true,
      suit: true,
      meaningUpright: true,
      meaningReversed: true,
      simpleMeaningUpright: true,
      simpleMeaningReversed: true,
    },
  }));
  return ids.map((id) => cards.get(id)).filter((card): card is TarotCard => Boolean(card));
}

export async function saveReading(input: {
  spreadType: number;
  cardIds: string[];
  orientations: Orientation[];
  combinedResult: string;
}) {
  return prisma.reading.create({
    data: {
      spreadType: input.spreadType,
      drawnCards: input.cardIds,
      cardOrientations: input.orientations,
      combinedResult: input.combinedResult,
    },
  });
}
