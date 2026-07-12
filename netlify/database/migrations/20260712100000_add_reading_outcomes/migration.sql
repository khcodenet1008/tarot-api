CREATE TABLE "reading_outcomes" (
    "id" TEXT NOT NULL,
    "combination_key" TEXT NOT NULL,
    "spread_type" INTEGER NOT NULL,
    "card_ids" TEXT[] NOT NULL,
    "orientations" TEXT[] NOT NULL,
    "combined_result" TEXT NOT NULL,
    "source" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "reading_outcomes_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "reading_outcomes_spread_type_check" CHECK ("spread_type" IN (1, 3, 5)),
    CONSTRAINT "reading_outcomes_card_count_check" CHECK (cardinality("card_ids") = "spread_type"),
    CONSTRAINT "reading_outcomes_orientation_count_check" CHECK (cardinality("orientations") = "spread_type"),
    CONSTRAINT "reading_outcomes_orientation_values_check" CHECK ("orientations" <@ ARRAY['upright', 'reversed']::TEXT[] AND array_position("orientations", NULL) IS NULL),
    CONSTRAINT "reading_outcomes_card_ids_not_null_check" CHECK (array_position("card_ids", NULL) IS NULL),
    CONSTRAINT "reading_outcomes_combined_result_not_blank_check" CHECK (length(btrim("combined_result")) > 0)
);

CREATE UNIQUE INDEX "reading_outcomes_combination_key_key" ON "reading_outcomes"("combination_key");
CREATE INDEX "reading_outcomes_spread_type_idx" ON "reading_outcomes"("spread_type");

CREATE OR REPLACE FUNCTION validate_reading_outcome_row()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE expected_key TEXT;
BEGIN
  IF EXISTS (SELECT 1 FROM unnest(NEW.card_ids) AS item(card_id) GROUP BY item.card_id HAVING COUNT(*) > 1) THEN
    RAISE EXCEPTION 'reading_outcomes.card_ids must be unique within a row';
  END IF;
  IF EXISTS (SELECT 1 FROM unnest(NEW.card_ids) AS item(card_id) LEFT JOIN cards c ON c.id = item.card_id WHERE c.id IS NULL) THEN
    RAISE EXCEPTION 'reading_outcomes.card_ids contains an unknown cards.id';
  END IF;
  SELECT NEW.spread_type::TEXT || ':' || string_agg(pair.card_id || ':' || pair.orientation, '|' ORDER BY pair.ordinality)
  INTO expected_key
  FROM unnest(NEW.card_ids, NEW.orientations) WITH ORDINALITY AS pair(card_id, orientation, ordinality);
  IF NEW.combination_key <> expected_key THEN
    RAISE EXCEPTION 'Invalid combination_key. Expected %, received %', expected_key, NEW.combination_key;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER reading_outcomes_validate_row
BEFORE INSERT OR UPDATE OF "combination_key", "spread_type", "card_ids", "orientations"
ON "reading_outcomes" FOR EACH ROW EXECUTE FUNCTION validate_reading_outcome_row();
