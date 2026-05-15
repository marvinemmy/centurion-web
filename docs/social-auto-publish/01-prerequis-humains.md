# 01 — Prérequis humains : ce que tu dois faire toi-même

**Rôle :** Ces étapes nécessitent ton intervention directe sur les comptes des réseaux sociaux. Aucun agent ne peut les faire à ta place.

**Temps estimé :** 2-3 heures (une seule fois)

**Avant de commencer :** Avoir accès à un téléphone pour les vérifications 2FA.

---

## Vue d'ensemble

```
Étape 1 : Page Facebook de marcusvance.com
Étape 2 : Compte Instagram Business (lié à Facebook)
Étape 3 : Page LinkedIn de marcusvance.com
Étape 4 : Application Facebook Developer (API Meta)
Étape 5 : Application LinkedIn Developer (API LinkedIn)
Étape 6 : Génération des tokens d'accès
Étape 7 : Liste des informations à transmettre à l'agent
```

---

## Étape 1 — Page Facebook Marcus Vance

### 1.1 Créer la Page Facebook (si elle n'existe pas)

1. Connecte-toi sur facebook.com avec ton compte personnel
2. Dans la barre de navigation : **Pages** > **Créer une nouvelle Page**
3. Remplir :
   - **Nom de la Page :** Marcus Vance
   - **Catégorie :** Éducation / Coach / Formateur en ligne
   - **Description :** Formations en business, marketing digital, mindset et entrepreneuriat. Accès immédiat. Garantie 30 jours.
4. Ajouter une photo de profil (logo ou photo de Marcus Vance)
5. Ajouter une photo de couverture
6. URL personnalisée : `facebook.com/marcusvanceofficial` (ou similaire disponible)
7. Cliquer "Créer la Page"

### 1.2 Vérifier la Page existante (si elle existe déjà)

- S'assurer d'être **Administrateur** de la Page (pas juste éditeur)
- Facebook > Page > Paramètres > Rôles de Page > Ton compte = Administrateur

**Note à transmettre à l'agent :** URL complète de la Page Facebook (ex: `https://www.facebook.com/marcusvanceofficial`)

---

## Étape 2 — Compte Instagram Business

### 2.1 Créer/convertir le compte Instagram

1. Ouvrir l'app Instagram (mobile)
2. Si tu n'as pas de compte Instagram pour Marcus Vance → créer un compte avec l'email `contact@marcusvance.com`
3. Aller dans **Paramètres** (icône en bas à droite) > **Type de compte et outils** > **Passer à un compte professionnel**
4. Catégorie : **Éducation**
5. **CRITIQUE : Lier à la Page Facebook** (sans ça, l'API Instagram ne fonctionne pas)
   - Paramètres > Page liée > Sélectionner la Page Facebook "Marcus Vance"

### 2.2 Vérifier la liaison

Dans le gestionnaire Facebook (business.facebook.com) :
- La Page Facebook Marcus Vance doit apparaître liée au compte Instagram

**Note à transmettre :** Nom d'utilisateur Instagram exact (ex: `@marcusvance`)

---

## Étape 3 — Page LinkedIn Marcus Vance

### Option A — Page Entreprise LinkedIn (recommandé)

1. linkedin.com > **Produits** > **Créer une Page d'entreprise**
2. **Type :** Petite entreprise
3. Remplir :
   - **Nom :** Marcus Vance
   - **URL LinkedIn :** `linkedin.com/company/marcus-vance` (si disponible)
   - **Site web :** `https://marcusvance.com`
   - **Secteur :** Éducation
   - **Taille :** 1-10 employés
4. Logo + description
5. Publier la Page

**Note :** Pour publier sur une Page LinkedIn via API, tu dois en être **Super administrateur**.

### Option B — Profil personnel (si page impossible à créer)

Si tu préfères utiliser le profil personnel de Marcus Vance :
- Aller sur ton profil LinkedIn > **Préférences et confidentialité** > **API et applications**
- Cela sera utilisé pour l'accès API (voir Étape 5)

**Note à transmettre :** URL de la Page ou du Profil LinkedIn exact

---

## Étape 4 — Application Facebook Developer (pour l'API Meta)

Cette étape crée l'application qui permettra au plugin WordPress de publier sur Facebook et Instagram.

### 4.1 Accéder à Facebook Developer

1. Aller sur **developers.facebook.com**
2. Se connecter avec ton compte Facebook (celui qui administre la Page)
3. Cliquer **Mes applications** > **Créer une application**

### 4.2 Créer l'application

1. **Type d'utilisation :** Autre
2. **Type d'application :** Business
3. Remplir :
   - **Nom de l'application :** `marcusvance-social-auto`
   - **Email de contact :** `contact@marcusvance.com`
   - **Business Manager :** Sélectionner ou créer ton Business Manager
4. Cliquer **Créer l'application**

### 4.3 Ajouter les produits nécessaires

Dans le tableau de bord de l'application :

**Ajouter "Facebook Login" :**
- Produits > Ajouter un produit > Facebook Login > Configurer (version Web)
- URL de redirection OAuth valide : `https://marcusvance.com/wp-admin/options-general.php?page=social-media-auto-publish`

**Ajouter "Instagram Graph API" :**
- Produits > Ajouter un produit > Instagram Graph API > Configurer

### 4.4 Permissions requises

Aller dans **Examen de l'application** > **Permissions et fonctionnalités** et demander :

| Permission | Usage |
|---|---|
| `pages_manage_posts` | Publier sur la Page Facebook |
| `pages_read_engagement` | Lire les stats des posts |
| `instagram_basic` | Accès de base au compte Instagram |
| `instagram_content_publish` | Publier des posts Instagram |
| `pages_show_list` | Lister les pages administrées |

**Note :** Pour utiliser ces permissions en mode Live (pas juste test), il faut que l'app passe la revue de Meta. Pour débuter, le **mode Développement** permet de tester avec ton propre compte.

### 4.5 Récupérer les clés

**Tableau de bord de l'app > Paramètres > De base :**
- **App ID** : `XXXXXXXXXXXXXXX`
- **App Secret** : `XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX` (cliquer "Afficher")

**NE JAMAIS** partager ces clés publiquement ou les mettre dans un email non chiffré.

---

## Étape 5 — Application LinkedIn Developer

### 5.1 Créer l'application LinkedIn

1. Aller sur **developer.linkedin.com/apps**
2. Se connecter avec ton compte LinkedIn
3. Cliquer **Créer une application**
4. Remplir :
   - **Nom de l'application :** `marcusvance-social-auto`
   - **Page LinkedIn associée :** Sélectionner la Page "Marcus Vance"
   - **URL de la politique de confidentialité :** `https://marcusvance.com/politique-de-confidentialite/`
   - **Logo de l'application :** Logo Marcus Vance
5. Accepter les conditions > Créer l'application

### 5.2 Activer les produits API

Dans l'application créée > **Products** :
- **Share on LinkedIn** → Cliquer "Request access" → Approuvé automatiquement
- **Sign In with LinkedIn using OpenID Connect** → Optionnel, peut aider

### 5.3 Configurer l'OAuth

Dans **Auth** :
- **Redirect URLs :** Ajouter `https://marcusvance.com/wp-admin/options-general.php?page=social-media-auto-publish`

### 5.4 Permissions requises

Dans **Auth** > **OAuth 2.0 scopes** :

| Scope | Usage |
|---|---|
| `w_member_social` | Publier des posts sur le profil |
| `r_basicprofile` | Lire les infos de base du profil |
| `rw_organization_admin` | Publier sur la Page entreprise |
| `w_organization_social` | Créer des posts sur la Page entreprise |

### 5.5 Récupérer les clés

Dans **Auth** :
- **Client ID :** `XXXXXXXXXXXXXXXX`
- **Client Secret :** `XXXXXXXXXXXXXXXX` (cliquer pour afficher)

---

## Étape 6 — Génération des tokens d'accès

### Token Facebook Page (longue durée)

**Via Graph API Explorer (tool.graph.facebook.com/tools/explorer) :**

1. Sélectionner ton application `marcusvance-social-auto`
2. Cliquer **Generate Access Token**
3. Cocher les permissions : `pages_manage_posts`, `pages_read_engagement`, `instagram_basic`, `instagram_content_publish`
4. Autoriser
5. Copier le token court terme → le convertir en token longue durée :

```
GET https://graph.facebook.com/v18.0/oauth/access_token
  ?grant_type=fb_exchange_token
  &client_id={APP_ID}
  &client_secret={APP_SECRET}
  &fb_exchange_token={SHORT_TOKEN}
```

Le token longue durée dure **60 jours** (à renouveler — voir doc 05).

**Récupérer l'ID de ta Page Facebook :**
```
GET https://graph.facebook.com/me/accounts?access_token={LONG_TOKEN}
```
→ Note le `id` de ta Page.

### Token LinkedIn

Le token LinkedIn sera généré lors de la connexion OAuth dans le plugin WordPress — pas besoin de le générer manuellement.

---

## Étape 7 — Informations à transmettre à l'agent

Une fois toutes les étapes ci-dessus terminées, transmets à l'agent les informations suivantes (via un message dans Claude Code) :

```
=== CONFIGURATION SOCIAL AUTO PUBLISH ===

FACEBOOK
- App ID : [XXXXXXXXXXXXXXX]
- App Secret : [XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX]
- Page ID : [XXXXXXXXXXXXXXX]
- URL de la Page : [https://www.facebook.com/...]
- Access Token longue durée : [ey...]

INSTAGRAM
- Compte Instagram Business lié : [@marcusvance]
- Instagram User ID : [XXXXXXXXXXXXXXX]
  (récupéré via : GET /me?fields=id,name&access_token={token})

LINKEDIN
- Client ID : [XXXXXXXXXXXXXXXX]
- Client Secret : [XXXXXXXXXXXXXXXX]
- URL de la Page : [https://linkedin.com/company/marcus-vance]
- Page URN : [urn:li:organization:XXXXXXX]
  (récupéré dans les paramètres de la Page LinkedIn Developer)

```

**Sécurité :** Transmets ces informations via une session Claude Code sécurisée uniquement. Ne les envoie pas par email ou dans un document partagé.

---

## Récapitulatif des étapes

| Étape | Durée estimée | Résultat |
|---|---|---|
| 1. Page Facebook | 20 min | Page créée et active |
| 2. Instagram Business | 15 min | Compte lié à Facebook |
| 3. Page LinkedIn | 20 min | Page créée |
| 4. App Facebook Developer | 30 min | App ID + App Secret |
| 5. App LinkedIn Developer | 20 min | Client ID + Client Secret |
| 6. Token Facebook | 15 min | Access Token 60j |
| 7. Transmission infos | 10 min | Agent peut configurer |
| **TOTAL** | **~2h** | |

---

## Problèmes fréquents

| Problème | Solution |
|---|---|
| App Facebook en mode "Développement" | Normal au début — les posts ne seront visibles que par toi et les admins de l'app. Pour publier publiquement, soumettre l'app à la revue Meta. |
| "Permission refusée" sur Instagram | Vérifier que le compte Instagram est bien en mode Business ET lié à la Page Facebook |
| LinkedIn "rw_organization_admin" non disponible | Vérifier que tu es Super Admin de la Page LinkedIn |
| Token expiré | Voir doc 05 pour la procédure de renouvellement |

---

## Prochaine étape

Une fois que tu m'as transmis les clés et tokens (Étape 7), je prends le relais pour :
- Installer et configurer le plugin sur WordPress
- Connecter les 3 réseaux
- Tester et valider
- Documenter le workflow complet

**Ne lance rien avant d'avoir terminé toutes les étapes ci-dessus.**
