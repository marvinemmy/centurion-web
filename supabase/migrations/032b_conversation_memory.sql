-- Migration 032: Journal de mémoire des conversations
-- Table pour enregistrer toutes les sessions de travail avec Claude
-- Objectif: ne pas se répéter, rappeler le contexte complet entre sessions

CREATE TABLE IF NOT EXISTS conversation_memory (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_date    date NOT NULL DEFAULT CURRENT_DATE,
  session_title   text NOT NULL,                    -- résumé court (ex: "Migration bridge plugin + pages WP")
  decisions       jsonb DEFAULT '[]',               -- décisions prises [{topic, decision, rationale}]
  work_done       jsonb DEFAULT '[]',               -- travail accompli [{what, file_or_url, status}]
  blocked_on      jsonb DEFAULT '[]',               -- blocages actuels [{item, reason, next_step}]
  context         text,                             -- contexte libre, notes importantes
  files_created   text[] DEFAULT '{}',              -- chemins des fichiers créés/modifiés
  next_steps      jsonb DEFAULT '[]',               -- prochaines étapes [{priority, action}]
  tags            text[] DEFAULT '{}',              -- ex: ['migration', 'wordpress', 'plugin']
  created_at      timestamptz DEFAULT now(),
  updated_at      timestamptz DEFAULT now()
);

-- Index pour recherche rapide
CREATE INDEX IF NOT EXISTS idx_conv_memory_date ON conversation_memory(session_date DESC);
CREATE INDEX IF NOT EXISTS idx_conv_memory_tags ON conversation_memory USING GIN(tags);

-- Full-text search sur le contenu
CREATE INDEX IF NOT EXISTS idx_conv_memory_fts ON conversation_memory
  USING GIN(to_tsvector('french', coalesce(session_title,'') || ' ' || coalesce(context,'')));

-- Trigger updated_at
CREATE OR REPLACE FUNCTION update_conversation_memory_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_conv_memory_updated_at
  BEFORE UPDATE ON conversation_memory
  FOR EACH ROW EXECUTE FUNCTION update_conversation_memory_updated_at();

-- Seed: enregistrement de la session du 12 mai 2026
INSERT INTO conversation_memory (
  session_date,
  session_title,
  decisions,
  work_done,
  blocked_on,
  context,
  files_created,
  next_steps,
  tags
) VALUES (
  '2026-05-12',
  'Bridge plugin v10 + Pages HTML WP + Journal mémoire',
  '[
    {"topic":"Plugin bridge", "decision":"Utiliser centurion-lp-bridge-v10.zip (créé depuis source, structure correcte)", "rationale":"Desktop zip manquait le dossier racine, v9 était une version antérieure"},
    {"topic":"Pages WP", "decision":"Edge Function wp-deploy pour pousser les pages via secrets Supabase", "rationale":"Credentials WP dans secrets Supabase chiffrés, pas lisibles directement"},
    {"topic":"Journal mémoire", "decision":"Supabase table conversation_memory (pas Airtable)", "rationale":"Supabase déjà intégré partout, accessible depuis Edge Functions, SQL plus puissant"}
  ]',
  '[
    {"what":"centurion-lp-bridge-v10.zip", "file_or_url":"C:/Users/User/Desktop/Centurion/centurion-lp-bridge-v10.zip", "status":"créé"},
    {"what":"Edge Function wp-deploy", "file_or_url":"supabase/functions/wp-deploy/index.ts", "status":"créé, à déployer"},
    {"what":"Migration 032_conversation_memory.sql", "file_or_url":"supabase/migrations/032_conversation_memory.sql", "status":"créé, à appliquer"},
    {"what":"Pages HTML desktop", "file_or_url":"Bureau: mv-homepage-v6, mv-formations-v2, mv-about-page, mv-pricing-page, mv-legal-*", "status":"prêtes à pousser"}
  ]',
  '[
    {"item":"Plugin bridge pas actif", "reason":"centurion-lp-bridge-v10.zip à uploader manuellement WP Admin", "next_step":"Plugins > Add New > Upload Plugin > centurion-lp-bridge-v10.zip"},
    {"item":"Migration RBC bloquée", "reason":"plugin_active: false sur marcusvance.com", "next_step":"Après activation plugin, tester ping puis lancer migration"}
  ]',
  'Session complète de déblocage. Plugin bridge était en plugin "quality" dans tous les zips précédents. La version v10 du plugin est la bonne (44KB main file, version 10.0.0). Les credentials WP sont dans secrets Supabase: MARCUS_WP_USERNAME + WORDPRESS_MARCUS_APP_PASSWORD. realbizcourses.com expire le 2026-07-06 (55 jours restants). 18 agents déployés. 982 cours à migrer.',
  ARRAY[
    'C:/Users/User/Desktop/Centurion/centurion-lp-bridge-v10.zip',
    'C:/Users/User/Desktop/Centurion/supabase/functions/wp-deploy/index.ts',
    'C:/Users/User/Desktop/Centurion/supabase/migrations/032_conversation_memory.sql'
  ],
  '[
    {"priority":1, "action":"Uploader centurion-lp-bridge-v10.zip sur marcusvance.com WP Admin"},
    {"priority":2, "action":"Déployer Edge Function wp-deploy: supabase functions deploy wp-deploy"},
    {"priority":3, "action":"Appliquer migration 032 en SQL editor Supabase"},
    {"priority":4, "action":"Pousser les pages HTML via wp-deploy"},
    {"priority":5, "action":"Tester ping migration: POST {action:ping} vers migrate-rbc-course"},
    {"priority":6, "action":"Lancer cleanup 234 bad courses: POST {action:cleanup}"}
  ]',
  ARRAY['migration', 'wordpress', 'plugin-bridge', 'pages-html', 'journal-memoire']
);
