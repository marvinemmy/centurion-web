# 12 — Risques et limites à connaître

---

## Risques techniques

### Risque 1 : Tracking cassé (Impact : Critique)

**Description :** Les conversions ne remontent pas dans Google Ads. On dépense à l'aveugle.

**Causes fréquentes :**
- Double installation du tag GA4 (plugin + header code)
- Consent Mode v2 bloquant toutes les conversions
- Page /order-received/ non trackée

**Signaux d'alerte :** Status "Aucune activité récente" sur les conversions dans Google Ads.

**Prévention :** Tester systématiquement avec un achat test avant de lancer les campagnes.

---

### Risque 2 : Suspension du compte Google Ads (Impact : Critique)

**Causes fréquentes pour les formations :**
- Promesses de gains garantis dans les annonces ("Gagne $10 000/mois")
- Contenu trompeur ou non conforme
- Domaine non vérifié
- Trop de modifications rapides sur un compte nouveau

**Prévention :**
- Ne jamais promettre des revenus spécifiques
- Vérifier le domaine dans Google Ads > Paramètres > Vérification de l'annonceur
- Ne pas faire plus de 5 modifications majeures par semaine au début

**Si suspension :** Contacter le support Google Ads + faire appel (process dans les emails Google)

---

### Risque 3 : Budget épuisé en quelques heures (Impact : Élevé)

**Cause :** Mots-clés trop larges attirant des clics massifs.

**Prévention :**
- Utiliser uniquement Exact et Expression au lancement (pas Large)
- Définir un budget quotidien maximal ($3.30/jour)
- Activer les alertes de budget dans les paramètres

---

## Risques stratégiques

### Risque 4 : ROAS structurellement négatif (Impact : Moyen)

**Description :** Même après optimisation, le coût d'acquisition dépasse la valeur des formations.

**Contexte :** Avec des formations à $4-$25 et des CPCs à $0.80-$1.50, il faut un taux de conversion de **3-5%** pour être à l'équilibre. C'est atteignable mais pas garanti.

**Exemple de calcul :**
- CPC : $1.00
- 100 clics → $100 dépensé
- Taux de conversion : 2% → 2 ventes
- Panier moyen : $15 → $30 revenu
- ROAS : 0.3 ← Non rentable

**Solution si ça arrive :** Augmenter le panier moyen (bundles, formations premium) ou améliorer le taux de conversion (landing pages).

---

### Risque 5 : Concurrence des gros acteurs (Impact : Moyen)

**OpenClassrooms, Coursera, Udemy** ont des budgets Ads 100-1000x supérieurs. Sur les mots-clés génériques ("formation en ligne"), ils dominent et font monter les CPCs.

**Stratégie :** Éviter les mots-clés génériques et se concentrer sur des niches où ils sont absents (formation mindset entrepreneur, techniques closing, etc.).

---

## Limites de l'approche autonome

### Limite 1 : Volume de données insuffisant

Avec $100/mois (~120 clics), les décisions statistiquement fiables requièrent plusieurs semaines de données. Ne pas tirer de conclusions sur 10-20 clics.

### Limite 2 : Pas d'accès direct aux interfaces

L'agent peut analyser des exports de données et rédiger des recommandations, mais l'exécution dans les interfaces Google nécessite Marcus. La boucle de feedback est plus lente qu'avec un gestionnaire de compte direct.

### Limite 3 : Changements d'algorithme Google Ads

Google modifie régulièrement ses algorithmes et politiques. Ce qui fonctionne aujourd'hui peut être moins efficace dans 6 mois.

---

## Ce qu'on ne fera jamais

- ❌ Click fraud ou manipulation des métriques
- ❌ Contournement du Consent Mode pour "voir plus de données"
- ❌ Ciblage de mots-clés branded concurrents (risque légal + suspension)
- ❌ Promesses de résultats non vérifiables dans les annonces
- ❌ Augmentation budgétaire sans ROAS validé (décision stratégique = validation Marcus requise)

---

## Notes

- Le premier mois avec $100 est un mois d'apprentissage, pas de profit. L'attendre profitable est une erreur de cadrage.
- Les meilleurs résultats Ads viennent de la combinaison : bon tracking + bonnes annonces + bonnes landing pages. Si un seul de ces 3 piliers est défaillant, le ROAS sera mauvais.
