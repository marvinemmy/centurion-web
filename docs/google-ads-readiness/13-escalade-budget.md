# 13 — Décisions d'escalade budgétaire

**Note :** L'escalade budgétaire est une décision stratégique qui **requiert la validation explicite de Marcus** avant exécution.

---

## Règle fondamentale

**Ne jamais doubler le budget avant d'avoir des données fiables sur au moins 7 jours consécutifs.**

Les algorithmes Google ont besoin de stabilité pour s'optimiser. Changer le budget brusquement réinitialise l'apprentissage.

---

## Grille de décision budgétaire

| Situation | ROAS | Conversions/mois | Décision recommandée |
|---|---|---|---|
| Mois 1, tracking OK | N/A | < 5 | Maintenir $100, optimiser |
| Mois 1, tracking cassé | N/A | 0 | Pause campagne, fixer le tracking d'abord |
| Fin M1 | > 1.5 | ≥ 5 | Proposer escalade à $200 |
| Fin M1 | 0.8-1.5 | 2-5 | Maintenir $100, optimiser mots-clés |
| Fin M1 | < 0.8 | < 2 | Audit complet avant toute escalade |
| Fin M2 | > 2.0 | ≥ 10 | Proposer escalade à $400 |
| Fin M2 | 1.5-2.0 | ≥ 8 | Escalade à $250-300 |
| Fin M3 | > 3.0 | ≥ 20 | Proposer escalade à $800+ |

---

## Processus d'escalade budgétaire

### Étape 1 : Vérification des conditions (agent)

Avant de recommander une escalade, vérifier :
- [ ] ROAS ≥ 1.5 sur les 7 derniers jours (pas seulement la moyenne du mois)
- [ ] Tracking des conversions vérifié et fiable
- [ ] Aucune annonce refusée ou en attente d'approbation
- [ ] Les mots-clés qui convertissent sont identifiés (pas juste le groupe global)
- [ ] La landing page n'est pas le goulot d'étranglement (taux de conversion > 2%)

### Étape 2 : Recommandation à Marcus (agent)

Format de recommandation :

```
RECOMMANDATION D'ESCALADE BUDGÉTAIRE
Date : [DATE]

Contexte :
- Dépense du mois : $[X]
- Revenu attribué : $[Y]
- ROAS : [Z]
- Conversions : [N]
- Mots-clés qui convertissent : [liste]

Recommandation : Passer de $[A]/mois à $[B]/mois
Raison : [justification data-driven]
Risque : [ce qui pourrait mal se passer]
Attente : ROAS [cible] en [délai]

→ Répondre OUI pour activer / NON pour maintenir le budget actuel
```

### Étape 3 : Validation Marcus

**Marcus doit explicitement valider l'escalade** — c'est une exception aux règles d'autonomie automatique.

### Étape 4 : Implémentation (agent documente, Marcus exécute)

1. Google Ads > Campagne > Modifier le budget
2. Changer le budget quotidien (ex: $3.30 → $6.60 pour passer à $200/mois)
3. **Ne pas changer en même temps :** stratégie d'enchères, mots-clés, annonces
4. Laisser 7 jours avant d'évaluer l'impact

---

## Simulation d'escalade

### Scénario : Fin M1, ROAS = 2.0, 5 conversions

```
Budget actuel : $100/mois ($3.30/jour)
Clics : 100
Conversions : 5 (taux de conv : 5%)
Panier moyen : $40
Revenu : $200
ROAS : 2.0

→ Si on double à $200/mois :
Clics estimés : 200
Conversions estimées : 10 (même taux)
Revenu estimé : $400
ROAS estimé : 2.0 (stable si le marché supporte le volume)
Profit supplémentaire : +$200 revenu pour +$100 dépense

→ RECOMMANDATION : Escalade à $200 justifiée
```

### Scénario : Fin M1, ROAS = 0.5, 1 conversion

```
Budget actuel : $100/mois
Clics : 100
Conversions : 1
Revenu : $20
ROAS : 0.2

→ Escalade NON recommandée
→ Action : Auditer les landing pages + mots-clés
→ Maintenir $100 jusqu'à ROAS ≥ 1.0
```

---

## Plafond budgétaire sans validation

Aucune escalade automatique au-delà de **$500/mois** sans validation stratégique complète de Marcus (revue du plan media buying, des marges produits, de la capacité de livraison).

---

## Notes

- La vitesse d'escalade dépend de la compétitivité des mots-clés : certains marchés saturent rapidement (les CPCs augmentent quand on dépense plus)
- Ne jamais augmenter le budget un vendredi/weekend — les conversions sont imprévisibles et les données du weekend ne sont pas représentatives
- Préférer une augmentation de 50% à un doublement — moins de risque d'instabilité de l'algorithme
