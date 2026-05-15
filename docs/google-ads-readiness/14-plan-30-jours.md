# 14 — Plan d'action J1 à J30

---

## Vue d'ensemble

```
J1-J5   : Setup GA4 + Consent Mode v2
J6-J10  : Setup Google Ads + configuration conversion
J11-J12 : Vérification tracking + test achat
J13     : Lancement campagne (budget $3.30/jour)
J14-J20 : Observation et premiers ajustements
J21-J27 : Optimisations données
J28-J30 : Bilan M1 + décision M2
```

---

## J1-J5 : Setup GA4 + Consent Mode v2

### J1 — Créer la property GA4

**Qui :** Marcus (authentification obligatoire)  
**Action :** Suivre `docs/google-ads-readiness/02-setup-ga4.md` — Étapes 1 à 3  
**Livrable :** Measurement ID `G-XXXXXXXXXX` noté et communiqué à l'agent

**Qui :** Agent  
**Action :** Configurer le plugin GA4 sur WordPress avec le Measurement ID  
**Livrable :** Tag GA4 visible dans Tag Assistant

---

### J2 — Consent Mode v2

**Qui :** Marcus  
**Action :** Installer CookieYes + activer Consent Mode v2 (voir doc 05)  
**Livrable :** Bandeau cookies affiché + Consent Mode vérifié dans Tag Assistant

---

### J3 — Vérification GA4

**Qui :** Agent (si accès aux données) / Marcus  
**Action :** Tester en temps réel — naviguer sur le site, vérifier que les `page_view` remontent  
**Livrable :** Données visibles dans GA4 > Rapports > Temps réel

---

### J4 — Test achat GA4

**Qui :** Marcus  
**Action :**
1. Créer un coupon 100% dans WooCommerce
2. Acheter une formation avec ce coupon
3. Vérifier dans GA4 Temps réel que l'événement `purchase` remonte avec la bonne valeur  
**Livrable :** Screenshot de l'événement `purchase` dans GA4

---

### J5 — Optimisations landing pages

**Qui :** Agent  
**Action :** Améliorer les H1 et la structure des pages catégorie formations (voir doc 09)  
**Livrable :** Pages `/formations/business/`, `/formations/marketing-digital/`, `/formations/mindset/` optimisées

---

## J6-J10 : Setup Google Ads

### J6 — Créer le compte Google Ads

**Qui :** Marcus  
**Action :** Suivre doc 03 — Étapes 1 à 3 (création compte, mode Expert, lien GA4)  
**Livrable :** Compte Google Ads actif, lié à GA4

---

### J7 — Configurer les conversions

**Qui :** Marcus + Agent  
**Action :** Importer l'événement `purchase` de GA4 dans Google Ads (voir doc 04)  
**Livrable :** Conversion "purchase" avec status "Active" dans Google Ads

---

### J8 — Créer les annonces

**Qui :** Agent  
**Action :** Rédiger les annonces finales pour les 3 groupes (voir doc 08)  
**Livrable :** Fichier texte avec tous les titres et descriptions prêts à copier-coller

---

### J9 — Créer la campagne

**Qui :** Marcus (avec le guide de l'agent)  
**Action :** Créer la campagne + 3 groupes d'annonces + ajouter les mots-clés + les négatifs  
**Livrable :** Campagne créée avec statut "En veille" (pas encore lancée)

---

### J10 — Ajouter les extensions d'annonces

**Qui :** Marcus  
**Action :** Ajouter sitelinks, callouts, structured snippets (voir doc 08)  
**Livrable :** Extensions visibles dans la campagne

---

## J11-J12 : Vérification finale avant lancement

### J11 — Checklist pré-lancement

- [ ] Tag GA4 actif et vérifié
- [ ] Consent Mode v2 actif
- [ ] Conversion `purchase` status "Active" dans Google Ads
- [ ] 3 groupes d'annonces avec au moins 1 annonce chacun
- [ ] Mots-clés négatifs ajoutés
- [ ] Budget quotidien : $3.30
- [ ] URLs de destination fonctionnelles et optimisées
- [ ] Annonces : pas de promesses de gains garantis

### J12 — Vérification par l'agent

Marcus partage :
- Screenshot de la campagne Google Ads (vue structure)
- Screenshot des conversions (status)

Agent valide ou identifie les corrections nécessaires.

---

## J13 : Lancement

**Qui :** Marcus  
**Action :** Activer la campagne (changer statut de "En veille" à "Activé")  
**Heure recommandée :** Lundi matin (9h heure France) pour capter le trafic professionnel

**Qui :** Agent  
**Action :** Confirmer le lancement + créer le tableau de bord de suivi hebdomadaire (voir doc 10)

---

## J14-J20 : Observation

**Mode :** Observer sans toucher (laisser Google collecter des données)

**Exceptions — agir immédiatement si :**
- Budget épuisé avant 18h chaque jour → Baisser les enchères de 20%
- Annonce refusée → Corriger le message et soumettre de nouveau
- Aucune impression après 48h → Vérifier que la campagne est bien active et les mots-clés approuvés

**Rapport J14 (agent) :** Premiers chiffres — impressions, clics, CTR, coût

---

## J21-J27 : Premières optimisations

**Qui :** Agent (analyse) + Marcus (exécution)

**Actions basées sur données :**
1. Termes de recherche : ajouter les négatifs identifiés
2. Mots-clés : pauser ceux avec > 15 clics et 0 impression de qualité
3. Annonces : identifier le meilleur CTR par groupe
4. Enchères : ajuster selon les données par groupe

**Rapport J21 :** Analyse complète semaine 1 + recommandations week 2

---

## J28-J30 : Bilan M1

**Qui :** Agent

**Rapport de bilan :**
1. Dépense totale vs budget
2. ROAS réel
3. Conversions : nombre + valeur moyenne
4. Top 3 mots-clés (par conversions)
5. Flop 3 mots-clés (par coût sans conversion)
6. Taux de conversion landing pages
7. Recommandation pour M2 : continuer / optimiser / pivoter / escalader

**Décision Marcus :**
- Budget M2 (validation requise si escalade)
- Ajout de nouveaux groupes d'annonces
- Abandon de catégories non performantes

---

## Notes

- Ce plan suppose que le site est en ligne et fonctionnel avant J1
- Si le site n'est pas encore lancé à J1, toute la timeline se décale
- La deadline migration cours (6 juillet 2026) ne dépend pas de ce plan — les deux peuvent avancer en parallèle
- En cas de problème bloquant non documenté → contacter l'agent via Claude Code avec le message d'erreur complet
