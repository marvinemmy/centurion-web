# 02 — Configuration Google Analytics 4 (GA4)

**Prérequis :** Compte Google (Gmail) actif

---

## Étape 1 — Créer la property GA4

1. Aller sur analytics.google.com
2. Cliquer "Créer une propriété"
3. Remplir :
   - **Nom de la propriété :** marcusvance.com
   - **Fuseau horaire :** France (Europe/Paris) — pour les rapports en heure française
   - **Devise :** USD (dollar américain — cohérent avec les prix des formations)
4. Informations sur l'entreprise :
   - Secteur : Éducation
   - Taille : Petite entreprise (1-10 employés)
5. Objectif : "Examiner le comportement des utilisateurs"
6. Cliquer "Créer"

**Résultat :** Un **Measurement ID** au format `G-XXXXXXXXXX` — noter ce code, il sera utilisé dans WordPress.

---

## Étape 2 — Installer GA4 sur WordPress

### Option A — Via Rank Math SEO (recommandé si Rank Math est installé)

1. wp-admin > Rank Math > Paramètres généraux > Analytics
2. Connecter avec Google
3. Sélectionner la property `marcusvance.com`
4. Enregistrer

### Option B — Via Site Kit by Google

1. wp-admin > Extensions > Ajouter > "Site Kit by Google" > Installer > Activer
2. Site Kit > Commencer la configuration
3. Connecter avec le compte Google
4. Vérifier la propriété du site
5. Activer Google Analytics > Sélectionner `marcusvance.com`

### Option C — Via plugin "GA Google Analytics"

1. Extensions > Ajouter > "GA Google Analytics" > Installer
2. Paramètres > Google Analytics : coller le Measurement ID `G-XXXXXXXXXX`
3. Enregistrer

---

## Étape 3 — Configurer les événements e-commerce

WooCommerce envoie automatiquement les événements si le plugin GA4 est configuré correctement. Vérifier dans GA4 > Configurer > Événements :

Événements attendus après un achat test :
- `page_view`
- `view_item` (sur une page de formation)
- `add_to_cart`
- `begin_checkout`
- `purchase` ← **CRITIQUE pour le tracking conversions**

Si `purchase` n'apparaît pas dans les 24h, installer "WooCommerce Google Analytics Integration" :
- Extensions > Ajouter > "WooCommerce Google Analytics Integration"

---

## Étape 4 — Marquer les conversions

1. GA4 > Configurer > Événements
2. Trouver l'événement `purchase`
3. Activer "Marquer comme conversion"

---

## Étape 5 — Lier GA4 à Google Ads

(Faire après création du compte Google Ads)

1. GA4 > Admin (icône engrenage) > Liens de produits > Google Ads
2. Cliquer "Lier" > Sélectionner le compte Google Ads
3. Activer les rapports Google Signals (pour le remarketing)

---

## Étape 6 — Vérification

Ouvrir Tag Assistant (tagassistant.google.com) :
1. Entrer l'URL `https://marcusvance.com`
2. Vérifier que le tag `G-XXXXXXXXXX` est détecté
3. Simuler un achat test → vérifier que l'événement `purchase` remonte dans GA4 > Temps réel

---

## Rapports essentiels à configurer

### Rapport 1 : Acquisitions par source

GA4 > Rapports > Acquisitions > Acquisition de trafic  
Colonnes : Sessions, Utilisateurs, Taux de conversion, Revenu

### Rapport 2 : Performances des formations

GA4 > Rapports > Monétisation > Vue d'ensemble  
Vérifier : Revenu par achat, Nombre de transactions, Panier moyen

### Rapport 3 : Parcours utilisateur

GA4 > Explorer > Entonnoir d'exploration  
Étapes : Page accueil → Page formation → Panier → Paiement → Confirmation

---

## Notes

- GA4 utilise un modèle de données événementiel (différent de l'ancien Universal Analytics)
- Les données mettent 24-48h à apparaître dans les rapports standard (utiliser "Temps réel" pour les vérifications immédiates)
- Conserver le Measurement ID `G-XXXXXXXXXX` en lieu sûr — il sera nécessaire pour Google Consent Mode v2
