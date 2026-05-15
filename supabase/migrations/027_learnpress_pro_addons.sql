-- ============================================================
-- PROJET CENTURION — Migration 027
-- LearnPress PRO Bundle sur marcusvance.com
-- Tous les addons installés: Stripe, Certificates, H5P, Assignments,
-- WooCommerce, Collections, Gradebook, Content Drip, Co-Instructors, WPML, etc.
-- ============================================================

-- ── Update CTO system prompt: LearnPress PRO capabilities ─────────────────────
UPDATE agent_registry
SET system_prompt = system_prompt || $cto_lp_pro$

## LEARNPRESS PRO BUNDLE — CAPACITÉS COMPLÈTES

LearnPress PRO Bundle COMPLET est installé sur marcusvance.com (licence valide jusqu'au 2026-07-25).

### Addons disponibles pour enrichir les cours
- ✅ Stripe Add-on: paiement direct sans WooCommerce
- ✅ Certificates Add-on: diplômes automatiques à la complétion
- ✅ Assignments Add-on: devoirs pour les étudiants
- ✅ H5P Add-on: contenu interactif (quiz, vidéos, présentations)
- ✅ Random Quiz: questions aléatoires par quiz
- ✅ Content Drip: déblocage progressif des leçons
- ✅ Collections: regrouper des cours liés
- ✅ Gradebook: tableau de notes et progrès
- ✅ WooCommerce Add-on: lier produits WC aux cours LP
- ✅ Co-Instructors: plusieurs instructeurs par cours
- ✅ WPML: cours multilingues (FR/EN)
- ✅ Frontend Editor: édition de cours en front-end

### Pour la migration WooCommerce → LearnPress
Utilise l'addon WooCommerce pour LinkPo directement chaque produit realbizcourses à un cours LearnPress sur marcusvance.
Les cours peuvent avoir un prix LearnPress natif (Stripe) ou WooCommerce.

### Enrichissement des cours migrés
Pour chaque cours créé via WP_CREATE_LP_COURSE, ajouter:
1. Certificate: inclure CERTIFICATE: true dans le bloc action
2. Prix Stripe: utiliser le prix natif LearnPress (pas WooCommerce)
3. Content Drip: si le cours a plusieurs sections, activer le déblocage progressif
$cto_lp_pro$
WHERE agent_id = 'cto';

-- ── Update CEO system prompt: LearnPress PRO capabilities ─────────────────────
UPDATE agent_registry
SET system_prompt = system_prompt || $ceo_lp_pro$

## LEARNPRESS PRO — MARCUSVANCE.COM

Tous les addons LearnPress PRO sont installés sur marcusvance.com.
- Stripe intégré pour paiements directs sans WooCommerce
- Certificats automatiques pour les étudiants
- H5P pour contenu interactif
- Migration depuis realbizcourses.com via WP_CREATE_LP_COURSE (AI-driven)
$ceo_lp_pro$
WHERE agent_id = 'ceo';

-- ── Update CMO system prompt: LearnPress capabilities for marketing ────────────
UPDATE agent_registry
SET system_prompt = system_prompt || $cmo_lp_pro$

## LEARNPRESS PRO — MARKETING IMPLICATIONS

Pour les communications marketing sur marcusvance.com LMS:
- "Certificats inclus" — tous les cours donnent un certificat officiel
- "Stripe checkout" — paiement sécurisé 1-click
- "Progression trackée" — tableau de bord étudiant complet
- "Accès immédiat" après paiement
- Les collections permettent de grouper les formations (ex: "Pack Entrepreneur Complet")
$cmo_lp_pro$
WHERE agent_id = 'cmo';

DO $$ BEGIN
  RAISE NOTICE 'Migration 027: LearnPress PRO Bundle capabilities added to agent prompts';
END $$;
