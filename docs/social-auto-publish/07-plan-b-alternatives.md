# 07 — Plan B : solutions de secours

---

## Quand activer le Plan B ?

- Le plugin Social Media Auto Publish ne répond plus aux mises à jour WordPress
- L'API Meta (Facebook/Instagram) change et casse l'intégration
- L'API LinkedIn change ses politiques (déjà arrivé plusieurs fois)
- Le plugin génère des erreurs répétées non résolvables
- Le support XYZScripts ne répond pas

**Seuil de déclenchement :** Si le plugin ne publie pas correctement pendant 7 jours consécutifs malgré les corrections → basculer sur une alternative.

---

## Alternative 1 — Jetpack Social (recommandé)

**Éditeur :** Automattic (mêmes développeurs que WordPress.com)  
**Tarif :** Plan payant (~$10/mois) mais fiabilité supérieure  
**Réseaux supportés :** Facebook, Instagram, LinkedIn, Tumblr, Mastodon

### Avantages
- Intégration native WordPress, maintenance assurée par Automattic
- Mise à jour automatique avec les changements d'API des réseaux
- Interface simple dans l'éditeur Gutenberg (bouton de partage au moment de la publication)

### Migration

1. Désactiver Social Media Auto Publish
2. Extensions > Ajouter > "Jetpack" > Installer > Activer
3. Connecter le site à WordPress.com (compte gratuit suffisant)
4. Activer le module "Publicize" dans Jetpack
5. Connecter Facebook, Instagram, LinkedIn (OAuth)
6. Les publications futures seront auto-partagées

**Durée de migration :** 30-60 minutes

---

## Alternative 2 — Blog2Social

**Éditeur :** Adenion GmbH  
**Tarif :** Freemium (version gratuite limitée, Pro ~$7/mois)  
**Réseaux supportés :** Facebook, Instagram, LinkedIn, Twitter, Pinterest, et plus

### Avantages
- Interface de personnalisation des messages par réseau très complète
- Planification horaire des publications (pas seulement "immédiat")
- Prévisualisation avant publication

### Migration

1. Désactiver Social Media Auto Publish
2. Extensions > Ajouter > "Blog2Social" > Installer > Activer
3. Se connecter à l'interface Blog2Social
4. Connecter les réseaux via OAuth
5. Configurer les formats par réseau

---

## Alternative 3 — Buffer (service externe)

**Éditeur :** Buffer Inc  
**Tarif :** $6/mois (3 canaux) ou $12/mois (6 canaux)  
**Réseaux supportés :** Tous les principaux réseaux

### Avantages
- Solution SaaS indépendante de WordPress (si WP pose problème)
- Analytics détaillés intégrés
- Planification avancée

### Intégration WordPress

Via le plugin "Buffer" disponible sur WordPress.org, ou via Zapier :
- Zapier > Trigger : "New Post in WordPress" → Action : "Create Post in Buffer"

### Migration

1. Créer un compte Buffer
2. Connecter les réseaux sociaux
3. Installer le plugin Buffer sur WordPress
4. Configurer le déclenchement sur publication

---

## Alternative 4 — Zapier (solution no-code flexible)

**Tarif :** $20/mois (plan Starter)  
**Avantage :** Totalement configurable, pas dépendant d'un plugin

### Zap à créer

```
Trigger : "New Post" dans WordPress (via WordPress plugin Zapier)
  ↓
Filtre : Post type = "post" ET Status = "publish"
  ↓
Action 1 : Create Post sur Facebook (via Facebook Pages action)
Action 2 : Create Media Post sur Instagram (via Instagram action)
Action 3 : Create Share sur LinkedIn (via LinkedIn action)
```

### Avantages
- Pas de dépendance à un plugin WordPress spécifique
- Facilement modifiable sans toucher au code
- Très fiable (Zapier gère les retries automatiquement)

---

## Comparaison des alternatives

| Solution | Fiabilité | Coût/mois | Complexité migration | Instagram natif |
|---|---|---|---|---|
| Social Media Auto Publish | ⭐⭐⭐ | Gratuit | — (solution actuelle) | ✅ |
| Jetpack Social | ⭐⭐⭐⭐⭐ | $10 | Faible (30 min) | ✅ |
| Blog2Social | ⭐⭐⭐⭐ | $7 | Faible (30 min) | ✅ |
| Buffer | ⭐⭐⭐⭐⭐ | $6-12 | Moyenne (1h) | ✅ |
| Zapier | ⭐⭐⭐⭐⭐ | $20 | Haute (2-3h) | ✅ |

---

## Politique Meta : risques à connaître

Meta (Facebook/Instagram) a historiquement changé ses politiques API de façon drastique :
- **2018 :** Révision massive après Cambridge Analytica → nombreux plugins cassés
- **2021 :** Nouvelles restrictions sur l'API Instagram
- **2024 :** Consent Mode et nouvelles règles sur les données UE

**Mitigation :** Maintenir les plugins à jour + suivre le blog developers.facebook.com pour les annonces de changements.

---

## Procédure de bascule urgente

Si le plugin plante et que des articles sont publiés sans partage social :

### Solution temporaire manuelle

1. Identifier les articles non partagés (consulter les logs du plugin)
2. Les partager manuellement sur chaque réseau (15-20 min par article)
3. Activer la solution alternative en parallèle
4. Une fois l'alternative validée, la remettre en mode automatique

### Modèle de message d'urgence (copier-coller manuel)

```
[TITRE DE L'ARTICLE]

[Extrait de 2-3 phrases]

Lire l'article : [URL]

#hashtags
```

---

## Notes

- Le plugin Social Media Auto Publish est gratuit et fonctionnel mais moins maintenu que les alternatives payantes
- Budgéter $10/mois pour Jetpack Social si des problèmes récurrents surviennent — c'est le meilleur investissement fiabilité
- Zapier est la solution la plus pérenne à long terme mais nécessite un investissement initial de setup
- Ne jamais dépendre d'un seul outil pour la distribution de contenu — avoir toujours un Plan B documenté
