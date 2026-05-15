# 07 — Structure de campagne pour $100/mois

---

## Contrainte

**$100/mois = $3.30/jour.** À $0.80 CPC moyen, ça donne ~4 clics/jour soit ~120 clics/mois. Ce budget impose des choix drastiques.

---

## Structure recommandée (phase 1 — mois 1)

```
Compte Google Ads : marcusvance.com
│
└── Campagne 1 : "MV - Search - Formations - FR"
      Budget : $3.30/jour
      Réseau : Recherche uniquement
      Géo : France, Belgique, Suisse, Canada francophone
      Langue : Français
      Enchères : CPC manuel ($0.80 max)
      │
      ├── Groupe 1 : "Business en ligne"
      │     Mots-clés (5-8) : voir doc 06
      │     URL de destination : /formations/business/
      │     Enchère groupe : $0.80
      │
      ├── Groupe 2 : "Marketing digital"
      │     Mots-clés (5-8) : voir doc 06
      │     URL de destination : /formations/marketing-digital/
      │     Enchère groupe : $0.90
      │
      └── Groupe 3 : "Mindset entrepreneur"
            Mots-clés (5-8) : voir doc 06
            URL de destination : /formations/mindset/
            Enchère groupe : $0.70
```

---

## Allocation budgétaire quotidienne

Le budget quotidien est au niveau campagne ($3.30/jour). Google Ads répartit automatiquement entre les groupes selon les opportunités.

Pour orienter la répartition, ajuster les enchères par groupe :
- Groupe avec meilleur potentiel → enchère plus haute → plus d'impressions
- Groupe qui gaspille → baisser enchère ou pauser

---

## Métriques attendues mois 1

Avec $100, CPM ~$15, CTR ~3% :

| Métrique | Estimation mois 1 |
|---|---|
| Impressions | ~3000 |
| Clics | ~90-120 |
| CTR | 3-4% |
| CPC moyen | $0.80-1.10 |
| Taux de conversion | 1-3% |
| Conversions estimées | 1-4 |
| Panier moyen | $15-25 |
| Revenu estimé | $15-100 |
| **ROAS estimé** | **0.15 → 1.0** |

**Interprétation :** Le premier mois est rarement profitable avec ce budget. L'objectif principal est de collecter des données (quels mots-clés convertissent, quel message résonne).

---

## Règle de décision : Couper ou garder un mot-clé

Après 30 clics sur un mot-clé sans conversion → **Pauser le mot-clé**

Après 10 clics avec 1+ conversion → **Garder et augmenter l'enchère de 20%**

Après 30 clics avec CTR < 1% → **Réviser les annonces** (le message ne résonne pas)

---

## Évolution structure en mois 2-3

Si mois 1 génère ≥ 2 conversions avec ROAS ≥ 0.5 :

```
└── Campagne 1 : "MV - Search - Formations - FR" (budget +50%)
      + Groupe 4 : "Sales & Closing" (nouveau)
      + Groupe 5 : "Tunnel de vente" (nouveau)

└── Campagne 2 : "MV - Remarketing - FR" (nouveau)
      Audience : Visiteurs site (GA4)
      Budget : $30/mois
      Enchères : CPM cible
```

---

## Ce qu'on NE fait pas au lancement

- ❌ Performance Max — trop peu de contrôle, nécessite données historiques
- ❌ Shopping campaigns — format mal adapté aux formations numériques
- ❌ YouTube Ads — budget trop faible pour avoir de l'impact
- ❌ Display — faible intent, CTR bas, gaspillage pour ce budget
- ❌ Smart Bidding — pas assez de conversions pour que l'algo apprenne (< 50/mois)

---

## Notes

- $100 est un budget de test, pas un budget de scale
- Le retour sur investissement se mesure sur 3 mois minimum, pas 1 mois
- Si après 2 mois aucune conversion → revoir les landing pages avant de changer les annonces
- Un ROAS de 0.5 en mois 1 avec des optimisations croissantes peut devenir 2.0 en mois 3
