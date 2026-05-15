# Checklist de déploiement — marcusvance.com

**Dernière mise à jour :** 11 mai 2026  
**Statut global :** À compléter avant le 6 juillet 2026 (expiration realbizcourses.com)

---

## Comment utiliser cette checklist

Coche chaque item après vérification réelle. Ne marque pas "fait" si ce n'est pas testé. Chaque section a une priorité (🔴 Critique / 🟡 Important / 🟢 Optionnel lancement).

---

## PHASE A — Hébergement & Domaine

### A1. DNS & domaine
- [ ] 🔴 Domaine `marcusvance.com` pointe vers Hostinger (A record vérifié)
- [ ] 🔴 SSL/TLS actif (HTTPS forcé, pas de mixed content)
- [ ] 🔴 Redirection www → non-www (ou l'inverse, cohérent)
- [ ] 🟡 Email `contact@marcusvance.com` fonctionnel (test envoi + réception)
- [ ] 🟡 Email `support@marcusvance.com` fonctionnel
- [ ] 🟡 Email `legal@marcusvance.com` fonctionnel
- [ ] 🟡 Email `privacy@marcusvance.com` fonctionnel
- [ ] 🟡 SPF, DKIM, DMARC configurés (éviter les spams)

### A2. WordPress installation
- [ ] 🔴 WordPress 6.x installé et à jour
- [ ] 🔴 PHP 8.2+ (vérifier dans Outils > Santé du site)
- [ ] 🔴 MySQL 8.0+ ou MariaDB 10.6+
- [ ] 🟡 `wp-config.php` : `WP_DEBUG` désactivé en production
- [ ] 🟡 `wp-config.php` : clés de sécurité régénérées
- [ ] 🟡 Préfixe de table personnalisé (pas `wp_`)

---

## PHASE B — Thème & Identité visuelle

### B1. Thème Neve
- [ ] 🔴 Neve (free) installé et activé
- [ ] 🔴 Neve Pro désactivé (pas nécessaire au lancement)
- [ ] 🟡 Logo `marcusvance.com` uploadé dans Apparence > Personnaliser > Logo
- [ ] 🟡 Favicon uploadé (32x32px et 192x192px)
- [ ] 🔴 Couleurs configurées selon charte :
  - Navy Nuit `#0F1729` — couleur principale
  - Orange Feu `#FF5A1F` — accent/CTA
  - Emerald `#10B981` — succès
  - Amber `#F59E0B` — avertissement
- [ ] 🔴 Typographie : Inter (Google Fonts) pour titres ET corps
- [ ] 🟡 CSS personnalisé ajouté (variables custom properties + styles spécifiques)
- [ ] 🟡 Header sticky configuré (72px, fond Navy)
- [ ] 🟡 Footer 4 colonnes configuré

### B2. Structure de navigation
- [ ] 🔴 Menu principal créé avec 6 entrées :
  - Accueil (`/`)
  - Formations (`/formations/`)
  - Blog (`/blog/`)
  - À propos (`/about/`)
  - [Login] (`/my-account/`)
  - CTA "Commencer" → `/formations/`
- [ ] 🟡 Mega-menu formations avec 6 catégories
- [ ] 🟡 Menu footer créé (liens légaux + navigation secondaire)

---

## PHASE C — Plugins essentiels

### C1. LMS & boutique
- [ ] 🔴 **LearnPress 4.x** installé et activé
- [ ] 🔴 **WooCommerce** installé et configuré
- [ ] 🔴 WooCommerce : devise USD configurée
- [ ] 🟡 WooCommerce : EUR ajouté (si ventes UE)
- [ ] 🔴 **Stripe** connecté (clés API live ajoutées)
- [ ] 🔴 **PayPal** connecté (sandbox testé → live activé)
- [ ] 🟡 **WooCommerce PDF Invoices** pour facturation automatique

### C2. SEO & Analytics
- [ ] 🔴 **Rank Math SEO** (ou Yoast) installé
- [ ] 🔴 Google Analytics 4 connecté (GA4 property ID ajouté)
- [ ] 🔴 **Google Consent Mode v2** configuré (obligatoire UE)
- [ ] 🟡 Google Search Console : site vérifié + sitemap soumis (`/sitemap_xml`)
- [ ] 🟡 Bing Webmaster Tools : site vérifié

### C3. Performance & Sécurité
- [ ] 🔴 **WP Rocket** ou **LiteSpeed Cache** installé
- [ ] 🔴 Images optimisées (format WebP activé)
- [ ] 🔴 **Wordfence** ou **Solid Security** installé
- [ ] 🟡 Sauvegardes automatiques configurées (quotidiennes)
- [ ] 🟡 **UpdraftPlus** connecté à Google Drive ou S3

### C4. Emails & Formulaires
- [ ] 🔴 **WP Mail SMTP** configuré (SMTP Hostinger ou SendGrid)
- [ ] 🟡 **Fluent Forms** ou **WPForms** installé
- [ ] 🟡 Formulaire de contact sur `/contact/` opérationnel
- [ ] 🟡 Test email de confirmation de commande (vérifier réception)

### C5. Cookies & RGPD
- [ ] 🔴 Plugin de bandeau cookies installé (**CookieYes**, **Complianz** ou équivalent)
- [ ] 🔴 Bandeau affiché au premier chargement
- [ ] 🔴 Catégories cookies configurées (nécessaires / analytics / marketing)
- [ ] 🔴 Lien "Gérer les cookies" dans le footer
- [ ] 🟡 Opt-out Google Analytics fonctionnel

### C6. Plugin Centurion
- [ ] 🔴 **centurion-lp-bridge** uploadé (version 10.0.0 avec PUC)
- [ ] 🔴 Constants ajoutées dans `wp-config.php` :
  ```php
  define('CENTURION_GITHUB_TOKEN', 'ghp_...');
  define('TELEGRAM_BOT_TOKEN', '...');
  define('TELEGRAM_CHAT_ID', '...');
  ```
- [ ] 🔴 Repo GitHub `centurion-lp-bridge` créé (privé)
- [ ] 🔴 `CENTURION-OWNER` remplacé par le vrai username GitHub dans le plugin
- [ ] 🟡 Premier tag `v10.0.0` créé sur GitHub → release ZIP générée

---

## PHASE D — Pages du site

### D1. Pages obligatoires
- [ ] 🔴 Page **Accueil** (`/`) créée et publiée
- [ ] 🔴 Page **Formations** (`/formations/`) créée
- [ ] 🔴 Page **Blog** (`/blog/`) configurée
- [ ] 🔴 Page **À propos** (`/about/`) créée
- [ ] 🔴 Page **Contact** (`/contact/`) créée
- [ ] 🔴 Page **Mon compte** (`/my-account/`) créée (WooCommerce)
- [ ] 🔴 Page **Panier** (`/cart/`) créée (WooCommerce)
- [ ] 🔴 Page **Commande** (`/checkout/`) créée (WooCommerce)

### D2. Pages légales (copier-coller depuis docs/website-buildup/07-pages-legales/)
- [ ] 🔴 **Mentions légales** (`/mentions-legales/`) — renseigner EIN
- [ ] 🔴 **CGV** (`/conditions-generales-de-vente/`) publiée
- [ ] 🔴 **CGU** (`/conditions-generales-dutilisation/`) publiée
- [ ] 🔴 **Politique de confidentialité** (`/politique-de-confidentialite/`) publiée
- [ ] 🔴 **Politique de cookies** (`/politique-de-cookies/`) publiée
- [ ] 🔴 **Politique de remboursement** (`/politique-de-remboursement/`) publiée
- [ ] 🟡 EIN (Employer Identification Number) renseigné dans mentions légales

### D3. Catégories formations
- [ ] 🔴 Catégorie **Business** créée (`/formations/business/`)
- [ ] 🔴 Catégorie **Marketing Digital** créée (`/formations/marketing-digital/`)
- [ ] 🔴 Catégorie **Content Marketing** créée (`/formations/content-marketing/`)
- [ ] 🔴 Catégorie **Sales & Closing** créée (`/formations/sales/`)
- [ ] 🔴 Catégorie **Funnels** créée (`/formations/funnels/`)
- [ ] 🔴 Catégorie **Mindset** créée (`/formations/mindset/`)

---

## PHASE E — Contenu SEO

### E1. Articles de blog (10 articles à publier)
- [ ] 🟡 Article 1 : Démarrer un business en ligne (publié)
- [ ] 🟡 Article 2 : Stratégies marketing digital (publié)
- [ ] 🟡 Article 3 : Créer un tunnel de vente (publié)
- [ ] 🟡 Article 4 : Guide copywriting débutant (publié)
- [ ] 🟡 Article 5 : Techniques de closing (publié)
- [ ] 🟡 Article 6 : Mindset entrepreneur (publié)
- [ ] 🟡 Article 7 : Lancer une boutique e-commerce (publié)
- [ ] 🟡 Article 8 : ChatGPT pour entrepreneurs (publié)
- [ ] 🟡 Article 9 : Créer du contenu réseaux sociaux (publié)
- [ ] 🟡 Article 10 : Fixer le prix d'une formation en ligne (publié)

### E2. SEO technique
- [ ] 🔴 Balise `<title>` configurée sur toutes les pages (format : "Titre | Marcus Vance")
- [ ] 🔴 Meta descriptions sur toutes les pages (150-160 caractères)
- [ ] 🔴 Sitemap XML généré et soumis à Google Search Console
- [ ] 🔴 Fichier `robots.txt` vérifié (pas de blocage accidentel)
- [ ] 🟡 Données structurées Schema.org sur les pages formations (Product, Course)
- [ ] 🟡 Open Graph (OG tags) configuré sur toutes les pages

---

## PHASE F — Migration des cours

### F1. Migration automatique (pg_cron)
- [ ] 🔴 Supabase Edge Function `migrate-courses` active
- [ ] 🔴 pg_cron opérationnel (toutes les 2h, 5 cours/batch)
- [ ] 🟡 Dashboard de suivi migration consulté quotidiennement
- [ ] 🔴 Migration complète avant le **6 juillet 2026** (deadline realbizcourses.com)
- [ ] 🔴 Vérification échantillon aléatoire (10 cours) : titres, descriptions, prix, accès OK

### F2. Post-migration
- [ ] 🟡 URLs des anciennes formations redirigées (301) si applicable
- [ ] 🟡 Images des cours migrées et optimisées
- [ ] 🟡 Test d'achat complet sur 3 formations (panier → paiement → accès)

---

## PHASE G — Tests pré-lancement

### G1. Tests fonctionnels
- [ ] 🔴 Création de compte : inscription → email de bienvenue reçu
- [ ] 🔴 Connexion / déconnexion fonctionnelle
- [ ] 🔴 Achat formation : panier → checkout → paiement → accès immédiat
- [ ] 🔴 Test paiement Stripe (mode test puis live)
- [ ] 🔴 Test paiement PayPal (mode sandbox puis live)
- [ ] 🔴 Email de confirmation de commande reçu après achat
- [ ] 🔴 Lecteur vidéo fonctionnel sur 3 formations test
- [ ] 🔴 Téléchargement PDF fonctionnel si applicable
- [ ] 🔴 Demande de remboursement : email envoyé à support@marcusvance.com

### G2. Tests UX & responsive
- [ ] 🔴 Site testé sur mobile (iPhone, Android)
- [ ] 🔴 Site testé sur tablette
- [ ] 🔴 Site testé sur desktop (Chrome, Firefox, Edge)
- [ ] 🟡 PageSpeed Insights ≥ 85/100 mobile, ≥ 90/100 desktop
- [ ] 🟡 Core Web Vitals : LCP < 2.5s, FID < 100ms, CLS < 0.1

### G3. Tests sécurité
- [ ] 🔴 Accès `/wp-admin/` sans identifiants → redirigé vers login
- [ ] 🔴 Tentative d'accès à une formation non achetée → accès refusé
- [ ] 🔴 Formulaires de contact : test anti-spam (Captcha ou Honeypot)
- [ ] 🟡 Scan Wordfence passé sans vulnérabilité critique

---

## PHASE H — Lancement

### H1. Checklist finale pré-lancement
- [ ] 🔴 Mode maintenance désactivé
- [ ] 🔴 Google Analytics confirme réception de données (temps réel)
- [ ] 🔴 Facebook Pixel actif (si Meta Ads prévu)
- [ ] 🔴 Google Ads tag actif (si Google Ads prévu)
- [ ] 🔴 Bandeau cookies fonctionnel sur mobile et desktop
- [ ] 🔴 Toutes les pages légales accessibles depuis le footer
- [ ] 🔴 Liens footer vérifiés (aucun lien cassé)
- [ ] 🟡 Politique de confidentialité mentionnée dans le footer du site ET dans les emails

### H2. Annonces lancement
- [ ] 🟢 Publication LinkedIn annonçant le lancement
- [ ] 🟢 Notification Telegram envoyée à l'équipe
- [ ] 🟢 Email base de contacts (si liste existante)

---

## PHASE I — Post-lancement (J+7)

- [ ] 🔴 Google Search Console : pas d'erreurs d'indexation critiques
- [ ] 🟡 Google Analytics : sessions, taux de rebond, conversions tracés
- [ ] 🟡 Monitoring uptime actif (UptimeRobot gratuit ou équivalent)
- [ ] 🟡 Première sauvegarde complète post-lancement vérifiée
- [ ] 🟢 Premier article de blog publié (si pas encore fait)
- [ ] 🟢 Planning éditorial (3 articles/semaine) planifié sur 4 semaines

---

## Récapitulatif priorités

| Priorité | Nombre d'items | Signification |
|---|---|---|
| 🔴 Critique | ~60 | Bloquant — le site ne peut pas fonctionner sans |
| 🟡 Important | ~30 | À faire dans les 7 jours post-lancement |
| 🟢 Optionnel | ~8 | Nice-to-have, peut attendre |

---

## Responsables par section

| Section | Responsable | Outil |
|---|---|---|
| A — Hébergement | Marcus | Hostinger panel |
| B — Thème | Marcus / Agent | WordPress Customizer |
| C — Plugins | Marcus | WordPress admin |
| D — Pages | Marcus / Agent | WordPress + docs legales |
| E — SEO Content | Agent | WordPress éditeur |
| F — Migration cours | Agent Supabase | pg_cron automatique |
| G — Tests | Marcus | Manuel + PageSpeed |
| H — Lancement | Marcus | Manuel |
| I — Post-lancement | Marcus | GA4 + Search Console |

---

## Deadline critique : 6 juillet 2026

**realbizcourses.com expire le 6 juillet 2026.** Tous les cours doivent être migrés et accessibles sur marcusvance.com avant cette date. La migration automatique fonctionne à raison de 5 cours/2h — soit ~60 cours/jour. À 982 cours total, la migration complète prend environ 16 jours. **Ne pas arrêter le serveur Supabase pendant cette période.**
