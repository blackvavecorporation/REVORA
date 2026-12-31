CREATE TABLE enquiries (
  id TEXT PRIMARY KEY NOT NULL,
  kind TEXT NOT NULL CHECK(kind IN ('contact','sell','vehicle')),
  details TEXT NOT NULL CHECK(json_valid(details)),
  photos TEXT NOT NULL CHECK(json_valid(photos)),
  status TEXT NOT NULL DEFAULT 'new',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
) STRICT;
CREATE INDEX enquiries_queue ON enquiries(status, created_at DESC);
