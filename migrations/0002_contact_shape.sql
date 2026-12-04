-- The contact table reshaped to the contract the platform's probe reads:
-- id "msg_" + 16 hex, path, payload JSON holding name, email and message,
-- created_at. Existing rows are carried over (production holds visitors'
-- messages; preview's rows are QA's, carried the same way).

CREATE TABLE shipsite_contact_messages_new (
  id TEXT PRIMARY KEY,
  path TEXT NOT NULL DEFAULT '',
  payload TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT INTO shipsite_contact_messages_new (id, path, payload, created_at)
SELECT
  'msg_' || lower(hex(randomblob(8))),
  '/contact/',
  json_object('name', name, 'email', email, 'message', message),
  created_at
FROM shipsite_contact_messages;

DROP TABLE shipsite_contact_messages;
ALTER TABLE shipsite_contact_messages_new RENAME TO shipsite_contact_messages;
