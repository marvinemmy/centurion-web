# 02 — Setup initial (à faire une seule fois)

## Étape 1 — Créer le repo GitHub

1. Aller sur https://github.com/new
2. Nom du repo : `centurion-lp-bridge`
3. Visibilité : **Private**
4. Ne pas initialiser avec README (on a déjà le code)
5. Cliquer **Create repository**

## Étape 2 — Créer un Personal Access Token (PAT)

1. GitHub → Settings → Developer settings → Personal access tokens → **Tokens (classic)**
2. Generate new token (classic)
3. Note : `centurion-lp-bridge-updater`
4. Expiration : **No expiration** (ou 1 an si tu préfères)
5. Scopes : cocher uniquement **`repo`** (lecture du repo privé)
6. Copier le token généré (ne plus le revoir après)

## Étape 3 — Ajouter le token dans wp-config.php

Ajouter dans `wp-config.php`, juste avant `/* That's all, stop editing! */` :

```php
// Centurion plugin auto-updater
define('CENTURION_GITHUB_TOKEN', 'ghp_XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX');
define('CENTURION_GITHUB_OWNER', 'TON-USERNAME-GITHUB');

// Telegram (déjà configuré si notifications migration actives)
define('TELEGRAM_BOT_TOKEN', 'XXXXX:YYYYY');
define('TELEGRAM_CHAT_ID',   'ZZZZZ');
```

> **Note :** `TELEGRAM_BOT_TOKEN` et `TELEGRAM_CHAT_ID` sont peut-être déjà définis via Supabase Vault. Si les notifications Telegram fonctionnent pour la migration, ils sont déjà actifs côté Edge Function — mais pour la notification de mise à jour plugin, WordPress les lit depuis `wp-config.php`.

## Étape 4 — Mettre à jour l'URL du repo dans le plugin

Dans `centurion-lp-bridge.php`, remplacer `CENTURION-OWNER` par ton username GitHub :

```php
// Ligne ~15
$centurionUpdater = PucFactory::buildUpdateChecker(
    'https://github.com/TON-USERNAME/centurion-lp-bridge/',  // ← mettre ton username
    __FILE__,
    'centurion-lp-bridge'
);
```

Et dans le header du plugin :
```php
// Ligne 8
Update URI: https://github.com/TON-USERNAME/centurion-lp-bridge
```

## Étape 5 — Pousser le code sur GitHub

```bash
cd C:\Users\User\Desktop\Centurion
git init
git add centurion-lp-bridge/
git add .github/
git commit -m "feat: Centurion LP Bridge v10.0.0 — auto-update system"
git branch -M main
git remote add origin https://github.com/TON-USERNAME/centurion-lp-bridge.git
git push -u origin main
```

## Étape 6 — Créer la première release GitHub

```bash
git tag v10.0.0
git push origin v10.0.0
```

GitHub Actions se déclenche automatiquement et crée la release avec le ZIP.

## Étape 7 — Upload final du plugin sur WordPress

1. Reconstruire le ZIP localement (ou utiliser celui généré par GitHub Actions)
2. WP Admin → Extensions → Ajouter → Upload Plugin → `centurion-lp-bridge.zip`
3. Cette version contient PUC — c'est la dernière mise à jour manuelle

**Après ça : toutes les mises à jour sont automatiques.**
