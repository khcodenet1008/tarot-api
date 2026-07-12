CREATE TYPE "ArcanaType" AS ENUM ('MAJOR', 'MINOR');
CREATE TYPE "Suit" AS ENUM ('WANDS', 'CUPS', 'SWORDS', 'PENTACLES');
CREATE TABLE "cards" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "arcana_type" "ArcanaType" NOT NULL,
  "suit" "Suit",
  "meaning_upright" TEXT NOT NULL,
  "meaning_reversed" TEXT NOT NULL,
  CONSTRAINT "cards_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "readings" (
  "id" TEXT NOT NULL,
  "spread_type" INTEGER NOT NULL,
  "drawn_cards" TEXT[],
  "card_orientations" JSONB,
  "combined_result" TEXT NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "readings_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "cards_name_key" ON "cards"("name");
CREATE INDEX "cards_arcana_type_idx" ON "cards"("arcana_type");
CREATE INDEX "cards_suit_idx" ON "cards"("suit");
CREATE INDEX "readings_created_at_idx" ON "readings"("created_at");
CREATE INDEX "readings_spread_type_created_at_idx" ON "readings"("spread_type", "created_at");
