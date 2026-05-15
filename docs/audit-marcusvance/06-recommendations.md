# 06 — Plan d'action priorisé — marcusvance.com
**Date :** 2026-05-11

---

## Horizon 1 — Immédiat (< 48h)

Ces actions sont critiques, rapides, et ne nécessitent aucune décision de design ou de stratégie.

| # | Action | Référence | Effort | Qui |
|---|---|---|---|---|
| H1-1 | **Corriger Site URL** → `https://marcusvance.com` dans WP Settings → General | ISS-02 | 5 min | Marcus ou agent |
| H1-2 | **Désactiver XML-RPC** via `functions.php` ou plugin "Disable XML-RPC" | ISS-01 | 15 min | Agent CTO |
| H1-3 | **Créer page `/my-account/`** avec shortcode `[learn_press_profile]` + configurer dans LP Réglages | ISS-05 | 30 min | Agent CTO |
| H1-4 | **Bloquer `readme.html`** via règle `.htaccess` | ISS-07 | 15 min | Agent CTO |
| H1-5 | **Ajouter security headers** (HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy) via LiteSpeed ou `.htaccess` | ISS-03/04/09/10 | 30 min | Agent CTO |
| H1-6 | **Masquer le username admin** dans le profil WP (changer le nom d'affichage) | ISS-08 | 5 min | Marcus |
| H1-7 | **Remplir la tagline** du site (Réglages → Général → Slogan) | ISS-12 | 5 min | Marcus |
| H1-8 | **Supprimer "Hello world!"** ou le remplacer | ISS-18 | 5 min | Agent |

**Résultat attendu :** Élimination de 3 failles de sécurité critiques, déblocage du parcours étudiant post-achat, site URL cohérent.

---

## Horizon 2 — Court terme (2 semaines)

Ces actions nécessitent plus de travail ou des décisions de fond.

| # | Action | Référence | Effort | Qui |
|---|---|---|---|---|
| H2-1 | **Créer page Politique de confidentialité** (`/privacy-policy/`) — RGPD obligatoire | ISS-06 | 2–4h | Marcus + rédacteur |
| H2-2 | **Créer page Politique de cookies** + bannière RGPD | ISS-14 | 1–2h | Agent + plugin |
| H2-3 | **Configurer WP Job Manager** : créer pages `/jobs/` et `/submit-job/`, définir catégories et types | ISS-13 | 2–4h | Agent CTO |
| H2-4 | **Exclure users du sitemap** et vérifier sitemap dans Google Search Console | ISS-17 | 15 min | Agent |
| H2-5 | **Désactiver commentaires** sur les cours | ISS-16 | 5 min | Agent |
| H2-6 | **Test PageSpeed** et optimisation images (formats WebP, dimensions, lazy load) | 02-tech | 2–4h | Agent |
| H2-7 | **Configurer Google Analytics 4** + Google Search Console + vérification propriété | 03-func | 1–2h | Agent |
| H2-8 | **Assigner un auteur** aux cours (modifier le plugin Centurion pour passer `post_author`) | ISS-15 | 30 min | Agent CTO |
| H2-9 | **Créer page Contact** | 03-func | 1h | Agent |
| H2-10 | **Test navigateur complet** : responsive 320/768/1440, JS console, formulaires, emails transactionnels | 04-design | 2h | Agent |

---

## Horizon 3 — Moyen terme (1–3 mois)

Ces actions constituent les fondations opérationnelles et marketing du site.

| # | Action | Effort | Qui |
|---|---|---|---|
| H3-1 | **Migration complète des 982 cours** (en cours, ETA ~May 27 avec pg_cron actif) | Automatique | pg_cron + Centurion |
| H3-2 | **Stratégie de contenu blog** : au moins 1 article/semaine aligné sur les cours proposés | En cours | Agents contenu |
| H3-3 | **Workflow WP Job Manager complet** : workflow recrutement, custom fields, emails, statuts | 1–2 jours | Agent CTO |
| H3-4 | **Audit accessibilité WCAG AA** : contrastes, alt texts, navigation clavier | 1 jour | Agent |
| H3-5 | **Mise en place environnement staging** sur Hostinger (éviter les modifications directement en prod) | 2–4h | Marcus + Hostinger |
| H3-6 | **Installer et configurer plugin SEO** (Yoast ou RankMath) pour enrichir le sitemap et les metas | 2–4h | Agent |
| H3-7 | **Configurer les emails transactionnels** LearnPress (confirmation, accès cours, facture) | 2–4h | Agent |
| H3-8 | **Audit performance complet** : PageSpeed, LCP/CLS/INP, optimisation CSS/JS | 1 jour | Agent |
| H3-9 | **Monitoring automatisé** : uptime, erreurs PHP, alertes performance | 2–4h | Agent |
| H3-10 | **Plan de sauvegarde documenté et testé** : backup WP + DB, restauration vérifiée | 2h | Agent |
