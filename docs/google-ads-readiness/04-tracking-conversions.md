# 04 — Tracking des conversions WooCommerce + GA4

---

## Objectif

Mesurer exactement combien de formations sont achetées via Google Ads, et pour quel revenu. Sans ça, impossible d'optimiser.

---

## Architecture du tracking

```
Visiteur clique sur annonce Google Ads
    ↓
Arrive sur marcusvance.com/formations/business/
    ↓
Ajoute une formation au panier
    ↓ [événement add_to_cart → GA4]
Passe en caisse
    ↓ [événement begin_checkout → GA4]
Paye via Stripe/PayPal
    ↓ [événement purchase → GA4 → Google Ads]
Page de confirmation /order-received/
```

---

## Configuration WooCommerce → GA4

### Option 1 : Plugin "WooCommerce Google Analytics Integration" (recommandé)

1. Extensions > Ajouter > Chercher "WooCommerce Google Analytics Integration"
2. Installer et activer
3. WooCommerce > Paramètres > Intégrations > Google Analytics :
   - **Google Analytics Tracking ID :** `G-XXXXXXXXXX`
   - **Activer l'e-commerce amélioré :** ✅
   - **Suivre les pages 404 :** ✅
   - **Suivre le retrait du panier :** ✅
4. Enregistrer

### Option 2 : Via Rank Math (si Rank Math est installé)

Rank Math gère nativement WooCommerce + GA4 si :
- GA4 est connecté dans Rank Math > Analytics
- "Activer le suivi des événements e-commerce" est coché

---

## Vérification du tracking

### Test 1 : Mode aperçu GA4

1. GA4 > Configurer > DebugView
2. Sur le site, effectuer une commande test (montant $0 ou utiliser coupon 100%)
3. Vérifier dans DebugView que ces événements apparaissent :
   - `page_view`
   - `view_item`
   - `add_to_cart`
   - `begin_checkout`
   - `purchase`

### Test 2 : Rapport Temps réel GA4

1. GA4 > Rapports > Temps réel
2. Effectuer l'achat test
3. L'événement `purchase` doit apparaître dans les 60 secondes

### Test 3 : Vérifier les paramètres de l'événement purchase

L'événement `purchase` doit envoyer :
```json
{
  "transaction_id": "order_123",
  "value": 19.00,
  "currency": "USD",
  "items": [{
    "item_id": "formation-business-123",
    "item_name": "Nom de la formation",
    "price": 19.00,
    "quantity": 1
  }]
}
```

---

## Configuration des conversions dans Google Ads

### Importer depuis GA4

1. Google Ads > Outils > Mesures > Conversions > "+"
2. Importer > Google Analytics 4 > Continuer
3. Sélectionner `purchase`
4. Paramètres :
   - **Valeur de conversion :** Utiliser la valeur de chaque conversion (revenus réels)
   - **Comptage :** Chaque
   - **Fenêtre :** 30 jours clic, 1 jour vue

### Vérifier que la conversion est "Active"

Google Ads > Outils > Conversions  
Status attendu : **Active** (avec icône verte)

Si status "Aucune activité récente" après 7 jours → problème de tracking à investiguer.

---

## Cas d'erreur courants

| Problème | Diagnostic | Solution |
|---|---|---|
| `purchase` ne remonte pas | Plugin mal configuré | Désinstaller/réinstaller le plugin GA4 WooCommerce |
| Valeur incorrecte ($0) | Devise mal configurée | Vérifier que WooCommerce et GA4 utilisent la même devise (USD) |
| Doublons de conversions | Tag installé deux fois | Vérifier qu'il n'y a qu'une seule source de tag GA4 (pas Rank Math + plugin séparé) |
| Conversions manquantes (Consent Mode) | Visiteurs refusant les cookies | Normal avec Consent Mode v2 — Google modélise les conversions manquantes |

---

## Impact du Consent Mode v2

Avec le Consent Mode v2, les visiteurs UE qui refusent les cookies analytiques ne transmettent pas l'événement `purchase`. Google modélise ces conversions manquantes (estimations).

**Conséquence pratique :** Les conversions rapportées dans Google Ads seront légèrement sous-estimées (5-20% selon le taux de refus). C'est normal et conforme à la loi.

---

## Notes

- Ne jamais tester avec de vraies cartes — utiliser le mode test Stripe et des coupons 100%
- Après configuration, attendre 24h pour que les données remontent dans les rapports
- L'événement purchase doit être vérifié **avant** de lancer les campagnes payantes
