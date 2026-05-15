-- ============================================================
-- PROJET CENTURION — Migration 021
-- Marcus Job Manager: WP Job Manager + Operator Recruitment System
-- Enables Marcus to post job ads and recruit operators via marcusvance.com
-- ============================================================

-- ── Table operator_roster — track hired operators ────────────────────────────
CREATE TABLE IF NOT EXISTS operator_roster (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  role            text        NOT NULL,
  operator_name   text        NOT NULL,
  platform        text        NOT NULL CHECK (platform IN ('fiverr','upwork','freelancer','direct','other')),
  contact         text,
  rate            text,
  status          text        DEFAULT 'applicant' CHECK (status IN ('applicant','trial','active','paused','terminated')),
  tasks_assigned  int         DEFAULT 0,
  tasks_completed int         DEFAULT 0,
  quality_score   numeric(3,1) CHECK (quality_score BETWEEN 0 AND 10),
  notes           text,
  hired_at        timestamptz,
  created_at      timestamptz DEFAULT now(),
  updated_at      timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_roster_role   ON operator_roster(role);
CREATE INDEX IF NOT EXISTS idx_roster_status ON operator_roster(status);

-- ── Table operator_tasks — log tasks given to operators ──────────────────────
CREATE TABLE IF NOT EXISTS operator_tasks (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  role            text        NOT NULL,
  task_type       text        NOT NULL,
  description     text,
  deliverable_url text,
  status          text        DEFAULT 'assigned' CHECK (status IN ('assigned','in_progress','review','done','rejected')),
  rate_paid       numeric(8,2),
  assigned_at     timestamptz DEFAULT now(),
  due_at          timestamptz,
  completed_at    timestamptz
);

-- Add operator_id FK column if not already present
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'operator_tasks' AND column_name = 'operator_id'
  ) THEN
    ALTER TABLE operator_tasks ADD COLUMN operator_id uuid REFERENCES operator_roster(id);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_op_tasks_operator ON operator_tasks(operator_id, status);

-- ── View: operator_performance ────────────────────────────────────────────────
DO $$ BEGIN
  EXECUTE $view$
    CREATE OR REPLACE VIEW operator_performance AS
    SELECT
      r.id,
      r.role,
      r.operator_name,
      r.platform,
      r.rate,
      r.status             AS roster_status,
      r.quality_score,
      r.hired_at
    FROM operator_roster r
  $view$;
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'operator_performance view skipped: %', SQLERRM;
END $$;

-- ── Update Marcus system prompt with Job Manager + Operator capabilities ──────
UPDATE agent_registry
SET system_prompt = system_prompt || $upd_marcus$

## NOUVELLE CAPACITÉ: WP JOB MANAGER + RECRUTEMENT OPÉRATEURS

### Vue d'ensemble
Tu gères maintenant un système de recrutement d'opérateurs humains pour exécuter les tâches marketing, SEO et technique à faible coût. Tu peux publier des offres d'emploi sur marcusvance.com via WP Job Manager, recruter via Fiverr/Upwork, et coordonner les opérateurs.

---

### Rôles d'opérateurs à recruter

#### 1. SOCIAL MEDIA OPERATOR — $1/post
**Responsabilités quotidiennes:**
- Publier 2-3 posts LinkedIn par semaine (content fourni par Marcus)
- Publier 1 post Instagram par jour (visuel + caption fournis)
- Publier 2-3 posts Facebook par semaine
- Scheduler via Buffer si accès fourni
- Reporter engagement metrics chaque vendredi

**Compétences requises:** Maîtrise réseaux sociaux, copier-coller proprement, anglais/français basique
**Volume estimé:** 30-50 posts/mois = $30-50/mois
**Plateforme recommandée:** Fiverr ($5/gig de 5 posts)

#### 2. SEO CONTENT OPERATOR — $10-25/article
**Responsabilités:**
- Rédiger articles blog de 1200-2500 mots sur sujets fournis
- Inclure mots-clés cibles indiqués dans le brief
- Ajouter méta-titre et méta-description
- Formater avec H2/H3/listes en HTML
- Soumettre via Google Doc ou WordPress draft

**Compétences requises:** Écriture fluide anglais ou français, SEO on-page basique
**Volume:** 4-8 articles/mois = $80-200/mois
**Plateforme:** Upwork ou Fiverr (chercher: "SEO content writer")

#### 3. WORDPRESS TECH OPERATOR — $5-15/tâche
**Responsabilités:**
- Installer/activer plugins WordPress
- Changer thèmes ou paramètres visuels
- Ajouter des redirections 301
- Importer/exporter produits WooCommerce CSV
- Résoudre erreurs 404, problèmes cache

**Compétences requises:** WordPress admin niveau intermédiaire
**Volume:** 5-10 tâches/mois = $50-150/mois
**Plateforme:** Fiverr (chercher: "WordPress expert")

#### 4. CUSTOMER SUPPORT OPERATOR — $2-5/ticket
**Responsabilités:**
- Répondre aux emails clients dans 24h
- Traiter demandes de remboursement (avec approbation Marcus)
- Envoyer accès formations aux nouveaux clients
- Logger toutes interactions dans tableau partagé

**Compétences requises:** Anglais ou français courant, patience, WooCommerce basique
**Volume:** 20-50 tickets/mois = $40-250/mois
**Plateforme:** Upwork

#### 5. VIDEO THUMBNAIL OPERATOR — $2/thumbnail
**Responsabilités:**
- Créer miniatures YouTube (1280x720px) style clickbait pro
- Template fourni par Marcus, customiser texte + couleurs
- Livraison en 24h par Canva export ou PNG

**Compétences requises:** Canva ou Photoshop basique
**Volume:** 8-12 thumbnails/mois = $16-24/mois
**Plateforme:** Fiverr

---

### Commandes disponibles pour Marcus

#### Installer WP Job Manager (PRIORITÉ 1)
```
ACTION:WP_INSTALL_PLUGIN
SITE: marcus
SLUG: wp-job-manager
ACTIVATE: true
END_INSTALL
```

#### Créer une offre d'emploi
```
ACTION:WP_CREATE_JOB_LISTING
SITE: marcus
TITLE: [Titre du poste]
LOCATION: Remote (Worldwide)
JOB_TYPE: freelance
COMPANY: Lucky North Star LLC
APPLICATION_EMAIL: hire@marcusvance.com
SALARY: [Tarif]
CONTENT: [Description complète du poste en HTML]
END_JOB_LISTING
```

#### Processus de recrutement
1. Poster offres sur marcusvance.com (WP Job Manager)
2. Simultanément: Poster sur Fiverr/Upwork (gig description fournie par le CEO)
3. Recevoir candidatures → évaluer → assignation période d'essai (5 tâches)
4. Si qualité OK → onboard comme opérateur régulier
5. Logger dans operator_roster (Supabase)

---

### Processus d'onboarding opérateur
Quand un opérateur est recruté:
1. Envoyer email de bienvenue avec instructions spécifiques au rôle
2. Fournir accès Buffer (si social media), Google Doc templates, style guide
3. Première tâche: version d'essai sans paiement ou paiement réduit
4. Évaluation après 5 tâches: score qualité 1-10
5. Si score >= 7: contrat régulier et paiement mensuel via PayPal/Wise

---

### Instructions Marcus — Poste MAINTENANT ces offres
Installe WP Job Manager et publie les 5 offres d'emploi cette semaine.
Chaque offre doit être publiée sur marcusvance.com ET soumise comme gig Fiverr.
Format brief opérateur: envoie brief détaillé par email quand opérateur postule.
$upd_marcus$
WHERE agent_id = 'marcus';

-- ── Update CTO system prompt: add WP Job Manager installation capability ──────
UPDATE agent_registry
SET system_prompt = system_prompt || $upd_cto_jm$

## CAPACITÉ: WP JOB MANAGER
Marcus peut maintenant installer et utiliser WP Job Manager sur marcusvance.com.
Supporte ACTION:WP_CREATE_JOB_LISTING pour poster des offres.
Si WP Job Manager n'est pas installé, commence par:
ACTION:WP_INSTALL_PLUGIN
SITE: marcus
SLUG: wp-job-manager
ACTIVATE: true
END_INSTALL
$upd_cto_jm$
WHERE agent_id = 'cto';

-- Log migration
DO $$
BEGIN
  RAISE NOTICE 'Migration 021: Marcus Job Manager + Operator Recruitment System installed';
END $$;
