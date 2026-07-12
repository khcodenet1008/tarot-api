import { describe, expect, it } from "vitest";
import { drawRequestSchema } from "@/lib/tarot/schemas";

describe("drawRequestSchema", () => {
  it("accepts exact selected cards and orientations", () => {
    expect(drawRequestSchema.safeParse({ spreadType: 3, cardIds: ["fool", "cups-ace", "coins-king"], orientations: ["upright", "reversed", "upright"] }).success).toBe(true);
  });
  it("rejects mismatched and duplicate cards", () => {
    expect(drawRequestSchema.safeParse({ spreadType: 3, cardIds: ["fool"] }).success).toBe(false);
    expect(drawRequestSchema.safeParse({ spreadType: 3, cardIds: ["fool", "fool", "sun"] }).success).toBe(false);
  });
});
