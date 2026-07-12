ALTER TABLE "cards"
  ADD COLUMN "upright_keywords" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN "reversed_keywords" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN "source_name" TEXT,
  ADD COLUMN "source_url" TEXT;
