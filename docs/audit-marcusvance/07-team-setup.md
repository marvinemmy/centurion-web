# 07 — Configuration de l'équipe et des accès — marcusvance.com

---

## 1. Structure des rôles WP recommandée

| Rôle WP | Qui | Permissions clés |
|---|---|---|
| **Administrateur** | Marcus uniquement | Accès total : plugins, thème, réglages, utilisateurs |
| **Éditeur** | Agent Contenu | Publier/modifier tous les posts, pages, cours — sans accès plugins/thème |
| **Auteur** | Agent Blog | Publier ses propres articles uniquement |
| **Abonné** | Étudiants (auto) | Accès à leurs cours achetés via LP |
| **Rôle custom "Agent CTO"** | Agent technique | Accès Centurion plugin, WP Job Manager admin, sans accès réglages globaux |

> **Recommandation :** Ne jamais donner le rôle Administrateur à un agent. Créer des rôles custom avec les permissions minimales nécessaires via un plugin comme "Members" ou "User Role Editor".

---

## 2. Accès par agent

### Agent CTO (technique)
- **WP Admin :** Accès éditeur + plugins Centurion + WPJM
- **Supabase :** Accès complet (déjà configuré via Edge Functions)
- **Hostinger hPanel :** Accès lecture pour logs + phpMyAdmin en lecture
- **Capacités :** Déployer Edge Functions, modifier le plugin Centurion, configurer LiteSpeed, gérer WP Job Manager
- **À créer :** Compte WP dédié "cto-agent" avec rôle custom

### Agent Contenu
- **WP Admin :** Rôle Éditeur
- **Accès :** Pages, articles, cours (édition), médias
- **Interdit :** Plugins, thème, réglages, utilisateurs

### Agent Marketing
- **WP Admin :** Rôle Auteur
- **Accès :** Articles de blog, médias propres
- **Outils externes :** GA4, Search Console, emailing

### Marcus (propriétaire)
- **WP Admin :** Administrateur (accès total)
- **Validation requise pour :** Installation de nouveaux plugins, modifications de sécurité, changements de réglages globaux

---

## 3. Accès infrastructure à documenter

Ces accès doivent être centralisés dans un gestionnaire de secrets sécurisé (Bitwarden, 1Password Team, ou Supabase Vault) :

| Accès | Où obtenir | État |
|---|---|---|
| WP Admin URL + credentials | `https://marcusvance.com/wp-admin/` | ⚠️ À sécuriser |
| Hostinger hPanel | `https://hpanel.hostinger.com` | ⚠️ À documenter |
| phpMyAdmin Hostinger | Via hPanel | ⚠️ À documenter |
| SSH/SFTP credentials | Via hPanel → SSH Access | ⚠️ À vérifier si disponible |
| Supabase Dashboard | `https://supabase.com/dashboard/project/vymqilweddwdsqqoyqaq` | ✅ Configuré |
| CENTURION_LP_KEY | Supabase Vault → Edge Function Secrets | ✅ Configuré |
| API Anthropic | Supabase Vault | ✅ Configuré |
| Telegram Bot Token | Supabase Vault | ✅ Configuré |

---

## 4. Processus de travail de l'équipe

### Pour modifier WordPress (pages, articles, cours)
```
Agent → WP Admin (rôle approprié) → Modification → Sauvegarde
```
Aucune validation Marcus requise pour les contenus courants.

### Pour installer/modifier un plugin
```
Agent détecte besoin → Fiche d'opportunité (problème, solution, coût, risques) 
→ Marcus valide → Agent teste sur staging (si dispo) → Installation prod 
→ Documentation mise à jour
```

### Pour déployer le plugin Centurion
```
Agent CTO modifie PHP local → Rebuild ZIP → Upload wp-admin
(ou via SSH si configuré : rsync direct)
```
Voir [08-deployment-workflow.md](../analysis/08-deployment-workflow.md) pour le détail.

### Pour la migration de cours
```
Automatique : pg_cron toutes les 2h → Edge Function → Telegram notification
Manuel : curl POST https://.../migrate-rbc-course {"batch_size":5}
```

### Pour recruter un freelance
```
Agent identifie besoin → Brief → Marcus valide → Publication WPJM 
→ Candidatures reçues → Sélection → Mission → Évaluation
```

---

## 5. WP Job Manager — Configuration initiale recommandée

Cette configuration est à effectuer une fois WP Job Manager prêt :

### Pages à créer
| Page | Slug | Shortcode |
|---|---|---|
| Offres de missions | `/jobs/` | `[jobs]` |
| Soumettre une mission | `/submit-job/` | `[submit_job_form]` |
| Tableau de bord | `/job-dashboard/` | `[job_dashboard]` |

### Types de mission à créer (WPJM → Job Types)
- Mission ponctuelle
- Mission récurrente
- Projet long
- Urgence

### Catégories à créer (WPJM → Job Categories — si add-on installé)
- Développement
- Design
- Rédaction
- Marketing
- Vidéo
- Traduction
- Administration
- Support
- Autre

### Paramètres clés à configurer
| Réglage | Valeur recommandée |
|---|---|
| Qui peut soumettre des offres | Administrateurs uniquement (usage interne) |
| Approbation des candidatures | Manuelle |
| Notification email | `marvinpkeita@gmail.com` |
| Durée de validité d'une annonce | 30 jours |
| Candidatures par email | Activées |

---

## 6. Documentation interne (à créer)

Créer `/docs/operations/` avec :
- `wp-admin-guide.md` — procédures courantes WP Admin par rôle
- `plugin-install-checklist.md` — validation avant installation plugin
- `course-migration-status.md` — suivi migration RBC
- `incident-response.md` — que faire en cas de panne ou compromission
- `backup-restore.md` — procédure de sauvegarde et restauration
