import { ArcanaType } from "@prisma/client";
import { describe, expect, it } from "vitest";
import { interpretCards, synthesizeReading } from "@/lib/tarot/synthesis";

const card = { id: "fool", name: "THE FOOL", arcanaType: ArcanaType.MAJOR, suit: null, meaningUpright: "Begin.", meaningReversed: "Prepare.", simpleMeaningUpright: "Take a first step.", simpleMeaningReversed: "Plan before starting." };
describe("tarot synthesis", () => {
  it("is deterministic and uses spread order", () => {
    const interpreted = interpretCards([card, { ...card, id: "sun", name: "THE SUN" }, { ...card, id: "world", name: "THE WORLD" }], 3, ["upright", "reversed", "upright"]);
    expect(interpreted.map(({ position }) => position)).toEqual(["Root", "Present", "Opening"]);
    expect(synthesizeReading(interpreted)).toBe(synthesizeReading(interpreted));
    expect(interpreted[1].meaning).toBe("Prepare.");
    expect(interpreted[0].simpleMeaning).toBe("Take a first step.");
    expect(interpreted[1].simpleMeaning).toBe("Plan before starting.");
    expect(synthesizeReading(interpreted)).not.toContain("Take a first step.");
  });

  it.each([1, 3, 5] as const)("returns simple meanings for a %i-card spread", (spreadType) => {
    const cards = Array.from({ length: spreadType }, (_, index) => ({ ...card, id: `card-${index}` }));
    const interpreted = interpretCards(cards, spreadType, cards.map(() => "upright"));
    expect(interpreted).toHaveLength(spreadType);
    expect(interpreted.every(({ simpleMeaning }) => Boolean(simpleMeaning))).toBe(true);
  });

  it("rejects missing simple data instead of returning undefined", () => {
    expect(() => interpretCards([{ ...card, simpleMeaningUpright: "" }], 1, ["upright"])).toThrow("missing a simple meaning");
  });
});
