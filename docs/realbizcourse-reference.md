# realbizcourses.com — Site de Référence
## Analyse complète pour réplication sur marcusvance.com
**Date d'analyse : 2026-05-12**

---

## 1. PLUGINS IDENTIFIÉS (via REST API `/wp-json/`)

| Plugin | Namespace API | Usage |
|--------|--------------|-------|
| Paid Memberships Pro (PMPro) | `pmpro/v1` | Système de membership, niveaux d'accès, restriction contenu |
| WooCommerce | `wc/v1`, `wc/v2`, `wc/v3`, `wc/store/v1` | Boutique, produits, paiements |
| Elementor Pro | `elementor/v1`, `elementor-pro/v1`, `elementor-ai/v1` | Page builder |
| WPR Addons | `wpr-addons/v1` | Composants Elementor additionnels |
| AffiliateWP | `affwp/v1` | Programme d'affiliation |
| CartFlows | `cartflows/v1` | Funnels de vente |
| WP Funnels | `wpfunnels/v1`, `wpfnl/v1` | Funnels additionnels |
| Yoast SEO | `yoast/v1` | SEO |
| Wordfence | `wordfence/v1` | Sécurité |
| Jetpack | `jetpack/v4` | Utilitaires divers |
| Google Site Kit | `google-site-kit/v1` | Analytics/Search Console |
| Weglot | (côté front, pas dans REST API) | **Traduction multilingue + détection IP** |
| Aelia Currency Switcher | `aelia/cs/v1` | Switcher de devises (€/$/£) |

**LMS :** Aucun plugin LMS détecté. Les cours sont des **produits WooCommerce** (non des cours LMS). L'accès est restreint via PMPro.

---

## 2. STACK TECHNIQUE COMPLÈTE

```
CMS         : WordPress
Builder     : Elementor Pro + WPR Addons
Membership  : Paid Memberships Pro (PMPro)
E-commerce  : WooCommerce
Affiliation : AffiliateWP
Funnels     : CartFlows + WP Funnels
Traduction  : Weglot (détection IP auto)
Devises     : Aelia Currency Switcher
SEO         : Yoast SEO
Sécurité    : Wordfence
Analytics   : Google Site Kit
```

---

## 3. ARCHITECTURE DE NAVIGATION

### Menu principal
```
Home
├── Categories (mega-menu)
│   ├── Business & Entrepreneurship
│   ├── Marketing & Sales
│   ├── Personal Growth & Mindset
│   ├── Branding & Creation
│   └── Tech & Tools
├── Formats (mega-menu)
│   ├── Audio, Video, Book, Guide, Checklist
│   ├── Mini-Course, Prompt Pack, Workbook
│   └── Toolstack, Listicle
├── Objectives (8 options business)
├── About Us
├── Contact Us
├── Courses
├── Affiliate Account
├── Register
├── Join Network
├── Downlines
└── BMP Account Detail
```

---

## 4. MODÈLE DE MONÉTISATION

| Offre | Prix | Modèle |
|-------|------|--------|
| Produit individuel | $4 – $50 | Achat unique WooCommerce |
| Digital Bank Access (lifetime) | $149 (promo -70%) | Paiement unique PMPro level 10 |
| Cours Access (lifetime) | $149 (promo -70%) | Paiement unique PMPro |

- **Pas d'abonnement récurrent** — modèle one-time payment uniquement
- Promo permanente "-70%" (urgency/scarcity artificielle)
- Deux CTA hero : "Get your Digital Bank Access now" + "Get your Courses Access now"

**Héro copy :** *"Unlock lifetime unlimited access to all our digital products or courses, including every future update. No subscriptions. No recurring fees — just a one-time payment for full access forever."*

---

## 5. CHARTE GRAPHIQUE

| Élément | Valeur |
|---------|--------|
| Fond principal | Blanc (#FFFFFF) |
| Texte | Noir (standard) |
| Accent | Doré/jaune (badges -70%) |
| Badges prix | Rouge/orange |
| Style | E-commerce standard — **PAS dark** |
| Typographies | Sans-serif standard (non identifié précisément) |
| Layout | Conteneur centré, grille 3 colonnes produits |

> ⚠️ **marcusvance.com doit faire MIEUX** : fond noir dominant, design premium, typographies premium, animations.

---

## 6. FOOTER (5 colonnes)

1. **About** — Présentation marque
2. **Help** — Support client
3. **Course Categories** — Liens catégories
4. **Reviews** — Témoignages
5. **Support** — Aide technique

Bandeau bas : Visa, Mastercard, PayPal | "Free Worldwide shipping" | "30 days money back" | Copyright

---

## 7. PROGRAMME D'AFFILIATION

- Plugin : **AffiliateWP** (`affwp/v1`)
- Page dédiée : `/affiliate-account/`, `/join-network/`, `/downlines/`
- Taux commission : non visible publiquement (à confirmer admin)
- Modèle multi-niveau (downlines visible = MLM ou tier 2)

---

## 8. TRADUCTION MULTILINGUE

- **Plugin : Weglot**
- Détection automatique par IP géolocalisation
- Switcher devise visible : Euro / USD / Pound Sterling
- Switcher langue : non visible explicitement (peut être intégré au switcher devise ou flag dans header)

**Recommandation pour marcusvance.com :** Installer **Weglot** (même plugin). Langues : FR, EN, ES (+ DE/PT/AR selon budget trad).

---

## 9. CE QU'IL FAUT RÉPLIQUER (priorité haute)

1. ✅ **PMPro** pour membership (ou MemberPress — à arbitrer, voir benchmark)
2. ✅ **AffiliateWP** pour l'affiliation 40%
3. ✅ **CartFlows** pour les funnels
4. ✅ **Weglot** pour traduction + géolocalisation IP
5. ✅ **Aelia Currency Switcher** ou WooCommerce Payments pour multi-devises
6. ✅ Mega-menu par catégories et formats de cours
7. ✅ Modèle two-CTA hero ("Accès mensuel" + "Accès lifetime")

---

## 10. CE QUE marcusvance.com DOIT DÉPASSER

| realbizcourses.com | marcusvance.com objectif |
|--------------------|--------------------------|
| Design blanc e-commerce basique | Design dark premium, animations, particules |
| Pas de LMS natif | LearnPress déjà installé → optimiser |
| Pas d'abonnement récurrent | Mensuel + lifetime |
| Pas de crypto | Stripe + crypto (BTCPay ou NOWPayments) |
| Traduction Weglot | Weglot + SEO multilingue complet |
| Affiliation standard | 40% commission, dashboard complet |
| Pas de VSL | VSL 60-90s en hero |
| Pas de blog SEO | 50 mots-clés, pages piliers, plan 6 mois |
| Pas de communauté | Espace membre communautaire |
| Pas de gamification | Badges, progression, niveaux |
