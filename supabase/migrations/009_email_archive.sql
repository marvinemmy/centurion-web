-- ============================================================
-- PROJET CENTURION — Migration 009
-- Ajout thread_id + table email_archive froide
-- ============================================================

ALTER TABLE email_conversations
  ADD COLUMN IF NOT EXISTS thread_id TEXT;

CREATE TABLE IF NOT EXISTS email_archive (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  original_id   UUID,
  contact_email TEXT,
  contact_name  TEXT,
  direction     TEXT,
  subject       TEXT,
  body          TEXT,
  agent_id      TEXT,
  message_id    TEXT,
  thread_id     TEXT,
  language      TEXT,
  archived_at   TIMESTAMPTZ DEFAULT NOW(),
  created_at    TIMESTAMPTZ
);

ALTER TABLE email_archive ENABLE ROW LEVEL SECURITY;
CREATE POLICY "service_role_all" ON email_archive
  FOR ALL USING (auth.role() = 'service_role');

CREATE INDEX IF NOT EXISTS idx_email_archive_contact ON email_archive (contact_email);
