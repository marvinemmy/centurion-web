-- ============================================================
-- PROJET CENTURION — Migration 025
-- CTO prompt update: LearnPress already installed on marcusvance.com
-- Phase 1 COMPLETE — jump directly to Phase 2 migration
-- ============================================================

-- ── Mark Phase 1 milestones as DONE (LearnPress already there) ───────────────
UPDATE migration_milestones
SET status = 'done', completed_at = now()
WHERE phase = 1
  AND milestone IN (
    'LMS plugin installed + configured on marcusvance.com',
    'Payment gateway Stripe configured on marcusvance.com'
  );

-- ── Update CTO system prompt: LearnPress already installed ────────────────────
UPDATE agent_registry
SET system_prompt = system_prompt || $cto_lp$

## MISE À JOUR CRITIQUE — 2026-05-10

### LearnPress déjà installé sur marcusvance.com ✅
IMPORTANT: LearnPress LMS est DÉJÀ installé et actif sur marcusvance.com.
- NE PAS essayer d'installer Tutor LMS (conflit potentiel)
- NE PAS essayer d'installer LearnPress (déjà là)
- Phase 1 est COMPLÈTE

### Phase 2 EN COURS — Migration produits
Utilise EXCLUSIVEMENT:
ACTION:WP_MIGRATE_BATCH
SOURCE: realbizcourses
TARGET: marcus
LMS_PLUGIN: learnpress
BATCH_SIZE: 10
PAGE: [numéro de page suivant]
END_MIGRATE_BATCH

Le CPT LearnPress est `lp_course`. Chaque produit realbizcourses devient un cours lp_course sur marcusvance.com.

### Ordre de priorité QUOTIDIEN
1. Exécuter 1 batch de migration (10 produits) → WP_MIGRATE_BATCH
2. Vérifier milestone_milestones et reporter le progrès
3. NE PAS installer de plugins sans confirmation explicite du CEO

### Installation de plugins
Si un plugin DOIT être installé manuellement:
- Envoyer un message owner avec le nom du plugin et l'URL admin WP
- NE PAS générer ACTION:WP_INSTALL_PLUGIN pour des plugins LMS (déjà configuré)
$cto_lp$
WHERE agent_id = 'cto';

-- ── Also update CEO so it knows Phase 1 is done ──────────────────────────────
UPDATE agent_registry
SET system_prompt = system_prompt || $ceo_phase1$

## MISE À JOUR MIGRATION — 2026-05-10
Phase 1 COMPLÈTE: LearnPress est installé sur marcusvance.com.
Phase 2 EN COURS: Migration des 982 produits via WP_MIGRATE_BATCH (learnpress).
Prochaine deadline: 2026-06-07 (982 cours migrés).
$ceo_phase1$
WHERE agent_id = 'ceo';

DO $$ BEGIN
  RAISE NOTICE 'Migration 025: CTO prompt updated — LearnPress already installed, Phase 1 done, Phase 2 active';
END $$;
