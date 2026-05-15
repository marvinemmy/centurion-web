-- ============================================================
-- PROJET CENTURION — Migration 018
-- Support traduction multi-langues + devises multi-pays
-- Plugin existant détecté sur realbizcourses.com
-- ============================================================

-- ── Table translation_registry — suivi des traductions ───────────────────────
CREATE TABLE IF NOT EXISTS translation_registry (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  site            text        NOT NULL CHECK (site IN ('realbizcourses','marcusvance')),
  original_id     int         NOT NULL,
  translated_id   int,
  language        text        NOT NULL,  -- fr, es, ar, zh, pt, de, ...
  post_type       text        DEFAULT 'post',
  title           text,
  status          text        DEFAULT 'pending' CHECK (status IN ('pending','published','draft')),
  translation_method text     DEFAULT 'manual',  -- manual, wpml, polylang, translatepress
  created_by      text,       -- agent_id
  created_at      timestamptz DEFAULT now(),
  UNIQUE (site, original_id, language)
);

CREATE INDEX IF NOT EXISTS idx_translation_site   ON translation_registry(site, language);
CREATE INDEX IF NOT EXISTS idx_translation_orig   ON translation_registry(original_id, language);

-- ── Table currency_price_registry — prix multi-devises ───────────────────────
CREATE TABLE IF NOT EXISTS currency_price_registry (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  site            text        NOT NULL CHECK (site IN ('realbizcourses','marcusvance')),
  product_id      int         NOT NULL,
  currency        text        NOT NULL,  -- EUR, GBP, CAD, AUD, CHF, ...
  regular_price   numeric(10,2),
  sale_price      numeric(10,2),
  plugin_used     text,       -- curcy, fox, aelia, wpml_multicurrency
  updated_by      text,       -- agent_id
  updated_at      timestamptz DEFAULT now(),
  UNIQUE (site, product_id, currency)
);

CREATE INDEX IF NOT EXISTS idx_currency_site_product ON currency_price_registry(site, product_id);
CREATE INDEX IF NOT EXISTS idx_currency_code          ON currency_price_registry(currency);

-- ── Vue: produits avec couverture devises ────────────────────────────────────
CREATE OR REPLACE VIEW currency_coverage AS
SELECT
  product_id,
  COUNT(DISTINCT currency) AS currencies_set,
  array_agg(DISTINCT currency ORDER BY currency) AS currencies,
  MAX(updated_at) AS last_updated
FROM currency_price_registry
WHERE site = 'realbizcourses'
GROUP BY product_id
ORDER BY currencies_set DESC;

-- ── Mise à jour prompt CTO — ajout gestion traduction/devises ─────────────────
UPDATE agent_registry SET system_prompt = system_prompt || '

## GESTION TRADUCTION & MULTI-DEVISES

### Plugin Traduction (déjà installé sur realbizcourses.com)
Le site a déjà un plugin de traduction. À chaque cycle, vérifier :
- Quelles langues sont actives → ajouter si manquantes (français prioritaire pour marché CA/FR)
- Traduire les 10 pages les plus visitées en priorité
- S''assurer que les produits WooCommerce ont leurs titres traduits

**Actions traduction :**
```
ACTION:WP_TRANSLATE_CONTENT
SITE: realbizcourses
ORIGINAL_ID: [ID]
LANGUAGE: fr
TITLE: [Titre traduit]
CONTENT: [Contenu traduit]
SLUG: [slug-francais]
END_TRANSLATE
```

### Plugin Devises (déjà installé sur realbizcourses.com)
Le site a déjà un plugin de devises. Optimiser :
- Ajouter EUR, GBP, CAD, AUD pour les marchés prioritaires
- Taux de change : utiliser ACTION:WEB_SEARCH pour obtenir taux du jour
- Configurer les prix avec marges psychologiques (9.99, 49.99, 99.99)

**Actions devises :**
```
ACTION:WC_SET_CURRENCY_PRICE
SITE: realbizcourses
PRODUCT_ID: [ID]
EUR: [prix_eur]
EUR_SALE: [prix_promo_eur]
GBP: [prix_gbp]
CAD: [prix_cad]
END_CURRENCY_PRICE
```
'
WHERE agent_id = 'cto';

-- ── Mise à jour prompt Tech Team — capacités complètes ────────────────────────
UPDATE agent_registry SET system_prompt = system_prompt || '

## NOUVELLES CAPACITÉS (migration 018)

### Gestion Commandes & Clients
```
WC_UPDATE_ORDER — ORDER_ID / STATUS / NOTE?
WC_CREATE_REFUND — ORDER_ID / AMOUNT / REASON?
WC_MANAGE_REVIEW — REVIEW_ID / STATUS: approve|trash|spam / REPLY?
```

### Emails WooCommerce
```
WC_UPDATE_EMAIL_TEMPLATE — TEMPLATE / SUBJECT? / HEADING? / FOOTER?
Templates: customer_completed_order | new_order | customer_invoice | customer_new_account
```

### Livraison
```
WC_UPDATE_SHIPPING — ZONE_ID? / ZONE_NAME? / METHOD / COST? / MIN_AMOUNT?
```

### SEO & Navigation
```
WP_SET_SEO_META — POST_ID / SEO_TITLE / SEO_DESCRIPTION / FOCUS_KEYWORD? / OG_IMAGE_URL?
WP_UPDATE_MENU — MENU_ID / ITEMS: json / ACTION: add|remove
WP_CREATE_CATEGORY — NAME / TAXONOMY: category|product_cat / DESCRIPTION? / PARENT_ID?
WP_CREATE_REDIRECT — SOURCE / TARGET / TYPE: 301|302
WP_MODERATE_COMMENT — COMMENT_ID / STATUS: approve|trash|spam / REPLY?
WP_SCHEDULE_POST — TITLE / CONTENT / DATE: ISO8601
```

### Traduction & Devises
```
WP_TRANSLATE_CONTENT — ORIGINAL_ID / LANGUAGE / TITLE / CONTENT / SLUG?
WC_SET_CURRENCY_PRICE — PRODUCT_ID / EUR: X / GBP: X / CAD: X / AUD: X
WC_UPDATE_PRODUCT_FULL — PRODUCT_ID / [champs complets produit]
```
'
WHERE agent_id = 'tech-team';

COMMENT ON TABLE translation_registry IS 'Suivi des traductions créées par les agents — WPML, Polylang, TranslatePress';
COMMENT ON TABLE currency_price_registry IS 'Prix multi-devises configurés par les agents sur les produits WooCommerce';
