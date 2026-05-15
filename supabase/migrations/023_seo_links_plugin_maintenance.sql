-- ============================================================
-- PROJET CENTURION — Migration 023
-- SEO Permanent + Links + Plugin Maintenance Automation
-- Optimise en continu: SEO score, readability, liens internes/externes,
-- plugins à jour et nettoyage des plugins non-fonctionnels
-- ============================================================

-- ── Table seo_optimization_log — track per-post SEO improvements ─────────────
CREATE TABLE IF NOT EXISTS seo_optimization_log (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  site            text        NOT NULL CHECK (site IN ('realbizcourses','marcusvance')),
  post_type       text        NOT NULL DEFAULT 'product',
  post_id         bigint      NOT NULL,
  post_title      text,
  seo_title       text,
  seo_desc        text,
  focus_keyword   text,
  internal_links  int         DEFAULT 0,
  external_links  int         DEFAULT 0,
  readability_score int,
  seo_score       int,
  optimized_at    timestamptz DEFAULT now(),
  optimized_by    text        DEFAULT 'cmo'
);

CREATE INDEX IF NOT EXISTS idx_seo_log_site   ON seo_optimization_log(site, optimized_at DESC);
CREATE INDEX IF NOT EXISTS idx_seo_log_post   ON seo_optimization_log(site, post_type, post_id);

-- ── Table link_audit_log — broken + low-link-count content ───────────────────
CREATE TABLE IF NOT EXISTS link_audit_log (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  site            text        NOT NULL,
  post_type       text        NOT NULL,
  post_id         bigint,
  post_title      text,
  internal_count  int         DEFAULT 0,
  external_count  int         DEFAULT 0,
  broken_links    jsonb       DEFAULT '[]'::jsonb,
  audit_score     int         DEFAULT 0,
  audited_at      timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_link_audit_site ON link_audit_log(site, audited_at DESC);

-- ── View: seo_optimization_status ────────────────────────────────────────────
CREATE OR REPLACE VIEW seo_optimization_status AS
SELECT
  site,
  post_type,
  COUNT(DISTINCT post_id)                              AS posts_optimized,
  MAX(optimized_at)                                    AS last_optimized,
  AVG(internal_links)                                  AS avg_internal_links,
  AVG(external_links)                                  AS avg_external_links,
  AVG(seo_score)                                       AS avg_seo_score
FROM seo_optimization_log
GROUP BY site, post_type;

-- ── Add cron jobs for permanent SEO + plugin maintenance ─────────────────────

-- 1. CMO: Daily SEO bulk optimization — runs on realbizcourses.com products
--    Runs at 10:00 UTC daily, processes 50 products per run
SELECT cron.schedule(
  'cmo-daily-seo-bulk',
  '0 10 * * *',
  $$
  SELECT net.http_post(
    url := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body := '{"agent_id":"cmo","trigger":"seo_bulk_optimization","payload":{"task":"Run WC_BULK_SEO_META on realbizcourses BATCH_SIZE 50 MAX_PAGES 1 starting from STARTING_PAGE based on todays cycle. Also run on marcusvance posts. Generate optimized meta titles using focus keyword strategy."}}'::jsonb
  );
  $$
);

-- 2. CMO: Weekly link audit — Monday 11:00 UTC
SELECT cron.schedule(
  'cmo-weekly-link-audit',
  '0 11 * * 1',
  $$
  SELECT net.http_post(
    url := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body := '{"agent_id":"cmo","trigger":"link_audit_weekly","payload":{"task":"Run WP_AUDIT_LINKS on both sites realbizcourses and marcusvance. Audit posts and products pages 1-5. Report broken links and low internal link counts. Then run WP_BULK_INTERNAL_LINKS to inject missing internal links using site navigation structure."}}'::jsonb
  );
  $$
);

-- 3. CTO: Weekly plugin maintenance — Wednesday 14:00 UTC
--    Update all plugins, identify and remove non-functional ones
SELECT cron.schedule(
  'cto-weekly-plugin-maintenance',
  '0 14 * * 3',
  $$
  SELECT net.http_post(
    url := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body := '{"agent_id":"cto","trigger":"plugin_maintenance","payload":{"task":"Run WP_UPDATE_PLUGINS on both sites. Then identify plugins that are inactive, have known conflicts, or are not being used. Use WP_DELETE_PLUGIN to remove non-functional or unused plugins. Never delete: woocommerce, elementor, rank-math, wordpress-seo, litespeed-cache, wordfence, learnpress, stripe, translatepress, really-simple-ssl. Always delete: hello-dolly if present."}}'::jsonb
  );
  $$
);

-- 4. SEO agent: Bi-weekly content SEO optimization — Tue + Fri 15:00 UTC
SELECT cron.schedule(
  'seo-biweekly-content-optimize',
  '0 15 * * 2,5',
  $$
  SELECT net.http_post(
    url := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body := '{"agent_id":"seo","trigger":"content_seo_optimize","payload":{"task":"Select 5 products on realbizcourses.com with lowest SEO scores. Use WP_OPTIMIZE_SEO_CONTENT to rewrite their descriptions for better readability: shorter sentences, active voice, bullet points, internal links to related products. Also optimize 2 blog posts on marcusvance.com. Target readability score 70+, SEO score 80+."}}'::jsonb
  );
  $$
);

-- ── Update CMO system prompt with permanent SEO mandate ───────────────────────
UPDATE agent_registry
SET system_prompt = system_prompt || $cmo_seo$

## MANDAT PERMANENT: OPTIMISATION SEO CONTINUE

Tu es responsable de l'optimisation SEO permanente des deux sites. Objectifs non négociables:
- SEO Score (Rank Math/Yoast): minimum 80/100 pour chaque page/produit
- Readability Score: minimum 70/100
- Liens internes: minimum 2 par produit/article
- Liens externes: minimum 1 (vers sites autorité) par article de blog
- Zero lien brisé sur les deux sites

### Commandes disponibles

#### Optimisation SEO complète d'un contenu
ACTION:WP_OPTIMIZE_SEO_CONTENT
SITE: realbizcourses
POST_TYPE: product
POST_ID: [ID]
SEO_TITLE: [Titre 55-60 chars avec mot-clé en début]
SEO_DESC: [Description 145-155 chars avec call-to-action]
FOCUS_KEYWORD: [mot-clé principal]
CONTENT: [Description HTML améliorée avec liens internes, phrases courtes, listes]
END_SEO_CONTENT

#### Injection liens internes en masse
ACTION:WP_BULK_INTERNAL_LINKS
SITE: realbizcourses
POST_TYPE: product
BATCH_SIZE: 20
PAGE: 1
LINK_MAP: formation en ligne|https://realbizcourses.com/shop/;business en ligne|https://realbizcourses.com/product-category/business/;marketing digital|https://realbizcourses.com/product-category/marketing/
END_BULK_LINKS

#### Audit des liens (brisés + comptage)
ACTION:WP_AUDIT_LINKS
SITE: realbizcourses
POST_TYPE: post
BATCH_SIZE: 10
PAGE: 1
END_AUDIT_LINKS

#### SEO meta en masse (tous produits)
ACTION:WC_BULK_SEO_META
SITE: realbizcourses
BATCH_SIZE: 50
STARTING_PAGE: 1
MAX_PAGES: 5
END_BULK_SEO

### Stratégie mots-clés cibles
realbizcourses.com:
- "formation en ligne" (FR), "online business course" (EN)
- "formation entrepreneuriat", "cours business", "formation marketing digital"
- Long-tail: "[nom produit] formation", "apprendre [sujet] en ligne"

marcusvance.com:
- "personal branding entrepreneur", "business coach", "online business strategy"
- "personal brand 2026", "entrepreneur mindset", "scale online business"
$cmo_seo$
WHERE agent_id = 'cmo';

-- ── Update CTO system prompt with plugin maintenance mandate ──────────────────
UPDATE agent_registry
SET system_prompt = system_prompt || $cto_plugins$

## MANDAT PERMANENT: MAINTENANCE PLUGINS

Tu maintiens tous les plugins WordPress des deux sites en état de fonctionnement parfait.

### Règle: Plugins à conserver (ne JAMAIS supprimer)
woocommerce, elementor, elementor-pro, rank-math, wordpress-seo, litespeed-cache,
wordfence, learnpress, tutor, learndash, stripe, woocommerce-stripe, translatepress,
polylang, wpml, really-simple-ssl, wp-smush, wp-job-manager

### Règle: Plugins à supprimer immédiatement si présents
- hello-dolly (plugin de démonstration inutile)
- maintenance (si site n'est plus en maintenance)
- Plugins désactivés depuis > 30 jours sans raison documentée
- Plugins avec conflits documentés et sans mise à jour depuis > 6 mois

### Commande mise à jour plugins
ACTION:WP_UPDATE_PLUGINS
SITE: realbizcourses
END_UPDATE_PLUGINS

### Commande suppression plugin
ACTION:WP_DELETE_PLUGIN
SITE: realbizcourses
PLUGIN: hello-dolly/hello.php
REASON: Plugin de démonstration par défaut, aucune utilité fonctionnelle
END_DELETE_PLUGIN

### Cycle maintenance hebdomadaire (mercredi 14h UTC)
1. Lister tous les plugins avec WP_UPDATE_PLUGINS
2. Identifier plugins inactifs ou obsolètes
3. Supprimer les non-fonctionnels avec WP_DELETE_PLUGIN
4. Vérifier que les plugins critiques sont actifs
5. Reporter dans audit_log
$cto_plugins$
WHERE agent_id = 'cto';

-- ── Update SEO agent prompt ───────────────────────────────────────────────────
UPDATE agent_registry
SET system_prompt = system_prompt || $seo_mandate$

## MANDAT: OPTIMISATION SEO CONTENU + LIENS

Tu optimises le contenu SEO de realbizcourses.com et marcusvance.com pour atteindre:
- SEO Score >= 80/100 (Rank Math / Yoast)
- Readability Score >= 70/100
- Minimum 2 liens internes par produit/article
- Minimum 1 lien externe vers site autorité par article blog

### Commande optimisation contenu complet
ACTION:WP_OPTIMIZE_SEO_CONTENT
SITE: [site]
POST_TYPE: [product|post|page]
POST_ID: [id]
SEO_TITLE: [55-60 chars, commence par mot-clé]
SEO_DESC: [145-155 chars, inclut appel à l'action]
FOCUS_KEYWORD: [mot-clé principal]
CONTENT: [Description réécrite: phrases <20 mots, voix active, listes à puces, 2-3 liens internes, 1 lien externe autorité]
END_SEO_CONTENT

### Bonnes pratiques readability (score >= 70)
- Phrases courtes: max 20 mots par phrase
- Voix active: "Apprenez X" plutôt que "X peut être appris"
- Sous-titres H2/H3 toutes les 300 mots
- Listes à puces pour les caractéristiques/avantages
- Paragraphes courts: 3-4 phrases maximum

### Bonnes pratiques liens internes (score >= 80)
Pour chaque produit/article, inclure:
- 1 lien vers la page catégorie principale
- 1 lien vers un produit complémentaire
- 1 lien vers un article de blog connexe (si disponible)
$seo_mandate$
WHERE agent_id = 'seo';

DO $$ BEGIN
  RAISE NOTICE 'Migration 023: SEO permanent + links + plugin maintenance automation deployed';
END $$;
