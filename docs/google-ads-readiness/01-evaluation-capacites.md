# 01 — Évaluation honnête des capacités Google Ads

**Date :** 11 mai 2026

---

## Méthode d'évaluation

Score de 1 à 10 par domaine. Évaluation basée sur :
- Ce que l'agent peut faire de façon fiable
- Ce qui requiert une intervention humaine de Marcus
- Ce qui est hors de portée sans expérience ou données préalables

---

## Évaluation par domaine

### 1. Configuration technique (GA4 + Ads)

**Score : 8/10**

**Ce qu'on peut faire :**
- Créer la property GA4, configurer les événements, lier GA4 à Google Ads
- Installer le tag GA4 sur WordPress via Rank Math ou plugin dédié
- Vérifier que le tag fonctionne avec Google Tag Assistant

**Ce qui requiert Marcus :**
- Accès aux comptes Google (Gmail, Google Ads, GA4) pour les étapes d'authentification
- Accepter les conditions d'utilisation

**Limite :** Sans accès direct aux comptes, l'agent peut rédiger les instructions mais pas exécuter les clics dans les interfaces Google.

---

### 2. Recherche de mots-clés

**Score : 7/10**

**Ce qu'on peut faire :**
- Identifier les mots-clés par catégorie de formation (business, marketing, mindset...)
- Distinguer intention transactionnelle ("acheter formation") vs informationnelle ("qu'est-ce que le copywriting")
- Estimer la concurrence relative (haute/moyenne/faible) par segment

**Limite :**
- Pas d'accès direct au Google Keyword Planner (nécessite compte Ads actif)
- Les volumes de recherche exacts ne sont pas disponibles sans outil payant (Semrush, Ahrefs)
- Les estimations reposent sur la connaissance du marché, pas sur des données temps réel

**Contournement :** Utiliser le Keyword Planner directement dans Google Ads (gratuit avec un compte) pour valider les volumes.

---

### 3. Structure de campagne

**Score : 9/10**

**Ce qu'on peut faire :**
- Concevoir une structure en campagnes/groupes d'annonces/mots-clés cohérente avec le budget
- Choisir les bons types de correspondance (exact, expression, large modifiée)
- Recommander les paramètres de ciblage géographique, linguistique, démographique

**Limite :**
- La structure optimale évolue selon les données réelles (CTR, CPC, conversions) — nécessite ajustement après 2 semaines

---

### 4. Rédaction des annonces

**Score : 9/10**

**Ce qu'on peut faire :**
- Rédiger des annonces responsive Search complètes (15 titres, 4 descriptions)
- Appliquer les meilleures pratiques copywriting (bénéfice client, urgence, preuve sociale, CTA)
- Adapter le message à chaque groupe d'annonces et à l'intention du mot-clé

**Limite :**
- Les annonces qui convertissent le mieux ne se savent qu'après tests réels
- La "voix" de Marcus Vance doit être validée par Marcus (pas d'imposture)

---

### 5. Tracking des conversions

**Score : 7/10**

**Ce qu'on peut faire :**
- Configurer le suivi de conversion WooCommerce vers GA4
- Vérifier que l'événement `purchase` remonte correctement
- Configurer les objectifs de conversion dans Google Ads

**Limite :**
- Si WooCommerce n'envoie pas correctement les événements, le debug nécessite un accès serveur
- Le Consent Mode v2 peut bloquer certaines conversions si mal configuré (données partielles)

---

### 6. Google Consent Mode v2

**Score : 8/10**

**Ce qu'on peut faire :**
- Documenter la configuration complète via CookieYes ou Complianz
- Expliquer l'impact sur les données GA4 (données modélisées vs mesurées)
- Vérifier la conformité via Tag Assistant

**Limite :**
- Configuration réelle dans le plugin = clics dans l'interface, nécessite Marcus
- Si le plugin ne supporte pas Consent Mode v2 nativement, intégration manuelle plus complexe

---

### 7. Optimisation des enchères

**Score : 5/10**

**Ce qu'on peut faire :**
- Recommander la stratégie initiale (Maximiser les conversions avec CPA cible)
- Savoir quand changer de stratégie d'enchères et vers quoi
- Analyser les métriques pour identifier les ajustements nécessaires

**Limite :**
- Les algorithmes Google nécessitent ~50 conversions/mois pour fonctionner correctement en Smart Bidding
- Avec $100/mois, atteindre 50 conversions est peu probable le premier mois
- Sans données suffisantes, le Smart Bidding est moins fiable que les enchères manuelles

**Recommandation :** Démarrer en CPC manuel, passer à Maximiser conversions quand ≥ 30 conversions sont atteintes.

---

### 8. Analyse des données

**Score : 8/10**

**Ce qu'on peut faire :**
- Lire et interpréter les rapports GA4 et Google Ads
- Identifier les mots-clés qui dépensent sans convertir
- Calculer le ROAS réel et comparer à l'objectif
- Recommander les actions correctives précises

**Limite :**
- Analyses basées sur captures d'écran ou exports fournis par Marcus — pas d'accès direct aux interfaces

---

### 9. A/B Testing des annonces

**Score : 6/10**

**Ce qu'on peut faire :**
- Concevoir des tests A/B structurés (une variable à la fois)
- Rédiger les variantes d'annonces à tester
- Définir les critères de "gagnant" statistiquement valide

**Limite :**
- Avec $100/mois, les tests A/B manquent de puissance statistique (pas assez de clics)
- Résultats peu fiables avant 300+ clics par variante

---

### 10. Remarketing

**Score : 5/10**

**Ce qu'on peut faire :**
- Configurer les audiences de remarketing dans GA4
- Rédiger les annonces de remarketing (différentes des annonces froides)
- Recommander la structure des campagnes de remarketing

**Limite :**
- Le remarketing nécessite un minimum d'audience (Google Ads exige ≥ 100 utilisateurs)
- Avec un site qui démarre, cette audience ne sera atteinte qu'après 1-2 mois de trafic
- Ne peut pas être lancé avant M2

---

### 11. Reporting et communication

**Score : 9/10**

**Ce qu'on peut faire :**
- Créer des rapports hebdomadaires structurés avec les métriques clés
- Comparer performance réelle vs objectif
- Rédiger des recommandations actionnables

**Limite :**
- Nécessite que Marcus partage les données (exports CSV ou captures d'écran de GA4/Ads)

---

## Synthèse

| Domaine | Score | Autonomie |
|---|---|---|
| Configuration technique | 8/10 | Agent documente, Marcus exécute |
| Recherche mots-clés | 7/10 | Agent propose, Marcus valide dans Keyword Planner |
| Structure campagne | 9/10 | Agent peut concevoir entièrement |
| Rédaction annonces | 9/10 | Agent peut rédiger entièrement |
| Tracking conversions | 7/10 | Agent documente, Marcus configure |
| Consent Mode v2 | 8/10 | Agent documente, Marcus configure |
| Optimisation enchères | 5/10 | Limité par volume de données |
| Analyse données | 8/10 | Agent analyse si Marcus partage les données |
| A/B Testing | 6/10 | Limité par budget |
| Remarketing | 5/10 | Pas possible avant M2 |
| Reporting | 9/10 | Agent peut faire entièrement |
| **Moyenne** | **7.4/10** | |

---

## Verdict final

**L'équipe peut lancer et gérer Google Ads en autonomie à 70%.** Les 30% restants nécessitent Marcus pour :
1. Les authentifications et clics dans les interfaces Google
2. La validation des données réelles (partager les exports)
3. Les décisions d'escalade budgétaire (cf. doc 13)

**ROAS ≥ 1 au premier mois avec $100 : possible mais non garanti.** Probabilité estimée à ~45%. Le premier mois est surtout un mois d'apprentissage. ROAS ≥ 1 probable à partir du M2-M3 avec les optimisations.
