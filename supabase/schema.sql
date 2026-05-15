-- ============================================================
-- MARCUS VANCE LMS â€” Supabase Schema
-- Run this in Supabase SQL Editor (Dashboard > SQL Editor)
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
-- PROFILES (extends auth.users)
-- â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
CREATE TABLE IF NOT EXISTS profiles (
  id                 UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email              TEXT UNIQUE,
  full_name          TEXT,
  phone_number       TEXT UNIQUE,   -- one account per phone number (anti-fraud)
  name_duplicate_flag BOOLEAN DEFAULT FALSE, -- set TRUE if same full_name already exists (manual review)
  avatar_url         TEXT,
  country            TEXT DEFAULT 'US',
  currency           TEXT DEFAULT 'USD',
  plan               TEXT DEFAULT 'free',  -- 'free' | 'monthly' | 'lifetime'
  stripe_customer_id TEXT UNIQUE,
  created_at         TIMESTAMPTZ DEFAULT NOW(),
  updated_at         TIMESTAMPTZ DEFAULT NOW()
);

-- Run this if the table already exists (add columns without recreating):
-- ALTER TABLE profiles ADD COLUMN IF NOT EXISTS phone_number TEXT UNIQUE;
-- ALTER TABLE profiles ADD COLUMN IF NOT EXISTS name_duplicate_flag BOOLEAN DEFAULT FALSE;
-- ALTER TABLE profiles ADD COLUMN IF NOT EXISTS email TEXT UNIQUE;

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own profile"   ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1))
  );
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
-- SUBSCRIPTIONS
-- â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
CREATE TABLE IF NOT EXISTS subscriptions (
  id                     UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id                UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  plan                   TEXT NOT NULL,
  status                 TEXT NOT NULL DEFAULT 'active',
  stripe_payment_intent  TEXT,
  stripe_session_id      TEXT UNIQUE,
  coinbase_charge_id     TEXT,
  payment_method         TEXT DEFAULT 'stripe',  -- 'stripe' | 'crypto'
  amount                 DECIMAL(10,2),
  currency               TEXT DEFAULT 'USD',
  activated_at           TIMESTAMPTZ DEFAULT NOW(),
  expires_at             TIMESTAMPTZ,  -- NULL = lifetime
  created_at             TIMESTAMPTZ DEFAULT NOW(),
  updated_at             TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own subscriptions" ON subscriptions FOR SELECT USING (auth.uid() = user_id);

-- â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
-- COURSE ENROLLMENTS
-- â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
CREATE TABLE IF NOT EXISTS enrollments (
  id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id       UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  course_slug   TEXT NOT NULL,
  course_title  TEXT,
  granted_by    TEXT DEFAULT 'subscription',  -- 'subscription' | 'purchase' | 'admin'
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, course_slug)
);

ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own enrollments" ON enrollments FOR SELECT USING (auth.uid() = user_id);

-- â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
-- COURSE PROGRESS
-- â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
CREATE TABLE IF NOT EXISTS course_progress (
  id               UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id          UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  course_slug      TEXT NOT NULL,
  progress_percent INTEGER DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
  completed        BOOLEAN DEFAULT FALSE,
  last_accessed    TIMESTAMPTZ DEFAULT NOW(),
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, course_slug)
);

ALTER TABLE course_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own progress"   ON course_progress FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own progress" ON course_progress FOR ALL    USING (auth.uid() = user_id);

-- â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
-- SUPPORT TICKETS
-- â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
CREATE TABLE IF NOT EXISTS tickets (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID REFERENCES profiles(id) ON DELETE SET NULL,
  name        TEXT NOT NULL,
  email       TEXT NOT NULL,
  subject     TEXT NOT NULL,
  category    TEXT NOT NULL,  -- 'course_access' | 'billing' | 'refund' | 'technical' | 'partnership' | 'other'
  priority    TEXT DEFAULT 'normal',  -- 'low' | 'normal' | 'high' | 'urgent'
  status      TEXT DEFAULT 'open',   -- 'open' | 'in_progress' | 'resolved' | 'closed'
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own tickets"   ON tickets FOR SELECT USING (auth.uid() = user_id OR user_id IS NULL);
CREATE POLICY "Anyone can create tickets"    ON tickets FOR INSERT WITH CHECK (true);

-- â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
-- TICKET MESSAGES
-- â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
CREATE TABLE IF NOT EXISTS ticket_messages (
  id           UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  ticket_id    UUID REFERENCES tickets(id) ON DELETE CASCADE NOT NULL,
  sender_type  TEXT NOT NULL,  -- 'user' | 'ai' | 'admin'
  sender_name  TEXT DEFAULT 'Marcus AI',
  content      TEXT NOT NULL,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE ticket_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can insert messages"       ON ticket_messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Ticket owners can view messages"  ON ticket_messages FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM tickets t
    WHERE t.id = ticket_id AND (t.user_id = auth.uid() OR t.user_id IS NULL)
  ));

-- â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
-- PAYMENT HISTORY
-- â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
CREATE TABLE IF NOT EXISTS payments (
  id                       UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id                  UUID REFERENCES profiles(id) ON DELETE SET NULL,
  email                    TEXT,
  amount                   DECIMAL(10,2) NOT NULL,
  currency                 TEXT DEFAULT 'USD',
  status                   TEXT NOT NULL,  -- 'pending' | 'completed' | 'failed' | 'refunded'
  payment_method           TEXT NOT NULL,  -- 'stripe' | 'crypto'
  plan                     TEXT,
  stripe_payment_intent_id TEXT,
  stripe_session_id        TEXT,
  coinbase_charge_id       TEXT,
  crypto_tx_hash           TEXT,
  metadata                 JSONB DEFAULT '{}',
  created_at               TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own payments" ON payments FOR SELECT USING (auth.uid() = user_id);

-- â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
-- COURSES CACHE (mirror of WordPress)
-- â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
CREATE TABLE IF NOT EXISTS courses_cache (
  id           INTEGER PRIMARY KEY,
  slug         TEXT UNIQUE NOT NULL,
  title        TEXT NOT NULL,
  excerpt      TEXT,
  content      TEXT,
  category     TEXT DEFAULT 'business',
  image_url    TEXT,
  source       TEXT DEFAULT 'marcusvance',  -- 'marcusvance' | 'realbizcourses'
  synced_at    TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE courses_cache ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read courses" ON courses_cache FOR SELECT USING (true);

-- â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
-- HELPER FUNCTION: check if user has course access
-- â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
CREATE OR REPLACE FUNCTION user_has_course_access(p_user_id UUID, p_course_slug TEXT)
RETURNS BOOLEAN LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_plan TEXT;
BEGIN
  SELECT plan INTO v_plan FROM profiles WHERE id = p_user_id;
  IF v_plan = 'elite' THEN RETURN TRUE; END IF;
  RETURN EXISTS (
    SELECT 1 FROM enrollments
    WHERE user_id = p_user_id AND course_slug = p_course_slug
  );
END;
$$;

-- â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
-- SUPPORT FAQ / KNOWLEDGE BASE
-- Auto-updated when tickets are resolved.
-- â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
CREATE TABLE IF NOT EXISTS support_faq (
  id           UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  category     TEXT NOT NULL,   -- matches ticket category values
  question     TEXT NOT NULL,
  answer       TEXT NOT NULL,
  keywords     TEXT[],          -- for keyword search
  helpful_count INTEGER DEFAULT 0,
  view_count    INTEGER DEFAULT 0,
  source_ticket_id UUID REFERENCES tickets(id) ON DELETE SET NULL,
  is_published  BOOLEAN DEFAULT TRUE,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE support_faq ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read published FAQ" ON support_faq FOR SELECT USING (is_published = TRUE);

-- â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
-- REFUND ELIGIBILITY CHECK (admin use only)
-- Returns eligibility status for a lifetime purchase refund request.
-- Logic: eligible only if < 30 days since purchase AND <= 5 courses accessed
--        in the 30-day window after purchase.
-- Run in Supabase SQL Editor > call as RPC from admin API with service role key.
-- â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
CREATE OR REPLACE FUNCTION check_refund_eligibility(p_user_email TEXT)
RETURNS TABLE (
  user_email       TEXT,
  user_id          UUID,
  full_name        TEXT,
  purchased_at     TIMESTAMPTZ,
  days_since_purchase INTEGER,
  days_remaining   INTEGER,
  courses_accessed INTEGER,
  status           TEXT,   -- 'ELIGIBLE' | 'INELIGIBLE_CONSUMED' | 'INELIGIBLE_EXPIRED' | 'NOT_FOUND'
  verdict          TEXT
) LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_user_id    UUID;
  v_full_name  TEXT;
  v_purchased  TIMESTAMPTZ;
  v_courses    INTEGER;
  v_days_since INTEGER;
  v_days_rem   INTEGER;
  v_status     TEXT;
  v_verdict    TEXT;
BEGIN
  -- Resolve user
  SELECT pr.id, pr.full_name
    INTO v_user_id, v_full_name
    FROM profiles pr
   WHERE pr.email = p_user_email
   LIMIT 1;

  IF v_user_id IS NULL THEN
    RETURN QUERY SELECT
      p_user_email, NULL::UUID, NULL::TEXT, NULL::TIMESTAMPTZ,
      0, 0, 0, 'NOT_FOUND'::TEXT, 'No account found with this email.'::TEXT;
    RETURN;
  END IF;

  -- Find most recent completed lifetime payment
  SELECT py.created_at
    INTO v_purchased
    FROM payments py
   WHERE py.user_id = v_user_id
     AND py.plan    = 'lifetime'
     AND py.status  = 'completed'
   ORDER BY py.created_at DESC
   LIMIT 1;

  IF v_purchased IS NULL THEN
    RETURN QUERY SELECT
      p_user_email, v_user_id, v_full_name, NULL::TIMESTAMPTZ,
      0, 0, 0, 'NOT_FOUND'::TEXT, 'No completed lifetime purchase found for this account.'::TEXT;
    RETURN;
  END IF;

  -- Days since purchase and remaining in guarantee window
  v_days_since := EXTRACT(DAY FROM (NOW() - v_purchased))::INTEGER;
  v_days_rem   := GREATEST(0, 30 - v_days_since);

  -- Count distinct courses accessed in the 30-day window after purchase
  SELECT COUNT(DISTINCT cp.course_slug)::INTEGER
    INTO v_courses
    FROM course_progress cp
   WHERE cp.user_id     = v_user_id
     AND cp.created_at >= v_purchased
     AND cp.created_at <= v_purchased + INTERVAL '30 days';

  -- Determine status
  IF v_days_since > 30 THEN
    v_status  := 'INELIGIBLE_EXPIRED';
    v_verdict := 'Guarantee window expired. Purchase was ' || v_days_since || ' days ago (limit: 30 days).';
  ELSIF v_courses > 5 THEN
    v_status  := 'INELIGIBLE_CONSUMED';
    v_verdict := 'Refund denied. User accessed ' || v_courses || ' courses during the guarantee window (limit: 5).';
  ELSE
    v_status  := 'ELIGIBLE';
    v_verdict := 'Refund approved. ' || v_days_rem || ' days remaining in window. ' || v_courses || ' course(s) accessed.';
  END IF;

  RETURN QUERY SELECT
    p_user_email, v_user_id, v_full_name, v_purchased,
    v_days_since, v_days_rem, v_courses, v_status, v_verdict;
END;
$$;

-- Allow only service_role (admin API) to call this function
REVOKE EXECUTE ON FUNCTION check_refund_eligibility(TEXT) FROM PUBLIC;
GRANT  EXECUTE ON FUNCTION check_refund_eligibility(TEXT) TO service_role;

-- ─────────────────────────────────────────
-- TRACKING — VISITORS
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS visitors (
  visitor_id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  first_seen_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  total_visits      INTEGER NOT NULL DEFAULT 1,
  total_pageviews   INTEGER NOT NULL DEFAULT 0,
  ip_hashed         TEXT,
  user_agent        TEXT,
  country           TEXT,
  language          TEXT,
  -- First-touch attribution (set once, never overwritten)
  first_source      TEXT,
  first_medium      TEXT,
  first_campaign    TEXT,
  -- Click IDs (all ad platforms)
  gclid             TEXT,
  gbraid            TEXT,
  wbraid            TEXT,
  fbclid            TEXT,
  msclkid           TEXT,
  ttclid            TEXT,
  li_fat_id         TEXT,
  -- Consent snapshot at last update
  consent_status    JSONB,
  -- Hashed PII for Customer Match (SHA-256, never plain text)
  email_hashed      TEXT,
  phone_hashed      TEXT,
  -- Linked to auth user once identified
  user_id           UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS visitors_user_id_idx      ON visitors(user_id);
CREATE INDEX IF NOT EXISTS visitors_last_seen_idx    ON visitors(last_seen_at);
CREATE INDEX IF NOT EXISTS visitors_email_hashed_idx ON visitors(email_hashed);

-- Row-level security: only service_role reads visitor data
ALTER TABLE visitors ENABLE ROW LEVEL SECURITY;
CREATE POLICY visitors_service_only ON visitors
  USING (auth.role() = 'service_role');

-- ─────────────────────────────────────────
-- TRACKING — AUDIENCE SIGNALS
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS audience_signals (
  visitor_id              UUID PRIMARY KEY REFERENCES visitors(visitor_id) ON DELETE CASCADE,
  engagement_score        INTEGER NOT NULL DEFAULT 0 CHECK (engagement_score BETWEEN 0 AND 100),
  intent_level            TEXT    NOT NULL DEFAULT 'low'
                            CHECK (intent_level IN ('low','medium','high','hot')),
  last_high_intent_at     TIMESTAMPTZ,
  predicted_ltv_band      TEXT    CHECK (predicted_ltv_band IN ('low','medium','high') OR predicted_ltv_band IS NULL),
  page_views              INTEGER NOT NULL DEFAULT 0,
  total_time_seconds      INTEGER NOT NULL DEFAULT 0,
  -- High-intent flags
  viewed_pricing          BOOLEAN NOT NULL DEFAULT FALSE,
  initiated_checkout      BOOLEAN NOT NULL DEFAULT FALSE,
  purchased               BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS audience_signals_intent_idx ON audience_signals(intent_level);
CREATE INDEX IF NOT EXISTS audience_signals_score_idx  ON audience_signals(engagement_score);

-- Migrate: run these if tables already exist in older schemas
-- ALTER TABLE visitors ADD COLUMN IF NOT EXISTS ttclid TEXT;
-- ALTER TABLE visitors ADD COLUMN IF NOT EXISTS li_fat_id TEXT;
-- ALTER TABLE visitors ADD COLUMN IF NOT EXISTS consent_status JSONB;

-- ─────────────────────────────────────────
-- REFERRAL — CODES
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS referral_codes (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  slug       VARCHAR(64) UNIQUE NOT NULL,
  is_active  BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS referral_codes_slug_idx    ON referral_codes(slug);
CREATE        INDEX IF NOT EXISTS referral_codes_user_idx    ON referral_codes(user_id);

-- ─────────────────────────────────────────
-- REFERRAL — CLICKS
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS referral_clicks (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  referral_code_id UUID NOT NULL REFERENCES referral_codes(id) ON DELETE CASCADE,
  visitor_id       TEXT,                    -- _vid cookie value (anonymous)
  clicked_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ip_hashed        TEXT,                    -- SHA-256
  user_agent       TEXT,
  country          TEXT,
  source           TEXT DEFAULT 'organic'  -- organic|invite_email|qr|social|direct
);
CREATE INDEX IF NOT EXISTS referral_clicks_code_idx ON referral_clicks(referral_code_id);
CREATE INDEX IF NOT EXISTS referral_clicks_at_idx   ON referral_clicks(clicked_at);

-- ─────────────────────────────────────────
-- REFERRAL — CONVERSIONS
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS referral_conversions (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  referral_code_id  UUID NOT NULL REFERENCES referral_codes(id) ON DELETE CASCADE,
  referred_user_id  UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  conversion_type   TEXT NOT NULL CHECK (conversion_type IN ('signup','first_purchase','subscription','lifetime')),
  order_id          TEXT,
  commission_amount NUMERIC(10,2),
  commission_currency TEXT DEFAULT 'USD',
  commission_status TEXT NOT NULL DEFAULT 'pending'
                      CHECK (commission_status IN ('pending','approved','paid','refunded')),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  approved_at       TIMESTAMPTZ,
  paid_at           TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS referral_conv_code_idx   ON referral_conversions(referral_code_id);
CREATE INDEX IF NOT EXISTS referral_conv_status_idx ON referral_conversions(commission_status);

-- ─────────────────────────────────────────
-- REFERRAL — INVITATIONS SENT
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS invitations_sent (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_user_id        UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  referral_code_id      UUID NOT NULL REFERENCES referral_codes(id) ON DELETE CASCADE,
  -- Recipient stored only hashed — GDPR
  recipient_email_hashed TEXT NOT NULL,          -- SHA-256 of lowercased email
  recipient_first_name  TEXT,                    -- purged 30 days post-send
  channel               TEXT NOT NULL DEFAULT 'email'
                          CHECK (channel IN ('email','sms','native_share','whatsapp','other')),
  delivery_status       TEXT NOT NULL DEFAULT 'queued'
                          CHECK (delivery_status IN ('queued','sent','delivered','bounced','complained','unsubscribed')),
  message_id            TEXT,                    -- transactional mailer message ID
  sent_at               TIMESTAMPTZ,
  opened_at             TIMESTAMPTZ,
  clicked_at            TIMESTAMPTZ,
  converted_at          TIMESTAMPTZ,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS invitations_sender_at_idx ON invitations_sent(sender_user_id, sent_at);
CREATE INDEX IF NOT EXISTS invitations_hash_idx      ON invitations_sent(recipient_email_hashed);

-- ─────────────────────────────────────────
-- REFERRAL — BLOCKLIST (unsubscribes, bounces, complaints)
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS invitation_recipients_blocklist (
  email_hashed TEXT PRIMARY KEY,  -- SHA-256 of lowercased email
  reason       TEXT NOT NULL CHECK (reason IN ('unsubscribed','complained','bounced','manual')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- REFERRAL — OAuth tokens (temp, max 1h session)
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS oauth_tokens_temp (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id            UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  provider           TEXT NOT NULL CHECK (provider IN ('google','microsoft')),
  encrypted_access_token  TEXT NOT NULL,
  encrypted_refresh_token TEXT,
  scope              TEXT,
  expires_at         TIMESTAMPTZ,
  expires_session_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '1 hour'),
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS oauth_tokens_user_idx     ON oauth_tokens_temp(user_id, provider);
CREATE INDEX IF NOT EXISTS oauth_tokens_session_idx  ON oauth_tokens_temp(expires_session_at);

-- RLS on referral tables
ALTER TABLE referral_codes ENABLE ROW LEVEL SECURITY;
CREATE POLICY referral_codes_owner ON referral_codes
  USING (auth.uid() = user_id OR auth.role() = 'service_role');

ALTER TABLE referral_conversions ENABLE ROW LEVEL SECURITY;
CREATE POLICY referral_conv_owner ON referral_conversions
  USING (EXISTS (
    SELECT 1 FROM referral_codes rc
    WHERE rc.id = referral_code_id AND rc.user_id = auth.uid()
  ) OR auth.role() = 'service_role');

ALTER TABLE invitations_sent ENABLE ROW LEVEL SECURITY;
CREATE POLICY invitations_owner ON invitations_sent
  USING (sender_user_id = auth.uid() OR auth.role() = 'service_role');