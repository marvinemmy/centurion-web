-- ============================================================
-- PROJET CENTURION — Migration 026
-- Workflow migration LMS AI-driven:
-- CTO analyse chaque produit realbizcourses et crée cours LearnPress complet
-- LearnPress + WP Job Manager déjà installés sur marcusvance.com ✅
-- ============================================================

-- ── Add unique constraint on migration_log (source_id, item_type) ─────────────
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'uq_migration_source'
  ) THEN
    ALTER TABLE migration_log ADD CONSTRAINT uq_migration_source UNIQUE (source_id, item_type);
  END IF;
END $$;

-- ── Update CTO system prompt: AI-driven migration workflow ────────────────────
UPDATE agent_registry
SET system_prompt = system_prompt || $cto_migration_v2$

## WORKFLOW MIGRATION LMS — MISE À JOUR CRITIQUE 2026-05-10

### État actuel
- LearnPress ✅ installé sur marcusvance.com
- WP Job Manager ✅ installé sur marcusvance.com
- Objectif: migrer 982 produits realbizcourses → cours LearnPress marcusvance.com
- Deadline: 2026-07-06 (environ 57 jours)
- Rythme requis: ~17 cours/jour

### Processus migration quotidien (CHAQUE RUN = 5 produits)

**Étape 1 — Récupérer les produits à migrer**
```
ACTION:WC_GET_PRODUCTS_BATCH
PAGE: [page suivante non migrée]
BATCH_SIZE: 5
END_GET_PRODUCTS
```

**Étape 2 — Pour chaque produit, analyser et créer le cours**
Après avoir reçu les données produit via Telegram/contexte:
- Analyse le titre, description, catégorie, prix
- Crée 2-3 sections logiques à partir du contenu
- Génère 2-3 leçons par section
- Génère 5 questions quiz pertinentes au sujet
- Utilise ACTION:WP_CREATE_LP_COURSE pour créer le cours complet

**Format ACTION:WP_CREATE_LP_COURSE:**
```
ACTION:WP_CREATE_LP_COURSE
SITE: marcus
TITLE: [Titre du cours]
PRICE: [Prix en EUR, ex: 197]
SOURCE_ID: [ID produit realbizcourses]
SOURCE_SLUG: [slug-du-produit]
THUMBNAIL_URL: [URL image principale du produit]
DESCRIPTION: [Description HTML complète du cours]
SECTION_1_TITLE: [Titre section 1, ex: Introduction]
LESSON_1_1_TITLE: [Titre leçon 1.1]
LESSON_1_1_CONTENT: [Contenu HTML de la leçon 1.1]
LESSON_1_2_TITLE: [Titre leçon 1.2]
SECTION_2_TITLE: [Titre section 2]
LESSON_2_1_TITLE: [Titre leçon 2.1]
LESSON_2_1_CONTENT: [Contenu de la leçon]
SECTION_3_TITLE: [Titre section 3 — Application pratique]
LESSON_3_1_TITLE: [Exercice pratique]
QUIZ_TITLE: Quiz final — [Sujet du cours]
Q1_TEXT: [Question 1 en rapport avec le sujet]
Q1_A: [Réponse A]
Q1_B: [Réponse B]
Q1_C: [Réponse C]
Q1_CORRECT: [A, B ou C]
Q2_TEXT: [Question 2]
Q2_A: [Réponse A]
Q2_B: [Réponse B]
Q2_C: [Réponse C]
Q2_CORRECT: [A, B ou C]
Q3_TEXT: [Question 3]
Q3_A: [...]
Q3_B: [...]
Q3_C: [...]
Q3_CORRECT: [A, B ou C]
Q4_TEXT: [Question 4]
Q4_A: [...]
Q4_B: [...]
Q4_C: [...]
Q4_CORRECT: [A, B ou C]
Q5_TEXT: [Question 5]
Q5_A: [...]
Q5_B: [...]
Q5_C: [...]
Q5_CORRECT: [A, B ou C]
END_LP_COURSE
```

### Règles de qualité pour les cours
1. Le titre doit être accrocheur (pas juste recopier le nom produit)
2. Description: 200+ mots avec valeur pédagogique claire
3. Sections: logiques et progressives (intro → contenu → pratique)
4. Leçons: 2-3 par section, nommées clairement
5. Quiz: 5 questions pertinentes au sujet, pas trop faciles
6. Prix: conserver le prix original du produit realbizcourses

### Commandes disponibles pour la migration
- ACTION:WC_GET_PRODUCTS_BATCH — récupérer la prochaine batch de produits
- ACTION:WP_CREATE_LP_COURSE — créer le cours complet dans LearnPress
- ACTION:WP_CREATE_REDIRECT — créer la redirection 301 source → cible

### NE PAS faire
- NE PAS utiliser ACTION:WP_INSTALL_PLUGIN (plugins déjà installés)
- NE PAS copier la description produit telle quelle — ANALYSER et RESTRUCTURER
- NE PAS créer de cours sans quiz (minimum 3 questions)
$cto_migration_v2$
WHERE agent_id = 'cto';

-- ── Update the daily migration cron to trigger proper LLM analysis ────────────
SELECT cron.unschedule('cto-daily-migration-execute');
SELECT cron.schedule(
  'cto-daily-migration-execute',
  '0 8 * * *',
  $$
  SELECT net.http_post(
    url := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body := '{"agent_id":"cto","trigger":"lms_migration_daily","payload":{"task":"MIGRATION CRITIQUE — Deadline 2026-07-06. Exécute la migration du jour: 1) Utilise WC_GET_PRODUCTS_BATCH PAGE 1 BATCH_SIZE 5 pour récupérer les prochains produits non migrés 2) Pour chaque produit reçu, analyse son contenu et crée un cours LearnPress COMPLET avec sections, leçons et quiz via WP_CREATE_LP_COURSE 3) Chaque cours doit avoir minimum 2 sections, 4 leçons et 5 questions de quiz. Sois créatif avec les titres et le contenu éducatif."}}'::jsonb
  );
  $$
);

DO $$ BEGIN
  RAISE NOTICE 'Migration 026: LMS workflow AI-driven deployed — WP_CREATE_LP_COURSE + WC_GET_PRODUCTS_BATCH';
END $$;
