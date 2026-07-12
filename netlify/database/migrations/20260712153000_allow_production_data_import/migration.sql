-- Netlify exposes production application credentials through this role.
-- These broad DML grants are narrowed after the one-time data import.
GRANT INSERT, UPDATE, DELETE ON TABLE
  "cards",
  "card_sources",
  "reading_outcomes",
  "readings"
TO netlifydb_readonly;
