-- ============================================================
-- PROJET CENTURION — Migration 014
-- Améliorations schéma : sentiment, retry, quality, email stats
-- ============================================================

-- ── email_conversations : sentiment + notes internes ─────────────────────────
ALTER TABLE email_conversations
  ADD COLUMN IF NOT EXISTS sentiment_score   int    DEFAULT 5 CHECK (sentiment_score BETWEEN 0 AND 10),
  ADD COLUMN IF NOT EXISTS internal_notes    text,
  ADD COLUMN IF NOT EXISTS is_prospect       boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS lead_score        int    DEFAULT 0 CHECK (lead_score BETWEEN 0 AND 100),
  ADD COLUMN IF NOT EXISTS responded_at      timestamptz,
  ADD COLUMN IF NOT EXISTS response_time_min int;

-- Index pour prioriser les prospects chauds
CREATE INDEX IF NOT EXISTS idx_email_conv_prospects
  ON email_conversations(is_prospect, lead_score DESC, created_at DESC)
  WHERE is_prospect = true;

-- ── agent_messages : retry count ─────────────────────────────────────────────
ALTER TABLE agent_messages
  ADD COLUMN IF NOT EXISTS retry_count    int DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_error     text,
  ADD COLUMN IF NOT EXISTS processed_at  timestamptz;

-- ── operator_tasks : quality tracking ────────────────────────────────────────
ALTER TABLE operator_tasks
  ADD COLUMN IF NOT EXISTS quality_score         int CHECK (quality_score BETWEEN 0 AND 10),
  ADD COLUMN IF NOT EXISTS completion_time_min   int,
  ADD COLUMN IF NOT EXISTS assignee_feedback     text,
  ADD COLUMN IF NOT EXISTS actual_hours          numeric(4,1);

-- ── audit_log : split coûts input/output ─────────────────────────────────────
ALTER TABLE audit_log
  ADD COLUMN IF NOT EXISTS cost_input_usd   numeric(10,6) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS cost_output_usd  numeric(10,6) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS tokens_input     int DEFAULT 0,
  ADD COLUMN IF NOT EXISTS tokens_output    int DEFAULT 0;

-- ── agent_registry : quality score trend ─────────────────────────────────────
ALTER TABLE agent_registry
  ADD COLUMN IF NOT EXISTS quality_score_7d  numeric(4,2),
  ADD COLUMN IF NOT EXISTS last_audit_at     timestamptz;

-- ── Vue : email stats hebdomadaires par agent ─────────────────────────────────
CREATE OR REPLACE VIEW agent_email_stats AS
SELECT
  agent_id,
  COUNT(*) FILTER (WHERE status = 'success') AS sent_success,
  COUNT(*) FILTER (WHERE status = 'error')   AS sent_error,
  COUNT(*)                                   AS sent_total,
  ROUND(
    (COUNT(*) FILTER (WHERE status = 'success')::numeric / NULLIF(COUNT(*), 0)) * 100, 1
  ) AS success_rate_pct,
  MIN(created_at) AS first_email_at,
  MAX(created_at) AS last_email_at
FROM audit_log
WHERE action_type = 'send_email'
  AND created_at >= now() - interval '7 days'
GROUP BY agent_id
ORDER BY sent_total DESC;

-- ── Vue : top prospects dans email_conversations ─────────────────────────────
CREATE OR REPLACE VIEW top_prospects AS
SELECT
  contact_email,
  contact_name,
  lead_score,
  sentiment_score,
  COUNT(*) AS email_count,
  MAX(created_at) AS last_contact,
  MIN(created_at) AS first_contact,
  string_agg(DISTINCT subject, ' | ' ORDER BY subject) AS subjects
FROM email_conversations
WHERE is_prospect = true
GROUP BY contact_email, contact_name, lead_score, sentiment_score
ORDER BY lead_score DESC, email_count DESC;

-- ── Fonction : auto-retry messages en erreur (< 3 tentatives) ────────────────
CREATE OR REPLACE FUNCTION retry_failed_messages() RETURNS int AS $$
DECLARE
  retried int := 0;
BEGIN
  UPDATE agent_messages
  SET status = 'unread', retry_count = retry_count + 1, last_error = NULL
  WHERE status = 'error'
    AND retry_count < 3
    AND created_at >= now() - interval '24 hours';
  GET DIAGNOSTICS retried = ROW_COUNT;
  RETURN retried;
END;
$$ LANGUAGE plpgsql;

-- ── Fonction : auto-update platform_budgets.spent_actual pour Anthropic ──────
CREATE OR REPLACE FUNCTION refresh_anthropic_spend() RETURNS void AS $$
BEGIN
  UPDATE platform_budgets
  SET spent_actual = (
    SELECT COALESCE(SUM(cost_usd), 0)
    FROM audit_log
    WHERE created_at >= date_trunc('month', now())
      AND cost_usd > 0
  ),
  updated_at = now()
  WHERE platform = 'anthropic';
END;
$$ LANGUAGE plpgsql;

-- ── Fonction : auto-update platform_budgets.spent_actual pour Supabase ───────
-- (basé sur agent triggers × coût estimé $25/mois / nb_calls_attendus)
-- À appeler par le CA Agent mensuellement

COMMENT ON FUNCTION refresh_anthropic_spend() IS 'Recalcule les dépenses Claude API depuis audit_log pour le mois en cours. Appeler par CA Agent.';
COMMENT ON FUNCTION retry_failed_messages() IS 'Remet en statut unread les messages en erreur avec moins de 3 tentatives. Appeler par COO Agent.';
