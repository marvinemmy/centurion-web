# 04 — Protocole de tests et validation

---

## Prérequis avant les tests

- [ ] Plugin installé et activé
- [ ] Facebook, Instagram, LinkedIn connectés (doc 02 terminé)
- [ ] Au moins 1 article de blog publié avec une image mise en avant

---

## Étape 1 — Test sur article brouillon

### Créer un article test

1. wp-admin > Articles > Ajouter
2. Titre : "Article test Social Auto Publish — [DATE]"
3. Contenu : "Ceci est un article de test pour vérifier la publication automatique sur les réseaux sociaux. Ne pas tenir compte de ce contenu."
4. Image mise en avant : Uploader une image quelconque (obligatoire pour Instagram)
5. Extrait : "Test de publication automatique sur Facebook, Instagram et LinkedIn."
6. Catégorie : Blog ou Test
7. **NE PAS PUBLIER ENCORE** — sauvegarder en brouillon

---

## Étape 2 — Activer les logs du plugin

Dans les paramètres du plugin > Logs :
- Activer les logs de débogage
- Niveau : Tout (errors + success)

Cela permettra de diagnostiquer les problèmes.

---

## Étape 3 — Test Facebook

### 3.1 Publication test

1. Ouvrir l'article test en brouillon
2. Changer le statut à **Publié**
3. Aller sur la Page Facebook Marcus Vance
4. Vérifier dans les 2-3 minutes : un post doit apparaître

### 3.2 Checklist Facebook

- [ ] Le post est bien apparu sur la Page (pas sur le profil personnel)
- [ ] Le titre de l'article est présent
- [ ] L'extrait est présent et non tronqué
- [ ] L'image s'affiche correctement (format 1200x630 recommandé)
- [ ] Le lien vers l'article est cliquable
- [ ] Le lien redirige vers le bon article sur marcusvance.com
- [ ] Les hashtags apparaissent
- [ ] Les UTM sont présents dans l'URL (vérifier dans GA4 Temps réel)

### 3.3 Si aucun post n'apparaît

Vérifier dans les logs du plugin > chercher "Facebook" + "error"  
Causes fréquentes :
- Token expiré → renouveler (doc 05)
- Page ID incorrect → vérifier dans les paramètres
- App en mode Développement → seuls les admins de l'app voient le post

---

## Étape 4 — Test Instagram

### 4.1 Publication test

Instagram est publié en même temps que Facebook (même token Meta). Vérifier dans les 2-5 minutes sur le compte Instagram.

### 4.2 Checklist Instagram

- [ ] Le post est bien apparu sur le compte @marcusvance
- [ ] L'image est affichée (sans image = erreur d'API)
- [ ] La légende est présente et lisible
- [ ] Les hashtags apparaissent en bas
- [ ] "Lien en bio" mentionné si applicable
- [ ] Le post est visible publiquement (pas juste pour les admins)

### 4.3 Si l'image ne s'affiche pas

Instagram exige que l'image soit accessible via une URL publique. Vérifier :
- L'image mise en avant de l'article est bien publiée (pas en brouillon)
- L'URL de l'image est accessible sans authentification
- Format : JPG ou PNG (pas WebP — vérifier la compatibilité API)

---

## Étape 5 — Test LinkedIn

### 5.1 Publication test

LinkedIn est publié séparément via son API. Délai : 1-5 minutes après publication de l'article.

### 5.2 Checklist LinkedIn

- [ ] Le post est apparu sur la Page LinkedIn "Marcus Vance"
- [ ] Le titre de l'article est en accroche
- [ ] Le lien vers l'article est correct
- [ ] L'image s'affiche (optionnel mais recommandé)
- [ ] Les hashtags professionnels apparaissent
- [ ] Le post est visible publiquement

### 5.3 Si LinkedIn ne publie pas

- Vérifier que le token OAuth est encore valide (expiration : 60 jours)
- Vérifier que le scope `w_organization_social` est bien accordé
- Vérifier dans les logs du plugin

---

## Étape 6 — Test GA4 (tracking UTM)

1. GA4 > Rapports > Temps réel
2. Cliquer sur le lien Facebook vers l'article test (depuis un autre navigateur ou mode incognito)
3. Dans GA4 Temps réel :
   - Source : `facebook`
   - Medium : `social`
   - Campaign : `blog-auto-publish`
4. Faire de même pour LinkedIn

Si les UTM n'apparaissent pas → vérifier la configuration UTM dans le plugin (doc 02).

---

## Étape 7 — Résultats et décision

### Si tous les tests sont OK

- [ ] Supprimer ou dépublier l'article test (ou le garder en privé)
- [ ] Désactiver les logs de débogage (performance)
- [ ] Documenter les résultats dans ce fichier
- [ ] Le système est prêt pour la production

### Si un ou plusieurs réseaux échouent

| Réseau | Problème | Priorité |
|---|---|---|
| Facebook | Critique — corrige avant de lancer | 🔴 |
| Instagram | Important mais peut attendre M2 | 🟡 |
| LinkedIn | Optionnel pour le lancement | 🟢 |

---

## Résultats des tests (à remplir)

```
Date des tests : ___________

FACEBOOK
- Status : ✅ / ❌
- Post ID : ___________
- Image : ✅ / ❌
- Lien UTM : ✅ / ❌
- Notes : ___________

INSTAGRAM
- Status : ✅ / ❌
- Post ID : ___________
- Image : ✅ / ❌
- Notes : ___________

LINKEDIN
- Status : ✅ / ❌
- Post ID : ___________
- Image : ✅ / ❌
- Notes : ___________

GA4 TRACKING
- UTM Facebook reçu : ✅ / ❌
- UTM LinkedIn reçu : ✅ / ❌
- Notes : ___________

DÉCISION FINALE
- Système validé pour la production : ✅ / ❌
- Réseaux actifs : Facebook / Instagram / LinkedIn
- Actions restantes : ___________
```

---

## Notes

- Tester avec un article "propre" (vrai titre, vraie image, vrai extrait) pour voir le rendu réel
- Supprimer les posts test des réseaux sociaux après validation (pour ne pas polluer la Page avec du contenu test)
- Si l'app Facebook est en mode Développement, les posts ne sont visibles que par les admins — demander à Meta la revue de l'app après validation locale
