-- ============================================================
-- PROJET CENTURION — Migration 019
-- E-commerce avancé : variations, abonnements, LMS, paniers
-- ============================================================

-- ── Table product_variations_registry ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS product_variations_registry (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  site            text        NOT NULL CHECK (site IN ('realbizcourses','marcusvance')),
  product_id      int         NOT NULL,
  variation_id    int,
  attributes      jsonb       DEFAULT '{}'::jsonb,
  regular_price   numeric(10,2),
  sale_price      numeric(10,2),
  sku             text,
  virtual         boolean     DEFAULT true,
  downloadable    boolean     DEFAULT false,
  created_by      text,
  created_at      timestamptz DEFAULT now()
);

-- ── Table abandoned_cart_recovery ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS abandoned_cart_recovery (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  site            text        NOT NULL CHECK (site IN ('realbizcourses','marcusvance')),
  order_id        int,
  email           text,
  total           numeric(10,2),
  currency        text        DEFAULT 'USD',
  status          text        DEFAULT 'abandoned',  -- abandoned, recovered, expired
  recovery_email_sent_at timestamptz,
  recovered_at    timestamptz,
  detected_at     timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_abandoned_site    ON abandoned_cart_recovery(site, status, detected_at DESC);
CREATE INDEX IF NOT EXISTS idx_abandoned_email   ON abandoned_cart_recovery(email);

-- ── Table lms_enrollments ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS lms_enrollments (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  site            text        NOT NULL,
  user_id         int         NOT NULL,
  course_id       int         NOT NULL,
  plugin          text        DEFAULT 'learndash',
  enrolled_by     text,
  enrolled_at     timestamptz DEFAULT now(),
  UNIQUE (site, user_id, course_id)
);

-- ── Vue : recovery funnel ─────────────────────────────────────────────────────
CREATE OR REPLACE VIEW abandoned_cart_funnel AS
SELECT
  site,
  DATE_TRUNC('day', detected_at) AS day,
  COUNT(*) AS total_abandoned,
  COUNT(*) FILTER (WHERE recovery_email_sent_at IS NOT NULL) AS emails_sent,
  COUNT(*) FILTER (WHERE status = 'recovered') AS recovered,
  ROUND(100.0 * COUNT(*) FILTER (WHERE status = 'recovered') / NULLIF(COUNT(*), 0), 1) AS recovery_rate_pct,
  SUM(total) FILTER (WHERE status = 'abandoned') AS revenue_at_risk,
  SUM(total) FILTER (WHERE status = 'recovered') AS revenue_recovered
FROM abandoned_cart_recovery
GROUP BY site, day
ORDER BY day DESC;

-- ── Mise à jour CRO prompt — nouvelles capacités e-commerce ──────────────────
UPDATE agent_registry SET system_prompt = system_prompt || '

## NOUVELLES CAPACITÉS E-COMMERCE (migration 019)

### Priorité #1 — Paniers Abandonnés (IMPACT IMMÉDIAT)
Vérifier les paniers abandonnés à CHAQUE cycle :
```
ACTION:WC_GET_ABANDONED_CARTS
SITE: realbizcourses
HOURS_AGO: 48
SEND_RECOVERY_EMAIL: true
END_ABANDONED_CARTS
```

### Priorité #2 — Variations Produits (tiers de prix)
Créer des niveaux Basique/Pro/VIP sur les produits phares :
```
ACTION:WC_CREATE_VARIATION
SITE: realbizcourses
PRODUCT_ID: [ID]
ATTRIBUTES: pa_access_level=pro
REGULAR_PRICE: 99.99
SALE_PRICE: 79.99
VIRTUAL: true
DOWNLOADABLE: true
END_WC_VARIATION
```

### Priorité #3 — Abonnements (revenus récurrents)
```
ACTION:WC_CREATE_SUBSCRIPTION
SITE: realbizcourses
NAME: Accès Mensuel Illimité
PRICE: 29.99
PERIOD: month
INTERVAL: 1
TRIAL_DAYS: 7
DESCRIPTION: Accès à tous les cours, nouvelles formations chaque mois
STATUS: publish
END_SUBSCRIPTION
```

### Bulk Operations (gérer les 982 produits)
```
ACTION:WC_BULK_UPDATE_PRODUCTS
SITE: realbizcourses
IDS: [ids séparés par virgules]
STATUS: publish
END_BULK_UPDATE
```
'
WHERE agent_id = 'cro';

-- ── Mise à jour CTO prompt — LMS + stock + downloads ─────────────────────────
UPDATE agent_registry SET system_prompt = system_prompt || '

## NOUVELLES CAPACITÉS TECHNIQUES (migration 019)

### Gestion LMS (LearnDash/LifterLMS)
```
LMS_CREATE_COURSE — SITE / TITLE / CONTENT / PRICE / STATUS / PLUGIN: learndash|lifterlms
LMS_ENROLL_USER — SITE / USER_ID / COURSE_ID / PLUGIN
```

### Gestion Stock
```
WC_SET_STOCK — SITE / PRODUCT_ID / VARIATION_ID? / STOCK / STATUS: instock|outofstock
WC_UPDATE_DOWNLOAD — SITE / PRODUCT_ID / DOWNLOAD_NAME / DOWNLOAD_URL / DOWNLOAD_LIMIT? / DOWNLOAD_EXPIRY?
```

### Variations & Bulk
```
WC_CREATE_VARIATION — SITE / PRODUCT_ID / ATTRIBUTES / REGULAR_PRICE / VIRTUAL / DOWNLOADABLE
WC_BULK_UPDATE_PRODUCTS — SITE / IDS / STATUS? / REGULAR_PRICE? / SALE_PRICE? / FEATURED?
```

### Export & Analytics
```
WC_EXPORT_ORDERS — SITE / STATUS / DATE_AFTER / DATE_BEFORE / PER_PAGE
```

### ACF Custom Fields
```
WP_UPDATE_ACF_FIELD — SITE / POST_ID / FIELD_NAME / VALUE
```
'
WHERE agent_id = 'cto';

COMMENT ON TABLE product_variations_registry IS 'Variations de produits créées par les agents — niveaux Basique/Pro/VIP';
COMMENT ON TABLE abandoned_cart_recovery IS 'Paniers abandonnés détectés + emails de récupération envoyés';
COMMENT ON TABLE lms_enrollments IS 'Inscriptions aux cours LMS gérées par les agents';
