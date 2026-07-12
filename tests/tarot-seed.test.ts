import { describe, expect, it } from "vitest";
import { cards } from "@/prisma/seed";

describe("tarot seed catalog", () => {
  it("contains exactly 78 unique cards with distinct simple meanings", () => {
    expect(cards).toHaveLength(78);
    expect(new Set(cards.map(({ id }) => id)).size).toBe(78);
    for (const card of cards) {
      expect(card.simpleMeaningUpright.trim(), `${card.id} upright`).not.toBe("");
      expect(card.simpleMeaningReversed.trim(), `${card.id} reversed`).not.toBe("");
      expect(card.simpleMeaningUpright, card.id).not.toBe(card.simpleMeaningReversed);
    }
  });

  it("does not reuse simple explanations across the catalog", () => {
    expect(new Set(cards.map(({ simpleMeaningUpright }) => simpleMeaningUpright)).size).toBe(78);
    expect(new Set(cards.map(({ simpleMeaningReversed }) => simpleMeaningReversed)).size).toBe(78);
  });
});
