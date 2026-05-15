# 11 — Optimisation pour atteindre ROAS ≥ 1

---

## Définition

**ROAS = Revenu / Dépense publicitaire**

ROAS 1.0 = chaque $1 dépensé en Ads rapporte $1 de revenu (point mort)
ROAS 2.0 = chaque $1 dépensé rapporte $2 (margin après coûts variables)
ROAS 3.0+ = profitable avec marge confortable

---

## Leviers d'optimisation par ordre de priorité

### Levier 1 — Qualité des mots-clés (Impact : élevé, Effort : faible)

**Action :** Éliminer les mots-clés qui dépensent sans convertir.

**Règle des 30 clics :** Tout mot-clé ayant dépassé 30 clics sans conversion → pauser immédiatement.

**Procédure :**
1. Google Ads > Mots-clés > Trier par "Clics" décroissant
2. Identifier les mots-clés avec Clics > 30 et Conversions = 0
3. Statut → Pauser

**Résultat attendu :** Réduction du gaspillage de 20-40% dès la première semaine.

---

### Levier 2 — Message Scent (Impact : élevé, Effort : moyen)

**Action :** S'assurer que le H1 de la landing page correspond exactement au mot-clé cherché.

**Exemple :**
- Mot-clé : "formation business en ligne"
- H1 actuel : "Nos formations" ← mauvais
- H1 optimisé : "Formations Business en Ligne" ← bon

**Résultat attendu :** Hausse du taux de conversion de 30-60%.

---

### Levier 3 — Prix d'entrée visible (Impact : élevé, Effort : faible)

**Action :** Afficher "À partir de $4" sur la landing page ET dans les annonces.

**Pourquoi :** Le prix $4 est un avantage concurrentiel énorme vs Coursera ($15+/mois) et OpenClassrooms. L'afficher réduit les clics non qualifiés (personnes qui ne veulent pas payer) et augmente le CTR des personnes sensibles au prix.

**Résultat attendu :** Hausse du CTR + réduction du gaspillage.

---

### Levier 4 — Extensions d'annonces (Impact : moyen, Effort : faible)

**Action :** Ajouter toutes les extensions disponibles.

Extensions prioritaires :
- **Liens annexes :** Pointe vers 4 catégories de formations
- **Accroches :** "Accès à vie", "Garantie 30j", "Dès $4"
- **Extraits de site :** Liste les catégories disponibles

**Résultat attendu :** Hausse du CTR de 10-20%.

---

### Levier 5 — Ajustement géographique (Impact : moyen, Effort : faible)

**Action :** Analyser les performances par pays et ajuster les enchères.

Si le Canada convertit mieux que la France (CPCs plus bas, même taux de conversion) :
→ Augmenter l'enchère pour le Canada de +20%
→ Réduire l'enchère pour la France de -10%

**Procédure :**
1. Google Ads > Emplacements
2. Trier par "Conversions" décroissant
3. Ajuster les enchères des emplacements selon les données

---

### Levier 6 — Enchères (Impact : moyen, Effort : moyen)

**Progression recommandée :**

| Phase | Stratégie | Condition |
|---|---|---|
| M1 (0-10 conversions) | CPC manuel | Toujours |
| M2 (10-30 conversions) | CPC manuel + ajustements | Si données suffisantes |
| M3 (30-50 conversions) | Maximiser les conversions | Seulement si > 30 conv/mois |
| M4+ (50+ conversions/mois) | CPA cible | Données robustes |

**Ne jamais activer Smart Bidding avant 30 conversions par mois** — l'algorithme manque de données pour être fiable.

---

### Levier 7 — Termes de recherche (Impact : moyen, Effort : faible — hebdomadaire)

**Action :** Analyser les requêtes réelles des utilisateurs chaque semaine.

1. Google Ads > Insights > Termes de recherche
2. Identifier les requêtes non pertinentes → ajouter en négatifs
3. Identifier les requêtes pertinentes non ciblées → créer des mots-clés dédiés

**Exemple de requête non pertinente à exclure :**
"formation business en ligne gratuite" → exclure "gratuite"

---

### Levier 8 — Heure et jour (Impact : faible, Effort : faible — après M1)

**Action :** Identifier les créneaux horaires à meilleur ROAS.

1. Google Ads > Paramètres > Calendrier de diffusion
2. Analyser : quels jours/heures ont le meilleur taux de conversion
3. Réduire les enchères de -50% sur les créneaux non performants

**Astuce :** Le trafic professionnel (entrepreneur qui cherche une formation) est souvent plus fort le soir (20h-23h) et le week-end matin.

---

## Scénarios ROAS et actions

### Scénario A : ROAS 0.3 après M1

**Diagnostic :** La campagne dépense mais ne convertit pas.  
**Actions prioritaires :**
1. Vérifier que le tracking fonctionne (conversions bien comptées)
2. Analyser le taux de rebond sur les landing pages (si > 80% → problème de page)
3. Auditer les mots-clés : beaucoup de clics sur des requêtes non pertinentes ?
4. Si tout est OK → le marché est peut-être saturé sur ces mots-clés. Tester de nouvelles catégories.

### Scénario B : ROAS 0.8 après M1

**Diagnostic :** Proche du point mort. La direction est bonne.  
**Actions :**
1. Concentrer le budget sur les 2-3 mots-clés qui ont converti
2. Pauser tout ce qui n'a pas converti
3. Améliorer les annonces du groupe le plus performant
4. Objectif M2 : ROAS 1.2+

### Scénario C : ROAS 1.5 après M1

**Diagnostic :** Excellent pour un premier mois. Scaler.  
**Actions :**
1. Doubler le budget ($200/mois)
2. Créer 2 nouveaux groupes d'annonces
3. Tester le remarketing (si audience GA4 ≥ 100 utilisateurs)
4. Objectif M2 : ROAS 2.0+

---

## Notes

- Le ROAS Google Ads est mesuré sur les ventes directement attribuées (dernier clic). Le ROAS réel peut être plus élevé (conversions indirectes via retargeting, email, organique)
- Ne pas comparer le ROAS Ads au ROAS d'un business mature — les premiers mois sont des investissements d'apprentissage
- Avec Consent Mode v2, les conversions sont sous-estimées de 15-30% — le ROAS réel est donc meilleur que ce que reportent les outils
