# 03 — Charte graphique — Marcus Vance
**"Apprends. Lance. Domine."**
**Date : 2026-05-11**

---

## Identité de marque

### Personnalité

Marcus Vance = le mentor entrepreneur qui a fait le chemin avant toi.
Pas un guru. Pas un académicien. Un praticien qui parle direct.

| Attribut | Expression |
|---|---|
| Ton | Direct, sans bullshit, actionnable |
| Voix | Tutoiement — "Tu veux lancer ton business ? Voilà comment." |
| Énergie | Haute intensité, urgence positive |
| Crédibilité | Par le catalogue (982 cours) + résultats concrets |
| Accessibilité | Prix humains ($4–$50), zéro abonnement |

---

## Palette de couleurs

### Couleurs principales

| Rôle | Nom | Hex | Usage |
|---|---|---|---|
| **Primaire** | Navy Nuit | `#0F1729` | Fond hero, header, sections sombres, textes sur fond clair |
| **Action (CTA)** | Orange Feu | `#FF5A1F` | Boutons principaux, liens actifs, highlights, badges |
| **Succès** | Emerald | `#10B981` | Tags "Inclus", badges gratuit, confirmations, progress bars |
| **Premium** | Ambre Or | `#F59E0B` | Étoiles de note, badges "Bestseller", prix barrés |
| **Fond** | Blanc Pur | `#FFFFFF` | Fond principal, cartes, zones de contenu |
| **Fond Alt** | Gris Nacre | `#F7FAFC` | Sections alternées, fond sidebar |
| **Texte** | Anthracite | `#1A202C` | Corps de texte, titres sur fond clair |
| **Texte Muted** | Gris Ardoise | `#718096` | Sous-titres, métadonnées, placeholders |
| **Bordure** | Gris Clair | `#E2E8F0` | Séparateurs, contours de cartes |

### Couleurs secondaires (usage limité)

| Rôle | Hex | Usage |
|---|---|---|
| Orange clair (hover) | `#FF7A45` | État hover des boutons action |
| Navy clair (section) | `#1A2845` | Variations fond sombre |
| Vert clair (tag) | `#D1FAE5` | Fond de badges succès/gratuit |
| Orange pâle (alerte) | `#FFF3F0` | Fond de messages warning doux |

### Règles d'utilisation

- **Orange Feu** = réservé aux CTA. Un seul CTA primaire par section.
- **Emerald** = uniquement pour les éléments positifs (succès, inclus, gratuit)
- **Ambre** = uniquement pour les éléments de valorisation (notes, bestseller)
- **Blanc sur Navy Nuit** = combinaison principale pour les zones hero et header
- **Anthracite sur Blanc** = corps de texte standard
- Ne jamais mettre Orange Feu sur fond orange ou fond rouge

---

## Typographies

### Titres — Inter Bold / Extrabold

```
Font: Inter
Weights: 700 (Bold), 800 (ExtraBold)
Source: Google Fonts (gratuit)
```

| Usage | Taille desktop | Taille mobile | Poids | Couleur |
|---|---|---|---|---|
| H1 (hero) | 56–72px | 36–44px | 800 | #FFFFFF ou #0F1729 |
| H2 (section) | 40–48px | 28–36px | 700 | #0F1729 |
| H3 (sous-section) | 28–32px | 22–26px | 700 | #0F1729 |
| H4 (card title) | 20–24px | 18–22px | 600 | #1A202C |

### Corps — Inter Regular / Medium

```
Font: Inter
Weights: 400 (Regular), 500 (Medium)
Source: Google Fonts (gratuit)
```

| Usage | Taille | Poids | Hauteur de ligne |
|---|---|---|---|
| Corps principal | 16–18px | 400 | 1.7 |
| Corps large (intro) | 20–22px | 400 | 1.6 |
| Caption / metadata | 13–14px | 400 | 1.5 |
| Button text | 15–16px | 600 | — |
| Prix | 28–36px | 700 | — |

### Règles typographiques

- **Jamais plus de 2 fonts** sur une même page (Inter suffit pour tout)
- **Uppercase avec letter-spacing** uniquement pour les labels et tags courts
- **Italique** uniquement pour les citations et testimonials
- **Interligne minimum** : 1.5 pour tout texte de contenu
- **Longueur de ligne max** : 70 caractères (600–700px) pour le confort de lecture

---

## Composants UI

### Boutons

**Bouton Primaire (CTA principal)**
```
Background: #FF5A1F
Texte: #FFFFFF — Inter SemiBold 16px
Padding: 14px 28px
Border-radius: 8px
Box-shadow: 0 4px 14px rgba(255, 90, 31, 0.35)
Hover: background #FF7A45, transform: translateY(-1px)
```

**Bouton Secondaire**
```
Background: transparent
Border: 2px solid #0F1729
Texte: #0F1729 — Inter SemiBold 16px
Padding: 12px 26px
Border-radius: 8px
Hover: background #0F1729, texte #FFFFFF
```

**Bouton Ghost (sur fond sombre)**
```
Background: transparent
Border: 2px solid #FFFFFF
Texte: #FFFFFF
Hover: background rgba(255,255,255,0.1)
```

**Bouton Small**
```
Même règles, Padding: 8px 18px, Font: 14px
```

### Cartes de cours

```
Background: #FFFFFF
Border: 1px solid #E2E8F0
Border-radius: 12px
Box-shadow: 0 2px 8px rgba(0,0,0,0.06)
Hover: box-shadow 0 8px 24px rgba(0,0,0,0.12), transform: translateY(-4px)
Transition: 0.2s ease-out

Structure :
  ├── Image couverture (ratio 16:9, border-radius 12px 12px 0 0)
  ├── Badge catégorie (pill, background #F7FAFC, texte muted)
  ├── Titre H4 (Inter 700, #1A202C, 2 lignes max)
  ├── Description (Inter 400, #718096, 3 lignes max)
  ├── Rating (⭐ Ambre + nombre)
  ├── Séparateur
  └── Prix (gauche, Bold orange) + CTA "Accéder" (droite, bouton small)
```

### Formulaires

```
Input:
  Border: 1px solid #E2E8F0
  Border-radius: 8px
  Padding: 12px 16px
  Font: Inter 400 16px #1A202C
  Placeholder: #718096
  Focus: border-color #FF5A1F, box-shadow 0 0 0 3px rgba(255,90,31,0.15)

Label:
  Inter SemiBold 14px #1A202C
  Margin-bottom: 6px
```

### Badges / Tags

```
Catégorie : bg #F7FAFC, texte #718096, 12px uppercase, letter-spacing 0.05em
Bestseller : bg #FFF3F0, texte #FF5A1F, 12px SemiBold
Nouveau : bg #D1FAE5, texte #065F46, 12px SemiBold
Gratuit : bg #D1FAE5, texte #065F46, 12px SemiBold
```

### Espacement (grille 8px)

```
xs: 4px
sm: 8px
md: 16px
lg: 24px
xl: 32px
2xl: 48px
3xl: 64px
4xl: 96px
```

---

## Style photographique

**À utiliser :**
- Personnes réelles en action (pas de stock photo générique)
- Marcus Vance en situation : speaking, working, confident
- Ambiance sombre/dramatique pour les hero sections (cohérent avec Navy Nuit)
- Mockups de cours sur écrans (MacBook, iPad)
- Chiffres et résultats mis en scène

**À éviter :**
- Photos de gens qui sourient à des ordinateurs dans des bureaux
- Images ultra-colorées et joyeuses (incohérent avec le ton direct)
- Illustrations génériques type "business meeting"

**Traitement photo :** Légère saturation réduite + contraste augmenté pour cohérence visuelle.

---

## Iconographie

**Style :** Line icons, stroke 1.5px, bords arrondis
**Source recommandée :** Heroicons (open source, gratuit) ou Lucide Icons
**Couleurs :** Orange Feu (#FF5A1F) ou Anthracite (#1A202C) selon le fond
**Taille standard :** 24px (inline), 48px (feature icon)

**Icons feature (grandes) :**
```
Container: 64px × 64px
Background: #FFF3F0 (fond clair) ou rgba(255,90,31,0.15) (fond sombre)
Border-radius: 16px
Icon: 32px, #FF5A1F
```

---

## Logo — Recommandations

**Logo actuel :** À auditer lors de l'installation du thème. Si le logo actuel est un PNG basse résolution ou incohérent avec la charte, refonte recommandée.

**Spécifications cibles :**

```
Logotype : "Marcus Vance"
  ├── "Marcus" — Inter ExtraBold, #0F1729 (fond clair) / #FFFFFF (fond sombre)
  └── "Vance" — Inter ExtraBold, #FF5A1F
  
Baseline optionnelle sous le logotype :
  "Apprends. Lance. Domine." — Inter Regular 11px, uppercase, letter-spacing 0.15em

Favicon : Initiales "MV" — Inter ExtraBold, #FFFFFF sur fond #FF5A1F
  → Format : 512×512 PNG + ICO
```

**Déclinaisons nécessaires :**
- Logo couleur (fond clair) : `logo-color.svg`
- Logo inversé (fond sombre) : `logo-white.svg`
- Logo monochrome : `logo-mono.svg`
- Favicon : `favicon.svg` + `favicon.ico`
- Social OG image : 1200×630px, fond Navy Nuit, logo blanc + tagline

---

## Application dans Neve (thème retenu)

**Dans Neve Customizer :**

```
Customizer → Global → Colors :
  Primary Color : #FF5A1F
  Secondary Color : #0F1729
  Text Color : #1A202C
  Background Color : #FFFFFF
  Link Color : #FF5A1F
  Link Hover : #FF7A45

Customizer → Typography :
  Body Font : Inter, 16px, weight 400
  Headings Font : Inter, weight 700/800
  
Customizer → Header → Colors :
  Header Background : #0F1729
  Header Text : #FFFFFF
  
Customizer → Buttons :
  Background : #FF5A1F
  Text : #FFFFFF
  Border-radius : 8px
```

**CSS personnalisé à ajouter (Customizer → Additional CSS) :**
```css
/* Variables globales */
:root {
  --color-primary: #0F1729;
  --color-action: #FF5A1F;
  --color-success: #10B981;
  --color-premium: #F59E0B;
  --color-text: #1A202C;
  --color-muted: #718096;
  --color-border: #E2E8F0;
  --color-bg-alt: #F7FAFC;
  --font-main: 'Inter', -apple-system, sans-serif;
  --radius-card: 12px;
  --radius-btn: 8px;
  --shadow-card: 0 2px 8px rgba(0,0,0,0.06);
  --shadow-card-hover: 0 8px 24px rgba(0,0,0,0.12);
  --transition: 0.2s ease-out;
}
```
