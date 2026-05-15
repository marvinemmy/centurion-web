# 04 — Sécurité et Rollback

## Sécurité

### Token GitHub (PAT)

| Règle | Détail |
|---|---|
| Scope minimal | `repo` read-only uniquement |
| Stockage | `wp-config.php` → `define('CENTURION_GITHUB_TOKEN', '...')` |
| Jamais dans le code | Ne pas committer `wp-config.php` — ajouter au `.gitignore` |
| Rotation | Renouveler le token tous les 6-12 mois |

### Transport

- GitHub API = HTTPS obligatoire
- WordPress valide le certificat TLS avant tout téléchargement
- PUC refuse tout download depuis une URL HTTP

### Intégrité du ZIP

WordPress vérifie que le ZIP téléchargé est valide avant de l'extraire. GitHub génère un checksum SHA256 de chaque release asset — visible dans l'API GitHub à `releases[].assets[].digest`.

---

## Rollback

### Rollback automatique (si mise à jour échoue)

WordPress annule automatiquement une mise à jour si :
- Le ZIP est corrompu
- La décompression échoue
- Un fichier critique manque

### Rollback manuel

**Option 1 — Via WP Admin (le plus simple) :**

Si le plugin "WP Rollback" est installé :
Extensions → Centurion LP REST Bridge → Rollback → choisir la version précédente

**Option 2 — Via GitHub (sans plugin additionnel) :**

1. Télécharger le ZIP de la version précédente depuis GitHub Releases
2. WP Admin → Extensions → Désactiver Centurion → Supprimer
3. Extensions → Ajouter → Upload → ZIP de la version précédente

**Option 3 — Via SSH/SFTP (si le site est cassé) :**
```bash
# Supprimer la version actuelle
rm -rf /public_html/wp-content/plugins/centurion-lp-bridge/

# Uploader la version précédente via SFTP
# Puis réactiver dans WP Admin
```

### Identifier la version précédente

```bash
# Lister toutes les releases GitHub
gh release list --repo TON-USERNAME/centurion-lp-bridge

# Télécharger un ZIP spécifique
gh release download v10.0.0 --repo TON-USERNAME/centurion-lp-bridge
```

---

## Logs de mise à jour

WordPress loggue chaque mise à jour dans :
- **WP Admin → Tableau de bord → Mises à jour** (historique)
- **`wp-content/upgrade/` folder** (ZIPs temporaires)
- **`wp-content/debug.log`** si `WP_DEBUG_LOG` est activé

La notification Telegram (envoyée après chaque auto-update) constitue également un log opérationnel horodaté.

---

## Checklist avant chaque release

- [ ] Version bumpée dans le header PHP
- [ ] Version bumpée dans `readme.txt`
- [ ] Changelog rédigé dans `readme.txt`
- [ ] Tests locaux effectués
- [ ] Tag git créé avec le bon format `vX.Y.Z`
- [ ] GitHub Actions → release créée avec succès
- [ ] (Optionnel) Vérification manuelle dans WP Admin → Extensions
