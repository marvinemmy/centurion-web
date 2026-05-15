# SOP 03 — Construction de marcusvance.com

**Version :** 1.0  
**Dernière mise à jour :** 11 mai 2026  
**Auteur :** Agent Claude  
**Temps estimé :** 2-4 jours (setup complet)  
**Fréquence :** Une fois (puis maintenance continue)

---

## Objectif

Construire marcusvance.com de zéro : thème, charte graphique, navigation, pages, contenu — selon les specs définies dans `docs/website-buildup/`.

---

## Documentation de référence

Tout est documenté dans `docs/website-buildup/` :

| Fichier | Contenu |
|---|---|
| `01-etude-concurrentielle.md` | Analyse de 8 concurrents, positionnement |
| `02-selection-theme.md` | Neve (free) sélectionné — pourquoi + comment installer |
| `03-charte-graphique.md` | Couleurs, typo, boutons, CSS complet |
| `04-arborescence-site.md` | Sitemap, menus, wireframes pages |
| `05-blog-strategy.md` | Catégories, 50 mots-clés SEO, calendrier éditorial |
| `06-articles/` | 10 articles 5000+ caractères prêts à publier |
| `07-pages-legales/` | 6 pages légales prêtes à copier-coller |
| `08-checklist-deploiement.md` | Checklist complète avec 93 items |

---

## Étapes de déploiement

### Phase 1 — Thème Neve

1. wp-admin > Apparence > Thèmes > Ajouter > Chercher "Neve" > Installer > Activer
2. wp-admin > Apparence > Personnaliser
3. Appliquer les couleurs de `docs/website-buildup/03-charte-graphique.md` :
   - Couleur principale : `#0F1729`
   - Accent : `#FF5A1F`
4. Typo : Google Fonts > Inter (titres + corps)
5. Ajouter le CSS custom de `03-charte-graphique.md` dans Apparence > Personnaliser > CSS additionnel

### Phase 2 — Structure de navigation

Menu principal (Apparence > Menus) :
- Accueil → `/`
- Formations → `/formations/`
- Blog → `/blog/`
- À propos → `/about/`
- Mon compte → `/my-account/`
- Bouton CTA "Commencer" → `/formations/`

### Phase 3 — Pages obligatoires

Créer dans wp-admin > Pages > Ajouter :
- Accueil (template page complète)
- Formations (avec catégories LearnPress)
- À propos
- Contact
- Les 6 pages légales (copier depuis `docs/website-buildup/07-pages-legales/`)

### Phase 4 — Catégories formations

Dans wp-admin > LearnPress > Catégories :
- Business (`/formations/business/`)
- Marketing Digital (`/formations/marketing-digital/`)
- Content Marketing (`/formations/content-marketing/`)
- Sales & Closing (`/formations/sales/`)
- Funnels (`/formations/funnels/`)
- Mindset (`/formations/mindset/`)

### Phase 5 — Blog

1. Publier les 10 articles de `docs/website-buildup/06-articles/`
2. Créer les 6 catégories de blog (voir `05-blog-strategy.md`)
3. Configurer Rank Math SEO pour chaque article

### Phase 6 — Tests

Suivre la Phase G de `docs/website-buildup/08-checklist-deploiement.md`

---

## Décisions de design prises

| Décision | Choix | Raison |
|---|---|---|
| Thème | Neve (free) | 100/100 PageSpeed, LearnPress compatible, maintenu |
| Tagline | "Apprends. Lance. Domine." | Choix Marcus |
| Ton | Tutoiement (tu) | Proximité avec l'audience |
| Couleur principale | Navy `#0F1729` | Autorité + confiance |
| CTA | Orange Feu `#FF5A1F` | Contraste fort + énergie |
| Typo | Inter (Google Fonts) | Lisibilité + modernité |
| Devises | USD + EUR | Marché US + EU |

---

## Notes

- Ne jamais acheter Neve Pro pour le lancement — la version gratuite suffit
- Le logo "Marcus Vance" doit être créé (pas encore fait) — utiliser le nom texte en Inter Bold en attendant
- La mention "Marvin P. Keïta" ne doit **jamais** apparaître sur le site — uniquement "Marcus Vance"
- EIN (numéro fiscal US) manquant dans les mentions légales — à renseigner quand disponible
