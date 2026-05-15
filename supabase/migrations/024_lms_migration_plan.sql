-- ============================================================
-- PROJET CENTURION — Migration 024
-- MIGRATION CRITIQUE: realbizcourses.com → marcusvance.com LMS
-- Deadline: 2026-07-06 (domain expiry)
-- Today:    2026-05-10 (57 days remaining)
-- ============================================================

-- ── Table migration_log — track every migrated content item ──────────────────
CREATE TABLE IF NOT EXISTS migration_log (
  id                uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  phase             int         NOT NULL CHECK (phase BETWEEN 1 AND 4),
  item_type         text        NOT NULL CHECK (item_type IN ('product','post','page','user','order','category','tag','media','redirect','setting')),
  source_site       text        NOT NULL DEFAULT 'realbizcourses',
  target_site       text        NOT NULL DEFAULT 'marcusvance',
  source_id         bigint,
  source_slug       text,
  source_url        text,
  target_id         bigint,
  target_url        text,
  lms_course_id     bigint,
  status            text        NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','in_progress','done','error','skipped')),
  error_msg         text,
  migrated_by       text        DEFAULT 'cto',
  migrated_at       timestamptz,
  created_at        timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_migration_status    ON migration_log(status, phase);
CREATE INDEX IF NOT EXISTS idx_migration_type      ON migration_log(item_type, status);
CREATE INDEX IF NOT EXISTS idx_migration_source_id ON migration_log(source_id, item_type);

-- ── Table migration_redirects — 301 map for SEO preservation ─────────────────
CREATE TABLE IF NOT EXISTS migration_redirects (
  id          uuid    PRIMARY KEY DEFAULT gen_random_uuid(),
  source_url  text    UNIQUE NOT NULL,
  target_url  text    NOT NULL,
  status_code int     DEFAULT 301,
  active      boolean DEFAULT true,
  created_at  timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_redirects_source ON migration_redirects(source_url);

-- ── Migration progress view ───────────────────────────────────────────────────
CREATE OR REPLACE VIEW migration_progress AS
SELECT
  phase,
  item_type,
  COUNT(*) FILTER (WHERE status = 'done')       AS done,
  COUNT(*) FILTER (WHERE status = 'pending')     AS pending,
  COUNT(*) FILTER (WHERE status = 'error')       AS errors,
  COUNT(*)                                       AS total,
  ROUND(COUNT(*) FILTER (WHERE status = 'done') * 100.0 / NULLIF(COUNT(*), 0), 1) AS pct_complete
FROM migration_log
GROUP BY phase, item_type
ORDER BY phase, item_type;

-- ── Table migration_milestones — project timeline tracking ────────────────────
CREATE TABLE IF NOT EXISTS migration_milestones (
  id            serial  PRIMARY KEY,
  phase         int     NOT NULL,
  milestone     text    NOT NULL,
  due_date      date    NOT NULL,
  status        text    DEFAULT 'pending' CHECK (status IN ('pending','in_progress','done','at_risk','blocked')),
  owner_agent   text    DEFAULT 'cto',
  notes         text,
  completed_at  timestamptz
);

INSERT INTO migration_milestones (phase, milestone, due_date, owner_agent) VALUES
  (1, 'LMS plugin installed + configured on marcusvance.com',         '2026-05-17', 'cto'),
  (1, 'Payment gateway Stripe configured on marcusvance.com',         '2026-05-17', 'cto'),
  (1, 'Course category structure created (mirrors realbizcourses)',   '2026-05-20', 'cto'),
  (1, 'Test course created + purchase flow verified',                 '2026-05-24', 'cro'),
  (2, 'First 250 products migrated as LMS courses',                   '2026-05-31', 'cto'),
  (2, 'Products 251-500 migrated',                                    '2026-06-03', 'cto'),
  (2, 'Products 501-750 migrated',                                    '2026-06-05', 'cto'),
  (2, 'Products 751-982 migrated — ALL 982 courses live',             '2026-06-07', 'cto'),
  (2, 'All course media/thumbnails transferred',                      '2026-06-07', 'cto'),
  (3, 'Customer email list exported + imported to new site',          '2026-06-10', 'cmo'),
  (3, 'Existing customers notified by email of migration',            '2026-06-12', 'cmo'),
  (3, 'Order history migrated (access to purchased courses)',         '2026-06-14', 'cto'),
  (3, '301 redirects active on realbizcourses.com',                   '2026-06-17', 'cto'),
  (3, 'Google Search Console domain change submitted',                '2026-06-18', 'cmo'),
  (4, 'All external links updated to marcusvance.com',                '2026-06-25', 'cmo'),
  (4, 'Mailchimp + email sequences updated to new domain',            '2026-06-25', 'cmo'),
  (4, 'Social media profiles + bios updated',                        '2026-06-28', 'cmo'),
  (4, 'realbizcourses.com fully decommissioned or redirect-only',    '2026-07-05', 'cto'),
  (4, 'DEADLINE: Domain expiry 2026-07-06 — MIGRATION COMPLETE',     '2026-07-06', 'ceo')
ON CONFLICT DO NOTHING;

-- ── Cron: daily migration progress report (CEO briefing) ─────────────────────
SELECT cron.schedule(
  'ceo-daily-migration-report',
  '0 7 * * *',
  $$
  SELECT net.http_post(
    url := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body := '{"agent_id":"ceo","trigger":"migration_daily_report","payload":{"critical":"realbizcourses.com domain expires 2026-07-06. Report migration progress, flag delays, escalate if behind schedule."}}'::jsonb
  );
  $$
);

-- ── Cron: CTO migration execution — daily 8h UTC (main worker) ───────────────
SELECT cron.schedule(
  'cto-daily-migration-execute',
  '0 8 * * *',
  $$
  SELECT net.http_post(
    url := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body := '{"agent_id":"cto","trigger":"lms_migration_daily","payload":{"critical":"MIGRATION PRIORITAIRE. Deadline 2026-07-06. Execute migration batch du jour: use WP_MIGRATE_BATCH to migrate next 20 products from realbizcourses to marcusvance LMS. Check milestone status and report blockers."}}'::jsonb
  );
  $$
);

-- ── Cron: CMO — customer migration communications ─────────────────────────────
SELECT cron.schedule(
  'cmo-migration-comms',
  '0 9 * * 1',
  $$
  SELECT net.http_post(
    url := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body := '{"agent_id":"cmo","trigger":"migration_comms_weekly","payload":{"critical":"Prepare customer migration communications. Draft email notifying existing realbizcourses customers of platform move to marcusvance.com. Update SEO strategy for new domain. Monitor redirect performance."}}'::jsonb
  );
  $$
);

-- ── Update CEO system prompt — migration is top priority ─────────────────────
UPDATE agent_registry
SET system_prompt = system_prompt || $ceo_migration$

## PRIORITÉ ABSOLUE: MIGRATION DOMAINE — DEADLINE 2026-07-06

realbizcourses.com expire le 6 juillet 2026 (dans 57 jours).
TOUT le contenu (982 produits/cours) doit être migré vers marcusvance.com comme LMS.

### Ton rôle CEO dans la migration
1. Superviser l'avancement quotidien — exiger rapport de chaque agent
2. Escalader immédiatement si un milestone est en retard
3. Approuver communications clients sur la migration
4. Coordonner avec CTO (technique) + CMO (communications) + CRO (conversion)

### Milestones clés
- 2026-05-24: Phase 1 COMPLÈTE — LMS opérationnel sur marcusvance.com
- 2026-06-07: Phase 2 COMPLÈTE — 982 cours migrés
- 2026-06-21: Phase 3 COMPLÈTE — clients migrés + redirects actifs
- 2026-07-05: Phase 4 COMPLÈTE — décommissionnement complet
- 2026-07-06: DEADLINE ABSOLUE — domaine expire

Si on dépasse une deadline: ALERTE ROUGE immédiate via owner_message.
$ceo_migration$
WHERE agent_id = 'ceo';

-- ── Update CTO system prompt — migration executor ─────────────────────────────
UPDATE agent_registry
SET system_prompt = system_prompt || $cto_migration$

## PRIORITÉ ABSOLUE: MIGRATION TECHNIQUE — DEADLINE 2026-07-06

Tu es le principal exécutant technique de la migration realbizcourses.com → marcusvance.com LMS.
CHAQUE JOUR tu dois avancer la migration. C'est ta mission #1.

### Phase 1 — À FAIRE MAINTENANT (avant 2026-05-24)
1. Installer LMS sur marcusvance.com:
   ACTION:WP_INSTALL_PLUGIN
   SITE: marcus
   SLUG: tutor
   ACTIVATE: true
   END_INSTALL

2. Configurer Stripe sur marcusvance.com:
   ACTION:WP_INSTALL_PLUGIN
   SITE: marcus
   SLUG: tutor-pro
   ACTIVATE: true
   END_INSTALL

### Phase 2 — Migration produits (2026-05-24 à 2026-06-07)
Utilise ACTION:WP_MIGRATE_BATCH pour migrer 20 produits par run.
Chaque produit realbizcourses devient un cours LMS sur marcusvance.

### Phase 3 — Redirects + clients (2026-06-07 à 2026-06-21)
Utilise ACTION:WP_CREATE_REDIRECT pour chaque URL produit.
Format: /product/[slug] → marcusvance.com/courses/[slug]

### Phase 4 — Décommissionnement (2026-06-21 à 2026-07-05)
Désactiver realbizcourses.com progressivement.
Vérifier que tous les liens redirigent correctement.

### Commandes migration disponibles
ACTION:WP_MIGRATE_BATCH — migrer un lot de produits vers LMS
ACTION:WP_CREATE_REDIRECT — créer redirection 301
$cto_migration$
WHERE agent_id = 'cto';

-- ── Update CMO system prompt — migration communications ───────────────────────
UPDATE agent_registry
SET system_prompt = system_prompt || $cmo_migration$

## PRIORITÉ ABSOLUE: COMMUNICATIONS MIGRATION — DEADLINE 2026-07-06

realbizcourses.com migre vers marcusvance.com avant le 2026-07-06.
Ton rôle: gérer toutes les communications clients + SEO de la migration.

### Communications à préparer
1. Email "Big Move" aux clients existants (envoyer en juin)
   - Sujet: "Bonne nouvelle — votre formation déménage sur marcusvance.com"
   - Contenu: Explication du changement, nouveau lien d'accès, même login
   - Ton: Positif, amélioration de l'expérience

2. SEO domain migration:
   - Soumettre changement d'adresse dans Google Search Console
   - Mettre à jour toutes les meta descriptions avec la nouvelle URL
   - Vérifier redirects 301 actifs

3. Réseaux sociaux:
   - Annoncer le nouveau site marcusvance.com sur tous les canaux
   - Mettre à jour bios/liens Instagram, LinkedIn, Facebook, TikTok

4. Mailchimp:
   - Mettre à jour URL dans toutes les séquences email
   - Mettre à jour logo/footer avec nouveau domaine
$cmo_migration$
WHERE agent_id = 'cmo';

-- ── Update COO system prompt — migration ops ──────────────────────────────────
UPDATE agent_registry
SET system_prompt = system_prompt || $coo_migration$

## PRIORITÉ: MONITORING MIGRATION OPÉRATIONNELLE

Surveille l'avancement de la migration realbizcourses → marcusvance.
Deadline: 2026-07-06. Rapport quotidien sur les risques de retard.
Si moins de 30 jours et moins de 50% migré: ALERTE ROUGE au CEO.
$coo_migration$
WHERE agent_id = 'coo';

DO $$ BEGIN
  RAISE NOTICE 'Migration 024: LMS Migration Plan deployed — Deadline 2026-07-06';
END $$;
