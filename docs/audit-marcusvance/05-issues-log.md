# 05 — Issues Log — marcusvance.com
**Audit :** 2026-05-11 | **Total issues :** 18

Format : ID | Description | Criticité | Page concernée | Étapes de reproduction | Correction recommandée | Effort

---

## Tableau synthétique

| ID | Description | Criticité | Effort |
|---|---|---|---|
| ISS-01 | XML-RPC actif et fonctionnel en POST | 🔴 CRITIQUE | < 15 min |
| ISS-02 | Site URL WordPress en HTTP | 🔴 CRITIQUE | < 5 min |
| ISS-03 | HSTS absent | 🔴 CRITIQUE | < 30 min |
| ISS-04 | X-Frame-Options absent | 🔴 CRITIQUE | < 30 min |
| ISS-05 | `/my-account/` → 404 | 🔴 CRITIQUE | < 30 min |
| ISS-06 | Politique de confidentialité absente | 🔴 CRITIQUE | 2–4h |
| ISS-07 | readme.html accessible | 🟠 IMPORTANT | < 15 min |
| ISS-08 | Username admin exposé via REST | 🟠 IMPORTANT | < 30 min |
| ISS-09 | X-Content-Type-Options absent | 🟠 IMPORTANT | < 30 min |
| ISS-10 | Referrer-Policy absent | 🟠 IMPORTANT | < 30 min |
| ISS-11 | Permissions-Policy absent | 🟠 IMPORTANT | < 30 min |
| ISS-12 | Description du site vide | 🟠 IMPORTANT | < 5 min |
| ISS-13 | Page `/jobs/` absente (WP Job Manager) | 🟠 IMPORTANT | < 1h |
| ISS-14 | Politique de cookies absente | 🟠 IMPORTANT | 1–2h |
| ISS-15 | `lp_course` author = 0 | 🟡 MINEUR | < 30 min |
| ISS-16 | Commentaires ouverts sur les cours | 🟡 MINEUR | < 5 min |
| ISS-17 | Sitemap expose les slugs utilisateurs | 🟡 MINEUR | < 15 min |
| ISS-18 | Un seul article blog ("Hello world!") | 🟡 MINEUR | 1–2h |

---

## Détail des issues

### ISS-01 — XML-RPC actif et fonctionnel en POST
- **Criticité :** 🔴 CRITIQUE
- **Page concernée :** `https://marcusvance.com/xmlrpc.php`
- **Description :** Le fichier `xmlrpc.php` répond aux requêtes POST et retourne la liste complète des méthodes disponibles. Cela permet des attaques par brute-force des credentials WordPress et des amplifications DDoS via la méthode `system.multicall`.
- **Étapes de reproduction :**
  1. `curl -s -X POST https://marcusvance.com/xmlrpc.php -H "Content-Type: text/xml" -d "<?xml version='1.0'?><methodCall><methodName>system.listMethods</methodName></methodCall>"`
  2. Réponse HTTP 200 avec liste complète des méthodes — confirme XML-RPC actif.
- **Correction :** Ajouter dans `functions.php` ou via plugin "Disable XML-RPC" :
  ```php
  add_filter('xmlrpc_enabled', '__return_false');
  ```
  Ou bloquer au niveau serveur via `.htaccess` :
  ```apache
  <Files xmlrpc.php>
    Order deny,allow
    Deny from all
  </Files>
  ```
- **Effort :** < 15 min

---

### ISS-02 — Site URL WordPress en HTTP
- **Criticité :** 🔴 CRITIQUE
- **Page concernée :** WP Settings → General
- **Description :** La REST API retourne `"url":"http://marcusvance.com"`. Le site est servi en HTTPS par LiteSpeed mais WordPress génère ses URLs internes en HTTP, créant des incohérences et du mixed content potentiel.
- **Étapes de reproduction :**
  1. `curl https://marcusvance.com/wp-json/ | python -m json.tool | grep '"url"'`
  2. Résultat : `"url": "http://marcusvance.com"`
- **Correction :** WP Admin → Réglages → Général → changer "Adresse web de WordPress" ET "Adresse web du site" en `https://marcusvance.com`.
- **Effort :** < 5 min

---

### ISS-03 — HSTS (Strict-Transport-Security) absent
- **Criticité :** 🔴 CRITIQUE
- **Description :** Sans HSTS, un visiteur peut être redirigé vers une connexion HTTP avant d'atteindre le HTTPS (attaque SSL stripping).
- **Étapes de reproduction :** `curl -I https://marcusvance.com | grep -i strict` → aucune ligne.
- **Correction :** Ajouter dans LiteSpeed Cache → Tweaks → Response Header, ou via `.htaccess` :
  ```apache
  Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"
  ```
- **Effort :** < 30 min

---

### ISS-04 — X-Frame-Options absent (Clickjacking)
- **Criticité :** 🔴 CRITIQUE
- **Description :** Sans ce header, le site peut être chargé dans une iframe par n'importe qui, permettant le clickjacking.
- **Correction :** Ajouter `X-Frame-Options: SAMEORIGIN` dans LiteSpeed ou `.htaccess`.
- **Effort :** < 30 min

---

### ISS-05 — Page `/my-account/` manquante (404)
- **Criticité :** 🔴 CRITIQUE
- **Page concernée :** `https://marcusvance.com/my-account/`
- **Description :** La page de profil étudiant LearnPress est absente. Tout étudiant ayant acheté un cours ne peut pas accéder à ses achats.
- **Étapes de reproduction :**
  1. Aller sur `https://marcusvance.com/my-account/` → 404.
- **Correction :**
  1. Créer une nouvelle page WP avec le slug `my-account`
  2. Ajouter le shortcode LearnPress : `[learn_press_profile]`
  3. Publier
  4. Configurer dans LP → Réglages → Pages → Page de profil
- **Effort :** < 30 min

---

### ISS-06 — Politique de confidentialité absente
- **Criticité :** 🔴 CRITIQUE
- **Description :** Obligation légale RGPD / CCPA pour tout site collectant des données personnelles (inscription, achat). Absence = risque légal.
- **Correction :** Créer une page `/privacy-policy/` avec le contenu légal adapté à l'activité.
- **Effort :** 2–4h (rédaction + vérification juridique)

---

### ISS-07 — readme.html accessible publiquement
- **Criticité :** 🟠 IMPORTANT
- **Description :** Le fichier WordPress par défaut est accessible et peut être utilisé pour identifier la version du CMS.
- **Étapes de reproduction :** `curl https://marcusvance.com/readme.html` → 200 + contenu HTML WordPress.
- **Correction :** Bloquer via `.htaccess` :
  ```apache
  <Files readme.html>
    Order deny,allow
    Deny from all
  </Files>
  ```
- **Effort :** < 15 min

---

### ISS-08 — Username admin exposé via REST API
- **Criticité :** 🟠 IMPORTANT
- **Description :** `GET /wp-json/wp/v2/users` retourne `{"id":1,"slug":"adminmarcusvance-com","name":"admin@marcusvance.com"}`. L'identifiant et l'email admin sont publics.
- **Correction :**
  1. Changer le nom d'affichage du compte admin pour ne pas afficher l'email.
  2. Ou désactiver l'endpoint users publiquement via plugin ou `functions.php` :
     ```php
     add_filter('rest_endpoints', function($endpoints) {
       if (isset($endpoints['/wp/v2/users'])) unset($endpoints['/wp/v2/users']);
       return $endpoints;
     });
     ```
- **Effort :** < 30 min

---

### ISS-09, ISS-10, ISS-11 — Headers sécurité manquants
- **Criticité :** 🟠 IMPORTANT
- **Headers :** `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`
- **Correction groupée** (LiteSpeed ou `.htaccess`) :
  ```apache
  Header always set X-Content-Type-Options "nosniff"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
  Header always set Permissions-Policy "geolocation=(), camera=(), microphone=()"
  ```
- **Effort :** < 30 min (toutes trois simultanément)

---

### ISS-12 — Description du site vide
- **Criticité :** 🟠 IMPORTANT
- **Description :** Champ Tagline WordPress vide → meta description absente sur la home, title générique.
- **Correction :** WP Admin → Réglages → Général → Slogan → remplir avec une proposition de valeur courte.
- **Effort :** < 5 min

---

### ISS-13 — Page `/jobs/` absente (WP Job Manager non opérationnel)
- **Criticité :** 🟠 IMPORTANT
- **Description :** WP Job Manager est installé mais aucune page n'est configurée. La fonctionnalité de recrutement est inerte.
- **Correction :** Voir `07-team-setup.md` pour le plan de configuration complet.
- **Effort :** < 1h (configuration)

---

### ISS-14 — Politique de cookies absente
- **Criticité :** 🟠 IMPORTANT
- **Correction :** Créer page + bannière cookies (plugin GDPR compliant ou rédaction manuelle).
- **Effort :** 1–2h

---

### ISS-15 — `lp_course` author = 0
- **Criticité :** 🟡 MINEUR
- **Description :** Tous les cours ont `author: 0` (aucun utilisateur assigné). Peut affecter l'affichage LP et la crédibilité des cours.
- **Correction :** Assigner un auteur lors de la création des cours dans le plugin Centurion (ajouter `'post_author' => X` dans `wp_insert_post`).
- **Effort :** < 30 min (modification plugin)

---

### ISS-16 — Commentaires ouverts sur les cours
- **Criticité :** 🟡 MINEUR
- **Description :** `comment_status: "open"` sur les lp_course. Spam potentiel.
- **Correction :** WP Admin → Réglages → Discussion → désactiver les commentaires par défaut, ou dans le plugin Centurion : `'comment_status' => 'closed'` dans `wp_insert_post`.
- **Effort :** < 5 min

---

### ISS-17 — Sitemap expose les slugs utilisateurs
- **Criticité :** 🟡 MINEUR
- **Description :** `wp-sitemap-users-1.xml` est inclus dans le sitemap principal, exposant les slugs d'auteurs.
- **Correction :** Exclure les users du sitemap via `functions.php` :
  ```php
  add_filter('wp_sitemaps_add_provider', function($provider, $name) {
    if ($name === 'users') return false;
    return $provider;
  }, 10, 2);
  ```
- **Effort :** < 15 min

---

### ISS-18 — Un seul article de blog ("Hello world!")
- **Criticité :** 🟡 MINEUR
- **Description :** Contenu par défaut WordPress jamais supprimé. Nuit à la crédibilité.
- **Correction :** Supprimer l'article ou le remplacer par un vrai article de lancement.
- **Effort :** < 5 min (suppression) | 1–2h (article de remplacement)
