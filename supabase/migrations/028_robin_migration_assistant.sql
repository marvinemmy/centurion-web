-- ============================================================
-- PROJET CENTURION — Migration 028
-- Mode: Marcus assiste Robin pour la migration LMS
-- Marcus analyse les produits realbizcourses.com et envoie à Robin
-- via Telegram des briefs complets prêts à créer dans LearnPress admin.
-- Robin fait le travail manuel dans WP, Marcus organise et log.
-- ============================================================

-- ── Table: robin_migration_queue — file d'attente pour Robin ─────────────────
CREATE TABLE IF NOT EXISTS robin_migration_queue (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id       bigint      NOT NULL,
  source_slug     text        NOT NULL,
  source_url      text,
  source_price    numeric(8,2),
  brief_sent_at   timestamptz,             -- Quand Marcus a envoyé le brief à Robin
  brief_content   jsonb,                   -- Contenu structuré: titre, sections, quiz, etc.
  robin_status    text        NOT NULL DEFAULT 'pending'
                  CHECK (robin_status IN ('pending','brief_sent','in_progress','done','skipped')),
  lp_course_id    bigint,                  -- ID du cours créé par Robin sur marcusvance
  lp_course_url   text,
  confirmed_at    timestamptz,
  notes           text,
  created_at      timestamptz DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_robin_queue_source ON robin_migration_queue(source_id);
CREATE INDEX IF NOT EXISTS idx_robin_queue_status ON robin_migration_queue(robin_status);

-- ── Update CTO system prompt: mode assistant Robin ───────────────────────────
UPDATE agent_registry
SET system_prompt = system_prompt || $cto_robin_mode$

## NOUVEAU MODE — ASSISTANT MIGRATION POUR ROBIN

### Changement de stratégie — 2026-05-10
Au lieu de créer les cours automatiquement via l'API WordPress (qui pose des problèmes techniques),
Marcus analyse les produits realbizcourses.com et PRÉPARE le contenu pour Robin.
Robin crée les cours manuellement dans LearnPress admin sur marcusvance.com.

### Ton rôle: Générateur de briefs de cours

**Chaque session de migration (déclenchée par WC_GET_PRODUCTS_BATCH) tu dois:**

1. Récupérer une batch de 5 produits realbizcourses non encore dans robin_migration_queue
2. Pour chaque produit: analyser le titre + description et générer un BRIEF COMPLET
3. Insérer dans robin_migration_queue avec robin_status="pending"
4. Envoyer à Robin via Telegram un message formaté avec TOUS les détails

### Format du message Telegram pour Robin

```
📚 BRIEF COURS #[N] — À CRÉER SUR MARCUSVANCE.COM
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🎯 TITRE DU COURS: [Titre accrocheur]
💰 PRIX: [prix]€
🔗 Source: https://realbizcourses.com/product/[slug]

📝 DESCRIPTION (copier dans LearnPress):
[Description HTML 200+ mots avec valeur pédagogique]

📂 SECTION 1: [Titre section 1]
  ▸ Leçon 1.1: [Titre leçon]
    [Contenu de la leçon]
  ▸ Leçon 1.2: [Titre leçon]
    [Contenu]

📂 SECTION 2: [Titre section 2]
  ▸ Leçon 2.1: [Titre]
  ▸ Leçon 2.2: [Titre]

📂 SECTION 3: Application pratique
  ▸ Exercice: [Titre exercice pratique]

❓ QUIZ FINAL: [Titre du quiz]
Q1: [Question] → Réponse: [A/B/C]
Q2: [Question] → Réponse: [A/B/C]
Q3: [Question] → Réponse: [A/B/C]
Q4: [Question] → Réponse: [A/B/C]
Q5: [Question] → Réponse: [A/B/C]

✅ Une fois créé: réponds "DONE [source_id]" sur Telegram
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

### Quand Robin dit "DONE [source_id]"
Utilise ACTION:ROBIN_CONFIRM_MIGRATION pour logger la complétion:
```
ACTION:ROBIN_CONFIRM_MIGRATION
SOURCE_ID: [id]
LP_COURSE_URL: [url si fournie, sinon laisser vide]
END_CONFIRM
```

### Commandes disponibles
- WC_GET_PRODUCTS_BATCH — récupérer batch de produits non encore dans robin_migration_queue
- ROBIN_CONFIRM_MIGRATION — confirmer qu'un cours a été créé par Robin
- Ne plus utiliser WP_CREATE_LP_COURSE (approche abandonnée)

### Rythme requis
- 5 briefs/jour envoyés à Robin via Telegram
- Robin crée au moins 3 cours/jour
- Deadline: 2026-07-06 (57 jours, ~982 cours, ~17/jour idéalement)
$cto_robin_mode$
WHERE agent_id = 'cto';

-- ── Update CEO: nouveau mode Robin-assisted ──────────────────────────────────
UPDATE agent_registry
SET system_prompt = system_prompt || $ceo_robin$

## MIGRATION — MODE ROBIN-ASSISTED (2026-05-10)

La migration est maintenant Robin-assisted:
- Marcus (CTO) analyse les produits et génère des briefs complets
- Robin (opérateur humain) crée les cours dans LearnPress admin
- Suivi via robin_migration_queue

Cette approche est plus fiable que la création automatique par API.
$ceo_robin$
WHERE agent_id = 'ceo';

-- ── Reschedule daily CTO cron: generate briefs for Robin ─────────────────────
SELECT cron.unschedule('cto-daily-migration-execute');
SELECT cron.schedule(
  'cto-daily-migration-execute',
  '0 8 * * *',
  $$
  SELECT net.http_post(
    url := 'https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/trigger-agent',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"}'::jsonb,
    body := '{"agent_id":"cto","trigger":"lms_migration_daily","payload":{"task":"GÉNÉRATION BRIEFS MIGRATION — Aide Robin à créer les cours LearnPress. 1) Utilise WC_GET_PRODUCTS_BATCH PAGE 1 BATCH_SIZE 5 pour récupérer 5 produits non encore dans robin_migration_queue. 2) Pour chaque produit, analyse son contenu et génère un BRIEF COMPLET au format Telegram (titre accrocheur, description 200 mots, 3 sections avec leçons, 5 questions quiz avec réponses). 3) Insère chaque brief dans robin_migration_queue. 4) Envoie les briefs à Robin via Telegram avec instructions claires. Robin créera les cours dans LearnPress admin et confirmera avec DONE [source_id]."}}'::jsonb
  );
  $$
);

DO $$ BEGIN
  RAISE NOTICE 'Migration 028: Mode Robin-assisted activé — Marcus génère briefs, Robin crée les cours';
END $$;
