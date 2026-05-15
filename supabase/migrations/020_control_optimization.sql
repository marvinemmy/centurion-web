-- ============================================================
-- PROJET CENTURION — Migration 020
-- Système de contrôle & optimisation autonome
-- Health monitoring, alertes, cron jobs automatiques
-- ============================================================

-- ── Table site_health_log — snapshot santé par cycle ────────────────────────
CREATE TABLE IF NOT EXISTS site_health_log (
  id               uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  site             text        NOT NULL CHECK (site IN ('realbizcourses','marcusvance')),
  health_score     int         CHECK (health_score BETWEEN 0 AND 100),
  response_ms      int,        -- temps de réponse homepage en ms
  wp_version       text,
  php_version      text,
  wc_version       text,
  active_plugins   int,
  gateways_enabled int,
  gateways_total   int,
  products_total   int,
  orders_today     int         DEFAULT 0,
  revenue_today    numeric(10,2) DEFAULT 0,
  db_size_mb       numeric(10,2),
  issues           jsonb       DEFAULT '[]'::jsonb,  -- liste de problèmes détectés
  checked_at       timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_health_site      ON site_health_log(site, checked_at DESC);
CREATE INDEX IF NOT EXISTS idx_health_score     ON site_health_log(health_score, checked_at DESC);

-- ── Table site_alerts — alertes actives ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS site_alerts (
  id               uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  site             text        NOT NULL,
  alert_type       text        NOT NULL,  -- performance, security, revenue, stock, error
  severity         text        NOT NULL CHECK (severity IN ('critical','high','medium','low')),
  title            text        NOT NULL,
  description      text,
  metric_value     text,       -- valeur qui a déclenché l'alerte
  threshold        text,       -- seuil
  status           text        DEFAULT 'active' CHECK (status IN ('active','acknowledged','resolved')),
  resolved_by      text,       -- agent_id qui a résolu
  created_at       timestamptz DEFAULT now(),
  resolved_at      timestamptz
);

CREATE INDEX IF NOT EXISTS idx_alerts_active    ON site_alerts(site, status, severity, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_alerts_type      ON site_alerts(alert_type, status);

-- ── Table optimization_log — journal des optimisations ───────────────────────
CREATE TABLE IF NOT EXISTS optimization_log (
  id               uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  site             text        NOT NULL,
  action_type      text        NOT NULL,  -- db_optimize, clear_cache, update_plugins, bulk_seo, etc.
  performed_by     text        NOT NULL,  -- agent_id
  items_processed  int         DEFAULT 0,
  items_improved   int         DEFAULT 0,
  before_metric    text,
  after_metric     text,
  details          jsonb       DEFAULT '{}'::jsonb,
  executed_at      timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_optlog_site      ON optimization_log(site, executed_at DESC);
CREATE INDEX IF NOT EXISTS idx_optlog_type      ON optimization_log(action_type, executed_at DESC);

-- ── Vue: état de santé courant ────────────────────────────────────────────────
CREATE OR REPLACE VIEW current_health_status AS
SELECT DISTINCT ON (site)
  site,
  health_score,
  response_ms,
  active_plugins,
  gateways_enabled,
  products_total,
  orders_today,
  revenue_today,
  issues,
  checked_at,
  CASE
    WHEN health_score >= 80 THEN '🟢 BON'
    WHEN health_score >= 60 THEN '🟡 MOYEN'
    WHEN health_score >= 40 THEN '🟠 FAIBLE'
    ELSE '🔴 CRITIQUE'
  END AS health_label
FROM site_health_log
ORDER BY site, checked_at DESC;

-- ── Vue: résumé optimisation semaine ─────────────────────────────────────────
CREATE OR REPLACE VIEW weekly_optimization_summary AS
SELECT
  site,
  action_type,
  COUNT(*) AS executions,
  SUM(items_processed) AS total_processed,
  SUM(items_improved) AS total_improved,
  MAX(executed_at) AS last_run
FROM optimization_log
WHERE executed_at > NOW() - INTERVAL '7 days'
GROUP BY site, action_type
ORDER BY site, executions DESC;

-- ── Vue: alertes actives par priorité ─────────────────────────────────────────
CREATE OR REPLACE VIEW active_alerts_dashboard AS
SELECT
  site,
  severity,
  alert_type,
  title,
  metric_value,
  threshold,
  created_at,
  EXTRACT(EPOCH FROM (NOW() - created_at))/3600 AS hours_open
FROM site_alerts
WHERE status = 'active'
ORDER BY
  CASE severity WHEN 'critical' THEN 1 WHEN 'high' THEN 2 WHEN 'medium' THEN 3 ELSE 4 END,
  created_at DESC;

-- ── Cron jobs automatiques via pg_cron + pg_net ─────────────────────────────
-- Suppression des anciens crons si existants (idempotent)
SELECT cron.unschedule('cto-daily-audit')   WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'cto-daily-audit');
SELECT cron.unschedule('techteam-mwf')      WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'techteam-mwf');
SELECT cron.unschedule('cro-daily-revenue') WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'cro-daily-revenue');
SELECT cron.unschedule('cmo-weekly-seo')    WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'cmo-weekly-seo');
SELECT cron.unschedule('coo-daily-ops')     WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'coo-daily-ops');
SELECT cron.unschedule('cdo-daily-intel')   WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'cdo-daily-intel');

-- CTO : tous les jours à 6h UTC
SELECT cron.schedule(
  'cto-daily-audit', '0 6 * * *',
  $cron$
  SELECT net.http_post(
    url     := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body    := '{"agent_id":"cto","trigger":"cron_daily","payload":{"task":"daily_control_routine"}}'::jsonb
  );
  $cron$
);

-- Tech Team : lun/mer/ven à 13h UTC
SELECT cron.schedule(
  'techteam-mwf', '0 13 * * 1,3,5',
  $cron$
  SELECT net.http_post(
    url     := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body    := '{"agent_id":"tech-team","trigger":"cron_mwf","payload":{"task":"execute_cto_directives"}}'::jsonb
  );
  $cron$
);

-- CRO : tous les jours à 8h UTC
SELECT cron.schedule(
  'cro-daily-revenue', '0 8 * * *',
  $cron$
  SELECT net.http_post(
    url     := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body    := '{"agent_id":"cro","trigger":"cron_daily","payload":{"task":"daily_revenue_check"}}'::jsonb
  );
  $cron$
);

-- CMO : lundi à 9h UTC
SELECT cron.schedule(
  'cmo-weekly-seo', '0 9 * * 1',
  $cron$
  SELECT net.http_post(
    url     := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body    := '{"agent_id":"cmo","trigger":"cron_weekly","payload":{"task":"weekly_seo_content"}}'::jsonb
  );
  $cron$
);

-- COO : tous les jours à 7h UTC
SELECT cron.schedule(
  'coo-daily-ops', '0 7 * * *',
  $cron$
  SELECT net.http_post(
    url     := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body    := '{"agent_id":"coo","trigger":"cron_daily","payload":{"task":"daily_ops_review"}}'::jsonb
  );
  $cron$
);

-- CDO : tous les jours à 5h UTC
SELECT cron.schedule(
  'cdo-daily-intel', '0 5 * * *',
  $cron$
  SELECT net.http_post(
    url     := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body    := '{"agent_id":"cdo","trigger":"cron_daily","payload":{"task":"daily_competitor_intel"}}'::jsonb
  );
  $cron$
);

-- ── Mise à jour CTO prompt — routine de contrôle quotidien ───────────────────
UPDATE agent_registry SET system_prompt = system_prompt || $upd_cto$

## ROUTINE DE CONTROLE QUOTIDIEN (cron 6h UTC)

A chaque declenchement automatique, executer dans cet ordre :

ETAPE 1 — Health Check (OBLIGATOIRE)
  ACTION:WP_HEALTH_CHECK / SITE: realbizcourses / END_HEALTH_CHECK
  ACTION:WP_HEALTH_CHECK / SITE: marcusvance / END_HEALTH_CHECK

ETAPE 2 — Performance audit
  Si score < 70 → vider cache immediatement :
  ACTION:WP_CLEAR_CACHE / SITE: realbizcourses / PLUGIN: all / END_CLEAR_CACHE

ETAPE 3 — Optimisation DB (1x/semaine, lundi)
  ACTION:WP_DB_OPTIMIZE / SITE: realbizcourses / TASKS: revisions,trash,spam_comments / END_DB_OPTIMIZE

ETAPE 4 — SEO bulk (produits sans meta)
  ACTION:WC_BULK_SEO_META / SITE: realbizcourses / BATCH_SIZE: 50 / STARTING_PAGE: 1 / END_BULK_SEO

ETAPE 5 — Plugins (updates disponibles)
  ACTION:WP_UPDATE_PLUGINS / SITE: realbizcourses / END_UPDATE_PLUGINS

SEUILS D'ALERTE AUTOMATIQUE :
- Performance < 70/100 → ACTION:WP_CLEAR_CACHE + ACTION:WP_INSTALL_PLUGIN litespeed-cache
- Reponse > 3000ms → alerter CEO via agent_messages
- 0 gateway actif → alerter CRO immediatement
- Plugin critique inactif (wordfence, litespeed) → reactiver automatiquement
$upd_cto$
WHERE agent_id = 'cto';

-- ── Mise à jour CRO prompt — routine revenue quotidienne ─────────────────────
UPDATE agent_registry SET system_prompt = system_prompt || $upd_cro$

## ROUTINE REVENUE QUOTIDIENNE (cron 8h UTC)

ETAPE 1 — Paniers abandonnes (OBLIGATOIRE)
  ACTION:WC_GET_ABANDONED_CARTS / SITE: realbizcourses / HOURS_AGO: 24 / SEND_RECOVERY_EMAIL: true / END_ABANDONED_CARTS

ETAPE 2 — Analyse commandes
  Si 0 commandes sur 24h :
  - Alerter CEO via agent_messages
  - Creer coupon urgence 15% valide 48h
  - Envoyer email promo

ETAPE 3 — Metriques conversion
  Consulter GA4 dans le contexte (taux de rebond, pages/session)
  Si bounce rate > 70% → recommander A/B test sur homepage

SEUILS D'ALERTE :
- 0 commandes 24h → coupon urgence automatique + email CEO
- Panier abandonne > 500$ → email de recuperation prioritaire
- Taux conversion < 1% → proposition A/B test immediate
$upd_cro$
WHERE agent_id = 'cro';

-- ── Mise à jour CMO prompt — routine SEO hebdo ───────────────────────────────
UPDATE agent_registry SET system_prompt = system_prompt || $upd_cmo$

## ROUTINE SEO HEBDOMADAIRE (cron lundi 9h UTC)

ETAPE 1 — Audit contenu
  Si pas de publication depuis 7 jours → creer article SEO immediatement

ETAPE 2 — Mots-cles cibles (publier 2 articles/semaine)
  1. "Formation business en ligne 2026" — mise a jour mensuelle
  2. "Cours entrepreneuriat gratuit vs payant" — comparatif
  3. "Comment vendre des formations en ligne" — tutoriel
  4. "Meilleure plateforme formation en ligne francophone" — comparatif

ETAPE 3 — Rapport SEO → CEO via agent_messages

SEUILS D'ALERTE :
- 0 article en 7 jours → publier article automatiquement
- Blog dernier post > 30 jours → alerte critique CEO
$upd_cmo$
WHERE agent_id = 'cmo';

-- ── Mise à jour tech-team prompt — routine exécution ──────────────────────────
UPDATE agent_registry SET system_prompt = system_prompt || $upd_tech$

## ROUTINE EXECUTION (cron lun/mer/ven 13h UTC)

ETAPE 1 — Lire directives CTO dans agent_messages

ETAPE 2 — Executer optimisations site
  1. Verifier liste plugins → activer/desactiver selon directives
  2. Appliquer CSS fixes si demandes
  3. Mettre a jour les meta SEO des produits prioritaires

ETAPE 3 — Rapport au CTO via agent_messages

REGLES AUTOMATIQUES (sans attendre directives) :
- Si litespeed-cache inactif → activer immediatement
- Si wordfence inactif → activer immediatement
- Si produit bestseller sans image featured → uploader image
- Si page sans meta description → ajouter meta
$upd_tech$
WHERE agent_id = 'tech-team';

-- ── Mise à jour COO prompt — supervision + KPIs ───────────────────────────────
UPDATE agent_registry SET system_prompt = system_prompt || $upd_coo$

## ROUTINE OPS QUOTIDIENNE (cron 7h UTC)

ETAPE 1 — Dashboard KPIs
  Tables a consulter : current_health_status, active_alerts_dashboard,
  weekly_optimization_summary, abandoned_cart_funnel

ETAPE 2 — Coordination equipe
  Si alerte critique → assigner au bon agent (CTO=technique, CRO=revenue)
  Si budget > 90% → notifier CEO

ETAPE 3 — Rapport operationnel quotidien → CEO via agent_messages
$upd_coo$
WHERE agent_id = 'coo';

COMMENT ON TABLE site_health_log IS 'Snapshots santé des sites — score, temps réponse, plugins, commandes — alimenté par WP_HEALTH_CHECK';
COMMENT ON TABLE site_alerts IS 'Alertes actives générées automatiquement par les agents — performance, sécurité, revenue';
COMMENT ON TABLE optimization_log IS 'Journal de toutes les optimisations : cache, DB, SEO bulk, plugins';
