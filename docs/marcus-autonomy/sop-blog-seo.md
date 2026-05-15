# SOP 05 — Blog et stratégie SEO

**Version :** 1.0  
**Dernière mise à jour :** 11 mai 2026  
**Auteur :** Agent Claude  
**Temps estimé :** 2h par article (rédaction agent) / 30 min (publication)  
**Fréquence :** 3 articles par semaine (objectif lancement)

---

## Objectif

Publier et maintenir le blog de marcusvance.com pour générer du trafic organique qualifié, convertir les visiteurs en acheteurs de formations, et construire l'autorité de Marcus Vance dans les niches business/marketing/mindset.

---

## Documentation de référence

- `docs/website-buildup/05-blog-strategy.md` — stratégie complète + 50 mots-clés cibles
- `docs/website-buildup/06-articles/` — 10 articles prêts à publier

---

## Articles prêts à publier (publier dans cet ordre)

| # | Fichier | Titre | Catégorie | Mot-clé cible |
|---|---|---|---|---|
| 1 | `01-demarrer-business-en-ligne.md` | Comment démarrer un business en ligne en 2026 | Business | "comment démarrer un business en ligne" |
| 2 | `02-strategies-marketing-digital.md` | 10 stratégies marketing digital qui marchent | Marketing | "stratégies marketing digital" |
| 3 | `03-creer-tunnel-de-vente.md` | Comment créer un tunnel de vente qui convertit | Funnels | "créer tunnel de vente" |
| 4 | `04-guide-copywriting-debutant.md` | Guide copywriting complet pour débutants | Marketing | "copywriting débutant" |
| 5 | `05-techniques-closing-vente.md` | Techniques de closing : les 7 méthodes des pros | Sales | "techniques closing vente" |
| 6 | `06-mindset-entrepreneur.md` | Mindset entrepreneur : penser comme un gagnant | Mindset | "mindset entrepreneur" |
| 7 | `07-lancer-boutique-ecommerce.md` | Lancer sa boutique e-commerce en 2026 | Business | "lancer boutique ecommerce" |
| 8 | `08-chatgpt-ia-entrepreneurs.md` | ChatGPT pour entrepreneurs : guide pratique | Marketing | "chatgpt entrepreneurs" |
| 9 | `09-creer-contenu-reseaux-sociaux.md` | Créer du contenu réseaux sociaux qui convertit | Content | "créer contenu réseaux sociaux" |
| 10 | `10-fixer-prix-formation-en-ligne.md` | Comment fixer le prix de ta formation en ligne | Business | "prix formation en ligne" |

---

## Procédure de publication d'un article

### Étape 1 — Préparer l'article

1. Ouvrir le fichier `.md` correspondant
2. Lire l'article entier pour vérifier la cohérence
3. Vérifier que les liens internes (vers `/formations/business/` etc.) correspondent aux vraies URLs du site

### Étape 2 — Publier dans WordPress

1. wp-admin > Articles > Ajouter
2. Coller le contenu de l'article (sans les balises `#` du header — ces infos vont dans les champs WordPress)
3. Remplir :
   - **Titre** : le H1 de l'article
   - **Slug URL** : le slug indiqué en début de fichier
   - **Catégorie** : créer ou assigner la bonne catégorie
   - **Image à la une** : créer une image simple (Canva) avec le titre de l'article
4. Rank Math SEO (colonne droite) :
   - **Focus keyword** : le mot-clé cible
   - **Meta title** : le meta title indiqué en début de fichier
   - **Meta description** : la meta description indiquée en début de fichier
5. Publier

### Étape 3 — Vérifier

- [ ] L'article est accessible à son URL
- [ ] Les images s'affichent
- [ ] Les liens internes fonctionnent
- [ ] Le CTA en bas de l'article pointe vers la bonne formation
- [ ] Rank Math affiche ≥ 70/100

---

## Calendrier éditorial (phase lancement)

**Rythme : 3 articles/semaine — Lundi, Mercredi, Vendredi**

| Semaine | Lundi | Mercredi | Vendredi |
|---|---|---|---|
| S1 | Article 1 (Business) | Article 2 (Marketing) | Article 3 (Funnels) |
| S2 | Article 4 (Copywriting) | Article 5 (Sales) | Article 6 (Mindset) |
| S3 | Article 7 (E-commerce) | Article 8 (IA) | Article 9 (Contenu) |
| S4 | Article 10 (Pricing) | Nouveau article | Nouveau article |

---

## Création de nouveaux articles (avec un agent)

### Instructions à donner à l'agent

```
Rédige un article de blog de 5000+ caractères en français, tutoiement, 
pour marcusvance.com sur le sujet : [SUJET]

Format requis :
- Meta title (60 caractères max)
- Meta description (160 caractères max)  
- Slug URL
- H1
- Structure AIDA avec H2/H3
- CTA vers /formations/[catégorie]/
- 3 liens internes vers d'autres articles du blog
- 2 liens externes vers sources d'autorité

Ton : direct, pratique, sans jargon inutile, tutoiement systématique
Cible : entrepreneur francophone 25-45 ans, débutant à intermédiaire
```

---

## KPIs à suivre dans GA4

| Métrique | Objectif M1 | Objectif M3 | Objectif M6 |
|---|---|---|---|
| Sessions organiques | 500 | 2000 | 8000 |
| Taux de rebond | < 70% | < 65% | < 60% |
| Articles dans top 50 Google | 3 | 10 | 25 |
| Conversions depuis blog | 5 | 30 | 100 |

---

## Notes

- Tous les articles sont en tutoiement — ne jamais mélanger avec le vouvoiement
- Les liens internes doivent pointer vers des URLs qui existent réellement sur le site
- Ne jamais publier un article sans image à la une (mauvais pour le CTR)
- Les articles contiennent des placeholders de liens internes — les vérifier avant publication
- Priorité SEO : articles "comment faire X" et listes "N stratégies pour Y" performent le mieux dans la niche
