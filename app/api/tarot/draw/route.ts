import { apiError } from "@/lib/tarot/responses";
import { corsHeaders, withCors } from "@/lib/cors";
import { findCardsInOrder, saveReading } from "@/lib/tarot/repository";
import { drawRequestSchema } from "@/lib/tarot/schemas";
import { interpretCards } from "@/lib/tarot/synthesis";
import { findOrCreateReadingOutcome } from "@/lib/tarot/outcomes/service";
import type { Orientation } from "@/lib/tarot/types";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export function OPTIONS(request: Request) {
  return new Response(null, { status: 204, headers: corsHeaders(request) });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return withCors(request, apiError(400, "INVALID_JSON", "Request body must be valid JSON"));
  }

  const parsed = drawRequestSchema.safeParse(body);
  if (!parsed.success) return withCors(request, apiError(422, "VALIDATION_ERROR", "Invalid tarot reading request", parsed.error.flatten()));

  try {
    const cards = await findCardsInOrder(parsed.data.cardIds);
    if (cards.length !== parsed.data.cardIds.length) {
      const found = new Set(cards.map((card) => card.id));
      return withCors(request, apiError(404, "CARDS_NOT_FOUND", "One or more cards do not exist", { cardIds: parsed.data.cardIds.filter((id) => !found.has(id)) }));
    }

    const orientations: Orientation[] = parsed.data.orientations ?? parsed.data.cardIds.map(() => "upright" as const);
    const interpretedCards = interpretCards(cards, parsed.data.spreadType, orientations);
    const outcome = await findOrCreateReadingOutcome(prisma, { spreadType: parsed.data.spreadType, cardIds: parsed.data.cardIds, orientations });
    const combinedResult = outcome.combinedResult;
    const reading = await saveReading({ spreadType: parsed.data.spreadType, cardIds: parsed.data.cardIds, orientations, combinedResult });

    return withCors(request, Response.json({
      data: {
        id: reading.id,
        spreadType: parsed.data.spreadType,
        cards: interpretedCards.map(({ meaningUpright: _upright, meaningReversed: _reversed, simpleMeaningUpright: _simpleUpright, simpleMeaningReversed: _simpleReversed, ...card }) => card),
        combinedResult,
        createdAt: reading.createdAt.toISOString(),
      },
    }, { status: 201 }));
  } catch {
    return withCors(request, apiError(500, "INTERNAL_ERROR", "Unable to complete tarot reading"));
  }
}
