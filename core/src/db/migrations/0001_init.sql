CREATE TABLE accounts (
  id           TEXT PRIMARY KEY,
  email        TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  color        TEXT NOT NULL DEFAULT '#52e6d2',
  imap_host    TEXT NOT NULL,
  imap_port    INTEGER NOT NULL,
  smtp_host    TEXT NOT NULL,
  smtp_port    INTEGER NOT NULL,
  auth_kind    TEXT NOT NULL DEFAULT 'password'
);

CREATE TABLE folders (
  id         TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  name       TEXT NOT NULL,
  path       TEXT NOT NULL,
  role       TEXT NOT NULL DEFAULT 'custom',
  UNIQUE(account_id, path)
);

CREATE TABLE messages (
  id              TEXT PRIMARY KEY,
  account_id      TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  folder_id       TEXT NOT NULL REFERENCES folders(id) ON DELETE CASCADE,
  uid             INTEGER NOT NULL,
  subject         TEXT NOT NULL DEFAULT '',
  from_name       TEXT NOT NULL DEFAULT '',
  from_address    TEXT NOT NULL DEFAULT '',
  preview         TEXT NOT NULL DEFAULT '',
  date            TEXT NOT NULL DEFAULT '',
  seen            INTEGER NOT NULL DEFAULT 0,
  flagged         INTEGER NOT NULL DEFAULT 0,
  has_attachments INTEGER NOT NULL DEFAULT 0,
  body_text       TEXT,
  body_html       TEXT
);

CREATE INDEX idx_messages_folder ON messages(folder_id, date DESC);

CREATE VIRTUAL TABLE messages_fts USING fts5(
  subject, from_name, from_address, preview,
  content='messages', content_rowid='rowid'
);

CREATE TRIGGER messages_ai AFTER INSERT ON messages BEGIN
  INSERT INTO messages_fts(rowid, subject, from_name, from_address, preview)
  VALUES (new.rowid, new.subject, new.from_name, new.from_address, new.preview);
END;
CREATE TRIGGER messages_ad AFTER DELETE ON messages BEGIN
  INSERT INTO messages_fts(messages_fts, rowid, subject, from_name, from_address, preview)
  VALUES ('delete', old.rowid, old.subject, old.from_name, old.from_address, old.preview);
END;
CREATE TRIGGER messages_au AFTER UPDATE ON messages BEGIN
  INSERT INTO messages_fts(messages_fts, rowid, subject, from_name, from_address, preview)
  VALUES ('delete', old.rowid, old.subject, old.from_name, old.from_address, old.preview);
  INSERT INTO messages_fts(rowid, subject, from_name, from_address, preview)
  VALUES (new.rowid, new.subject, new.from_name, new.from_address, new.preview);
END;
