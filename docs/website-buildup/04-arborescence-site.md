# 04 — Arborescence du site et spécifications header/footer
**marcusvance.com — Date : 2026-05-11**

---

## Architecture de l'information

### Arborescence complète

```
marcusvance.com/
│
├── / (Accueil)
│
├── /formations/                          ← Catalogue principal
│   ├── /formations/business/             ← Catégorie Business (331 cours)
│   ├── /formations/marketing-digital/    ← Digital Marketing (264 cours)
│   ├── /formations/content-marketing/    ← Content Marketing (168 cours)
│   ├── /formations/ventes/               ← Sales (145 cours)
│   ├── /formations/funnels/              ← Funnels & Conversion (117 cours)
│   ├── /formations/mindset/              ← Mindset (118 cours)
│   └── /formations/[slug]/               ← Page individuelle de cours (template)
│
├── /marcus-vance/                         ← À propos
│
├── /blog/                                 ← Blog SEO
│   ├── /blog/categorie/entrepreneuriat/
│   ├── /blog/categorie/marketing-digital/
│   ├── /blog/categorie/ventes-closing/
│   ├── /blog/categorie/content-copywriting/
│   ├── /blog/categorie/mindset-productivite/
│   ├── /blog/categorie/ecommerce-funnels/
│   └── /blog/[slug]/                      ← Article individuel
│
├── /temoignages/                           ← Social proof (à construire)
│
├── /faq/                                   ← Questions fréquentes
│
├── /contact/                               ← Contact (créé par setup-site)
│
├── /jobs/                                  ← WP Job Manager
├── /submit-job/
├── /job-dashboard/
│
├── /my-account/                            ← Espace étudiant LearnPress
│
└── Pages légales
    ├── /mentions-legales/
    ├── /conditions-generales-de-vente/
    ├── /conditions-generales-utilisation/
    ├── /politique-de-confidentialite/
    ├── /politique-de-cookies/
    └── /politique-de-remboursement/
```

---

## Menu principal (Header)

### Structure — 6 entrées + 1 CTA

```
[Logo Marcus Vance]    [Formations ▾]  [À propos]  [Blog]  [FAQ]  [Témoignages]  [Mon compte]  [CTA: Voir les formations →]
```

### Détail du mega-menu "Formations"

```
┌─────────────────────────────────────────────────────────────┐
│  FORMATIONS                                                   │
│                                                               │
│  📈 Business          🎯 Marketing Digital   ✍️ Content       │
│  331 formations       264 formations         168 formations   │
│                                                               │
│  💰 Ventes & Closing  🔧 Funnels             🧠 Mindset       │
│  145 formations       117 formations         118 formations   │
│                                                               │
│  ─────────────────────────────────────────────────────────── │
│  [Voir tout le catalogue — 982 formations →]                  │
└─────────────────────────────────────────────────────────────┘
```

### Comportement du header

- **Sticky** : fixe au scroll, fond Navy Nuit `#0F1729`
- **Logo** : à gauche, déclinaison blanche
- **Nav** : Inter SemiBold 15px, texte blanc, hover → Orange Feu
- **CTA Header** : bouton Orange Feu "Voir les formations →", toujours visible
- **Mobile** : hamburger menu (≤768px), sidebar droite avec les 6 entrées
- **Hauteur** : 72px desktop, 60px mobile

### Barre supérieure (optionnelle, 36px)

```
🎯 Accès à vie. Paiement unique. 982 formations disponibles → [Commencer]
```
Fond Orange Feu, texte blanc, 13px — crée de l'urgence/valeur dès l'arrivée

---

## Footer

### Structure — 4 colonnes

```
┌─────────────────────────────────────────────────────────────┐
│                                                               │
│  [Logo MV]              Formations      Ressources  Légal    │
│  "Apprends.             ──────────      ──────────  ──────   │
│   Lance. Domine."       Business        Blog        CGV      │
│                         Marketing       FAQ         CGU      │
│  La plateforme de       Ventes          Contact     RGPD     │
│  formations business    Funnels         Témoignages Cookies  │
│  à paiement unique.     Mindset         Jobs        Mentions │
│                         Content         Mon compte  Remb.    │
│                                                               │
│  ─────────────────────────────────────────────────────────── │
│  Newsletter : [Email...........................] [S'inscrire] │
│  ─────────────────────────────────────────────────────────── │
│  © 2026 Marcus Vance — Lucky North Star LLC                   │
│  [LinkedIn] [YouTube] [Instagram] [X/Twitter]                 │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

### Specs footer

- **Fond** : `#0F1729` (Navy Nuit)
- **Texte** : `rgba(255,255,255,0.8)`
- **Liens** : blanc, hover → Orange Feu
- **Titres de colonnes** : Inter SemiBold 12px, uppercase, letter-spacing 0.1em, `#FF5A1F`
- **Newsletter** : input fond transparent, border blanc, bouton Orange Feu
- **Padding** : 80px top, 48px bottom
- **Separator** : border-top 1px rgba(255,255,255,0.1)

---

## Pages clés — Spécifications de contenu

### Page Accueil (Home)

**Structure en sections verticales :**

```
1. HERO (100vh)
   ├── Fond : Navy Nuit ou photo Marcus en overlay sombre
   ├── Badge : "982 formations disponibles"
   ├── H1 : "Apprends. Lance. Domine."
   ├── Sous-titre : "La plus grande bibliothèque de formations business, marketing et 
   │               ventes en accès à vie. Paiement unique. Pas d'abonnement."
   ├── CTA Primaire : [Voir les formations →]
   └── CTA Secondaire : [En savoir plus]

2. SOCIAL PROOF BAR (88px)
   ├── "982 formations" | "Accès à vie" | "Paiement unique dès $4" | "Business · Marketing · Ventes"
   └── Fond légèrement différent (#1A2845), icônes + chiffres

3. CATÉGORIES (Section)
   ├── H2 : "Tout ce qu'il te faut pour construire et faire grandir ton business"
   ├── 6 cards catégorie (icône + nom + nb cours + [Découvrir →])
   └── [Voir tout le catalogue]

4. COURS PHARES
   ├── H2 : "Les formations les plus populaires"
   ├── Carousel/grid de 8 cours (best sellers par catégorie)
   └── [Voir les 982 formations →]

5. PROMESSE / POURQUOI MARCUS VANCE
   ├── H2 : "Pourquoi Marcus Vance ?"
   ├── 4 blocs : 
   │   ① Accès à vie (vs abonnements)
   │   ② Paiement unique à partir de $4
   │   ③ 982 formations actionnables
   │   ④ Contenu FR et EN
   └── Photo Marcus

6. TÉMOIGNAGES (placeholder → à remplir)
   ├── H2 : "Ce que disent nos étudiants"
   └── 3 testimonials cards (à construire)

7. CTA FINAL
   ├── H2 : "Prêt à passer à l'action ?"
   ├── Texte court
   ├── [Commencer maintenant →]
   └── Fond Orange Feu ou Navy Nuit

8. NEWSLETTER
   └── "Reçois chaque semaine les meilleures stratégies business" + form
```

---

### Page Catalogue de cours (/formations/)

```
├── Header de page : H1 + description + stats (982 cours, X catégories)
├── Filtres sidebar (gauche) :
│   ├── Catégorie (checkboxes)
│   ├── Prix (range slider $0–$50)
│   ├── Niveau (débutant, intermédiaire, avancé)
│   └── [Réinitialiser les filtres]
├── Tri (droite) : Prix croissant, Prix décroissant, Popularité, Nouveautés
├── Grid de cours (3 colonnes desktop, 2 tablette, 1 mobile)
└── Pagination
```

---

### Page individuelle de cours (template)

```
├── Breadcrumb : Accueil > Formations > [Catégorie] > [Nom cours]
├── H1 : Titre du cours
├── Badges : Catégorie | Niveau | Langue
├── Description courte (lead)
│
├── [2 colonnes]
│   ├── Colonne contenu (70%)
│   │   ├── Description complète
│   │   ├── Ce que tu vas apprendre (liste)
│   │   ├── Prérequis
│   │   └── Contenu du cours (accordéon : modules/leçons)
│   │
│   └── Sticky sidebar (30%)
│       ├── Image de couverture du cours
│       ├── Prix (grand, Orange Feu)
│       ├── [S'inscrire maintenant] (CTA Primaire)
│       ├── ✅ Accès à vie
│       ├── ✅ Paiement unique
│       ├── ✅ Garantie 30j remboursement
│       └── Partager
│
└── Section bas : Formations similaires
```

---

### Page À propos (/marcus-vance/)

```
├── Hero : Photo Marcus + H1 "Marcus Vance — Entrepreneur, Formateur, Praticien"
├── Histoire : Qui est Marcus, d'où vient la plateforme
├── Mission : Rendre les formations business accessibles à tous
├── Chiffres : 982 formations | X étudiants | Y pays
├── Pourquoi pas d'abonnement ? (explication du modèle)
└── CTA : [Rejoindre la communauté]
```

---

### Page FAQ (/faq/)

**Questions à couvrir :**
1. Comment fonctionne l'accès à vie ?
2. Puis-je accéder aux formations depuis n'importe quel appareil ?
3. Quelle est la politique de remboursement ?
4. Les formations sont-elles en français ou en anglais ?
5. Comment créer mon compte ?
6. Puis-je télécharger les formations ?
7. Y a-t-il des nouvelles formations ajoutées régulièrement ?
8. Comment contacter le support ?
9. Y a-t-il des certifications à la fin des formations ?
10. Est-ce que je peux offrir une formation à quelqu'un ?
