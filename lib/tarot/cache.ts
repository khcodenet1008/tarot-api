import { CARD_CACHE_TTL_MS } from "./constants";
import type { TarotCard } from "./types";

let cache: { expiresAt: number; cards: Map<string, TarotCard> } | undefined;

export async function cachedCards(loader: () => Promise<TarotCard[]>): Promise<Map<string, TarotCard>> {
  if (cache && cache.expiresAt > Date.now()) return cache.cards;
  const cards = new Map((await loader()).map((card) => [card.id, card]));
  cache = { cards, expiresAt: Date.now() + CARD_CACHE_TTL_MS };
  return cards;
}

export function clearCardCache(): void {
  cache = undefined;
}
