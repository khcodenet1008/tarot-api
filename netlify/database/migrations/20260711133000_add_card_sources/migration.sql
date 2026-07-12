CREATE TABLE "card_sources" (
  "id" TEXT NOT NULL,
  "card_id" TEXT NOT NULL,
  "source_key" TEXT NOT NULL,
  "source_title" TEXT NOT NULL,
  "author" TEXT,
  "publisher" TEXT,
  "source_locator" TEXT,
  "upright_keywords" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "reversed_keywords" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "card_sources_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "card_sources_card_id_fkey" FOREIGN KEY ("card_id") REFERENCES "cards"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "card_sources_card_id_source_key_key" ON "card_sources"("card_id", "source_key");
CREATE INDEX "card_sources_source_key_idx" ON "card_sources"("source_key");
