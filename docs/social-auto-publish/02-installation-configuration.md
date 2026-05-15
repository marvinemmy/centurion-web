# 02 — Installation et configuration du plugin

**Prérequis :** Étape 01 terminée et clés API transmises par Marcus.

---

## Étape 1 — Installation du plugin

### Via WordPress admin

1. wp-admin > Extensions > Ajouter
2. Chercher : **"Social Media Auto Publish"**
3. Éditeur : **XYZScripts.com**
4. Cliquer **Installer** > **Activer**

### Vérification

Dans wp-admin > Extensions, vérifier que "Social Media Auto Publish" est bien actif.

---

## Étape 2 — Configuration de base

### Accéder aux paramètres

wp-admin > Paramètres > Social Media Auto Publish

### Paramètres généraux

| Paramètre | Valeur recommandée |
|---|---|
| Post types à publier | Post (articles de blog uniquement) |
| Statuts déclenchant la publication | Publish uniquement |
| Publication immédiate après "Publish" | ✅ Oui |
| Republication si mise à jour | ❌ Non (sinon doublon) |
| Ajouter des UTM aux liens | ✅ Oui (tracking GA4) |

---

## Étape 3 — Connexion Facebook

### 3.1 Paramètres Facebook

Dans le plugin > Onglet Facebook :

| Champ | Valeur |
|---|---|
| App ID | [APP_ID transmis par Marcus] |
| App Secret | [APP_SECRET transmis par Marcus] |
| Access Token | [TOKEN LONGUE DURÉE transmis par Marcus] |
| Publier sur | Page (sélectionner "Marcus Vance") |
| Page ID | [PAGE_ID transmis par Marcus] |

### 3.2 Format du message Facebook

```
{post_title}

{post_excerpt}

Lire la suite → {post_url}

#business #entrepreneuriat #marcusvance
```

Variables disponibles :
- `{post_title}` — titre de l'article
- `{post_excerpt}` — extrait (les 2-3 premières lignes)
- `{post_url}` — lien vers l'article (avec UTM automatique)
- `{post_image}` — image mise en avant

### 3.3 Options d'image

- ✅ Publier avec l'image mise en avant de l'article
- Format : Lien attaché avec aperçu (Facebook génère automatiquement)

---

## Étape 4 — Connexion Instagram

### Important : Instagram via Facebook API

Instagram ne permet pas la publication directe via mot de passe. On passe par l'API Graph de Meta avec les permissions `instagram_content_publish`.

### 4.1 Paramètres Instagram

Dans le plugin > Onglet Instagram :

| Champ | Valeur |
|---|---|
| Access Token | [Même token Facebook longue durée] |
| Instagram Business Account ID | [INSTAGRAM_USER_ID transmis par Marcus] |
| Type de publication | Image + Caption |

### 4.2 Format du message Instagram

```
{post_title} 🎯

{post_excerpt}

👉 Lien en bio pour accéder à l'article complet.

#business #entrepreneuriat #marketingdigital #formationenligne #marcusvance #mindset #entrepreneur #reseauxsociaux #businessonline #succesentrepreneur #marketingdigitale #formation #coaching #entrepreneur2026 #croissance
```

**Note :** Instagram exige une image pour tout post via API Graph. L'image mise en avant de l'article est obligatoire — ne jamais publier d'article sans image mise en avant.

### 4.3 Contrainte Instagram via API

L'API Graph d'Instagram pour la publication est soumise à la revue Meta. En mode Développement (avant approbation Meta) :
- Seul ton propre compte Instagram (admin de l'app) reçoit les posts
- Pour publier publiquement, l'app doit être approuvée par Meta (processus de revue)

---

## Étape 5 — Connexion LinkedIn

### 5.1 Autorisation OAuth LinkedIn

Dans le plugin > Onglet LinkedIn :

1. Entrer **Client ID** et **Client Secret**
2. Cliquer **Autoriser avec LinkedIn**
3. Fenêtre d'autorisation LinkedIn → **Autoriser**
4. Token stocké automatiquement

### 5.2 Sélectionner la cible de publication

Après autorisation :
- Choisir : **Page Entreprise** (Marcus Vance)
- Sélectionner la Page dans la liste déroulante

### 5.3 Format du message LinkedIn

```
{post_title}

{post_excerpt}

Dans cet article, tu découvres :
[Bénéfice 1]
[Bénéfice 2]

👉 {post_url}

#Business #Marketing #Entrepreneuriat #FormationEnLigne #MarcusVance
```

**Note :** Pour LinkedIn, privilégier un ton légèrement plus professionnel. L'accroche sur l'enjeu business fonctionne mieux que le ton "ami" d'Instagram.

---

## Étape 6 — Configuration des UTM

Dans les paramètres de lien du plugin, configurer les paramètres UTM pour tracker les clics dans GA4 :

| Paramètre | Valeur |
|---|---|
| UTM Source | facebook / instagram / linkedin |
| UTM Medium | social |
| UTM Campaign | blog-auto-publish |

Ainsi, dans GA4, les clics depuis les réseaux sociaux seront trackés sous :
- Source : `facebook`, `instagram`, `linkedin`
- Medium : `social`
- Campaign : `blog-auto-publish`

---

## Étape 7 — Filtrage des publications

### Publier uniquement les articles du blog

Dans les paramètres avancés :
- **Post types inclus :** `post` uniquement (pas `page`, pas `sfwd-courses`, pas `llms_course`)
- **Statuts déclenchants :** `publish` uniquement

### Filtrage par catégorie (optionnel)

Si tu veux exclure certaines catégories du blog des publications automatiques :
- Paramètres > Catégories à exclure : [liste si applicable]
- Par défaut : tous les articles sont publiés

---

## Étape 8 — Vérification de la configuration

Avant de passer aux tests :
- [ ] Facebook : App ID, App Secret, Access Token, Page ID renseignés
- [ ] Instagram : Access Token et Instagram Account ID renseignés
- [ ] LinkedIn : OAuth autorisé et Page sélectionnée
- [ ] UTM configurés
- [ ] Seul le post type `post` est ciblé
- [ ] Déclencher uniquement sur `publish` (pas sur `update`)

---

## Notes

- Les tokens Facebook expirent après 60 jours — voir doc 05 pour le renouvellement automatisé
- Le token LinkedIn expire après 60 jours aussi — même procédure
- Si un réseau change son API, le plugin peut ne plus fonctionner — voir doc 07 pour les alternatives
- Ne jamais stocker les App Secret ou Client Secret dans des fichiers WordPress publics
