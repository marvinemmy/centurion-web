-- ============================================================
-- PROJET CENTURION — Schéma Complet v2
-- Lucky North Star LLC — AI Agent Operating System
-- Architecture: agent_id TEXT, budget tracking, inter-agent messaging
-- ============================================================

-- Nettoyage propre (re-run safe)
DROP VIEW IF EXISTS pending_tasks_view CASCADE;
DROP VIEW IF EXISTS daily_cost_summary CASCADE;
DROP TABLE IF EXISTS agent_kpis CASCADE;
DROP TABLE IF EXISTS operator_tasks CASCADE;
DROP TABLE IF EXISTS audit_log CASCADE;
DROP TABLE IF EXISTS agent_messages CASCADE;
DROP TABLE IF EXISTS agent_memory CASCADE;
DROP TABLE IF EXISTS agent_registry CASCADE;

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_cron";
CREATE EXTENSION IF NOT EXISTS "pg_net";

-- ============================================================
-- TABLE: agent_registry
-- Registre central — source de vérité pour tous les agents
-- ============================================================
CREATE TABLE agent_registry (
  agent_id          TEXT        PRIMARY KEY,               -- ex: 'ceo', 'cfo', 'cmo'
  label             TEXT        NOT NULL,                  -- Nom lisible: 'CEO Agent'
  system_prompt     TEXT        NOT NULL,
  model             TEXT        NOT NULL DEFAULT 'claude-sonnet-4-6',
  budget_monthly    DECIMAL(10,2) NOT NULL DEFAULT 20.00,  -- Budget USD/mois
  spent_this_month  DECIMAL(10,2) NOT NULL DEFAULT 0.00,  -- Dépense temps réel
  reports_to        TEXT        REFERENCES agent_registry(agent_id) ON DELETE SET NULL,
  status            TEXT        NOT NULL DEFAULT 'active'  -- active | paused | deprecated | probation
                    CHECK (status IN ('active','paused','deprecated','probation')),
  version           INTEGER     NOT NULL DEFAULT 1,        -- Version du system prompt
  schedule          TEXT,                                  -- Expression cron
  created_by        TEXT        DEFAULT 'human',           -- 'human' ou agent_id créateur
  metadata          JSONB       NOT NULL DEFAULT '{}',
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TABLE: agent_memory
-- Mémoire persistante typée par agent
-- ============================================================
CREATE TABLE agent_memory (
  id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id      TEXT        NOT NULL REFERENCES agent_registry(agent_id) ON DELETE CASCADE,
  memory_type   TEXT        NOT NULL                       -- 'decision' | 'rule_learned' | 'performance' | 'context'
                CHECK (memory_type IN ('decision','rule_learned','performance','context','semantic')),
  key           TEXT        NOT NULL,
  content       JSONB       NOT NULL,
  importance    INTEGER     NOT NULL DEFAULT 5 CHECK (importance BETWEEN 1 AND 10),
  expires_at    TIMESTAMPTZ,                              -- NULL = permanent
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(agent_id, memory_type, key)
);

CREATE INDEX idx_memory_agent ON agent_memory(agent_id);
CREATE INDEX idx_memory_importance ON agent_memory(importance DESC);
CREATE INDEX idx_memory_expires ON agent_memory(expires_at) WHERE expires_at IS NOT NULL;

-- ============================================================
-- TABLE: agent_messages
-- Messagerie inter-agents asynchrone + historique Claude
-- ============================================================
CREATE TABLE agent_messages (
  id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  from_agent    TEXT        REFERENCES agent_registry(agent_id) ON DELETE SET NULL,
  to_agent      TEXT        REFERENCES agent_registry(agent_id) ON DELETE SET NULL,
  message_type  TEXT        NOT NULL DEFAULT 'chat'        -- 'task'|'report'|'alert'|'opportunity'|'chat'|'directive'
                CHECK (message_type IN ('task','report','alert','opportunity','chat','directive')),
  priority      TEXT        NOT NULL DEFAULT 'normal'
                CHECK (priority IN ('low','normal','high','critical')),
  payload       JSONB       NOT NULL,                     -- {content: TEXT, data: {...}}
  role          TEXT        CHECK (role IN ('user','assistant','system')),
  session_id    UUID,
  status        TEXT        NOT NULL DEFAULT 'unread'
                CHECK (status IN ('unread','read','processed','archived')),
  input_tokens  INTEGER     DEFAULT 0,
  output_tokens INTEGER     DEFAULT 0,
  cost_usd      DECIMAL(10,4) DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_messages_to_agent ON agent_messages(to_agent, status) WHERE status = 'unread';
CREATE INDEX idx_messages_session ON agent_messages(session_id);
CREATE INDEX idx_messages_created ON agent_messages(created_at DESC);

-- ============================================================
-- TABLE: audit_log
-- Piste d'audit immuable — conformité légale + monitoring coûts
-- ============================================================
CREATE TABLE audit_log (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id        TEXT        REFERENCES agent_registry(agent_id) ON DELETE SET NULL,
  session_id      UUID,
  action_type     TEXT        NOT NULL,
  action_data     JSONB       NOT NULL DEFAULT '{}',
  status          TEXT        NOT NULL DEFAULT 'success'
                  CHECK (status IN ('success','error','timeout','suspended')),
  error_message   TEXT,
  cost_tokens     INTEGER     DEFAULT 0,
  cost_usd        DECIMAL(10,4) DEFAULT 0,
  model_used      TEXT,
  execution_ms    INTEGER,
  budget_state    TEXT,                                   -- NORMAL|ECONOMY_MODE|HAIKU_ONLY|SUSPENDED
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_agent ON audit_log(agent_id);
CREATE INDEX idx_audit_status ON audit_log(status);
CREATE INDEX idx_audit_created ON audit_log(created_at DESC);
CREATE INDEX idx_audit_cost ON audit_log(cost_usd DESC);

-- ============================================================
-- TABLE: operator_tasks
-- File d'attente des instructions aux opérateurs humains
-- ============================================================
CREATE TABLE operator_tasks (
  id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  assigned_by   TEXT        REFERENCES agent_registry(agent_id) ON DELETE SET NULL,
  assigned_to   TEXT,                                     -- Operator ID (Airtable) ou email
  title         TEXT        NOT NULL,
  instructions  JSONB       NOT NULL,                    -- {steps: [...], context: TEXT, expected_result: TEXT}
  priority      TEXT        NOT NULL DEFAULT 'normal'
                CHECK (priority IN ('low','normal','high','urgent')),
  status        TEXT        NOT NULL DEFAULT 'pending'
                CHECK (status IN ('pending','sent','in_progress','completed','cancelled','failed')),
  deadline      TIMESTAMPTZ,
  session_id    UUID,
  telegram_sent BOOLEAN     DEFAULT false,
  whatsapp_sent BOOLEAN     DEFAULT false,
  email_sent    BOOLEAN     DEFAULT false,
  payment_usd   DECIMAL(10,2),
  metadata      JSONB       DEFAULT '{}',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at  TIMESTAMPTZ
);

CREATE INDEX idx_tasks_status ON operator_tasks(status);
CREATE INDEX idx_tasks_priority ON operator_tasks(priority);

-- ============================================================
-- TABLE: agent_kpis
-- Métriques et indicateurs clés par agent et par période
-- ============================================================
CREATE TABLE agent_kpis (
  id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id      TEXT        NOT NULL REFERENCES agent_registry(agent_id) ON DELETE CASCADE,
  metric_name   TEXT        NOT NULL,
  metric_value  FLOAT       NOT NULL,
  metric_unit   TEXT,
  period_start  TIMESTAMPTZ NOT NULL,
  period_end    TIMESTAMPTZ NOT NULL,
  dimensions    JSONB       DEFAULT '{}',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_kpis_agent ON agent_kpis(agent_id);
CREATE INDEX idx_kpis_metric ON agent_kpis(metric_name);
CREATE INDEX idx_kpis_period ON agent_kpis(period_start DESC);

-- ============================================================
-- TRIGGER: auto-update updated_at
-- ============================================================
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$;

CREATE TRIGGER trg_registry_updated BEFORE UPDATE ON agent_registry
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_memory_updated BEFORE UPDATE ON agent_memory
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_tasks_updated BEFORE UPDATE ON operator_tasks
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- FUNCTION: reset_monthly_budgets (appelée le 1er de chaque mois)
-- ============================================================
CREATE OR REPLACE FUNCTION reset_monthly_budgets()
RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  UPDATE agent_registry SET spent_this_month = 0;
  INSERT INTO audit_log (agent_id, action_type, action_data, status)
  VALUES ('ceo', 'budget_reset', '{"message": "Monthly budget reset executed"}', 'success');
END;
$$;

-- ============================================================
-- FUNCTION: get_budget_state (retourne l'état budgétaire)
-- ============================================================
CREATE OR REPLACE FUNCTION get_budget_state(agent TEXT)
RETURNS TEXT LANGUAGE plpgsql AS $$
DECLARE
  ratio FLOAT;
BEGIN
  SELECT COALESCE(spent_this_month / NULLIF(budget_monthly, 0), 0)
  INTO ratio FROM agent_registry WHERE agent_id = agent;
  IF ratio IS NULL THEN RETURN 'NORMAL'; END IF;
  IF ratio > 1.0  THEN RETURN 'SUSPENDED'; END IF;
  IF ratio > 0.90 THEN RETURN 'HAIKU_ONLY'; END IF;
  IF ratio > 0.75 THEN RETURN 'ECONOMY_MODE'; END IF;
  RETURN 'NORMAL';
END;
$$;

-- ============================================================
-- VIEW: daily_cost_summary
-- ============================================================
CREATE OR REPLACE VIEW daily_cost_summary AS
SELECT
  DATE_TRUNC('day', created_at) AS day,
  agent_id,
  COUNT(*)                       AS total_calls,
  SUM(cost_tokens)               AS total_tokens,
  ROUND(SUM(cost_usd)::NUMERIC, 4) AS total_cost_usd,
  AVG(execution_ms)              AS avg_ms,
  COUNT(*) FILTER (WHERE status = 'error') AS errors
FROM audit_log
GROUP BY 1, 2
ORDER BY 1 DESC, total_cost_usd DESC;

-- ============================================================
-- VIEW: pending_tasks_view
-- ============================================================
CREATE OR REPLACE VIEW pending_tasks_view AS
SELECT ot.*, ar.label AS agent_label
FROM operator_tasks ot
LEFT JOIN agent_registry ar ON ar.agent_id = ot.assigned_by
WHERE ot.status IN ('pending','sent','in_progress')
ORDER BY
  CASE ot.priority WHEN 'urgent' THEN 1 WHEN 'high' THEN 2 WHEN 'normal' THEN 3 ELSE 4 END,
  ot.deadline ASC NULLS LAST, ot.created_at ASC;

-- ============================================================
-- CRON: reset budgets le 1er de chaque mois à 00:05 UTC
-- ============================================================
SELECT cron.schedule('centurion-budget-reset', '5 0 1 * *',
  $$ SELECT reset_monthly_budgets(); $$
);

-- ============================================================
-- RLS
-- ============================================================
ALTER TABLE agent_registry  ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_memory     ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_messages   ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log        ENABLE ROW LEVEL SECURITY;
ALTER TABLE operator_tasks   ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_kpis       ENABLE ROW LEVEL SECURITY;

CREATE POLICY "service_all" ON agent_registry  FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "service_all" ON agent_memory     FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "service_all" ON agent_messages   FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "service_all" ON audit_log        FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "service_all" ON operator_tasks   FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "service_all" ON agent_kpis       FOR ALL TO service_role USING (true) WITH CHECK (true);
