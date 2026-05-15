# 09 — Pages de destination (Landing Pages) optimisées

---

## Principe

Le taux de conversion d'une campagne Google Ads dépend à 50% des annonces et à 50% de la landing page. Une bonne annonce + une mauvaise landing page = 0 vente.

---

## Pages de destination actuelles vs optimales

| Groupe d'annonces | URL actuelle | Score actuel | Priorité amélioration |
|---|---|---|---|
| Business en ligne | /formations/business/ | 5/10 | 🔴 Haute |
| Marketing digital | /formations/marketing-digital/ | 5/10 | 🔴 Haute |
| Mindset | /formations/mindset/ | 5/10 | 🔴 Haute |

**Le score 5/10 est estimé** — les pages de catégorie LearnPress par défaut sont fonctionnelles mais pas optimisées pour la conversion.

---

## Éléments essentiels d'une landing page qui convertit

### Au-dessus de la ligne de flottaison (visible sans scroller)

1. **H1 clair** qui répond directement au mot-clé cherché
   - Exemple pour "formation business en ligne" : "Toutes nos formations business en ligne — accès immédiat, à vie"
2. **Sous-titre** avec la promesse principale + différenciation
3. **CTA primaire** visible (bouton orange, texte : "Voir les formations" ou "Commencer maintenant")
4. **Preuve sociale rapide** : "982 formations | Des milliers d'apprenants | Garantie 30j"
5. **Prix d'entrée** affiché : "À partir de $4"

### Corps de la page

6. **Grille de formations** avec : image, titre, prix, étoiles (si avis)
7. **Section bénéfices** (pas de fonctionnalités) :
   - ✅ Accès à vie — revoir à ton rythme
   - ✅ Garantie 30 jours sans question
   - ✅ Format vidéo + PDF + exercices
   - ✅ Accès immédiat après paiement
8. **Témoignages** (si disponibles)
9. **FAQ** (objections les plus courantes)
10. **CTA final** visible

### Éléments techniques

- Temps de chargement < 3 secondes (Page Speed requis)
- Mobile-friendly (60%+ du trafic Ads vient du mobile)
- HTTPS actif
- Pas de liens qui sortent de la page (réduire les fuites)

---

## Optimisations rapides sur les pages catégorie LearnPress

Via WordPress > Pages > [Page catégorie] > Modifier :

### 1. Ajouter un bloc "Héros" en haut

Avec le plugin Neve ou un page builder :
```
H1 : Formations [Catégorie] — Accès immédiat à vie
Sous-titre : +[N] formations pour maîtriser [sujet]. Dès $4. Garantie 30 jours.
[Bouton CTA] → ancre vers la liste des formations
```

### 2. Ajouter une section "Pourquoi nous choisir"

4 icônes avec texte :
- 🎯 Formations pratiques, pas théoriques
- ♾️ Accès à vie, appris à ton rythme
- 💰 Dès $4 — investissement accessible
- ✅ Remboursé si pas satisfait en 30 jours

### 3. Ajouter une FAQ courte

```
Q: Combien de temps ai-je accès à la formation ?
R: À vie. Tu y accèdes quand tu veux, autant de fois que tu veux.

Q: Et si la formation ne me convient pas ?
R: Remboursement complet dans les 30 jours, sans question.

Q: Comment accède-t-on aux formations après l'achat ?
R: Accès immédiat dans ton espace personnel, dès la confirmation de paiement.
```

---

## Message Scent (cohérence annonce → page)

**Règle critique :** Le titre H1 de la landing page doit reprendre les mots-clés de l'annonce.

| Annonce (titre) | Landing Page H1 |
|---|---|
| "Formation Business en Ligne" | "Formations Business en Ligne — Accès à Vie" |
| "Formation Marketing Digital" | "Formations Marketing Digital — Maîtrise les Stratégies qui Convertissent" |
| "Formation Mindset Entrepreneur" | "Formations Mindset Entrepreneur — Développe le Mental des Gagnants" |

Si le visiteur voit "Business en ligne" dans l'annonce et arrive sur une page générique → taux de rebond élevé → argent gaspillé.

---

## Score Quality Score et Impact sur CPC

Google attribue un Quality Score (1-10) à chaque combinaison mot-clé/annonce/landing page.

Un Quality Score élevé (8-10) peut **réduire ton CPC de 30-50%** à budget égal.

Facteurs :
- **Pertinence de l'annonce** (30%) : mots-clés dans le titre d'annonce
- **Pertinence de la landing page** (40%) : mots-clés dans le H1 et le contenu
- **CTR attendu** (30%) : historique de performance

**Objectif :** Quality Score ≥ 7 sur tous les mots-clés principaux.

---

## Notes

- Les pages catégorie LearnPress peuvent être améliorées sans page builder — Neve supporte les blocs WordPress natifs
- Priorité absolue : le H1 doit correspondre à l'intention du mot-clé
- Ne pas mettre de popup d'exit sur les landing pages Ads — Google peut pénaliser
- Tester une page dédiée par catégorie vs la page catégorie générique après 2 semaines de données
