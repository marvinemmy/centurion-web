-- ============================================================
-- PROJET CENTURION — Migration 006
-- Cron job: email-reader toutes les 10 minutes
-- ============================================================

SELECT cron.schedule(
  'centurion-email-reader',
  '*/10 * * * *',
  $$
  SELECT net.http_post(
    url     := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/email-reader',
    headers := jsonb_build_object(
      'Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o',
      'Content-Type', 'application/json'
    ),
    body    := '{}'::jsonb
  ) AS request_id;
  $$
);
