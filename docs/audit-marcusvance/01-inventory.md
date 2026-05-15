# 01 — Inventaire complet — marcusvance.com
**Méthode :** REST API publique + tests HTTP directs. Aucun accès SSH/FTP/WP-Admin disponible lors de cet audit.

---

## 1. Environnement serveur

| Champ | Valeur | Source |
|---|---|---|
| URL du site (WP Settings) | `http://marcusvance.com` ⚠️ HTTP | REST API root `url` field |
| Nom du site | marcusvance.com | REST API `name` |
| Description | *(vide)* | REST API `description` |
| Hébergeur | Hostinger | Headers: `platform: hostinger`, `panel: hpanel` |
| Serveur web | LiteSpeed | Header `Server: LiteSpeed` |
| PHP | **8.3.30** | Header `X-Powered-By: PHP/8.3.30` |
| MySQL | ⚠️ ZONE D'OMBRE — non accessible sans SSH | — |
| WordPress version | ⚠️ ZONE D'OMBRE — supprimée du REST root | — |
| GMT offset | 0 (UTC) | REST API `gmt_offset` |
| Timezone | *(vide)* | REST API `timezone_string` |
| SSL | Let's Encrypt `R13` | HTTP handshake |
| SSL valide du | 2026-05-08 | Certificat |
| SSL valide jusqu'au | **2026-08-06** | Certificat |
| Certificat CN | `marcusvance.com` | Certificat |
| Cache | LiteSpeed Cache (actif, `X-LiteSpeed-Cache: hit`) | Response headers |

---

## 2. Accès disponibles (constatés)

| Accès | Statut | Notes |
|---|---|---|
| WP Admin (`/wp-admin/`) | 302 → `/wp-login.php` | Accessible, redirige vers login |
| WP Login (`/wp-login.php`) | 200 | Page de connexion active |
| REST API (`/wp-json/`) | 200 | Publique, namespaces visibles |
| SSH/SFTP | ⚠️ ZONE D'OMBRE | Non testé, Hostinger Business inclut SSH |
| Base de données directe | ⚠️ ZONE D'OMBRE | Accessible via phpMyAdmin Hostinger |
| Panneau hébergeur | ⚠️ ZONE D'OMBRE | hPanel Hostinger |
| DNS/Registrar | ⚠️ ZONE D'OMBRE | Probablement Hostinger Domains |

---

## 3. Plugins actifs (identifiés via namespaces REST)

| Plugin | Namespace REST | Type |
|---|---|---|
| WordPress Core REST | `wp/v2` | Core |
| LearnPress LMS | `learnpress/v1`, `lp/fe/v1` | Premium LMS |
| LP Notifications | `lp/notifications/v1`, `learnpress/notifications/v1` | LP Add-on |
| LP Coupon | `learnpress-coupon/v1/admin+frontend` | LP Add-on |
| LP Package/Bundle | `learnpress-package/v1/admin+frontend` | LP Add-on |
| LP Certificate | `lp/certificate/admin/v1` | LP Add-on |
| LP Content Drip | `lp/content-drip/v1` | LP Add-on |
| LP Gradebook | `lp-gradebook` | LP Add-on |
| LP Zoom | `lp/zoom/v1` | LP Add-on |
| LP Google | `lp/google/v1` | LP Add-on |
| Centurion LP Bridge | `centurion/v1` | Custom (interne) |
| LiteSpeed Cache | `litespeed/v1`, `litespeed/v3` | Gratuit/Premium |
| WP Job Manager | `wpjm-internal/v1` | Gratuit/Premium |
| WP Abilities | `wp-abilities/v1` | Inconnu |
| MCP | `mcp` | Inconnu |
| Hostinger Easy Onboarding | `hostinger-easy-onboarding/v1` | Hostinger |
| Hostinger AI Assistant | `hostinger-ai-assistant/v1` | Hostinger |
| Hostinger AI Plugin | `hostinger-ai-plugin/v1` | Hostinger |
| Hostinger Amplitude | `hostinger-amplitude/v1` | Hostinger |
| Hostinger Reach | `hostinger-reach/v1` | Hostinger |
| Hostinger Tools | `hostinger-tools-plugin/v1` | Hostinger |
| Hostinger Core | `hostinger/v1` | Hostinger |

> ⚠️ ZONE D'OMBRE : Versions exactes, statut actif/inactif, date de dernière mise à jour non accessibles sans accès WP Admin. Les plugins inactifs n'enregistrent généralement pas leurs namespaces REST.

---

## 4. Thème

| Champ | Valeur | Source |
|---|---|---|
| Thème actif | ⚠️ ZONE D'OMBRE — non exposé via REST publique | — |
| Indice | Pas de référence à `/wp-content/themes/` identifiable sans admin | — |

---

## 5. Contenu

| Type | Quantité | Notes |
|---|---|---|
| Pages publiées | 9 | Voir liste ci-dessous |
| Posts (articles de blog) | 1 | "Hello world!" — 2026-05-09 |
| Médias | 304 | Images, fichiers uploadés |
| Cours LearnPress (`lp_course`) | **50** publiés | En cours de migration (982 total) |
| Job listings (WP Job Manager) | **0** | Plugin installé mais vide |
| Utilisateurs exposés via REST | 1 | `admin@marcusvance.com` (ID:1) |

### Pages publiées

| Slug | Titre | Statut |
|---|---|---|
| `collections` | Collections | Publié |
| `packages` | Packages | Publié |
| `term_conditions` | Terms and Conditions | Publié |
| `become_a_teacher` | Become an Instructor | Publié |
| `instructor` | Instructor | Publié |
| `instructors` | Instructors | Publié |
| `courses` | Courses | Publié |
| `lp-profile` | Profile | Publié |
| `lp-checkout` | Checkout | Publié |

**Pages manquantes :**
- `/my-account/` → 404 (espace étudiant LearnPress)
- `/shop/` → 404 (boutique e-commerce)
- `/jobs/` → 404 (WP Job Manager)
- Home page → non listée comme page (posts page?)
- Contact → absente
- À propos → absente
- Politique de confidentialité → absente
- Politique de cookies → absente

---

## 6. WP Job Manager — état détaillé

| Élément | État |
|---|---|
| Plugin installé | ✅ Oui (namespace `wpjm-internal/v1` actif) |
| CPT `job_listing` enregistré | ✅ Oui (`/wp/v2/job-listings` présent) |
| Taxonomie `job_type` enregistrée | ✅ Oui (`/wp/v2/job-types` présent) |
| Nombre d'annonces publiées | **0** |
| Page listant les annonces | ❌ Absente (tous les slugs testés → 404) |
| Page de soumission candidature | ❌ Absente |
| Configuration des catégories | ⚠️ ZONE D'OMBRE (non testable sans admin) |
| Add-ons actifs | ⚠️ ZONE D'OMBRE (wpjm-promoted-jobs visible dans routes) |

---

## 7. Sitemap et SEO technique

| Élément | URL | Statut |
|---|---|---|
| robots.txt | `/robots.txt` | ✅ 200 |
| Sitemap principal | `/sitemap.xml` | 301 → `/wp-sitemap.xml` |
| wp-sitemap.xml | `/wp-sitemap.xml` | ✅ 200 |
| sitemap_index.xml (yoast) | `/sitemap_index.xml` | ❌ 404 |
| Pages dans sitemap | 10 URLs | ✅ |
| lp_course dans sitemap | Oui (`wp-sitemap-posts-lp_course-1.xml`) | ✅ |

**robots.txt contenu :**
```
User-agent: *
Disallow: /wp-admin/
Allow: /wp-admin/admin-ajax.php
Sitemap: https://marcusvance.com/wp-sitemap.xml
```

---

## 8. Options autoloaded / Base de données

⚠️ ZONE D'OMBRE totale — aucun accès sans SSH ou phpMyAdmin. Non testable via REST publique.
