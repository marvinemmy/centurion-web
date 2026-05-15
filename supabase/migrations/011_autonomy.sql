-- ============================================================
-- PROJET CENTURION — Migration 011 — Autonomie niveau 2
-- Cache API unifié + Expériences A/B prompts + Index performance
-- ============================================================

-- ── 1. Cache API unifié (5 min TTL par défaut) ───────────────────────────────
CREATE TABLE IF NOT EXISTS agent_cache (
  key           text        PRIMARY KEY,
  value         jsonb       NOT NULL,
  updated_at    timestamptz NOT NULL DEFAULT now(),
  ttl_seconds   int         NOT NULL DEFAULT 300
);
CREATE INDEX IF NOT EXISTS idx_agent_cache_updated ON agent_cache(updated_at DESC);

-- ── 2. Expériences A/B sur les prompts agents ────────────────────────────────
CREATE TABLE IF NOT EXISTS prompt_experiments (
  id               uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id         text        NOT NULL REFERENCES agent_registry(agent_id) ON DELETE CASCADE,
  created_by       text        NOT NULL DEFAULT 'coo',
  status           text        NOT NULL DEFAULT 'active'
                               CHECK (status IN ('active','completed','cancelled')),
  description      text,
  variant_a_prompt text        NOT NULL,
  variant_b_prompt text        NOT NULL,
  triggers_a       int         NOT NULL DEFAULT 0,
  triggers_b       int         NOT NULL DEFAULT 0,
  score_a          numeric(4,2),
  score_b          numeric(4,2),
  winner           text        CHECK (winner IN ('a','b') OR winner IS NULL),
  auto_deploy      boolean     NOT NULL DEFAULT true,
  created_at       timestamptz DEFAULT now(),
  completed_at     timestamptz
);
CREATE INDEX IF NOT EXISTS idx_prompt_exp_agent_status ON prompt_experiments(agent_id, status);

-- ── 3. Journal de décisions long terme (pas de pruning automatique) ──────────
-- Utilise la table agent_memory existante avec memory_type='decision_journal'
-- Ajout d'un index pour les requêtes de journal
CREATE INDEX IF NOT EXISTS idx_agent_memory_journal
  ON agent_memory(agent_id, memory_type, created_at DESC)
  WHERE memory_type = 'decision_journal';

-- ── 4. Index performance sur agent_messages ───────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_agent_messages_inbox
  ON agent_messages(to_agent, status, priority DESC, created_at DESC)
  WHERE status = 'unread';

-- ── 5. Index performance sur operator_tasks ──────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_operator_tasks_status
  ON operator_tasks(status, priority DESC, created_at DESC);

-- ── 6. Cleanup: purge agent_cache entries expirées (tâche de maintenance) ────
-- Cette fonction est appelée par le cleanup cron existant (dimanche 2h)
CREATE OR REPLACE FUNCTION cleanup_expired_cache() RETURNS void AS $$
BEGIN
  DELETE FROM agent_cache
  WHERE (EXTRACT(EPOCH FROM (now() - updated_at)) > ttl_seconds * 10);
  -- Garde 10x le TTL avant purge définitive
END;
$$ LANGUAGE plpgsql;
