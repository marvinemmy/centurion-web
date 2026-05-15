# 00 — Executive Summary — Audit marcusvance.com
**Date d'audit :** 2026-05-11  
**Auditeur :** Claude Code (lecture seule — aucune modification apportée)  
**Sources :** Tests HTTP en direct, REST API publique WP, inspection des headers, crawl des endpoints

---

## État général : ⚠️ Site partiellement opérationnel — fondations solides, configuration incomplète

Le socle technique est sain (PHP 8.3, LiteSpeed, SSL valide, LearnPress fonctionnel, migration de cours en cours). Mais plusieurs points bloquants empêchent l'opération à plein régime : 2 failles de sécurité exploitables immédiatement, 2 pages essentielles manquantes (compte utilisateur, shop), et WP Job Manager installé mais 100 % inerte.

---

## Top 5 risques critiques

| # | Risque | Criticité | Impact |
|---|---|---|---|
| R1 | **XML-RPC actif et fonctionnel** — `xmlrpc.php` répond aux POST (listMethods confirmé). Vecteur de brute-force et DDoS amplification en production. | 🔴 CRITIQUE | Compromission compte admin possible |
| R2 | **Site URL WordPress en HTTP** — `http://marcusvance.com` dans les settings. Toutes les URLs internes générées sont HTTP, risque de mixed content sur un site servi en HTTPS. | 🔴 CRITIQUE | SEO pénalisé, liens brisés potentiels, sécurité dégradée |
| R3 | **Headers de sécurité quasi absents** — Aucun HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy. Seul CSP minimal présent (`upgrade-insecure-requests`). | 🔴 CRITIQUE | Clickjacking, MIME sniffing, leaks d'information |
| R4 | **readme.html accessible publiquement** — Fichier WordPress par défaut exposant la version du core. Facilite le ciblage de vulnérabilités connues. | 🟠 IMPORTANT | Fingerprinting WordPress |
| R5 | **Username admin exposé via REST API** — `GET /wp-json/wp/v2/users` retourne `admin@marcusvance.com` (slug + email comme nom). Première moitié des credentials de login offerte. | 🟠 IMPORTANT | Brute-force facilité |

---

## Top 5 quick wins (< 2h chacun)

| # | Action | Gain |
|---|---|---|
| QW1 | Désactiver XML-RPC via plugin (Disable XML-RPC) ou règle .htaccess | Supprime R1 immédiatement |
| QW2 | Corriger Site URL → `https://marcusvance.com` dans WP Settings → General | Supprime R2, améliore SEO |
| QW3 | Ajouter headers sécurité via LiteSpeed cache config ou plugin Headers & Cookies | Supprime R3 |
| QW4 | Bloquer `readme.html` via règle .htaccess ou renommer le fichier | Supprime R4 |
| QW5 | Créer page `/my-account/` avec shortcode LP et page WP Job Manager `/jobs/` | Débloque UX utilisateur et recrutement |

---

## Ce qui fonctionne bien

1. **SSL valide** — Let's Encrypt, valide jusqu'au 2026-08-06, auto-renouvellement Hostinger.
2. **LiteSpeed Cache actif** — Réponses servies depuis le cache (`X-LiteSpeed-Cache: hit`), performance de base bonne.
3. **PHP 8.3.30** — Version courante et maintenue.
4. **LearnPress + Centurion plugin v9.0** — LP opérationnel, ping OK, tables confirmées, 50 cours publiés.
5. **Fichiers sensibles protégés** — `debug.log` (403), `.env` (connexion refusée) correctement bloqués. `wp-config.php` retourne 200 mais corps vide (PHP s'exécute sans afficher le fichier).

## Ce qui fonctionne mais doit être amélioré

1. **robots.txt** — Correct, mais le sitemap pointe vers `wp-sitemap.xml` natif (pas de plugin SEO dédié configuré comme Yoast/RankMath pour des sitemaps enrichis).
2. **Courses page** — 50 cours visibles, mais `_lp_price`, `_lp_duration`, `_lp_level` ne sont pas exposés dans la REST API publique (meta non inclus dans la réponse publique).
3. **LiteSpeed CSP** — Seul `upgrade-insecure-requests` configuré. Un vrai CSP doit être défini.
4. **WP Job Manager** — Plugin installé, CPT et taxonomies enregistrés, mais aucune page créée, aucune annonce, aucune configuration.
5. **lp_course author** — Tous les cours ont `author: 0` (aucun auteur assigné), ce qui peut affecter l'affichage et le SEO.

## Ce qui est cassé ou critique

1. **`/my-account/` → 404** — La page compte utilisateur LearnPress n'existe pas. Les étudiants ne peuvent pas accéder à leur espace, gérer leurs cours ou voir leur progression.
2. **`/shop/` → 404** — Pas de page shop WooCommerce (ou WooCommerce non configuré pour la vente directe).
3. **XML-RPC exploitable** — POST `xmlrpc.php` retourne `system.listMethods`. Actif en production.
4. **Site URL HTTP** — WordPress déclare son URL comme `http://` dans l'API REST (`"url":"http://marcusvance.com"`). Incohérence avec le HTTPS servi.
5. **Description du site vide** — Champ "Tagline" vide dans WP Settings → General. Impact SEO immédiat sur la home page (meta description absente).

---

## 3 actions prioritaires à lancer immédiatement

1. **Désactiver XML-RPC** — Via `functions.php` ou plugin dédié. Risque actif exploitable maintenant.
2. **Corriger le Site URL** (HTTP → HTTPS) + ajouter les security headers manquants — Deux réglages en 15 min, impact SEO et sécurité.
3. **Créer la page `/my-account/`** avec le shortcode LearnPress approprié — Sans elle, aucun étudiant ne peut accéder à ses cours achetés.
