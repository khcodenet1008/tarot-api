import { describe, expect, it } from "vitest";
import { buildCombinationKey, createAffinePermutation, totalOutcomeSpace, unrankOutcome } from "@/lib/tarot/outcomes/combination";

describe("reading outcome combinations", () => {
  it("preserves display order in keys", () => expect(buildCombinationKey({ spreadType: 3, cardIds: ["fool", "sun", "world"], orientations: ["upright", "reversed", "upright"] })).toBe("3:fool:upright|sun:reversed|world:upright"));
  it("calculates complete spaces", () => { expect(totalOutcomeSpace(78, 3)).toBe(3_651_648n); expect(totalOutcomeSpace(78, 5)).toBe(81_066_585_600n); });
  it("does not repeat in a full affine sample", () => { const permutation = createAffinePermutation(10_000n, "test-seed"); const values = new Set(Array.from({ length: 10_000 }, (_, index) => permutation.at(BigInt(index)).toString())); expect(values.size).toBe(10_000); });
  it("unranks unique cards and valid orientations", () => { const result = unrankOutcome(123_456n, Array.from({ length: 78 }, (_, index) => `card-${index}`), 5); expect(new Set(result.cardIds).size).toBe(5); expect(result.orientations.every((value) => value === "upright" || value === "reversed")).toBe(true); });
});
