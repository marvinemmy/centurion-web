# PROJET CENTURION — Commandes de Déploiement Exactes
## Lucky North Star LLC — AI Agent Operating System

---

## PRÉREQUIS (à installer une seule fois)

```powershell
# Node.js 18+ requis
node --version

# Installer Supabase CLI
npm install -g supabase

# Vérifier l'installation
supabase --version
```

---

## ÉTAPE 1 — Connexion et liaison du projet

```powershell
# Se connecter à Supabase (ouvre un navigateur)
supabase login

# Lier au projet Lucky North Star
supabase link --project-ref vymqilweddwdsqqoyqaq
# Quand demandé: entrer le mot de passe DB → Voj7fbdNOey9Hu4x
```

---

## ÉTAPE 2 — Activer les extensions (Dashboard uniquement)

**Aller sur:** https://supabase.com/dashboard/project/vymqilweddwdsqqoyqaq/database/extensions

Activer dans cet ordre exact:
1. **pg_cron** — chercher "cron" → Enable
2. **pg_net** — chercher "net" → Enable
3. **uuid-ossp** — normalement déjà actif

> ⚠️ OBLIGATOIRE avant de lancer les migrations. Sans pg_cron et pg_net, les triggers automatiques ne fonctionneront pas.

---

## ÉTAPE 3 — Exécuter les migrations SQL

### Option A: Supabase CLI (recommandé)

```powershell
# Depuis le dossier Centurion
cd "c:\Users\User\Desktop\Centurion"
supabase db push
```

### Option B: SQL Editor (si CLI ne fonctionne pas)

Aller sur: https://supabase.com/dashboard/project/vymqilweddwdsqqoyqaq/editor

Copier-coller et exécuter dans cet ordre:

**1. Schema + Tables:**
```
Fichier: supabase/migrations/001_initial_schema.sql
```

**2. Les 15 agents:**
```
Fichier: supabase/migrations/002_seed_agents.sql
```

**3. Cron jobs:**
```
Fichier: supabase/migrations/003_cron_setup.sql
```

### Vérification après migration:

```sql
-- Vérifier les 15 agents
SELECT agent_id, label, model, budget_monthly, schedule, status
FROM agent_registry
ORDER BY
  CASE reports_to WHEN NULL THEN 0 ELSE 1 END,
  agent_id;

-- Vérifier les cron jobs (doit afficher 17 jobs)
SELECT jobname, schedule, active FROM cron.job
WHERE jobname LIKE 'centurion-%'
ORDER BY jobname;
```

---

## ÉTAPE 4 — Configurer les secrets de la Edge Function

```powershell
# API Claude (Anthropic)
supabase secrets set ANTHROPIC_API_KEY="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"

# Supabase (service role pour la fonction)
supabase secrets set SUPABASE_URL="https://vymqilweddwdsqqoyqaq.supabase.co"
supabase secrets set SUPABASE_SERVICE_ROLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"

# Telegram (alertes propriétaire)
supabase secrets set TELEGRAM_BOT_TOKEN="8711026061:AAHm8z-OZ5KcVQCXOEWLgISyOutmaa9ZDd8"

# Twilio WhatsApp (opérateurs)
supabase secrets set TWILIO_ACCOUNT_SID="AC7521c1d874585128a28ba5353404c86e"
supabase secrets set TWILIO_AUTH_TOKEN="fbc3af6c4c1eba7195998445a60f670e"
supabase secrets set TWILIO_WHATSAPP_NUMBER="whatsapp:+14155238886"

# SendGrid (email)
supabase secrets set SENDGRID_API_KEY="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"

# Stripe
supabase secrets set STRIPE_RESTRICTED_KEY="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"

# WordPress
supabase secrets set WORDPRESS_URL="https://realbizcourses.com"
supabase secrets set WORDPRESS_USER="ecolebradford"
supabase secrets set WORDPRESS_APP_PASSWORD="lltW UjeX 178C P2tY aW4g DHJV"

# Framer
supabase secrets set FRAMER_API_KEY="fr_0pv0m1pjyx9kqrkb0xx05qmwb7"
supabase secrets set FRAMER_PROJECT_URL="https://orange-forms-362862.framer.app/"

# Google Service Account
supabase secrets set GOOGLE_SERVICE_ACCOUNT_EMAIL="centurion-data-agent@centurion-lnsl-495522.iam.gserviceaccount.com"

# Vérifier que tout est bien configuré
supabase secrets list
```

---

## ÉTAPE 5 — Déployer la Edge Function

```powershell
# Déployer (--no-verify-jwt pour que pg_cron puisse appeler sans token utilisateur)
supabase functions deploy trigger-agent --no-verify-jwt

# Vérifier le déploiement
# Aller sur: https://supabase.com/dashboard/project/vymqilweddwdsqqoyqaq/functions
```

---

## ÉTAPE 6 — TEST COMPLET

### Test 1: CFO Agent (le plus simple — Haiku, check Stripe)

```powershell
$headers = @{
    "Authorization" = "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"
    "Content-Type" = "application/json"
}

$body = '{"agent_id":"cfo","trigger":"stripe_check","payload":{"test":true}}'

Invoke-RestMethod -Uri "https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent" `
    -Method POST `
    -Headers $headers `
    -Body $body | ConvertTo-Json -Depth 5
```

### Test 2: CEO Agent (briefing stratégique)

```powershell
$body = '{"agent_id":"ceo","trigger":"weekly_briefing","payload":{"test":true,"message":"Premier test du systeme Centurion"}}'

Invoke-RestMethod -Uri "https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent" `
    -Method POST `
    -Headers $headers `
    -Body $body | ConvertTo-Json -Depth 5
```

### Test 3: Test inter-agent messaging (CMO → CRO)

```powershell
$body = '{"agent_id":"cmo","trigger":"ads_performance","payload":{"test":true}}'

Invoke-RestMethod -Uri "https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent" `
    -Method POST `
    -Headers $headers `
    -Body $body | ConvertTo-Json -Depth 5
```

### Réponse attendue (tous les tests):

```json
{
  "success": true,
  "session_id": "uuid...",
  "agent_id": "cfo",
  "agent_label": "CFO Agent — Finance & Revenus Stripe",
  "trigger": "stripe_check",
  "model_used": "claude-haiku-4-5-20251001",
  "budget_state": "NORMAL",
  "output": "...[rapport de l'agent]...",
  "usage": { "input_tokens": 450, "output_tokens": 280 },
  "cost_usd": 0.00148,
  "execution_ms": 1840,
  "inbox_processed": 0,
  "messages_sent": 0,
  "tasks_created": 0
}
```

---

## ÉTAPE 7 — Vérifications post-déploiement

```sql
-- 1. Vérifier les premiers appels dans audit_log
SELECT agent_id, action_type, status, model_used, cost_usd, execution_ms, created_at
FROM audit_log
ORDER BY created_at DESC
LIMIT 20;

-- 2. Vérifier les messages inter-agents générés
SELECT from_agent, to_agent, message_type, priority, status, created_at
FROM agent_messages
ORDER BY created_at DESC
LIMIT 20;

-- 3. Vérifier les tâches opérateur créées
SELECT assigned_by, title, priority, status, created_at
FROM operator_tasks
ORDER BY created_at DESC
LIMIT 10;

-- 4. Vérifier les dépenses par agent
SELECT agent_id, label, budget_monthly, spent_this_month,
       ROUND((spent_this_month / NULLIF(budget_monthly, 0) * 100)::numeric, 1) AS pct_used
FROM agent_registry
ORDER BY pct_used DESC NULLS LAST;

-- 5. Vérifier les cron jobs sont actifs
SELECT jobname, schedule, active, lastruntime, nextrun
FROM cron.job
WHERE jobname LIKE 'centurion-%'
ORDER BY nextrun;
```

---

## MONITORING CONTINU

### Tableau de bord coûts quotidiens

```sql
SELECT * FROM daily_cost_summary
WHERE day >= NOW() - INTERVAL '7 days'
ORDER BY day DESC, total_cost_usd DESC;
```

### Tâches opérateur en attente

```sql
SELECT * FROM pending_tasks_view LIMIT 20;
```

### Alertes agents (messages critiques non lus)

```sql
SELECT from_agent, to_agent, priority, payload->>'content' AS message, created_at
FROM agent_messages
WHERE status = 'unread' AND priority IN ('critical','high')
ORDER BY created_at DESC;
```

---

## RÉSUMÉ DU SYSTÈME DÉPLOYÉ

| Composant | Détail |
|-----------|--------|
| Agents déployés | 15 (CEO, COO, CFO, CTO, CMO, CRO, CCO, CDO, Legal, CPO + 5 équipes) |
| Cron jobs | 17 (15 agents + budget reset + cleanup) |
| Budget total/mois | $285 USD |
| Coût estimé/mois | $150–$400 USD |
| Modèles utilisés | Haiku (routine) / Sonnet (stratégique) |
| Base de données | Supabase vymqilweddwdsqqoyqaq |
| Edge Function | trigger-agent (Deno) |

### Hiérarchie d'exécution
```
Owner (Telegram)
    └── CEO (lundi 7h)
        ├── COO (dimanche 23h) — audit tous les agents
        ├── CFO (toutes les heures) — Stripe
        ├── CTO (quotidien 6h) — infra
        ├── CMO (toutes les 6h) — ads + email
        │   └── Marketing Team (quotidien 9h)
        ├── CRO (lun-ven 10h) — conversions
        │   └── Sales Team (lun-ven 10h30)
        ├── CCO (lun/mer/ven 11h) — contenu
        │   └── Content Team (lun/mer/ven 11h30)
        ├── CDO (quotidien 3h) — intelligence
        │   └── Data & BI (quotidien 4h)
        ├── Legal (lundi 9h) — conformité
        └── CPO (lundi 14h) — RH
            └── [CTO supervise Tech Team (lun/mer/ven 13h)]
```
