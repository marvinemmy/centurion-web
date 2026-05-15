# 03 — Audit fonctionnel — marcusvance.com
**Méthode :** Tests HTTP directs sur chaque URL, inspection des codes de statut et redirections. Tests navigateur non disponibles dans cet audit (accès CLI uniquement) — signalé explicitement.

---

## 1. Parcours utilisateur — Résultats

### Navigation principale

| Page | URL | Status | Verdict |
|---|---|---|---|
| Home | `https://marcusvance.com/` | 200 | ✅ OK |
| Cours (catalogue) | `https://marcusvance.com/courses/` | 200 | ✅ OK |
| Checkout | `https://marcusvance.com/lp-checkout/` | 200 | ✅ OK |
| Profil LearnPress | `https://marcusvance.com/lp-profile/` | 200 | ✅ OK |
| Collections | `https://marcusvance.com/collections/` | 200 | ✅ OK |
| Packages | `https://marcusvance.com/packages/` | 200 | ✅ OK |
| Become Instructor | `https://marcusvance.com/become_a_teacher/` | 200 | ✅ OK |
| Instructors | `https://marcusvance.com/instructors/` | 200 | ✅ OK |
| Terms & Conditions | `https://marcusvance.com/term_conditions/` | 200 | ✅ OK |
| WP Admin | `https://marcusvance.com/wp-admin/` | 302 → login | ✅ OK |
| WP Login | `https://marcusvance.com/wp-login.php` | 200 | ✅ OK |

### Pages manquantes (404)

| Page | URL | Impact | Criticité |
|---|---|---|---|
| Mon compte | `https://marcusvance.com/my-account/` | **Les étudiants ne peuvent pas accéder à leurs cours** | 🔴 CRITIQUE |
| Boutique | `https://marcusvance.com/shop/` | Pas de page de vente | 🟠 IMPORTANT |
| Annonces emploi | `https://marcusvance.com/jobs/` | WP Job Manager non opérationnel | 🟠 IMPORTANT |
| Privacy Policy | Non listée | Obligation légale RGPD | 🟠 IMPORTANT |
| Contact | Non listée | Pas de moyen de contact | 🟡 MINEUR |

---

## 2. E-commerce / Paiement

### État constaté
- `/shop/` → **404** : Pas de page boutique WooCommerce configurée, ou WooCommerce non installé pour la vente directe.
- `/lp-checkout/` → **200** : Page checkout LearnPress présente. LP gère ses propres achats indépendamment de WooCommerce.
- Passerelles de paiement : ⚠️ ZONE D'OMBRE — non testables sans compte de test ou accès admin.
- Emails transactionnels : ⚠️ ZONE D'OMBRE — non testables sans passer une vraie commande.

### Flux d'achat LearnPress (inféré)
1. Catalogue → `https://marcusvance.com/courses/` ✅ accessible
2. Page cours individuelle → ✅ accessible (via REST: `https://marcusvance.com/courses/focus-mastery/`)
3. Checkout → `/lp-checkout/` ✅ accessible
4. Mon compte post-achat → `/my-account/` **❌ 404** — flux brisé

**Le parcours d'achat est incomplet.** Un étudiant qui achète un cours ne peut pas accéder à son espace personnel.

---

## 3. Contenu / Blog

| Indicateur | Valeur | Verdict |
|---|---|---|
| Articles publiés | **1** ("Hello world!" — 2026-05-09) | 🟠 IMPORTANT — pas de stratégie contenu |
| Catégories blog | Non vérifiées | ⚠️ ZONE D'OMBRE |
| Commentaires sur les cours | `comment_status: "open"` constaté sur les cours | 🟡 MINEUR — à paramétrer |
| Partage social | ⚠️ ZONE D'OMBRE — pas de boutons visibles dans REST | À tester en navigateur |
| Fréquence de publication | 0 articles réels | 🟠 IMPORTANT |

---

## 4. Marketing et tracking

### Pixels et analytics
| Outil | Détecté | Source |
|---|---|---|
| Google Analytics 4 | ⚠️ ZONE D'OMBRE | Non détecté dans headers, test navigateur requis |
| Google Tag Manager | ⚠️ ZONE D'OMBRE | Non détecté dans headers |
| Meta Pixel | ⚠️ ZONE D'OMBRE | Non détecté dans headers |
| Hostinger Amplitude | ✅ Namespace présent | `hostinger-amplitude/v1` — tracking interne Hostinger |

> Note : LiteSpeed Cache peut retarder le chargement des scripts de tracking en mode cache total. Vérification recommandée en mode navigateur avec les devtools réseau ouverts.

### Formulaires
| Type | Présence constatée | Verdict |
|---|---|---|
| Newsletter | Mentionné dans l'inventaire REST (home page) | ⚠️ ZONE D'OMBRE — outil connecté inconnu |
| Contact | ❌ Pas de page contact identifiée | 🟠 IMPORTANT |
| Formulaire inscription compte LP | Via LP natif | ✅ (si page /my-account créée) |

---

## 5. Pages légales

| Page | Présente | Verdict |
|---|---|---|
| Terms & Conditions | ✅ `/term_conditions/` | ✅ |
| Politique de confidentialité | ❌ Non trouvée | 🔴 CRITIQUE (RGPD) |
| Politique de cookies | ❌ Non trouvée | 🔴 CRITIQUE (RGPD) |
| Mentions légales | ❌ Non trouvées | 🟠 IMPORTANT |
| Politique de remboursement | ❌ Non trouvée | 🟠 IMPORTANT (e-commerce) |

---

## 6. Synthèse fonctionnelle

| Parcours | Statut |
|---|---|
| Découverte du catalogue | ✅ OK |
| Accès à un cours | ✅ OK |
| Achat d'un cours | ⚠️ PARTIEL (checkout existe, /my-account manquant) |
| Accès aux cours achetés | ❌ CASSÉ (/my-account → 404) |
| Inscription en tant qu'instructeur | ✅ Page présente |
| Connexion / mot de passe oublié | ✅ wp-login fonctionnel |
| Candidature freelance (WPJM) | ❌ CASSÉ (aucune page configurée) |
| Pages légales complètes | ❌ INCOMPLET (CGU seule) |
