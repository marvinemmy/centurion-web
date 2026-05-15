-- ============================================================
-- PROJET CENTURION — pg_cron Jobs Complets (15 agents)
-- Lucky North Star LLC
-- Prérequis: pg_cron ET pg_net activés dans le Dashboard Supabase
-- ============================================================

-- Variables internes (URL + service key hardcodées pour pg_cron)
-- Note: pg_cron ne peut pas lire les env vars, les valeurs sont inline.
DO $$ BEGIN
  -- Vérifier que pg_net est disponible
  PERFORM net.http_get('https://vymqilweddwdsqqoyqaq.supabase.co');
  RAISE NOTICE 'pg_net disponible ✓';
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING 'pg_net non disponible — activer l extension dans le Dashboard';
END $$;

-- Supprimer les anciens jobs Centurion
SELECT cron.unschedule(jobname)
FROM cron.job
WHERE jobname LIKE 'centurion-%'
   OR jobname IN ('ceo-weekly','cfo-stripe','cmo-ads','cdo-intel','coo-audit',
                  'centurion-budget-reset');

-- ============================================================
-- CONSTANTES (edge function URL + bearer token)
-- ============================================================
-- URL: https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent
-- AUTH: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...service_role key

-- ============================================================
-- NIVEAU 1 — CEO: Briefing stratégique hebdomadaire — lundi 7h UTC
-- ============================================================
SELECT cron.schedule('centurion-ceo-weekly', '0 7 * * 1', $$
  SELECT net.http_post(
    url := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body := '{"agent_id":"ceo","trigger":"weekly_briefing","payload":{"day":"monday"}}'::jsonb
  );
$$);

-- ============================================================
-- NIVEAU 2 — COO: Audit performance hebdomadaire — dimanche 23h UTC
-- ============================================================
SELECT cron.schedule('centurion-coo-audit', '0 23 * * 0', $$
  SELECT net.http_post(
    url := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body := '{"agent_id":"coo","trigger":"performance_audit","payload":{}}'::jsonb
  );
$$);

-- ============================================================
-- CFO: Vérification Stripe — toutes les heures
-- ============================================================
SELECT cron.schedule('centurion-cfo-hourly', '0 * * * *', $$
  SELECT net.http_post(
    url := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body := '{"agent_id":"cfo","trigger":"stripe_check","payload":{}}'::jsonb
  );
$$);

-- ============================================================
-- CTO: Check infrastructure quotidien — 6h UTC
-- ============================================================
SELECT cron.schedule('centurion-cto-daily', '0 6 * * *', $$
  SELECT net.http_post(
    url := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body := '{"agent_id":"cto","trigger":"infrastructure_check","payload":{}}'::jsonb
  );
$$);

-- ============================================================
-- CMO: Analyse performance ads — toutes les 6 heures
-- ============================================================
SELECT cron.schedule('centurion-cmo-6h', '0 */6 * * *', $$
  SELECT net.http_post(
    url := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body := '{"agent_id":"cmo","trigger":"ads_performance","payload":{}}'::jsonb
  );
$$);

-- ============================================================
-- CRO: Pipeline quotidien — jours ouvrés 10h UTC
-- ============================================================
SELECT cron.schedule('centurion-cro-weekday', '0 10 * * 1-5', $$
  SELECT net.http_post(
    url := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body := '{"agent_id":"cro","trigger":"daily_pipeline_review","payload":{}}'::jsonb
  );
$$);

-- ============================================================
-- CCO: Pipeline contenu — lun/mer/ven 11h UTC
-- ============================================================
SELECT cron.schedule('centurion-cco-triweekly', '0 11 * * 1,3,5', $$
  SELECT net.http_post(
    url := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body := '{"agent_id":"cco","trigger":"content_pipeline","payload":{}}'::jsonb
  );
$$);

-- ============================================================
-- CDO: Scan intelligence concurrentielle — quotidien 3h UTC
-- ============================================================
SELECT cron.schedule('centurion-cdo-intel', '0 3 * * *', $$
  SELECT net.http_post(
    url := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body := '{"agent_id":"cdo","trigger":"competitor_scan","payload":{}}'::jsonb
  );
$$);

-- ============================================================
-- Legal: Revue conformité — lundi 9h UTC
-- ============================================================
SELECT cron.schedule('centurion-legal-weekly', '0 9 * * 1', $$
  SELECT net.http_post(
    url := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body := '{"agent_id":"legal","trigger":"compliance_review","payload":{}}'::jsonb
  );
$$);

-- ============================================================
-- CPO: RH & Opérateurs — lundi 14h UTC
-- ============================================================
SELECT cron.schedule('centurion-cpo-weekly', '0 14 * * 1', $$
  SELECT net.http_post(
    url := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body := '{"agent_id":"cpo","trigger":"hr_review","payload":{}}'::jsonb
  );
$$);

-- ============================================================
-- NIVEAU 3 — ÉQUIPES OPÉRATIONNELLES
-- ============================================================

-- Tech Team: lun/mer/ven 13h UTC
SELECT cron.schedule('centurion-tech-team', '0 13 * * 1,3,5', $$
  SELECT net.http_post(
    url := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body := '{"agent_id":"tech-team","trigger":"sprint_check","payload":{}}'::jsonb
  );
$$);

-- Marketing Team: quotidien 9h UTC
SELECT cron.schedule('centurion-marketing-team', '0 9 * * *', $$
  SELECT net.http_post(
    url := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body := '{"agent_id":"marketing-team","trigger":"daily_execution","payload":{}}'::jsonb
  );
$$);

-- Content Team: lun/mer/ven 11h30 UTC (30 min après CCO)
SELECT cron.schedule('centurion-content-team', '30 11 * * 1,3,5', $$
  SELECT net.http_post(
    url := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body := '{"agent_id":"content-team","trigger":"production_session","payload":{}}'::jsonb
  );
$$);

-- Sales Team: jours ouvrés 10h30 UTC (30 min après CRO)
SELECT cron.schedule('centurion-sales-team', '30 10 * * 1-5', $$
  SELECT net.http_post(
    url := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body := '{"agent_id":"sales-team","trigger":"daily_outreach","payload":{}}'::jsonb
  );
$$);

-- Data & BI: quotidien 4h UTC (1h après CDO)
SELECT cron.schedule('centurion-data-bi', '0 4 * * *', $$
  SELECT net.http_post(
    url := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body := '{"agent_id":"data-bi","trigger":"daily_analytics","payload":{}}'::jsonb
  );
$$);

-- ============================================================
-- MAINTENANCE — Nettoyage et reset
-- ============================================================

-- Reset budgets mensuels — 1er de chaque mois à 00:05 UTC
-- (déjà créé dans 001_initial_schema.sql, skip si doublon)

-- Purge audit_log > 90 jours — dimanche 2h UTC
SELECT cron.schedule('centurion-cleanup-audit', '0 2 * * 0', $$
  DELETE FROM audit_log WHERE created_at < NOW() - INTERVAL '90 days';
  DELETE FROM agent_messages WHERE created_at < NOW() - INTERVAL '30 days'
    AND status IN ('read','processed','archived');
  DELETE FROM agent_memory WHERE expires_at IS NOT NULL AND expires_at < NOW();
  DELETE FROM agent_kpis WHERE created_at < NOW() - INTERVAL '180 days';
$$);

