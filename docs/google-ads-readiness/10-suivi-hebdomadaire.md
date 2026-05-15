# 10 — Routine de suivi hebdomadaire

---

## Fréquence recommandée

- **Quotidien (5 min)** : Vérifier que le budget n'est pas épuisé avant la fin de journée
- **Hebdomadaire (30 min)** : Analyse complète + optimisations
- **Mensuel (1h)** : Bilan, décision de budget, ajustements stratégiques

---

## Routine quotidienne (5 min)

1. Google Ads > Vue d'ensemble
2. Vérifier : Budget quotidien utilisé (si > 90% avant 20h → baisser les enchères)
3. Vérifier : Pas d'alerte de refus d'annonce
4. Si conversion ce jour → noter dans le journal (voir bas de doc)

---

## Routine hebdomadaire (30 min)

### Étape 1 — Tableau de bord Google Ads (10 min)

**Vue campagne :**

| Métrique | Semaine en cours | Semaine précédente | Alerte si... |
|---|---|---|---|
| Impressions | __ | __ | < 500/semaine |
| Clics | __ | __ | < 20/semaine |
| CTR | __ | __ | < 2% |
| CPC moyen | __ | __ | > $1.50 |
| Conversions | __ | __ | 0 après 2 semaines |
| Coût/conversion | __ | __ | > $50 |
| ROAS | __ | __ | < 0.5 après M1 |

**Vue mots-clés :** Trier par "Coût" décroissant → voir où va l'argent

**Vue termes de recherche :** Identifier les requêtes non pertinentes → ajouter en négatifs

### Étape 2 — Tableau de bord GA4 (10 min)

GA4 > Rapports > Acquisitions > Acquisition de trafic :
- Filtrer Source/Medium = "google / cpc"
- Vérifier : sessions, durée moyenne, pages vues, conversions

GA4 > Rapports > Monétisation :
- Revenu de la semaine
- Nombre de transactions
- Panier moyen

### Étape 3 — Optimisations (10 min)

**Mots-clés :**
- Pauser les mots-clés avec > 30 clics et 0 conversion
- Augmenter l'enchère (+20%) sur les mots-clés avec conversions

**Annonces :**
- Si CTR < 1.5% → créer une variante d'annonce avec message différent
- Si une annonce a CTR > 5% → identifier ce qui fonctionne et dupliquer

**Mots-clés négatifs :**
- Aller dans "Termes de recherche"
- Identifier les requêtes hors-sujet
- Ajouter en négatifs

---

## Tableau de bord hebdomadaire (à remplir chaque semaine)

```
Semaine du : ___________

GOOGLE ADS
-----------
Dépense totale : $___
Impressions : ___
Clics : ___
CTR : ___%
CPC moyen : $___
Conversions : ___
Revenu attributé : $___
ROAS : ___

GA4
-----------
Sessions organiques : ___
Sessions payantes (google/cpc) : ___
Taux de rebond (payant) : ___%
Durée moyenne session : ___
Transactions totales : ___
Revenu total : $___

ACTIONS PRISES CETTE SEMAINE
-----------------------------
[ ] Négatifs ajoutés : _______________
[ ] Mots-clés pausés : _______________
[ ] Enchères ajustées : _______________
[ ] Annonces modifiées : _______________

OBJECTIFS SEMAINE PROCHAINE
----------------------------
1. ___________________________
2. ___________________________
```

---

## Signaux d'alerte et actions

| Signal | Seuil d'alerte | Action immédiate |
|---|---|---|
| Budget épuisé avant 18h | Tous les jours | Baisser les enchères de 15% |
| CTR global < 1.5% | 2 semaines consécutives | Réécrire les annonces |
| 0 conversion après 50 clics | J+15 | Revoir les landing pages |
| CPC > $2 en moyenne | J+7 | Réduire les enchères + supprimer mots-clés coûteux |
| ROAS < 0.3 après M1 | Fin du mois | Pause campagne + audit complet |

---

## Décision mensuelle : continuer, optimiser, ou stopper

À la fin de chaque mois, répondre à ces questions :

1. **Le tracking fonctionne-t-il ?** (les conversions sont-elles comptabilisées)
2. **Le ROAS progresse-t-il ?** (M1 < M2 < M3 ?)
3. **Quels mots-clés ont converti ?** (concentration du budget là-dessus)
4. **La landing page est-elle le goulot d'étranglement ?** (beaucoup de clics, peu de conversions)

**Critères pour doubler le budget :**
- ROAS ≥ 1.5 sur 2 semaines consécutives
- ≥ 5 conversions le dernier mois
- Tracking vérifié et fiable

---

## Notes

- Garder un historique des tableaux de bord hebdomadaires — la progression se voit sur la durée
- Ne pas changer plusieurs variables en même temps (annonces + enchères + mots-clés) — impossible d'isoler ce qui a marché
- Une semaine sans données significatives (< 20 clics) ne justifie pas de changements
