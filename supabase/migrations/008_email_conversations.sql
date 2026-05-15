-- ============================================================
-- PROJET CENTURION — Migration 008
-- Table email_conversations : mémoire conversationnelle
-- ============================================================

CREATE TABLE IF NOT EXISTS email_conversations (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_email TEXT        NOT NULL,
  contact_name  TEXT,
  direction     TEXT        NOT NULL CHECK (direction IN ('incoming', 'outgoing')),
  subject       TEXT,
  body          TEXT,
  agent_id      TEXT,
  message_id    TEXT,
  in_reply_to   TEXT,
  language      TEXT        DEFAULT 'fr',
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_email_conv_contact ON email_conversations (contact_email, created_at DESC);

ALTER TABLE email_conversations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "service_role_all" ON email_conversations
  FOR ALL USING (auth.role() = 'service_role');
