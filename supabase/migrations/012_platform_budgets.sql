-- ============================================================
-- PROJET CENTURION — Migration 012
-- Budget tracker multi-plateformes
-- Permet au CA Agent de suivre toutes les dépenses externes
-- ============================================================

CREATE TABLE IF NOT EXISTS platform_budgets (
  id             uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  platform       text        NOT NULL,           -- 'google_ads', 'mailchimp', 'supabase', etc.
  label          text        NOT NULL,           -- Nom affiché
  budget_monthly numeric(10,2) NOT NULL DEFAULT 0, -- Budget alloué ce mois
  spent_actual   numeric(10,2) NOT NULL DEFAULT 0, -- Dépensé réel (mis à jour par CA agent)
  plan_name      text,                           -- 'free', 'essentials', 'standard'...
  plan_cost      numeric(10,2) DEFAULT 0,        -- Coût fixe du plan mensuel
  next_renewal   date,                           -- Date de renouvellement
  alert_at_pct   int NOT NULL DEFAULT 80,        -- Alerter à X% du budget
  auto_upgrade   boolean DEFAULT false,           -- Upgrader automatiquement si budget le permet
  upgrade_plan   text,                           -- Plan cible pour upgrade
  upgrade_cost   numeric(10,2),                  -- Coût du plan cible
  notes          text,
  updated_at     timestamptz DEFAULT now(),
  created_at     timestamptz DEFAULT now()
);

-- Données initiales — toutes les plateformes actives
INSERT INTO platform_budgets (platform, label, budget_monthly, plan_name, plan_cost, next_renewal, alert_at_pct, auto_upgrade, upgrade_plan, upgrade_cost, notes)
VALUES
  ('google_ads',    'Google Ads',              200.00, 'pay-per-use',  0,      NULL,           80, false, NULL,         NULL,   'Budget publicitaire mensuel — surveiller le CPA'),
  ('mailchimp',     'Mailchimp',               0.00,   'free',         0,      NULL,           90, true,  'essentials', 13.00,  'Free: 500 contacts / 1000 emails/mois. Essentials: 500+ contacts ~$13/mois'),
  ('supabase',      'Supabase',                25.00,  'pro',          25.00,  NULL,           95, false, NULL,         NULL,   'Pro plan $25/mois — compute + storage'),
  ('sendgrid',      'SendGrid',                0.00,   'free',         0,      NULL,           85, true,  'essentials', 19.95,  'Free: 100 emails/jour. Essentials: 50k/mois ~$19.95'),
  ('anthropic',     'Claude API (Anthropic)',  285.00, 'pay-per-use',  0,      NULL,           90, false, NULL,         NULL,   'Budget IA total agents — voir agent_registry.spent_this_month'),
  ('twilio',        'Twilio WhatsApp',         20.00,  'pay-per-use',  0,      NULL,           80, false, NULL,         NULL,   'WhatsApp ~$0.005/msg entrant + $0.05/msg sortant'),
  ('buffer',        'Buffer',                  0.00,   'free',         0,      NULL,           90, true,  'essentials', 6.00,   'Free: 3 canaux / 10 posts. Essentials: ~$6/mois'),
  ('stripe',        'Stripe Frais Transaction', 0.00,  'pay-per-use',  0,      NULL,           95, false, NULL,         NULL,   '2.9% + 30¢ par transaction — calculer sur revenus réels'),
  ('wise',          'Wise Virements',          0.00,   'pay-per-use',  0,      NULL,           80, false, NULL,         NULL,   'Frais de transfert ~0.4-2% selon la devise'),
  ('clockify',      'Clockify',                0.00,   'free',         0,      NULL,           95, false, 'basic',      3.99,   'Free: illimité pour petites équipes'),
  ('wordpress_rbc', 'Hébergement realbizcourses.com', 15.00, 'hosting', 15.00, NULL,          95, false, NULL,         NULL,   'Hostinger ou hébergeur actuel'),
  ('wordpress_mv',  'Hébergement marcusvance.com',   15.00, 'hosting',  15.00, NULL,          95, false, NULL,         NULL,   'Hébergement WordPress')
ON CONFLICT DO NOTHING;

-- Vue consolidée pour le CA Agent
CREATE OR REPLACE VIEW platform_budget_summary AS
SELECT
  platform,
  label,
  budget_monthly,
  spent_actual,
  plan_cost,
  COALESCE(spent_actual, 0) + COALESCE(plan_cost, 0) AS total_committed,
  CASE
    WHEN budget_monthly > 0 THEN ROUND(((COALESCE(spent_actual, 0) / budget_monthly) * 100)::numeric, 1)
    ELSE 0
  END AS pct_used,
  CASE
    WHEN budget_monthly > 0 AND (COALESCE(spent_actual, 0) / budget_monthly) >= (alert_at_pct::numeric / 100) THEN '🔴 ALERTE'
    WHEN budget_monthly > 0 AND (COALESCE(spent_actual, 0) / budget_monthly) >= 0.60 THEN '🟡 SURVEILLER'
    ELSE '🟢 OK'
  END AS status,
  auto_upgrade,
  upgrade_plan,
  upgrade_cost,
  next_renewal,
  notes
FROM platform_budgets
ORDER BY pct_used DESC;

-- Index
CREATE INDEX IF NOT EXISTS idx_platform_budgets_platform ON platform_budgets(platform);
