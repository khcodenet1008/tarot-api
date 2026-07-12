import { SPREAD_POSITIONS } from "./positions";
import type { InterpretedCard, Orientation, TarotCard } from "./types";

export function interpretCards(cards: TarotCard[], spreadType: 1 | 3 | 5, orientations: Orientation[]): InterpretedCard[] {
  return cards.map((card, index) => {
    const orientation = orientations[index];
    const meaning = orientation === "reversed" ? card.meaningReversed : card.meaningUpright;
    const simpleMeaning = orientation === "reversed" ? card.simpleMeaningReversed : card.simpleMeaningUpright;
    if (!simpleMeaning?.trim()) throw new Error(`${card.id} is missing a simple meaning for ${orientation}.`);
    return { ...card, position: SPREAD_POSITIONS[spreadType][index], orientation, meaning, simpleMeaning };
  });
}

export function synthesizeReading(cards: InterpretedCard[]): string {
  const threads = cards.map((card) => `${card.position} — ${card.name} (${card.orientation}): ${card.meaning}`);
  return `Your spread unfolds as follows: ${threads.join(" ")} Together, these cards invite you to consider each position as part of one connected path.`;
}
