# 03 — Workflow de release (procédure standard)

## Quand faire une release ?

À chaque modification du plugin qui doit être déployée en production.

## Procédure en 4 étapes

### 1. Modifier le plugin localement

```
C:\Users\User\Desktop\Centurion\centurion-lp-bridge\centurion-lp-bridge.php
```

### 2. Bumper la version (OBLIGATOIRE)

Dans `centurion-lp-bridge.php`, ligne 5 :
```php
Version: 10.0.0  →  Version: 11.0.0
```

Dans `readme.txt`, ajouter en tête du Changelog :
```
= 11.0.0 =
* Description des changements apportés
* Autre changement
```

**Convention semver :**
- `MAJOR.x.x` → changement incompatible avec versions précédentes
- `x.MINOR.x` → nouvelle fonctionnalité rétrocompatible
- `x.x.PATCH` → correction de bug

### 3. Commit + Tag

```bash
cd C:\Users\User\Desktop\Centurion
git add centurion-lp-bridge/
git commit -m "feat: description du changement (v11.0.0)"
git tag v11.0.0
git push origin main --tags
```

### 4. Attendre que GitHub Actions crée la release

→ GitHub → Actions → Release Centurion LP Bridge → vérifier que le job est vert ✅

**C'est tout.** WordPress détecte la nouvelle version dans les 12h et applique la mise à jour automatiquement.

---

## Ce qui se passe ensuite (automatique)

```
git push --tags
    │
    ▼
GitHub Actions (release-plugin.yml)
    │
    ├─ Checkout du code
    ├─ Build centurion-lp-bridge.zip
    └─ Création release GitHub avec ZIP attaché
            │
            ▼
WordPress wp-cron (toutes les 12h)
    │
    └─ PUC interroge GitHub API releases
            │
            └─ Nouvelle version détectée
                    │
                    ├─ Download du ZIP depuis la release GitHub
                    ├─ Remplacement des fichiers plugin
                    └─ Telegram : "✅ v11.0.0 mis à jour"
```

---

## Forcer une vérification immédiate

Si tu veux que WordPress vérifie maintenant sans attendre le cron :

**Via WP Admin :**
Extensions → ligne "Centurion LP REST Bridge" → **Check for updates**

**Via WP-CLI :**
```bash
wp plugin update centurion-lp-bridge
```

**Via URL (force cron) :**
```
https://marcusvance.com/wp-cron.php?doing_wp_cron
```
