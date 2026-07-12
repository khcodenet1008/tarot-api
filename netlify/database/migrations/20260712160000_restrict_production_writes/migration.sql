-- Remove the broad one-time import grants while retaining the writes used by
-- findOrCreateReadingOutcome() and saveReading().
REVOKE INSERT, UPDATE, DELETE ON TABLE
  "cards",
  "card_sources"
FROM netlifydb_readonly;

REVOKE DELETE ON TABLE "reading_outcomes" FROM netlifydb_readonly;
REVOKE UPDATE, DELETE ON TABLE "readings" FROM netlifydb_readonly;
