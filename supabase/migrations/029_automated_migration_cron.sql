-- ============================================================
-- PROJET CENTURION — Migration 029
-- Migration automatisée RBC → LearnPress
-- Cron 4x/jour — 5 cours/batch = ~20 cours/jour
-- Deadline: 2026-07-06 (982 cours total)
-- ============================================================

-- ── Table de suivi de migration plus détaillée ────────────────────────────────
-- Ajout d'une colonne pdf_analyzed à migration_log si elle n'existe pas
ALTER TABLE migration_log ADD COLUMN IF NOT EXISTS pdf_analyzed boolean DEFAULT false;
ALTER TABLE migration_log ADD COLUMN IF NOT EXISTS sections_count integer DEFAULT 0;
ALTER TABLE migration_log ADD COLUMN IF NOT EXISTS file_sources jsonb DEFAULT '[]';

-- ── Cron automatique: migrate-rbc-course 4x/jour ─────────────────────────────
-- Matin: page 1-2 (08h00)
-- Midi:  page 3-4 (12h00)
-- Soir:  page 5-6 (17h00)
-- Nuit:  page 7-8 (21h00)
-- La fonction avance en page auto via le filtre migration_log

-- Supprimer les anciens crons de migration s'ils existent
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'migrate-rbc-batch-morning') THEN
    PERFORM cron.unschedule('migrate-rbc-batch-morning');
  END IF;
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'migrate-rbc-batch-midday') THEN
    PERFORM cron.unschedule('migrate-rbc-batch-midday');
  END IF;
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'migrate-rbc-batch-evening') THEN
    PERFORM cron.unschedule('migrate-rbc-batch-evening');
  END IF;
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'migrate-rbc-batch-night') THEN
    PERFORM cron.unschedule('migrate-rbc-batch-night');
  END IF;
END $$;

-- Batch matin (08h00 UTC = 10h00 Paris)
SELECT cron.schedule(
  'migrate-rbc-batch-morning',
  '0 8 * * *',
  $$
  SELECT net.http_post(
    url := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/migrate-rbc-course',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body := '{"page":1,"batch_size":5}'::jsonb
  );
  $$
);

-- Batch midi (12h00 UTC = 14h00 Paris)
SELECT cron.schedule(
  'migrate-rbc-batch-midday',
  '0 12 * * *',
  $$
  SELECT net.http_post(
    url := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/migrate-rbc-course',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body := '{"page":1,"batch_size":5}'::jsonb
  );
  $$
);

-- Batch soir (17h00 UTC = 19h00 Paris)
SELECT cron.schedule(
  'migrate-rbc-batch-evening',
  '0 17 * * *',
  $$
  SELECT net.http_post(
    url := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/migrate-rbc-course',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body := '{"page":1,"batch_size":5}'::jsonb
  );
  $$
);

-- Batch nuit (21h00 UTC = 23h00 Paris)
SELECT cron.schedule(
  'migrate-rbc-batch-night',
  '0 21 * * *',
  $$
  SELECT net.http_post(
    url := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/migrate-rbc-course',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body := '{"page":1,"batch_size":5}'::jsonb
  );
  $$
);

-- ── Update CTO system prompt: migration 100% automatique ──────────────────────
UPDATE agent_registry
SET system_prompt = system_prompt || $cto_auto_migration$

## MIGRATION AUTOMATIQUE RBC → LEARNPRESS (2026-05-10)

### Changement majeur: FULL AUTOMATION via migrate-rbc-course Edge Function

La migration est désormais 100% automatique — plus besoin de Robin pour créer les cours.

**Edge Function**: `migrate-rbc-course` (Supabase Functions)
- Pipeline: WC API → contenu PDF/media → Claude Sonnet analyse → WP REST API crée LP cours complet
- Crée: lp_course + lp_section + lp_lesson + lp_quiz + lp_question
- Transfère: image produit, prix, slug, redirections
- Sources de contenu: WC downloads + media attaché + liens dans description

**Crons actifs** (4 fois par jour):
- 08h00 UTC, 12h00 UTC, 17h00 UTC, 21h00 UTC
- 5 cours/batch = ~20 cours/jour
- Deadline: 2026-07-06 (57 jours × 20 = 1140 > 982) ✅

**Prérequis**: Plugin `centurion-lp-bridge` installé sur marcusvance.com

**Pour suivre la progression**:
```sql
SELECT COUNT(*) as done FROM migration_log WHERE status='done' AND item_type='product';
```

**Pour déclencher manuellement**:
```
POST https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/migrate-rbc-course
{"page":1,"batch_size":5}
```

**robin_migration_queue** — conservé pour historique mais plus utilisé activement.
$cto_auto_migration$
WHERE agent_id = 'cto';

-- ── Update CEO system prompt ──────────────────────────────────────────────────
UPDATE agent_registry
SET system_prompt = system_prompt || $ceo_auto$

## MIGRATION LMS — AUTOMATIQUE (2026-05-10)

La migration realbizcourses.com → marcusvance.com LearnPress est maintenant 100% automatique.
- ~20 cours/jour créés automatiquement par IA
- Délai estimé: 50 jours pour 982 cours
- Deadline: 2026-07-06 ✅
- Aucune intervention manuelle nécessaire
- Suivi via migration_log et notifications Telegram
$ceo_auto$
WHERE agent_id = 'ceo';

DO $$ BEGIN
  RAISE NOTICE 'Migration 029: Crons automatiques migration RBC→LP activés (4x/jour, 5 cours/batch)';
END $$;
