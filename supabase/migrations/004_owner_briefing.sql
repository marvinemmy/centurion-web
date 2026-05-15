-- ============================================================
-- PROJET CENTURION — Migration 004
-- Table owner_briefing : état système permanent
-- ============================================================

CREATE TABLE IF NOT EXISTS owner_briefing (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE owner_briefing ENABLE ROW LEVEL SECURITY;
CREATE POLICY "service_role_all" ON owner_briefing
  FOR ALL USING (auth.role() = 'service_role');

INSERT INTO owner_briefing (key, value) VALUES
  ('domain',        'marcusvance.com — ACTIF'),
  ('email',         'admin@marcusvance.com — ACTIF'),
  ('sendgrid',      'Vérifié et fonctionnel'),
  ('stripe',        'STRIPE_RESTRICTED_KEY configuré'),
  ('linkedin',      'Créé et actif'),
  ('instagram',     'Créé et actif'),
  ('facebook',      'Créé et actif'),
  ('buffer',        'Connecté — API key active'),
  ('google_drive',  'Accès accordé'),
  ('airtable',      'Configuré — 7 tables'),
  ('clockify',      'Configuré'),
  ('status_global', 'SYSTÈME OPÉRATIONNEL')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW();
