import { ArcanaType } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { findCardsInOrder, saveReading } = vi.hoisted(() => ({
  findCardsInOrder: vi.fn(),
  saveReading: vi.fn(),
}));
vi.mock("@/lib/tarot/repository", () => ({ findCardsInOrder, saveReading }));
const { findOrCreateReadingOutcome } = vi.hoisted(() => ({ findOrCreateReadingOutcome: vi.fn() }));
vi.mock("@/lib/tarot/outcomes/service", () => ({ findOrCreateReadingOutcome }));

import { POST } from "@/app/api/tarot/draw/route";

const card = { id: "fool", name: "THE FOOL", arcanaType: ArcanaType.MAJOR, suit: null, meaningUpright: "Begin.", meaningReversed: "Prepare.", simpleMeaningUpright: "Take a first step.", simpleMeaningReversed: "Plan before starting." };

describe("POST /api/tarot/draw", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    findCardsInOrder.mockResolvedValue([card]);
    saveReading.mockResolvedValue({ id: "reading-1", createdAt: new Date("2026-01-01T00:00:00.000Z") });
    findOrCreateReadingOutcome.mockResolvedValue({ combinedResult: "Catalog result." });
  });

  it("interprets the exact selected card", async () => {
    const response = await POST(new Request("http://localhost/api/tarot/draw", { method: "POST", body: JSON.stringify({ spreadType: 1, cardIds: ["fool"], orientations: ["reversed"] }) }));
    expect(response.status).toBe(201);
    expect(await response.json()).toMatchObject({ data: { id: "reading-1", cards: [{ id: "fool", orientation: "reversed", meaning: "Prepare.", simpleMeaning: "Plan before starting." }] } });
    expect(findCardsInOrder).toHaveBeenCalledWith(["fool"]);
  });

  it("returns predictable validation errors", async () => {
    const response = await POST(new Request("http://localhost/api/tarot/draw", { method: "POST", body: JSON.stringify({ spreadType: 3, cardIds: ["fool"] }) }));
    expect(response.status).toBe(422);
    expect(await response.json()).toMatchObject({ error: { code: "VALIDATION_ERROR" } });
  });
});
