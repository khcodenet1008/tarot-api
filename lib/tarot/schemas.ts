import { z } from "zod";

const cardId = z.string().trim().min(1).max(64).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const orientation = z.enum(["upright", "reversed"]);

export const drawRequestSchema = z.object({
  spreadType: z.union([z.literal(1), z.literal(3), z.literal(5)]),
  cardIds: z.array(cardId).min(1).max(5),
  orientations: z.array(orientation).min(1).max(5).optional(),
}).strict().superRefine((value, context) => {
  if (value.cardIds.length !== value.spreadType) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ["cardIds"], message: "cardIds length must match spreadType" });
  }
  if (new Set(value.cardIds).size !== value.cardIds.length) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ["cardIds"], message: "cardIds must be unique" });
  }
  if (value.orientations && value.orientations.length !== value.cardIds.length) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ["orientations"], message: "orientations length must match cardIds" });
  }
});

export type DrawRequest = z.infer<typeof drawRequestSchema>;
