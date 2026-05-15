# SOP 01 — Plugin centurion-lp-bridge : mise à jour automatique

**Version :** 1.0  
**Dernière mise à jour :** 11 mai 2026  
**Auteur :** Agent Claude  
**Temps estimé :** 10 minutes (après setup initial one-time)  
**Fréquence :** À chaque nouvelle version du plugin

---

## Objectif

Publier une nouvelle version du plugin `centurion-lp-bridge` sur WordPress sans manipulation manuelle de ZIP. Le plugin se met à jour automatiquement sur le site via GitHub releases + Plugin Update Checker v5.

---

## Prérequis

### Setup initial (une seule fois)
- [ ] Repo GitHub privé `centurion-lp-bridge` créé
- [ ] `CENTURION-OWNER` remplacé par ton username GitHub dans `centurion-lp-bridge.php` (ligne 8 et 15)
- [ ] Constants ajoutées dans `wp-config.php` :
  ```php
  define('CENTURION_GITHUB_TOKEN', 'ghp_...');  // PAT GitHub, scope: repo
  define('TELEGRAM_BOT_TOKEN', '...');
  define('TELEGRAM_CHAT_ID', '...');
  ```
- [ ] Plugin v10.0.0 uploadé sur WordPress via wp-admin > Extensions > Ajouter
- [ ] Fichier `.github/workflows/release-plugin.yml` présent dans le repo

### Accès nécessaires
- [ ] GitHub (github.com) — accès au repo centurion-lp-bridge
- [ ] WordPress admin (marcusvance.com/wp-admin) — uniquement pour le setup initial

### Fichiers de référence
- `centurion-lp-bridge/centurion-lp-bridge.php` — code principal
- `centurion-lp-bridge/readme.txt` — changelog WP
- `.github/workflows/release-plugin.yml` — pipeline CI/CD
- `docs/plugin-auto-update/` — documentation complète

---

## Workflow de release (opération courante)

### Étape 1 — Modifier le plugin

Ouvre `centurion-lp-bridge/centurion-lp-bridge.php` et fais tes modifications.

### Étape 2 — Bumper la version

Dans `centurion-lp-bridge.php`, mets à jour **2 endroits** :

```php
// Ligne 6 du header WordPress :
 * Version: 11.0.0

// Ligne dans le code PHP :
define('CENTURION_VERSION', '11.0.0');
```

Dans `centurion-lp-bridge/readme.txt`, ajoute en haut du changelog :
```
== Changelog ==

= 11.0.0 =
* [Description de la modification]

= 10.0.0 =
...
```

### Étape 3 — Commit + tag

```bash
git add -A
git commit -m "feat: description de la modification"
git tag v11.0.0
git push origin main --tags
```

### Étape 4 — GitHub Actions fait le reste

Le workflow `.github/workflows/release-plugin.yml` se déclenche automatiquement :
1. Construit `centurion-lp-bridge.zip`
2. Crée une GitHub release avec le ZIP en asset

**Résultat attendu :** Dans les 2 minutes, la release `v11.0.0` apparaît sur github.com/[username]/centurion-lp-bridge/releases

### Étape 5 — WordPress se met à jour

WordPress vérifie les mises à jour toutes les 12h (ou via le bouton "Vérifier maintenant" dans wp-admin > Extensions). Avec `auto_update_plugin` activé, la mise à jour se fait **sans clic**.

**Notification Telegram :** Quand la mise à jour est appliquée, tu reçois : `✅ Centurion LP Bridge mis à jour → v11.0.0`

---

## Vérification finale

- [ ] Release visible sur github.com/[username]/centurion-lp-bridge/releases
- [ ] ZIP attaché à la release
- [ ] Dans wp-admin > Extensions : version affichée = nouvelle version
- [ ] Notification Telegram reçue

---

## Erreurs connues et solutions

| Erreur | Cause probable | Solution |
|---|---|---|
| GitHub Actions ne se déclenche pas | Tag mal formaté (doit commencer par `v`) | Vérifier `git tag -l` — le tag doit être `v11.0.0` |
| Plugin ne se met pas à jour | Token GitHub manquant dans wp-config.php | Vérifier `CENTURION_GITHUB_TOKEN` est défini |
| Pas de notification Telegram | Token Telegram manquant | Vérifier `TELEGRAM_BOT_TOKEN` et `TELEGRAM_CHAT_ID` |
| WordPress affiche une erreur de mise à jour | ZIP corrompu | Reconstruire le ZIP manuellement et re-créer la release |

---

## Rollback

Si la nouvelle version cause un problème :
1. Dans wp-admin > Extensions > Centurion LP Bridge > désactiver
2. Télécharger la release précédente depuis GitHub
3. Uploader le vieux ZIP via wp-admin > Extensions > Ajouter > Uploader
4. Réactiver

---

## Notes

- Le token GitHub PAT doit avoir le scope `repo` (lecture des releases privées)
- La lib PUC v5 est dans `centurion-lp-bridge/vendor/plugin-update-checker/`
- Ne jamais supprimer le dossier `vendor/` du repo — c'est lui qui permet la vérification des mises à jour
- Documentation complète : `docs/plugin-auto-update/`
