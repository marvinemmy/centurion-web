# 01 — Architecture du système de mise à jour automatique

## Analyse des options

| Option | Avantages | Inconvénients | Adapté ici ? |
|---|---|---|---|
| **Plugin Update Checker + GitHub releases** | Open source, battle-tested, GitHub = versioning + ZIP + changelog gratuit | Nécessite un repo GitHub + PAT si privé | ✅ **Retenu** |
| Serveur custom (updates.marcusvance.com) | Contrôle total | Infrastructure supplémentaire à maintenir | ❌ Overkill |
| Plateformes commerciales (Freemius, Kernl) | Clé en main, analytics, licences | Coût mensuel, dépendance externe | ❌ Inutile (1 plugin, 1 site) |
| WordPress.org | Aucun effort côté plugin | Plugin privé = impossible | ❌ Interdit |

## Architecture retenue : PUC v5 + GitHub releases

```
Developer (local)
    │
    ├─ Modifie centurion-lp-bridge.php (bump version)
    ├─ Met à jour readme.txt (changelog)
    ├─ git commit + git tag v11.0.0
    └─ git push --tags
            │
            ▼
    GitHub Repository (privé)
            │
            └─ GitHub Actions déclenché par le tag
                    │
                    ├─ Build le ZIP du plugin
                    └─ Crée une release GitHub avec le ZIP attaché
                            │
                            ▼
                    WordPress (marcusvance.com)
                            │
                            └─ wp-cron toutes les 12h vérifie les releases
                                    │
                                    ├─ Version supérieure détectée → auto-update
                                    └─ Telegram notification envoyée
```

## Composants

### 1. Plugin Update Checker v5 (YahnisElsts)
- Librairie PHP open source intégrée dans `vendor/plugin-update-checker/`
- Interroge l'API GitHub releases pour détecter les nouvelles versions
- Injecte les informations dans le système natif de WordPress
- Rend la mise à jour visible dans WP Admin → Extensions comme n'importe quel plugin officiel

### 2. GitHub Repository
- Héberge le code source du plugin
- Chaque version = un tag `vX.Y.Z` + une release avec le ZIP attaché
- GitHub Actions automatise la création du ZIP et de la release

### 3. `auto_update_plugin` filter
- WordPress applique la mise à jour automatiquement sans intervention humaine
- Aucun clic requis dans l'admin

### 4. Notification Telegram
- Hook `upgrader_process_complete` — déclenché après chaque mise à jour réussie
- Message : "✅ Centurion LP Bridge mis à jour → vX.Y.Z"

## Sécurité

| Risque | Mitigation |
|---|---|
| Accès non autorisé au repo | Repo privé + PAT minimal scope (read-only) |
| Interception du ZIP en transit | HTTPS obligatoire (GitHub + WordPress) |
| Mise à jour malveillante | Code review avant chaque push + git history traçable |
| Token PAT exposé | Stocké dans `wp-config.php` comme constante PHP, jamais dans le code versionné |
