ALTER TABLE "cards"
  ADD COLUMN "simple_meaning_upright" TEXT,
  ADD COLUMN "simple_meaning_reversed" TEXT;

-- Preserve existing installations safely. The seed immediately replaces these
-- temporary fallbacks with concise, card-specific explanations.
UPDATE "cards"
SET
  "simple_meaning_upright" = "meaning_upright",
  "simple_meaning_reversed" = "meaning_reversed"
WHERE "simple_meaning_upright" IS NULL OR "simple_meaning_reversed" IS NULL;

ALTER TABLE "cards"
  ALTER COLUMN "simple_meaning_upright" SET NOT NULL,
  ALTER COLUMN "simple_meaning_reversed" SET NOT NULL;
