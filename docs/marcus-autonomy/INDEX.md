# Marcus Autonomy — Index général

**Objectif :** Te permettre de reproduire, continuer et déléguer tout le travail réalisé par l'équipe d'agents IA, sans dépendre d'une conversation spécifique ou d'un agent particulier.

**Dernière mise à jour :** 11 mai 2026

---

## Principe

Chaque SOP (Standard Operating Procedure) dans ce dossier décrit **exactement** comment un travail a été fait, pourquoi, et comment le refaire ou le continuer. Si tu suis une SOP pas à pas, tu obtiens le même résultat que l'agent.

---

## SOPs disponibles

| # | Fichier | Sujet | Statut |
|---|---|---|---|
| 01 | [sop-plugin-auto-update.md](sop-plugin-auto-update.md) | Mise à jour automatique du plugin centurion-lp-bridge | ✅ Prêt |
| 02 | [sop-migration-cours.md](sop-migration-cours.md) | Migration des 982 cours realbizcourses → marcusvance.com | ✅ Prêt |
| 03 | [sop-site-buildup.md](sop-site-buildup.md) | Construction complète de marcusvance.com | ✅ Prêt |
| 04 | [sop-pages-legales.md](sop-pages-legales.md) | Pages légales : création, mise à jour, conformité | ✅ Prêt |
| 05 | [sop-blog-seo.md](sop-blog-seo.md) | Stratégie blog et production d'articles SEO | ✅ Prêt |
| 06 | [sop-google-ads.md](sop-google-ads.md) | Google Ads + GA4 : lancement et gestion autonome | ✅ Prêt |
| 00 | [sop-template.md](sop-template.md) | Template pour créer une nouvelle SOP | ✅ Prêt |

---

## Checklist d'autonomie

Avant de déléguer un travail à un agent ou à quelqu'un d'autre, vérifie :

- [ ] La SOP correspondante existe dans ce dossier
- [ ] La SOP contient les accès nécessaires (quelles clés, quels comptes)
- [ ] La SOP a été testée (tu l'as lue et elle a du sens)
- [ ] Le résultat attendu est clairement décrit
- [ ] Les erreurs connues et leurs solutions sont documentées

---

## Architecture des systèmes

```
marcusvance.com (WordPress + LearnPress + WooCommerce)
    ↓ hébergé sur
Hostinger (Kaunas, Lituanie)
    ↓ plugin géré par
centurion-lp-bridge v10.0.0
    ↓ mis à jour automatiquement via
GitHub releases (repo privé) + Plugin Update Checker v5
    ↓ piloté par
Supabase (Edge Functions + pg_cron)
    ↓ commande la migration depuis
realbizcourses.com (expire 06/07/2026)
    ↓ notifications via
Telegram Bot (token dans wp-config.php)
```

---

## Accès critiques (à ne jamais partager publiquement)

| Accès | Où le trouver | Utilisé par |
|---|---|---|
| WordPress admin | marcusvance.com/wp-admin | Toi + agents via WP-CLI |
| Hostinger panel | hPanel | Toi uniquement |
| Supabase dashboard | app.supabase.com | Agents + toi |
| GitHub repo centurion | github.com/[ton-username]/centurion-lp-bridge | Agents + CI/CD |
| Stripe live keys | dashboard.stripe.com | WooCommerce |
| PayPal live | developer.paypal.com | WooCommerce |
| GA4 property | analytics.google.com | Agents + toi |
| Telegram bot token | wp-config.php | centurion-lp-bridge |
| Google Drive cours | drive.google.com/drive/folders/1EX3dIyYMQJqfgDNxyMa7dDNTD1YqPoO_ | Agents (source vérité cours) |

---

## Comment utiliser ce dossier

1. **Tu veux refaire quelque chose** → Trouve la SOP correspondante → Suis-la
2. **Tu veux déléguer à un agent** → Donne-lui la SOP en contexte + les accès nécessaires
3. **Tu veux documenter un nouveau travail** → Copie `sop-template.md` → Remplis-le → Ajoute à l'INDEX
4. **Quelque chose a changé** → Mets à jour la SOP concernée + la date de mise à jour

---

## Audit d'autonomie

**Score actuel : 6/10**

| Domaine | Score | Manque |
|---|---|---|
| Plugin WordPress | 9/10 | Créer le repo GitHub |
| Migration cours | 8/10 | Surveillance quotidienne |
| Site WordPress | 7/10 | Déploiement thème + contenu |
| Pages légales | 9/10 | Renseigner EIN |
| Blog SEO | 6/10 | Publier les 10 articles |
| Google Ads | 3/10 | Comptes non configurés |
| Analytics GA4 | 4/10 | Non connecté |
| Email marketing | 2/10 | Aucun outil configuré |

**Pour passer à 9/10 :** Compléter la checklist `../website-buildup/08-checklist-deploiement.md` + configurer Google Ads et GA4.
