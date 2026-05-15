# 04 — Audit Design & UX — marcusvance.com
**Méthode :** Analyse de la structure HTML publique via REST API et headers. Test navigateur visuel non disponible dans cet audit (CLI uniquement).  
**⚠️ Note :** Ce document contient des constats structurels vérifiables + zones grises nécessitant un test en navigateur.

---

## 1. Cohérence visuelle et identité de marque

### Ce qui est vérifiable sans navigateur

| Indicateur | Constat | Verdict |
|---|---|---|
| Logo / favicon | ⚠️ ZONE D'OMBRE — nécessite chargement HTML complet | À tester |
| Palette de couleurs | ⚠️ ZONE D'OMBRE | À tester |
| Typographies | ⚠️ ZONE D'OMBRE | À tester |
| Tagline / proposition de valeur home | Description du site = **VIDE** dans WP Settings | 🟠 IMPORTANT |
| Nom du site dans REST | `marcusvance.com` (pas un vrai nom de marque) | 🟡 MINEUR |

### Problèmes structurels identifiés
- **Description du site vide** : Le champ "Tagline" WordPress est vide. Impacte le titre de l'onglet navigateur, la meta description par défaut, et l'identité perçue.
- **Un seul article de blog** : "Hello world!" (2026-05-09) — contenu par défaut de WordPress jamais remplacé. Laisse penser le site est une installation fraîche.
- **`lp_course` author = 0** : Aucun instructeur assigné aux 50 cours publiés. Impact sur la perception d'autorité et d'authenticité.

---

## 2. Responsive

| Breakpoint | Test possible | Constat |
|---|---|---|
| Mobile 320px | ⚠️ ZONE D'OMBRE | Test navigateur requis |
| Tablette 768px | ⚠️ ZONE D'OMBRE | Test navigateur requis |
| Desktop 1440px+ | ⚠️ ZONE D'OMBRE | Test navigateur requis |
| LiteSpeed cache | Peut ne pas différencier mobile/desktop | À vérifier |

> LiteSpeed Cache peut servir une version unique pour mobile et desktop si le cache varié par User-Agent n'est pas activé. Vérifier la configuration dans LiteSpeed → Cache → Vary.

---

## 3. Accessibilité de base

### Constats depuis l'API REST
| Indicateur | Constat | Verdict |
|---|---|---|
| Images des cours | `featured_media: [ID]` présent → images existent | ✅ |
| Alt text des images | ⚠️ ZONE D'OMBRE — non accessible via REST publique | À vérifier |
| Navigation clavier | ⚠️ ZONE D'OMBRE | Test navigateur requis |
| Contrastes couleurs | ⚠️ ZONE D'OMBRE | Test navigateur requis |
| Balises `<h1>` uniques | ⚠️ ZONE D'OMBRE | Test navigateur requis |

---

## 4. Architecture de l'information

### Pages existantes (9 pages)
```
marcusvance.com/
├── courses/              ← Catalogue LP
│   └── [slug-du-cours]/  ← Pages cours individuelles
├── lp-checkout/          ← Achat LP
├── lp-profile/           ← Profil étudiant
├── collections/          ← Collections (LP Packages?)
├── packages/             ← Packages
├── instructors/          ← Liste instructeurs
├── instructor/           ← Instructeur singulier
├── become_a_teacher/     ← Devenir instructeur
└── term_conditions/      ← CGU
```

### Pages manquantes dans l'architecture
```
[MANQUANT] /my-account/       ← Espace étudiant post-achat
[MANQUANT] /jobs/             ← WP Job Manager
[MANQUANT] /contact/          ← Contact
[MANQUANT] /about/            ← À propos
[MANQUANT] /privacy-policy/   ← RGPD obligatoire
[MANQUANT] /cookies/          ← RGPD obligatoire
[MANQUANT] /blog/             ← Contenu marketing
```

---

## 5. CTA et conversion

### Constats structurels
| Élément | Présence | Source |
|---|---|---|
| Cours avec prix | Oui (`$9–$50` mentionnés) | REST courses description |
| Nombre de leçons affiché | Oui (dans LP UI standard) | Inféré LP |
| Bouton d'inscription | Oui (standard LP) | Inféré LP |
| Newsletter / capture email | Présent sur home (constaté) | REST inventory |
| CTA "Devenir instructeur" | `/become_a_teacher/` → page présente | ✅ |
| CTA "Mon compte" → 404 | Navigation cassée après achat | 🔴 CRITIQUE |

---

## 6. Expérience post-achat (CASSÉE)

**Parcours critique identifié :**
1. Étudiant achète un cours via `/lp-checkout/` ✅
2. Confirmation d'achat (emails transactionnels — ZONE D'OMBRE)
3. Étudiant tente d'accéder à `/my-account/` → **404** 🔴
4. Aucun lien visible vers les cours achetés

**Impact :** Churn immédiat, mauvaises reviews, impossibilité d'utiliser le service acheté.

---

## 7. Actions design/UX recommandées (post-validation)

| Priorité | Action |
|---|---|
| 🔴 Immédiat | Créer `/my-account/` avec shortcode LP `[learn_press_profile]` |
| 🔴 Immédiat | Remplir la tagline / description du site |
| 🟠 Court terme | Supprimer "Hello world!" ou le remplacer par un vrai article |
| 🟠 Court terme | Assigner un auteur fictif ou réel aux 50 cours |
| 🟠 Court terme | Tester responsive sur Chrome DevTools (320px, 768px, 1440px) |
| 🟡 Moyen terme | Audit accessibilité (alt texts, contrastes, navigation clavier) |
| 🟡 Moyen terme | Créer page blog/contenu avec stratégie éditoriale |
