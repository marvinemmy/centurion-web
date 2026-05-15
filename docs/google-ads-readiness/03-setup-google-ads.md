# 03 — Création compte Google Ads + première campagne

---

## Étape 1 — Créer le compte Google Ads

1. Aller sur ads.google.com
2. Cliquer "Commencer maintenant"
3. Se connecter avec le compte Google de Marcus Vance
4. **Mode Expert** (important) : cliquer "Passer en mode expert" dès le début
   - Le mode "Intelligent" automatise trop et est moins contrôlable
5. Choisir "Créer un compte sans campagne" pour configurer avant de lancer
6. Remplir :
   - Pays de facturation : États-Unis (Wyoming)
   - Devise : USD
   - Fuseau horaire : Central Time (Wyoming)

**IMPORTANT :** Ne pas créer de campagne pendant l'inscription — Google pousse à créer une campagne tout de suite. Résister et choisir "sans campagne".

---

## Étape 2 — Paramètres du compte

Dans Google Ads > Paramètres > Compte :

- **Tracking automatique des tags :** Activer (nécessaire pour tracker les conversions)
- **Accès utilisateurs :** Ajouter l'email de l'agent si accès API prévu
- **Notifications :** Configurer les alertes budget (seuil: 80% du budget quotidien atteint)

---

## Étape 3 — Lier GA4 à Google Ads

1. Google Ads > Outils > Liaisons > Google Analytics 4
2. Sélectionner la property `marcusvance.com`
3. Activer l'import des conversions GA4
4. Activer les listes de remarketing

---

## Étape 4 — Configurer les conversions

### Importer depuis GA4

1. Google Ads > Outils > Mesures > Conversions
2. Cliquer "+" > Importer > Google Analytics 4
3. Sélectionner l'événement `purchase`
4. Paramètres :
   - **Catégorie :** Achat
   - **Valeur :** Utiliser la valeur de conversion (montant réel de chaque transaction)
   - **Comptage :** Chaque (compter chaque achat, pas juste le premier)
   - **Fenêtre de conversion :** 30 jours (cohérent avec notre garantie remboursement)

---

## Étape 5 — Créer la première campagne

### Paramètres de campagne

- **Type :** Réseau de Recherche
- **Objectif :** Ventes
- **Nom :** "MV - Search - Formations - FR"
- **Réseaux :** Réseau de recherche uniquement (décocher Display et Search Partners au lancement)
- **Emplacements géographiques :**
  - France ✅
  - Belgique ✅
  - Suisse ✅
  - Canada ✅
  - Exclure : tout autre pays
- **Langues :** Français
- **Budget quotidien :** $3.30 (= $100/mois)
- **Stratégie d'enchères :** CPC manuel (commencer à $0.80 max par clic)
- **Calendrier :** Tous les jours, toutes les heures (ajuster après 2 semaines selon données)

### Paramètres avancés

- **Rotation des annonces :** Ne pas optimiser (montrer les annonces de façon équitable au début)
- **Extensions :** Ajouter des extensions de liens annexes (voir doc 08)

---

## Étape 6 — Créer les groupes d'annonces

Créer 3 groupes d'annonces (un par catégorie prioritaire) :

### Groupe 1 : Business en ligne

**Mots-clés (exact + expression) :**
```
[formation business en ligne]
[apprendre business en ligne]
[cours business débutant]
"formation business en ligne"
"créer son business en ligne"
"apprendre à créer un business"
```

**CPC max :** $0.80 (ajuster selon résultats)

### Groupe 2 : Marketing digital

**Mots-clés :**
```
[formation marketing digital]
[cours marketing digital débutant]
[apprendre marketing digital]
"formation marketing digital"
"stratégies marketing digital"
```

**CPC max :** $0.90

### Groupe 3 : Mindset entrepreneur

**Mots-clés :**
```
[formation mindset entrepreneur]
[développement personnel entrepreneur]
[mindset succès]
"mindset entrepreneur"
"formation développement personnel"
```

**CPC max :** $0.70

---

## Étape 7 — Mots-clés négatifs (obligatoire avant lancement)

Ajouter au niveau campagne pour éviter le gaspillage de budget :

```
gratuit
free
youtube
torrent
crack
pdf gratuit
cours gratuit
formation gratuite
comment faire sans payer
```

---

## Étape 8 — Vérification avant activation

- [ ] Tracking de conversion configuré et vérifié (status "Active" dans Outils > Conversions)
- [ ] GA4 lié et import de conversions activé
- [ ] Budget quotidien : $3.30
- [ ] Mots-clés négatifs ajoutés
- [ ] Au moins 1 annonce par groupe d'annonces (voir doc 08)
- [ ] URLs de destination fonctionnelles (tester chaque lien)
- [ ] Consent Mode v2 configuré (voir doc 05)

---

## Notes

- Ne pas activer la campagne tant que le tracking n'est pas vérifié — risque de dépenser sans données
- Le premier week-end, les CPCs sont souvent plus bas — lancer un lundi pour avoir des données en semaine
- Google prend 24-48h pour approuver les annonces
- Si annonce refusée : voir les règles Google Ads pour les formations (pas de promesses de revenus garantis)
