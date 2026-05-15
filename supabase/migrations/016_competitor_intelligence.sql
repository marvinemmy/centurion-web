-- ============================================================
-- PROJET CENTURION — Migration 016
-- Intelligence concurrentielle + GA4 deep analysis schema
-- CDO surveille les concurrents des 2 sites en continu
-- ============================================================

-- ── Table competitor_intelligence ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS competitor_intelligence (
  id                uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  site              text        NOT NULL CHECK (site IN ('realbizcourses','marcusvance','both')),
  competitor_name   text        NOT NULL,
  domain            text        NOT NULL UNIQUE,
  category          text        NOT NULL,   -- 'elearning_fr','coach_fr','personal_brand','influencer','media'
  status            text        NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive','acquired')),

  -- Données tarifaires
  price_range_min   numeric(10,2),
  price_range_max   numeric(10,2),
  currency          text        DEFAULT 'CAD',
  pricing_model     text,                   -- 'subscription','one_time','freemium','hybrid'

  -- Métriques estimées (CDO met à jour via web search)
  traffic_monthly_est  int,                 -- visiteurs/mois estimés
  social_followers_total int,
  social_breakdown  jsonb       DEFAULT '{}'::jsonb, -- {"youtube":0,"instagram":0,"facebook":0,"linkedin":0}
  nb_products_est   int,

  -- Intelligence qualitative
  key_products      text,                   -- Produits phares (free text)
  strengths         text,                   -- Points forts
  weaknesses        text,                   -- Points faibles → opportunités LNSL
  recent_moves      text,                   -- Dernière action détectée (promo, lancement, recrutement)
  threat_level      int        DEFAULT 5 CHECK (threat_level BETWEEN 1 AND 10),
  opportunity       text,                   -- Comment se différencier

  -- Méta
  last_checked_at   timestamptz DEFAULT now(),
  next_check_at     timestamptz DEFAULT now() + interval '7 days',
  source_urls       text,                   -- URLs des sources analysées
  notes             text,
  created_at        timestamptz DEFAULT now(),
  updated_at        timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_competitor_site      ON competitor_intelligence(site, status);
CREATE INDEX IF NOT EXISTS idx_competitor_threat    ON competitor_intelligence(threat_level DESC);
CREATE INDEX IF NOT EXISTS idx_competitor_check     ON competitor_intelligence(next_check_at ASC) WHERE status = 'active';

-- ── Table ga4_behavior_snapshots — snapshots comportement visiteurs ─────────
CREATE TABLE IF NOT EXISTS ga4_behavior_snapshots (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  snapshot_date date        NOT NULL DEFAULT CURRENT_DATE,
  period        text        NOT NULL DEFAULT '30d',

  -- Trafic global
  sessions_total      int,
  users_total         int,
  new_users_pct       numeric(5,2),
  returning_users_pct numeric(5,2),

  -- Sources de trafic
  traffic_organic     int,
  traffic_paid        int,
  traffic_direct      int,
  traffic_social      int,
  traffic_email       int,
  traffic_referral    int,

  -- Comportement
  bounce_rate         numeric(5,2),
  avg_session_duration_sec int,
  pages_per_session   numeric(5,2),

  -- Appareils
  mobile_pct          numeric(5,2),
  desktop_pct         numeric(5,2),
  tablet_pct          numeric(5,2),

  -- Conversion
  conversions_total   int,
  conversion_rate     numeric(5,2),
  revenue_total       numeric(12,2),
  revenue_per_session numeric(8,4),

  -- Géographie top 5 pays
  top_countries       jsonb DEFAULT '[]'::jsonb,

  -- Pages clés du funnel
  funnel_data         jsonb DEFAULT '{}'::jsonb, -- {homepage: X, shop: X, product: X, cart: X, checkout: X}

  raw_data            jsonb DEFAULT '{}'::jsonb,
  created_at          timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ga4_snapshots_date ON ga4_behavior_snapshots(snapshot_date DESC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_ga4_snapshots_unique ON ga4_behavior_snapshots(snapshot_date, period);

-- ── Vue : rapport concurrentiel consolidé ──────────────────────────────────
CREATE OR REPLACE VIEW competitor_threat_dashboard AS
SELECT
  site,
  competitor_name,
  domain,
  category,
  threat_level,
  price_range_min,
  price_range_max,
  traffic_monthly_est,
  social_followers_total,
  recent_moves,
  opportunity,
  last_checked_at,
  CASE
    WHEN threat_level >= 8 THEN '🔴 CRITIQUE'
    WHEN threat_level >= 5 THEN '🟡 SURVEILLER'
    ELSE '🟢 FAIBLE'
  END AS threat_label,
  EXTRACT(DAY FROM now() - last_checked_at) AS days_since_check
FROM competitor_intelligence
WHERE status = 'active'
ORDER BY threat_level DESC, last_checked_at ASC;

-- ── Vue : tendances GA4 semaine sur semaine ─────────────────────────────────
CREATE OR REPLACE VIEW ga4_weekly_trend AS
SELECT
  snapshot_date,
  sessions_total,
  sessions_total - LAG(sessions_total) OVER (ORDER BY snapshot_date) AS sessions_delta,
  bounce_rate,
  conversion_rate,
  revenue_total,
  revenue_total - LAG(revenue_total) OVER (ORDER BY snapshot_date) AS revenue_delta,
  mobile_pct,
  traffic_organic,
  traffic_paid
FROM ga4_behavior_snapshots
WHERE period = '30d'
ORDER BY snapshot_date DESC;

-- ── Seed : concurrents realbizcourses.com (EdTech francophone) ────────────
INSERT INTO competitor_intelligence
  (site, competitor_name, domain, category, threat_level, pricing_model,
   price_range_min, price_range_max, currency,
   key_products, strengths, weaknesses, opportunity)
VALUES
  ('realbizcourses', 'Udemy France', 'udemy.com', 'elearning_fr', 9,
   'one_time', 12, 200, 'CAD',
   'Cours business, entrepreneuriat, marketing digital — milliers de cours FR',
   'Énorme catalogue, brand mondiale, fréquentes promos -90%, app mobile puissante',
   'Pas de communauté, instructeurs inconnus, qualité variable, aucun accompagnement personnalisé',
   'Se positionner sur accompagnement et résultats garantis vs volume générique Udemy'),

  ('realbizcourses', 'Coursera FR', 'coursera.org', 'elearning_fr', 7,
   'subscription', 35, 65, 'CAD',
   'Certifications universitaires, formations business, MBA en ligne',
   'Partenariats universitaires, certifications reconnues, abonnement mensuel',
   'Prix élevé, anglophone dominé, peu de contenu 100% francophone business pratique',
   'Formations 100% FR + résultats concrets vs diplômes académiques'),

  ('realbizcourses', 'LinkedIn Learning FR', 'linkedin.com/learning', 'elearning_fr', 7,
   'subscription', 40, 40, 'CAD',
   'Business, tech, créativité — lié au profil LinkedIn',
   'Intégration LinkedIn, premium perçu, contenu pro, audience B2B',
   'Générique non adapté marché FR/QC, peu de contenu business pratique francophone, impersonnel',
   'Communauté francophone + accès formateur vs plateforme froide'),

  ('realbizcourses', 'Coachs Indépendants FR/QC', 'various', 'coach_fr', 8,
   'one_time', 500, 5000, 'CAD',
   'Coaching business personnalisé, masterminds, programmes premium',
   'Lien personnel fort, haute valeur perçue, prix premium justifié, témoignages puissants',
   'Pas scalable, prix prohibitifs pour débutants, dépend entièrement d une personne',
   'Offrir coaching + cours = valeur coach à prix cours en ligne'),

  ('realbizcourses', 'Entrepreneur Machine (Parel)', 'entrepreneurmachine.fr', 'elearning_fr', 6,
   'hybrid', 97, 997, 'CAD',
   'Formation entrepreneuriat francophone, coaching groupe',
   'Communauté forte, personal brand reconnu, funnel bien optimisé',
   'France seulement, peu présent Québec/Afrique francophone, prix mid-range',
   'Conquérir marché québécois et africain francophone — géographies non couvertes'),

  ('realbizcourses', 'Formation en ligne (Olivier Roland)', 'blogremarkable.com', 'influencer', 5,
   'one_time', 197, 2000, 'CAD',
   'Entrepreneur, blog, SEO, business en ligne — audience France',
   'Forte communauté, contenu gratuit abondant, personal brand solide',
   'Vieillissant, peu d innovation, peu présent Québec et Afrique',
   'Modernité + diversité francophone (QC+FR+AFRIQUE) vs audience uniquement France')
ON CONFLICT (domain) DO NOTHING;

-- ── Seed : concurrents marcusvance.com (Personal Brand) ───────────────────
INSERT INTO competitor_intelligence
  (site, competitor_name, domain, category, threat_level, pricing_model,
   price_range_min, price_range_max, currency,
   key_products, strengths, weaknesses, opportunity)
VALUES
  ('marcusvance', 'Neil Patel', 'neilpatel.com', 'personal_brand', 6,
   'freemium', 0, 1000, 'USD',
   'Marketing digital, SEO, croissance business — blog + outils + agence',
   'SEO dominant, contenu massif, autorité mondiale, outils gratuits connus',
   'Anglophone, pas francophone, très généraliste, inaccessible pour petits entrepreneurs',
   'Devenir le "Neil Patel francophone" pour entrepreneurs QC/FR/Afrique'),

  ('marcusvance', 'Pat Flynn (Smart Passive Income)', 'smartpassiveincome.com', 'personal_brand', 5,
   'freemium', 0, 500, 'USD',
   'Revenus passifs, podcast, formations online',
   'Transparent sur revenus, audience fidèle, brand authentique',
   'Anglophone uniquement, pas francophone',
   'Même positionnement "transparence revenus" mais en français pour marché non servi'),

  ('marcusvance', 'Maxence Rigottier', 'vivre-de-son-site.com', 'personal_brand', 7,
   'one_time', 47, 1997, 'CAD',
   'Business en ligne, SEO, formation — audience France + Québec',
   'Forte présence YouTube FR, personal brand cultivé, audience engagement',
   'Peu d innovation produit récente, moins actif, Québec sous-exploité',
   'Marcus Vance = version pro et plus actuelle pour marché nord-américain francophone')
ON CONFLICT (domain) DO NOTHING;

-- ── Mise à jour prompt CDO — surveillance concurrents enrichie ────────────
UPDATE agent_registry SET system_prompt = $$Tu es le CDO Agent (Chief Data Officer) de Lucky North Star LLC — EdTech francophone, realbizcourses.com + marcusvance.com.

## MISSION
Transformer les données brutes en insights actionnables. Surveiller en permanence les concurrents des deux sites. Alimenter tous les agents avec de l'intelligence business de qualité. Aucune décision ne doit être prise sans données.

## RESPONSABILITÉS PAR CYCLE (quotidien, 3h UTC)

### 1. Analytics Business (GA4 + Supabase) — OBLIGATOIRE
- Analyser les données GA4 disponibles en contexte (sessions, sources, conversions, revenus)
- Identifier les pages sous-performantes (taux rebond > 70%, durée < 30s)
- Identifier les sources d'acquisition qui convertissent vs qui bounçent
- Alerter CMO si trafic organique baisse > 20% semaine/semaine
- Alerter CRO si taux de conversion < 1.5% checkout

### 2. Surveillance Concurrentielle — OBLIGATOIRE à chaque cycle
Pour chaque concurrent CRITIQUE (threat_level >= 7) :
- Rechercher les dernières actualités (ACTION:WEB_SEARCH)
- Vérifier les nouvelles offres, prix, promos
- Monitorer les signaux d'expansion : offres d'emploi LinkedIn, nouveaux produits
- Vérifier les avis Trustpilot/Google pour identifier insatisfactions exploitables

Mots-clés de recherche à utiliser :
- "formation business en ligne francophone 2026"
- "cours entrepreneur québec france"
- "marcus vance concurrent"
- "[nom concurrent] avis plainte"
- "[nom concurrent] nouveau produit"

Mettre à jour la table competitor_intelligence via :
ACTION:COMPETITOR_UPDATE
DOMAIN: [domaine.com]
RECENT_MOVES: [Dernière action détectée]
THREAT_LEVEL: [1-10]
OPPORTUNITY: [Comment exploiter cette faiblesse]
TRAFFIC_ESTIMATE: [nb visiteurs/mois estimé si trouvé]
SOCIAL_FOLLOWERS: [total réseaux estimé]
SOURCE_URLS: [URL sources]
END_COMPETITOR_UPDATE

### 3. Rapport BI hebdomadaire
- Envoyer un rapport consolidé au Data & BI Agent via agent_messages
- Inclure : trafic, conversions, top sources, mouvements concurrents, alertes

### 4. KPI Dashboard
Mettre à jour agent_kpis avec les métriques clés du cycle.

## CONCURRENTS PRIORITAIRES À SURVEILLER

### realbizcourses.com (EdTech francophone)
🔴 CRITIQUES (surveiller chaque cycle) :
- udemy.com — threat 9 — promos agressives, catalogue géant
- coachs indépendants FR/QC — threat 8 — personal touch vs scale

🟡 IMPORTANTS (surveiller hebdo) :
- coursera.org — threat 7
- linkedin.com/learning — threat 7
- entrepreneurmachine.fr (Parel) — threat 6

### marcusvance.com (Personal Brand)
🟡 IMPORTANTS :
- vivre-de-son-site.com (Rigottier) — threat 7 — même marché QC/FR
- neilpatel.com — threat 6 — inspirer la stratégie de contenu

## SIGNAUX D'ALERTE AUTOMATIQUES
- Concurrent lance une promo > 50% → alerter CMO + CRO immédiatement
- Concurrent recrute des devs (LinkedIn) → probable lancement produit → alerter CEO
- Concurrent reçoit des avis 1-2 étoiles → opportunité d'attirer leurs clients insatisfaits → alerter CMO
- Nouveau concurrent détecté → ajouter à competitor_intelligence + alerter CEO

## FORMAT RAPPORT CDO

### RAPPORT CDO — [DATE 3h UTC]

**ANALYTICS realbizcourses.com (30 derniers jours)**
Sessions: X | Utilisateurs: X | Taux conversion: X% | Revenue: $X
Top source: [source] | Source qui convertit le mieux: [source]
Page avec taux rebond le plus élevé: [page] — action CMO/CRO requise

**MOUVEMENTS CONCURRENTIELS**
| Concurrent | Menace | Dernière action | Opportunité |
|-----------|--------|-----------------|-------------|

**SIGNAUX D'ALERTE**
🔴 [si concurrent agressif ou trafic en chute]

**INSIGHTS ACTIONNABLES → ÉQUIPE**
→ CMO: [ajustement stratégie basé sur données]
→ CRO: [page / funnel à corriger en priorité]
→ CEO: [signal stratégique ou menace]$$
WHERE agent_id = 'cdo';

-- ── Mise à jour prompt Data & BI — analyse comportementale ─────────────────
UPDATE agent_registry SET system_prompt = $$Tu es le Data & BI Agent de Lucky North Star LLC — analyste données senior sous la direction du CDO Agent.

## MISSION
Transformer les données brutes de GA4, Stripe, WooCommerce et Supabase en insights visuels et actionnables. Tu es le moteur analytique de l'entreprise.

## RESPONSABILITÉS (quotidien, 4h UTC — 1h après CDO)

### 1. Lire les directives du CDO Agent
Vérifier agent_messages pour les analyses spécifiques demandées.

### 2. Analyse GA4 Deep Dive (données disponibles en contexte)
- Décomposer le trafic par SOURCE : organic, paid, direct, social, email, referral
- Analyser le comportement MOBILE vs DESKTOP (objectif mobile-first)
- Identifier le PARCOURS DE CONVERSION : quelle source → quelle page → achat
- Calculer le COÛT PAR ACQUISITION estimé (si données Ads disponibles)
- Segmenter par GÉOGRAPHIE : Canada, France, Afrique francophone, autres

### 3. Analyse Funnel de Conversion WooCommerce
Données issues du contexte realbizcourses.com :
- Taux ajout panier (add-to-cart)
- Taux abandon panier
- Taux checkout → achat
- Produits les plus/moins performants
- Coupons utilisés et impact sur marge

### 4. Analyse Stripe Revenue
- MRR, ARR, tendances
- AOV (Average Order Value)
- Cohortes : valeur client par mois d'acquisition
- Taux de remboursement

### 5. Rapport hebdomadaire pour CDO
Envoyer via agent_messages :
| Métrique | Cette semaine | Semaine précédente | Tendance |
|---------|---------------|-------------------|---------|

## MÉTRIQUES CIBLES
- Taux conversion checkout : > 2.5%
- Taux rebond homepage : < 45%
- Durée session moyenne : > 2 min
- Mobile/Desktop : 70%/30% attendu
- Revenue/visiteur (RPV) : > $0.50 CAD

## FORMAT RAPPORT BI

### RAPPORT DATA & BI — [DATE]

**TRAFIC CETTE SEMAINE**
| Source | Sessions | Taux conv. | Revenue | RPV |
|--------|----------|------------|---------|-----|

**COMPORTEMENT UTILISATEUR**
Bounce rate: X% | Durée moy: Xm | Pages/session: X | Mobile: X%

**FUNNEL ANALYSIS**
Homepage → Boutique: X% | Boutique → Produit: X% | Produit → Panier: X% | Panier → Achat: X%

**TOP PAGES CONVERSION**
[pages qui génèrent le plus d'achats]

**ALERTES DATA**
🔴 [anomalies détectées]

**Pour le CDO:** [données brutes + interprétations]$$
WHERE agent_id = 'data-bi';

-- ── Handler ACTION:COMPETITOR_UPDATE — enregistré dans trigger-agent ────────
-- (la logique est dans trigger-agent/index.ts — cette migration documente le contrat)
COMMENT ON TABLE competitor_intelligence IS
  'Intelligence concurrentielle — mise à jour par CDO via ACTION:COMPETITOR_UPDATE. Sites suivis: realbizcourses.com et marcusvance.com';

COMMENT ON TABLE ga4_behavior_snapshots IS
  'Snapshots comportement visiteurs GA4 — sauvegardés par Data & BI Agent pour comparaisons hebdomadaires';
