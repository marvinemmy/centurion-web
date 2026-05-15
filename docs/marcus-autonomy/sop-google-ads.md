# SOP 06 — Google Ads + GA4 : lancement et gestion

**Version :** 1.0  
**Dernière mise à jour :** 11 mai 2026  
**Auteur :** Agent Claude  
**Temps estimé :** 4-8h (setup initial) / 30 min/semaine (optimisation)  
**Fréquence :** Setup une fois, révision hebdomadaire

---

## Objectif

Lancer et gérer des campagnes Google Ads rentables sur marcusvance.com avec un budget $100/mois, objectif ROAS ≥ 1 dès le premier mois.

---

## Documentation complète

La documentation détaillée se trouve dans `docs/google-ads-readiness/` (14 documents).

---

## Prérequis avant de lancer

- [ ] Google Ads compte créé (ads.google.com)
- [ ] GA4 property créée et connectée à WordPress
- [ ] Google Ads lié à GA4 (dans Google Ads > Outils > Liaisons Google Analytics)
- [ ] Conversion "Achat" trackée dans GA4 (via WooCommerce + GA4)
- [ ] Google Consent Mode v2 configuré (plugin CookieYes ou Complianz)
- [ ] Au moins 5 formations publiées sur marcusvance.com avec leurs prix
- [ ] Page de remerciement post-achat `/order-received/` existante (WooCommerce)

---

## Configuration GA4

### Créer la property GA4

1. analytics.google.com > Créer une propriété
2. Nom : "marcusvance.com"
3. Fuseau horaire : Paris (ou Wyoming — cohérent avec le site)
4. Devise : USD

### Installer le tag GA4 sur WordPress

Via Rank Math SEO (si installé) :
- Rank Math > General Settings > Analytics > Google Analytics ID

Ou via plugin "Site Kit by Google" :
- Extensions > Ajouter > "Site Kit by Google" > Connecter > Google Analytics

### Configurer la conversion "Achat"

Dans GA4 > Configurer > Événements :
- WooCommerce envoie automatiquement l'événement `purchase` si bien configuré
- Marquer `purchase` comme conversion : Configurer > Conversions > Marquer comme conversion

---

## Première campagne : Search — Budget $100/mois

### Structure recommandée

```
Campagne : "Formations - Search - FR"
  ├── Groupe 1 : Business en ligne
  │     Mots-clés : "formation business en ligne", "apprendre business en ligne", "cours business débutant"
  │     Annonce → /formations/business/
  │
  ├── Groupe 2 : Marketing digital
  │     Mots-clés : "formation marketing digital", "apprendre marketing digital", "cours marketing digital"
  │     Annonce → /formations/marketing-digital/
  │
  └── Groupe 3 : Mindset entrepreneur
        Mots-clés : "formation mindset", "développement personnel entrepreneur", "mindset succès"
        Annonce → /formations/mindset/
```

### Paramètres campagne

- **Type** : Réseau de Recherche uniquement (pas Display au lancement)
- **Budget quotidien** : $3.30/jour ($100/mois)
- **Enchères** : Maximiser les conversions (avec CPA cible $15 max)
- **Ciblage géographique** : France + Belgique + Suisse + Canada francophone
- **Langue** : Français

### Structure des annonces (par groupe)

Chaque groupe d'annonces = 1 annonce responsive avec :
- **3 titres principaux** :
  - "[Catégorie] : Formation complète"
  - "Apprends à ton rythme — accès à vie"
  - "Dès $4 — Satisfait ou remboursé 30j"
- **2 descriptions** :
  - "Plus de 900 formations en business, marketing, mindset. Commence aujourd'hui pour [prix le + bas]."
  - "Accès immédiat. Garantie 30 jours. Format vidéo + PDF. Rejoins des milliers d'apprenants."
- **URL finale** : page catégorie correspondante
- **Chemin d'affichage** : `/formations/[catégorie]`

---

## Suivi hebdomadaire (30 minutes)

### Métriques à vérifier dans Google Ads

| Métrique | Alerte si... |
|---|---|
| CTR | < 2% sur search |
| CPC moyen | > $1.50 |
| Taux de conversion | < 1% |
| CPA | > $30 |
| ROAS | < 1.0 après 2 semaines |

### Actions correctives

| Problème | Action |
|---|---|
| CTR < 2% | Tester de nouveaux titres d'annonces |
| CPC > $1.50 | Réduire les enchères ou exclure les mots-clés trop chers |
| Pas de conversions après 1 semaine | Vérifier que le tracking fonctionne + tester la page de destination |
| ROAS < 1 après 2 semaines | Couper les mots-clés qui dépensent sans convertir |

### Rapport hebdomadaire (dans GA4)

1. GA4 > Rapports > Acquisitions > Acquisition de trafic
2. Filtrer par Source/Support = "google / cpc"
3. Vérifier : sessions, conversions, revenu

---

## Escalade budgétaire

| Semaine | Budget/mois | Condition pour augmenter |
|---|---|---|
| S1-S2 | $100 | Toujours |
| S3-S4 | $100 → $200 | ROAS ≥ 1.5 confirmé |
| M2 | $200 → $400 | ROAS ≥ 2.0 sur 2 semaines |
| M3+ | Selon ROAS | Chaque doublement si ROAS ≥ 2.0 |

**Règle d'or :** Ne jamais doubler le budget si le ROAS n'est pas confirmé sur au moins 7 jours consécutifs.

---

## Notes

- Démarrer uniquement Search (pas Performance Max, pas Display) — plus de contrôle pour débuter
- Le remarketing (ciblage des visiteurs du site) peut être ajouté en M2 si GA4 collecte assez de données (500+ visiteurs/mois)
- Les mots-clés branded ("marcus vance formation") à ajouter une fois que la notoriété existe
- Budget $100 = environ 65-100 clics/mois — suffisant pour valider les annonces, pas pour scaler
- Documentation détaillée dans `docs/google-ads-readiness/`
