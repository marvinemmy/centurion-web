-- ============================================================
-- PROJET CENTURION — Migration 032
-- CEO Daily Reports: 7h00 UTC (night summary) + 20h00 UTC (day summary)
-- Telegram reserved exclusively for CEO Marcus — inter-agent comms via Supabase only
-- ============================================================

-- Remove old weekly CEO briefing (replaced by 2 daily reports)
SELECT cron.unschedule('centurion-ceo-weekly') WHERE EXISTS (
  SELECT 1 FROM cron.job WHERE jobname = 'centurion-ceo-weekly'
);

-- Remove old owner briefing cron if exists
SELECT cron.unschedule('centurion-owner-briefing') WHERE EXISTS (
  SELECT 1 FROM cron.job WHERE jobname = 'centurion-owner-briefing'
);

-- ── RAPPORT 1 — CEO 7h00 UTC (synthèse nuit 00h00–07h00) ──────────────────────
SELECT cron.schedule(
  'centurion-ceo-morning-report',
  '0 7 * * *',
  $$
  SELECT net.http_post(
    url := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body := '{"agent_id":"ceo","trigger":"scheduled_morning_report","payload":{"window":"00h00-07h00","report_type":"morning","send_telegram":true}}'::jsonb
  );
  $$
);

-- ── RAPPORT 2 — CEO 20h00 UTC (synthèse journée 07h00–20h00) ──────────────────
SELECT cron.schedule(
  'centurion-ceo-evening-report',
  '0 20 * * *',
  $$
  SELECT net.http_post(
    url := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body := '{"agent_id":"ceo","trigger":"scheduled_evening_report","payload":{"window":"07h00-20h00","report_type":"evening","send_telegram":true}}'::jsonb
  );
  $$
);

-- Verify scheduled jobs
SELECT jobname, schedule, active FROM cron.job WHERE jobname LIKE 'centurion-ceo%';
