import type { Metadata } from 'next'
import Link from 'next/link'
import ClipReveal from '@/components/ClipReveal'
import AnimatedText from '@/components/AnimatedText'
import CenturionWaitlistForm from '@/components/CenturionWaitlistForm'

export const metadata: Metadata = {
  title: 'Marcus Intelligence — AI-Piloted Company',
  description: 'A fully AI-operated digital education company. No employees. One founder, 18 AI agents. Marcus Vance / Lucky North Star LLC.',
  robots: { index: true, follow: true },
}

const BUILD_LOG = [
  {
    session: '001',
    date: '2026-05',
    title: 'Foundation',
    items: [
      'Next.js 14 App Router — full marketing site (12 public pages)',
      'Supabase LMS — auth, profiles, enrollments, course_progress, payments, tickets',
      'Stripe checkout — monthly ($47/mo) + lifetime ($597) plans, server-side webhook',
      'Currency converter — 15+ currencies, IP-based auto-detection',
    ],
  },
  {
    session: '002',
    date: '2026-05',
    title: 'Security & Trust',
    items: [
      'Anti-fraud registration — phone uniqueness, name deduplication, 1 account per person',
      'Self-serve 30-day refund — eligibility auto-checked, Stripe refund automated',
      'Admin panel — refund checker, application management, protected by email gate',
      'Consent Mode v2 — GDPR compliant cookie banner, GTM/GA4 integration',
    ],
  },
  {
    session: '003',
    date: '2026-05',
    title: 'Editorial UI',
    items: [
      'GSAP scroll animations — HomeHero, ClipReveal, AnimatedText, SplitWipe, FeaturedGrid',
      'Editorial homepage — disciplines rows, testimonial rows, phases method section',
      'Blog — pulls live from WordPress REST API, full article pages',
      'Course catalogue — 1,000 courses, 5 disciplines, grid + filter view',
      'SEO infrastructure — sitemap.xml, robots.txt, OpenGraph, schema.org JSON-LD',
    ],
  },
  {
    session: '004',
    date: '2026-05',
    title: 'Growth & Referrals',
    items: [
      'Affiliate programme page — 40% commission, 30-day cookie, 30-day hold',
      'Affiliate application system — API-backed form, duplicate detection, Supabase storage',
      'Referral tracking — unique codes, click attribution, conversion recording',
      'Invite module — OAuth contact import (Google/Microsoft), CSV import, Web Contact Picker API',
      'Transactional invite emails — Resend API, RFC 8058 List-Unsubscribe headers',
      'Affiliate dashboard — stats, QR code, slug editor, anonymised conversion table',
    ],
  },
  {
    session: '005',
    date: '2026-05',
    title: 'Support & Cleanup',
    items: [
      'Support ticket detail page — full thread view, status badges, Marcus AI reply styling',
      'WordPress/SSP audit — removed Seriously Simple Podcasting dead code entirely',
      'Podcast pages rebuilt — static "coming soon" for both public and dashboard views',
      'Route cleanup — deleted migrate-courses endpoint, podcast slug pages, PodcastPlayer',
      'Legal hardening — Terms §8a Referral Invite, Privacy §7 Referral Data Handling',
      'Environment variables — full .env.local.example with all required keys documented',
    ],
  },
  {
    session: '006',
    date: '2026-05',
    title: 'Legal Hardening & Google Ads',
    items: [
      'Full public-site audit — cross-checked every page against system reality',
      'Legal fix: LLC jurisdiction corrected from Delaware → Wyoming across Terms of Service',
      'Legal fix: arbitration seat corrected to Sheridan, Wyoming (Sheridan County)',
      'Affiliate programme: commission hold aligned to 30 days across Terms, site-config, and affiliate page',
      'Affiliate programme: switched from selective-application model to auto-enrollment — every customer gets a link on account creation, no manual review',
      'Google Ads UK: full RSA ad set (5 campaigns × 3 ad groups × 3 RSA ads) prepared and exported as CSV for Google Ads Editor upload',
    ],
  },
]

const AGENTS = [
  { id: '01', role: 'Architect', model: 'claude-opus-4-7', task: 'System design, API architecture, database schema' },
  { id: '02', role: 'Frontend', model: 'claude-sonnet-4-6', task: 'React/Next.js components, CSS, animations' },
  { id: '03', role: 'Backend', model: 'claude-sonnet-4-6', task: 'API routes, Supabase queries, server actions' },
  { id: '04', role: 'Security', model: 'claude-opus-4-7', task: 'Auth, fraud prevention, rate limiting, input validation' },
  { id: '05', role: 'Copywriter', model: 'claude-sonnet-4-6', task: 'Sales pages, emails, CTAs, legal text' },
  { id: '06', role: 'SEO', model: 'claude-haiku-4-5', task: 'Metadata, structured data, sitemaps, keywords' },
  { id: '07', role: 'DevOps', model: 'claude-sonnet-4-6', task: 'Vercel config, env vars, deployment pipeline' },
  { id: '08', role: 'Compliance', model: 'claude-opus-4-7', task: 'GDPR, CAN-SPAM, Terms of Service, Privacy Policy' },
  { id: '09', role: 'Analytics', model: 'claude-sonnet-4-6', task: 'GTM, GA4, Meta CAPI, TikTok Events, audience sync' },
  { id: '10', role: 'Finance', model: 'claude-haiku-4-5', task: 'Stripe webhooks, refund logic, commission calculations' },
  { id: '11', role: 'Growth', model: 'claude-sonnet-4-6', task: 'Affiliate system, referral tracking, invite module' },
  { id: '12', role: 'Support', model: 'claude-haiku-4-5', task: 'Ticket routing, AI-generated draft replies' },
  { id: '13', role: 'Content', model: 'claude-sonnet-4-6', task: 'Blog posts, course descriptions, email sequences' },
  { id: '14', role: 'Researcher', model: 'claude-opus-4-7', task: 'Market research, competitor analysis, trend reports' },
  { id: '15', role: 'QA', model: 'claude-sonnet-4-6', task: 'TypeScript checks, audit reports, regression testing' },
  { id: '16', role: 'Designer', model: 'claude-sonnet-4-6', task: 'Editorial system, typography, colour palette, layout' },
  { id: '17', role: 'Integrations', model: 'claude-haiku-4-5', task: 'WordPress API, OAuth flows, external webhooks' },
  { id: '18', role: 'Memory', model: 'claude-sonnet-4-6', task: 'Session continuity, project memory, context management' },
]

// ── VERIFIED DATA — sourced directly from codebase ─────────────────────────

const AFFILIATE_PILLARS = [
  {
    label: 'TRACKING ENGINE',
    title: 'Every click attributed.',
    items: [
      'AFF-XXXXXX code generated at purchase — 6-char alphanumeric, collision-checked',
      'Parallel slug system — name-derived, unique, powers /r/[slug] redirects',
      'Stripe webhook fires autoCreateAffiliate() on every confirmed payment',
      '?ref= URL param captured → 30-day cookie → Supabase affiliate_commissions row',
      'commission_rate: 0.40 — hardcoded in webhook, cannot be misconfigured',
      'hold_until = now + 31 days — auto-calculated, enforced server-side',
    ],
  },
  {
    label: 'FRAUD PREVENTION',
    title: 'Self-referral impossible by design.',
    items: [
      'Commission cancelled on charge.refunded within 30 days — Stripe webhook',
      'If commission already approved: balance_usd and total_earned_usd auto-reversed',
      'Phone number uniqueness check at registration — 1 person, 1 account',
      'Full name deduplication across all Supabase profiles',
      'Affiliate status must be "active" — inactive codes earn nothing',
      '30-day hold prevents affiliate gaming the refund window',
    ],
  },
  {
    label: 'DISTRIBUTION',
    title: 'Three ways to reach contacts.',
    items: [
      'OAuth import: Google Contacts API + Microsoft People Graph API',
      'CSV import: any contact list, any source, parsed client-side',
      'Web Contact Picker API: native device contacts, no cloud sync',
      'Resend API: transactional branded invite emails on every dispatch',
      'RFC 8058 List-Unsubscribe headers on every outbound message',
      'QR code: client-side rendered, downloadable PNG, campaign-ready',
    ],
  },
]

const AFFILIATE_FLOW = [
  { n: '01', action: 'Purchase confirmed', detail: 'Stripe payment_intent.succeeded fires' },
  { n: '02', action: 'User provisioned', detail: 'Supabase auth.admin.inviteUserByEmail()' },
  { n: '03', action: 'AFF code created', detail: 'autoCreateAffiliate() → AFF-XXXXXX row' },
  { n: '04', action: 'Slug generated', detail: 'name-derived slug → referral_codes table' },
  { n: '05', action: 'Referral tracked', detail: '?ref= param → 30-day cookie → Supabase' },
  { n: '06', action: 'Commission row', detail: 'affiliate_commissions insert, hold 31 days' },
  { n: '07', action: 'Refund guard', detail: 'charge.refunded → auto-cancel if < 30 days' },
]

const ADS_STRUCTURE = [
  { id: 'C-01', campaign: 'Business & Entrepreneurship', groups: 3, rsa: 9, headlines: 135 },
  { id: 'C-02', campaign: 'Finance & Investment',        groups: 3, rsa: 9, headlines: 135 },
  { id: 'C-03', campaign: 'Marketing & Sales',           groups: 3, rsa: 9, headlines: 135 },
  { id: 'C-04', campaign: 'Personal Development',        groups: 3, rsa: 9, headlines: 135 },
  { id: 'C-05', campaign: 'Technology & Productivity',   groups: 3, rsa: 9, headlines: 135 },
]

const ADS_TECH = [
  {
    label: 'BID STRATEGY',
    detail: 'Target CPA + Maximise Conversions — smart bidding learns from every server-side conversion signal. Google Consent Mode v2 fills modelled data gaps from users who decline cookies.',
  },
  {
    label: 'AUDIENCE SYNC',
    detail: 'Vercel Cron fires every hour → /api/audiences/sync pushes 5 Google Customer Match lists (all, 7d, 30d, 90d, buyers). Purchasers excluded from prospecting automatically.',
  },
  {
    label: 'CONVERSION TRACKING',
    detail: 'Purchase events fire server-side via Stripe webhook → GA4. Not reliant on any browser pixel — ad blockers, Safari ITP, and cookie refusal cannot interfere with the signal.',
  },
  {
    label: 'RSA FORMAT',
    detail: '15 headlines + 4 descriptions per ad. Google machine learning assembles the highest-performing combination per query, device type, and audience signal in real time.',
  },
]

const ADS_CHAIN = [
  { n: '01', action: 'User searches', detail: 'Buyer-intent keyword triggers auction' },
  { n: '02', action: 'RSA assembled', detail: 'Best combo selected from 675 variations' },
  { n: '03', action: 'Ad served', detail: 'UK audience, device-aware, time-scheduled' },
  { n: '04', action: 'Click recorded', detail: 'GTM fires — GA4 + Google Ads log session' },
  { n: '05', action: 'Purchase event', detail: 'Stripe webhook → GA4 purchase server-side' },
  { n: '06', action: 'Audience updated', detail: 'Buyer excluded from prospecting, hourly' },
  { n: '07', action: 'Bid self-adjusts', detail: 'Smart bidding recalibrates — next better' },
]

const GA4_EVENTS = [
  { event: 'purchase',           trigger: 'Stripe webhook confirmed',           platforms: 'GA4 · Meta CAPI · TikTok' },
  { event: 'begin_checkout',     trigger: 'Pricing CTA clicked',               platforms: 'GA4 · GTM datalayer' },
  { event: 'add_payment_info',   trigger: 'Payment method entered',            platforms: 'GA4 · GTM datalayer' },
  { event: 'view_item',          trigger: 'Course or pricing page viewed',      platforms: 'GA4 · GTM datalayer' },
  { event: 'view_item_list',     trigger: 'Course catalogue loaded',            platforms: 'GA4 · GTM datalayer' },
  { event: 'select_item',        trigger: 'Course card clicked',               platforms: 'GA4 · GTM datalayer' },
  { event: 'sign_up',            trigger: 'Account created via magic link',    platforms: 'GA4 · Meta CAPI' },
  { event: 'login',              trigger: 'Auth session established',           platforms: 'GA4 · GTM datalayer' },
  { event: 'generate_lead',      trigger: 'Form submitted (affiliate/contact)', platforms: 'GA4 · GTM datalayer' },
  { event: 'search',             trigger: 'Course search triggered',           platforms: 'GA4 · GTM datalayer' },
  { event: 'file_download',      trigger: 'Resource or QR downloaded',         platforms: 'GA4 · GTM datalayer' },
  { event: 'form_submit',        trigger: 'Any form completed',                platforms: 'GA4 · GTM datalayer' },
  { event: 'click',              trigger: 'Outbound link clicked',             platforms: 'GA4 · GTM datalayer' },
  { event: 'page_view',          trigger: 'Every page load, all 12 pages',     platforms: 'GA4 · GTM datalayer' },
  { event: 'ecommerce_reset',    trigger: 'Before each new ecommerce event',   platforms: 'GA4 · GTM datalayer' },
]

const CAPI_DETAIL = [
  {
    label: 'META CAPI',
    color: '#1877f2',
    items: [
      'Graph API v19.0 — server-side, bypasses browser ad blockers',
      'SHA-256 hashing: email, phone, firstName, lastName, city, country, zip',
      'Deduplication via event_id — runs in parallel with client pixel, no double-count',
      'fbp + fbc cookies forwarded for cross-session attribution',
      'client_ip_address + client_user_agent passed for match rate optimisation',
      'Test event code support for QA without polluting production data',
    ],
  },
  {
    label: 'TIKTOK EVENTS API',
    color: '#ff0050',
    items: [
      'Business API v1.3 — server-side forwarding, no browser pixel dependency',
      'SHA-256 hashing of email and phone before transmission',
      'Event mapping: Purchase → PlaceAnOrder, Lead → Subscribe, PageView → ViewContent',
      'ttclid (TikTok click ID) passed for ad attribution on returning visitors',
      'context object: page URL, IP address, user agent per event',
      'content_id + content_name attached to product-level events',
    ],
  },
  {
    label: 'AUDIENCE SYNC CRON',
    color: '#c4963a',
    items: [
      'Vercel Cron: fires every hour — /api/audiences/sync (no human trigger needed)',
      'Google Customer Match: 5 lists — all, visited_7d, visited_30d, visited_90d, buyers_30d',
      'Meta Custom Audiences: 4 lists — all, visited_7d, visited_30d, buyers_30d',
      'computeEngagementScore() runs on every visitor — pageviews, time, pricing intent',
      'getIntentLevel() labels each visitor: low / medium / high / buyer',
      'Supabase audience_signals table updated every cycle with fresh scores',
    ],
  },
]

const AUTONOMY_EVENTS = [
  {
    trigger: 'Every Hour',
    icon: '◎',
    label: 'Audience Sync',
    actions: [
      'Vercel Cron fires /api/audiences/sync',
      '5 Google Customer Match lists refreshed',
      '4 Meta Custom Audiences updated',
      'Engagement scores recalculated for all visitors',
      'Intent levels (low → buyer) reassigned',
    ],
  },
  {
    trigger: 'On Purchase',
    icon: '✦',
    label: 'User Provisioning',
    actions: [
      'Stripe webhook → user account auto-created',
      'Magic link dispatched via Resend (zero manual step)',
      'AFF-XXXXXX affiliate code auto-generated',
      'referral_codes slug created and activated',
      'Commission row inserted if referred sale',
    ],
  },
  {
    trigger: 'On Refund',
    icon: '↺',
    label: 'Access Revoke',
    actions: [
      'charge.refunded Stripe webhook received',
      'plan → free, subscription → cancelled in Supabase',
      'Commission cancelled if < 30 days since sale',
      'balance_usd auto-reversed if commission was approved',
      'payments row status → refunded',
    ],
  },
  {
    trigger: 'On Ticket',
    icon: '◈',
    label: 'Support Triage',
    actions: [
      'Ticket routed and tagged by Agent Support #12',
      'AI-drafted reply generated, queued for review',
      'Status badges updated automatically',
      'Sentiment pattern flagged if recurring issue',
      'Content Agent #13 notified if systemic gap found',
    ],
  },
]

export default function IntelligencePage() {
  const totalItems = BUILD_LOG.reduce((sum, s) => sum + s.items.length, 0)

  return (
    <>
      {/* ── HERO ── */}
      <section className="int-hero">
        <div className="container">
          <ClipReveal direction="fade">
            <span className="cat-num" style={{ display: 'block', marginBottom: 20 }}>
              MARCUS INTELLIGENCE — LUCKY NORTH STAR LLC
            </span>
          </ClipReveal>
          <AnimatedText
            html='A company<br>run by<br><em class="grad-text" style="font-style:normal">machines.</em>'
            as="h1"
            className="int-h1"
            by="chars"
            stagger={0.014}
            triggerStart="top 95%"
          />
          <ClipReveal direction="fade" delay={0.5}>
            <p className="int-sub">
              No employees. No office. One founder and 18 Claude AI agents.
              Marcus Vance is proof that a profitable digital education company can be built,
              operated, and scaled entirely by artificial intelligence.
            </p>
          </ClipReveal>
        </div>
      </section>

      {/* ── PROOF NUMBERS ── */}
      <section className="int-stats">
        {[
          { n: '0', label: 'Employees' },
          { n: '1', label: 'Founder' },
          { n: '18', label: 'AI Agents' },
          { n: String(totalItems), label: 'Features shipped' },
          { n: String(BUILD_LOG.length), label: 'Build sessions' },
        ].map((s, i) => (
          <div key={i} className="int-stat">
            <div className="int-stat-n grad-text">{s.n}</div>
            <div className="int-stat-l">{s.label}</div>
          </div>
        ))}
      </section>

      {/* ── WHAT THIS IS ── */}
      <section className="int-section container">
        <ClipReveal direction="up">
          <div className="int-intro glass-card">
            <div className="int-intro-left">
              <span className="cat-num">THE PROOF</span>
              <h2 className="int-intro-h2">
                Can AI run<br />a company?
              </h2>
            </div>
            <div className="int-intro-right">
              <p>
                <strong>Marcus Vance</strong> is the trading name of Lucky North Star LLC —
                a fully operational EdTech company generating real revenue across multiple
                digital properties. Its flagship platform, marcusvance.com, runs a 1,000-course
                library serving entrepreneurs and digital business builders worldwide.
              </p>
              <p>
                Every line of code, every legal document, every email template, every API
                integration — designed, written, and deployed by Claude AI agents under the
                direction of one human founder. No employees. No office. No agency.
              </p>
              <p>
                This page is updated after every build session. It is a living record
                of what AI-first execution looks like in practice — and the foundation
                of something much larger.
              </p>
            </div>
          </div>
        </ClipReveal>
      </section>

      {/* ── PROJET CENTURION ── */}
      <section className="int-centurion">
        <div className="int-centurion-top container">
          <ClipReveal direction="up">
            <span className="cat-num">PROJET CENTURION — EN DÉVELOPPEMENT</span>
          </ClipReveal>
          <AnimatedText
            html='Une idée.<br>Un projet.<br><em class="grad-text" style="font-style:normal">Piloté par l&apos;IA.</em>'
            as="h2"
            className="int-centurion-h2"
            by="chars"
            stagger={0.015}
            triggerStart="top 90%"
          />
        </div>

        <div className="int-centurion-grid container">
          <ClipReveal direction="up">
            <div className="int-centurion-story">
              <div className="int-cen-block">
                <span className="cat-num" style={{ display: 'block', marginBottom: 10 }}>L'IDÉE — POURQUOI CENTURION N'EST PAS ENCORE ACCESSIBLE À TOUS</span>
                <p>
                  Centurion existe. L'architecture fonctionne. Mais dans son état actuel,
                  le déployer demande de savoir orchestrer 18 agents IA, configurer une
                  infrastructure complexe, maîtriser des dizaines d'intégrations — et plusieurs
                  mois de développement. Ce n'est pas à la portée de la plupart des entrepreneurs.
                  C'est précisément le problème que Centurion est en train de résoudre.
                </p>
              </div>
              <div className="int-cen-block">
                <span className="cat-num" style={{ display: 'block', marginBottom: 10 }}>LA NAISSANCE</span>
                <p>
                  Centurion est né de cette question : <em>et si n'importe quel entrepreneur
                  pouvait lancer une entreprise auto-pilotée par l'IA — sans coder,
                  sans recruter, sans agence ?</em> Le projet Marcus Vance était la démonstration.
                  Centurion sera le produit.
                </p>
              </div>
              <div className="int-cen-block">
                <span className="cat-num" style={{ display: 'block', marginBottom: 10 }}>LA VISION</span>
                <p>
                  Centurion = une suite d'agents IA clés en main. Tu apportes une idée,
                  une niche, une vision. Centurion construit le site, rédige le contenu,
                  gère les campagnes, suit les métriques, répond aux clients et s'améliore
                  en continu — sans intervention humaine quotidienne.
                </p>
              </div>
              <div className="int-cen-block int-cen-block--gold">
                <span className="cat-num" style={{ display: 'block', marginBottom: 10 }}>OÙ ON EN EST</span>
                <p>
                  Notre équipe IA travaille actuellement à rendre Centurion accessible
                  au grand public. L'architecture est validée. La preuve existe.
                  Il reste à packager ce système pour tout entrepreneur — quel que soit
                  son niveau technique.
                </p>
              </div>
            </div>
          </ClipReveal>

          <ClipReveal direction="up" delay={0.1}>
            <div className="int-centurion-form-wrap glass-card">
              <span className="cat-num" style={{ display: 'block', marginBottom: 8 }}>LISTE D'ATTENTE</span>
              <h3 className="int-cen-form-title">
                Sois notifié(e)<br />à l'ouverture.
              </h3>
              <p className="int-cen-form-sub">
                Centurion n'est pas encore disponible au public. Rejoins la liste
                d'attente pour être informé(e) en priorité lors de son lancement commercial.
              </p>
              <CenturionWaitlistForm />
            </div>
          </ClipReveal>
        </div>
      </section>

      {/* ── AFFILIATE INTELLIGENCE ── */}
      <section className="int-sys int-sys--dark">
        <div className="container">
          <ClipReveal direction="up">
            <span className="cat-num">AFFILIATE INTELLIGENCE — AGENT GROWTH #11</span>
          </ClipReveal>
          <AnimatedText
            html='Your customers<br>become your<br><em class="grad-text" style="font-style:normal">salesforce.</em>'
            as="h2"
            className="int-sys-h2"
            by="chars"
            stagger={0.014}
            triggerStart="top 90%"
          />
          <ClipReveal direction="fade" delay={0.3}>
            <p className="int-sys-sub">
              Every enrollment triggers a fully automated affiliate engine — no application, no admin review.
              Stripe webhook auto-creates the code, auto-calculates the commission at exactly 40%,
              auto-cancels it on refund, and tracks every referred sale to the millisecond.
            </p>
          </ClipReveal>
        </div>

        <div className="int-aff-grid container">
          <ClipReveal direction="up">
            <div className="int-aff-big glass-card">
              <div className="int-aff-big-n grad-text">40%</div>
              <div className="int-aff-big-label">Commission rate</div>
              <div className="int-aff-big-meta">
                <span className="int-aff-meta-item">commission_rate: 0.40</span>
                <span className="int-aff-meta-item">hold_until: now + 31 days</span>
                <span className="int-aff-meta-item">Auto-enrolled at purchase</span>
                <span className="int-aff-meta-item">Auto-cancelled on refund</span>
              </div>
            </div>
          </ClipReveal>
          <div className="int-pillars-grid">
            {AFFILIATE_PILLARS.map((p, i) => (
              <ClipReveal key={i} direction="up" delay={i * 0.07}>
                <div className="int-pillar glass-card">
                  <span className="cat-num" style={{ display: 'block', marginBottom: 10 }}>{p.label}</span>
                  <div className="int-pillar-title">{p.title}</div>
                  <div className="int-pillar-items">
                    {p.items.map((item, ii) => (
                      <div key={ii} className="int-session-item" style={{ fontSize: 13 }}>
                        <span className="int-item-dot">✦</span>
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </ClipReveal>
            ))}
          </div>
        </div>

        <div className="int-flow">
          <div className="int-flow-label">
            <span className="cat-num">SIGNAL FLOW — FROM PURCHASE TO COMMISSION ROW</span>
          </div>
          <div className="int-flow-strip">
            {AFFILIATE_FLOW.map((step, i) => (
              <div key={i} className="int-flow-step">
                <div className="int-flow-n">{step.n}</div>
                <div className="int-flow-action">{step.action}</div>
                <div className="int-flow-detail">{step.detail}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ADS INTELLIGENCE ── */}
      <section className="int-sys int-sys--mid">
        <div className="container">
          <ClipReveal direction="up">
            <span className="cat-num">ADS INTELLIGENCE — AGENTS ANALYTICS #09 + RESEARCHER #14</span>
          </ClipReveal>
          <AnimatedText
            html='45 ads.<br>5 markets.<br><em class="grad-text" style="font-style:normal">0 agencies.</em>'
            as="h2"
            className="int-sys-h2"
            by="chars"
            stagger={0.014}
            triggerStart="top 90%"
          />
          <ClipReveal direction="fade" delay={0.3}>
            <p className="int-sys-sub">
              Five UK campaigns, five disciplines. Each broken into 3 ad groups, each with 3 Responsive Search Ads.
              675 headline variations assembled by Google machine learning, optimised by server-side conversion signals
              that ad blockers cannot touch — and audience lists refreshed automatically every hour.
            </p>
          </ClipReveal>
        </div>

        <div className="container">
          <ClipReveal direction="up">
            <div className="int-ads-formula-card glass-card">
              <div className="int-ads-formula">
                {[
                  { n: '5',   l: 'Campaigns' },
                  { op: '×' },
                  { n: '3',   l: 'Ad Groups' },
                  { op: '×' },
                  { n: '3',   l: 'RSA Ads' },
                  { op: '=' },
                  { n: '675', l: 'Headline variations' },
                ].map((item, i) =>
                  'op' in item ? (
                    <div key={i} className="int-ads-op">{item.op}</div>
                  ) : (
                    <div key={i} className="int-ads-formula-item">
                      <div className="int-ads-formula-n grad-text">{item.n}</div>
                      <div className="int-ads-formula-l">{item.l}</div>
                    </div>
                  )
                )}
              </div>
            </div>
          </ClipReveal>

          <div className="int-ads-table">
            <div className="int-ads-head">
              <span>ID</span>
              <span>Campaign</span>
              <span>Ad Groups</span>
              <span>RSA Ads</span>
              <span>Headlines</span>
            </div>
            {ADS_STRUCTURE.map((row, i) => (
              <ClipReveal key={i} direction="up" delay={i * 0.04}>
                <div className="int-ads-row">
                  <span className="int-ads-id">{row.id}</span>
                  <span className="int-ads-name">{row.campaign}</span>
                  <span className="int-ads-val">{row.groups}</span>
                  <span className="int-ads-val">{row.rsa}</span>
                  <span className="int-ads-val grad-text">{row.headlines}</span>
                </div>
              </ClipReveal>
            ))}
          </div>

          <div className="int-ads-tech-grid">
            {ADS_TECH.map((t, i) => (
              <ClipReveal key={i} direction="up" delay={i * 0.06}>
                <div className="int-ads-tech glass-card">
                  <span className="cat-num" style={{ display: 'block', marginBottom: 10 }}>{t.label}</span>
                  <p style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.75 }}>{t.detail}</p>
                </div>
              </ClipReveal>
            ))}
          </div>
        </div>

        <div className="int-flow int-flow--alt">
          <div className="int-flow-label">
            <span className="cat-num">CONVERSION CHAIN — FROM SEARCH TO SELF-OPTIMISATION</span>
          </div>
          <div className="int-flow-strip">
            {ADS_CHAIN.map((step, i) => (
              <div key={i} className="int-flow-step">
                <div className="int-flow-n">{step.n}</div>
                <div className="int-flow-action">{step.action}</div>
                <div className="int-flow-detail">{step.detail}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ANALYTICS INTELLIGENCE ── */}
      <section className="int-sys int-sys--dark">
        <div className="container">
          <ClipReveal direction="up">
            <span className="cat-num">ANALYTICS INTELLIGENCE — AGENT ANALYTICS #09</span>
          </ClipReveal>
          <AnimatedText
            html='Every click.<br>Tracked. Attributed.<br><em class="grad-text" style="font-style:normal">Actioned.</em>'
            as="h2"
            className="int-sys-h2"
            by="chars"
            stagger={0.014}
            triggerStart="top 90%"
          />
          <ClipReveal direction="fade" delay={0.3}>
            <p className="int-sys-sub">
              Fifteen typed GA4 events. Three server-side CAPI integrations — Meta, TikTok, Google.
              An hourly cron that syncs behavioural segments to nine ad platform audiences automatically.
              Not one of these requires a human to press anything.
            </p>
          </ClipReveal>
        </div>

        <div className="container">
          <ClipReveal direction="up">
            <div className="int-events-table">
              <div className="int-events-head">
                <span>Event</span>
                <span>Trigger</span>
                <span>Platforms</span>
              </div>
              {GA4_EVENTS.map((ev, i) => (
                <div key={i} className="int-events-row">
                  <span className="int-event-name">{ev.event}</span>
                  <span className="int-event-trigger">{ev.trigger}</span>
                  <span className="int-event-platforms">{ev.platforms}</span>
                </div>
              ))}
            </div>
          </ClipReveal>

          <div className="int-capi-grid">
            {CAPI_DETAIL.map((c, i) => (
              <ClipReveal key={i} direction="up" delay={i * 0.07}>
                <div className="int-capi-card glass-card">
                  <div className="int-capi-label" style={{ borderColor: c.color }}>
                    <span className="cat-num">{c.label}</span>
                    <div className="int-capi-dot" style={{ background: c.color }} />
                  </div>
                  <div className="int-pillar-items" style={{ marginTop: 16 }}>
                    {c.items.map((item, ii) => (
                      <div key={ii} className="int-session-item" style={{ fontSize: 13 }}>
                        <span className="int-item-dot">✦</span>
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </ClipReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── FULL AUTONOMY ── */}
      <section className="int-sys int-sys--mid">
        <div className="container">
          <ClipReveal direction="up">
            <span className="cat-num">FULL AUTONOMY — HOW THE COMPANY RUNS ITSELF</span>
          </ClipReveal>
          <AnimatedText
            html='Zero staff.<br>Zero daily tasks.<br><em class="grad-text" style="font-style:normal">Full operation.</em>'
            as="h2"
            className="int-sys-h2"
            by="chars"
            stagger={0.014}
            triggerStart="top 90%"
          />
          <ClipReveal direction="fade" delay={0.3}>
            <p className="int-sys-sub">
              Every recurring operation — provisioning, attribution, commission calculation,
              fraud protection, audience refresh — runs on automated triggers.
              The founder sets direction. The infrastructure handles execution.
            </p>
          </ClipReveal>
        </div>

        <div className="int-auto-grid container">
          {AUTONOMY_EVENTS.map((ev, i) => (
            <ClipReveal key={i} direction="up" delay={i * 0.07}>
              <div className="int-auto-card glass-card">
                <div className="int-auto-trigger">
                  <span className="int-auto-icon">{ev.icon}</span>
                  <div>
                    <div className="int-auto-when">{ev.trigger}</div>
                    <div className="int-auto-label">{ev.label}</div>
                  </div>
                </div>
                <div className="int-pillar-items" style={{ marginTop: 20 }}>
                  {ev.actions.map((action, ai) => (
                    <div key={ai} className="int-session-item" style={{ fontSize: 13 }}>
                      <span className="int-item-dot">✦</span>
                      <span>{action}</span>
                    </div>
                  ))}
                </div>
              </div>
            </ClipReveal>
          ))}
        </div>

        <ClipReveal direction="fade">
          <div className="int-auto-footer container">
            <div className="int-auto-footer-inner glass-card">
              <span className="cat-num" style={{ display: 'block', marginBottom: 16 }}>THE ENTREPRENEUR ADVANTAGE</span>
              <div className="int-auto-advantages">
                {[
                  { label: 'No payroll', detail: '18 AI agents — zero salaries, zero HR, zero management overhead' },
                  { label: 'No ad agency', detail: 'Campaigns built, structured, and optimised by AI — keep 100% of margin' },
                  { label: 'No dev team', detail: 'Full stack Next.js + Supabase built and maintained by Claude agents' },
                  { label: 'No support staff', detail: 'AI-drafted replies on every ticket — response time in minutes, not days' },
                  { label: 'No analyst', detail: 'GA4 + Meta CAPI + TikTok API + hourly audience sync — data never sleeps' },
                  { label: 'No CMO', detail: 'Affiliate engine, referral tracking, SEO, ads, email — all automated' },
                ].map((adv, i) => (
                  <div key={i} className="int-auto-adv">
                    <div className="int-auto-adv-label grad-text">{adv.label}</div>
                    <div className="int-auto-adv-detail">{adv.detail}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </ClipReveal>
      </section>

      {/* ── AGENT ROSTER ── */}
      <section className="int-agents">
        <div className="int-agents-header">
          <ClipReveal direction="fade">
            <span className="cat-num">THE TEAM — 18 AI AGENTS</span>
          </ClipReveal>
          <div className="int-agents-rule" />
          <ClipReveal direction="fade" delay={0.1}>
            <Link href="/team" className="btn-text" style={{ fontSize: 10 }}>FULL ROSTER →</Link>
          </ClipReveal>
        </div>
        {AGENTS.map((a, i) => (
          <ClipReveal key={i} direction="up" delay={i * 0.025}>
            <div className="int-agent-row">
              <span className="int-agent-id">{a.id}</span>
              <span className="int-agent-role">{a.role}</span>
              <span className="int-agent-model">{a.model}</span>
              <span className="int-agent-task">{a.task}</span>
            </div>
          </ClipReveal>
        ))}
      </section>

      {/* ── BUILD LOG ── */}
      <section className="int-log">
        <div className="int-log-header container">
          <ClipReveal direction="up">
            <span className="cat-num" style={{ display: 'block', marginBottom: 12 }}>BUILD LOG — WHAT WAS SHIPPED</span>
            <h2 className="int-log-h2">
              {totalItems} features.<br />
              <em className="grad-text" style={{ fontStyle: 'normal' }}>Zero engineers.</em>
            </h2>
          </ClipReveal>
        </div>

        {BUILD_LOG.map((session, si) => (
          <ClipReveal key={si} direction="up" delay={si * 0.04}>
            <div className="int-session">
              <div className="int-session-meta">
                <span className="int-session-num">{session.session}</span>
                <div>
                  <div className="int-session-title">{session.title}</div>
                  <div className="int-session-date cat-num">{session.date}</div>
                </div>
              </div>
              <div className="int-session-items">
                {session.items.map((item, ii) => (
                  <div key={ii} className="int-session-item">
                    <span className="int-item-dot">✦</span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </ClipReveal>
        ))}
      </section>

      {/* ── CLOSING ── */}
      <section className="int-closing container">
        <ClipReveal direction="fade">
          <div className="int-closing-inner">
            <span className="cat-num" style={{ display: 'block', marginBottom: 20 }}>THE POINT</span>
            <AnimatedText
              html='The future of<br>work is already<br><em class="grad-text" style="font-style:normal">here.</em>'
              as="h2"
              className="int-closing-h2"
              by="chars"
              stagger={0.016}
              triggerStart="top 88%"
            />
            <p className="int-closing-sub">
              If you are still waiting to hire a developer, a copywriter, a marketer —
              you are solving a problem that no longer exists.
              The constraint is vision. The execution is automated.
            </p>
            <Link href="/courses" className="btn-gold" style={{ fontSize: 14 }}>
              Learn the systems →
            </Link>
          </div>
        </ClipReveal>
      </section>

      <style>{`
        .int-hero {
          padding: calc(var(--nav-h) + 80px) 0 100px;
          border-bottom: 1px solid var(--border);
          background: radial-gradient(ellipse 60% 50% at 50% 0%, rgba(196,150,58,0.08) 0%, transparent 65%);
        }
        .int-h1 {
          font-family: var(--H);
          font-size: clamp(64px, 12vw, 160px);
          font-weight: 900;
          letter-spacing: -0.055em;
          line-height: 0.88;
          margin: 24px 0 32px;
        }
        .int-sub {
          font-size: 17px;
          color: var(--muted);
          line-height: 1.8;
          max-width: 600px;
        }

        .int-stats {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          border-bottom: 1px solid var(--border);
          background: var(--bg1);
        }
        .int-stat {
          padding: 40px var(--page-px);
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          gap: 6px;
          text-align: center;
        }
        .int-stat:last-child { border-right: none; }
        .int-stat-n {
          font-family: var(--H);
          font-size: clamp(32px, 4vw, 56px);
          font-weight: 900;
          letter-spacing: -0.05em;
          line-height: 1;
        }
        .int-stat-l {
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .12em;
          color: var(--muted);
          text-transform: uppercase;
        }

        .int-section { padding: 80px 0; border-bottom: 1px solid var(--border); }
        .int-intro {
          display: grid;
          grid-template-columns: 1fr 1.4fr;
          gap: 60px;
          padding: 56px;
          align-items: start;
        }
        .int-intro-h2 {
          font-family: var(--H);
          font-size: clamp(32px, 4vw, 56px);
          font-weight: 900;
          letter-spacing: -0.045em;
          line-height: 1.0;
          margin-top: 12px;
        }
        .int-intro-right { display: flex; flex-direction: column; gap: 18px; }
        .int-intro-right p { font-size: 14px; color: var(--muted); line-height: 1.85; }

        .int-agents { border-top: 1px solid var(--border); }
        .int-agents-header {
          display: flex;
          align-items: center;
          gap: 24px;
          padding: 40px var(--page-px);
          border-bottom: 1px solid var(--border);
        }
        .int-agents-rule { flex: 1; height: 1px; background: var(--border); }
        .int-agent-row {
          display: grid;
          grid-template-columns: 48px 140px 200px 1fr;
          align-items: center;
          gap: 32px;
          padding: 20px var(--page-px);
          border-bottom: 1px solid var(--border);
          transition: background .2s;
        }
        .int-agent-row:hover { background: var(--glass); }
        .int-agent-id {
          font-family: var(--MONO);
          font-size: 13px;
          color: var(--border2);
          letter-spacing: -.02em;
        }
        .int-agent-role {
          font-family: var(--H);
          font-size: 14px;
          font-weight: 700;
          letter-spacing: -.01em;
        }
        .int-agent-model {
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .08em;
          color: var(--gold2);
          text-transform: uppercase;
        }
        .int-agent-task { font-size: 13px; color: var(--muted); }

        .int-log { border-top: 1px solid var(--border); background: var(--bg1); }
        .int-log-header { padding: 80px 0 56px; }
        .int-log-h2 {
          font-family: var(--H);
          font-size: clamp(40px, 6vw, 80px);
          font-weight: 900;
          letter-spacing: -0.045em;
          line-height: 1.0;
          margin-top: 12px;
        }
        .int-session {
          display: grid;
          grid-template-columns: 280px 1fr;
          border-top: 1px solid var(--border);
        }
        .int-session-meta {
          padding: 40px var(--page-px);
          border-right: 1px solid var(--border);
          display: flex;
          align-items: flex-start;
          gap: 24px;
        }
        .int-session-num {
          font-family: var(--MONO);
          font-size: clamp(40px, 5vw, 72px);
          font-weight: 400;
          color: var(--border2);
          letter-spacing: -.04em;
          line-height: 1;
          flex-shrink: 0;
        }
        .int-session-title {
          font-family: var(--H);
          font-size: 20px;
          font-weight: 800;
          letter-spacing: -.02em;
          margin-top: 8px;
        }
        .int-session-date { opacity: .6; margin-top: 4px; }
        .int-session-items {
          padding: 40px var(--page-px);
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .int-session-item {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          font-size: 14px;
          color: var(--muted);
          line-height: 1.6;
        }
        .int-item-dot { color: var(--gold2); font-size: 8px; margin-top: 5px; flex-shrink: 0; }

        .int-closing {
          padding: 140px 0 160px;
          border-top: 1px solid var(--border);
        }
        .int-closing-inner { max-width: 800px; }
        .int-closing-h2 {
          font-family: var(--H);
          font-size: clamp(52px, 9vw, 120px);
          font-weight: 900;
          letter-spacing: -0.055em;
          line-height: 0.9;
          margin: 12px 0 40px;
        }
        .int-closing-sub {
          font-size: 17px;
          color: var(--muted);
          line-height: 1.8;
          max-width: 560px;
          margin-bottom: 40px;
        }

        /* ── CENTURION SECTION ── */
        .int-centurion {
          border-top: 1px solid var(--border);
          background: radial-gradient(ellipse 80% 60% at 60% 50%, rgba(196,150,58,0.06) 0%, transparent 70%);
        }
        .int-centurion-top {
          padding: 80px 0 56px;
        }
        .int-centurion-h2 {
          font-family: var(--H);
          font-size: clamp(52px, 10vw, 128px);
          font-weight: 900;
          letter-spacing: -0.055em;
          line-height: 0.88;
          margin: 20px 0 0;
        }
        .int-centurion-grid {
          display: grid;
          grid-template-columns: 1fr 480px;
          gap: 40px;
          padding-bottom: 80px;
          align-items: start;
        }
        .int-centurion-story {
          display: flex;
          flex-direction: column;
          gap: 0;
        }
        .int-cen-block {
          padding: 32px 0;
          border-bottom: 1px solid var(--border);
        }
        .int-cen-block:first-child { padding-top: 0; }
        .int-cen-block:last-child  { border-bottom: none; }
        .int-cen-block p {
          font-size: 14px;
          color: var(--muted);
          line-height: 1.85;
          margin: 0;
        }
        .int-cen-block p em {
          color: var(--fg);
          font-style: italic;
        }
        .int-cen-block--gold {
          background: linear-gradient(135deg, rgba(196,150,58,0.08) 0%, transparent 100%);
          padding: 28px;
          border: 1px solid rgba(196,150,58,0.2);
          border-radius: 2px;
          margin-top: 8px;
        }
        .int-cen-block--gold p { color: var(--fg); }

        /* CENTURION FORM PANEL */
        .int-centurion-form-wrap {
          padding: 40px;
          position: sticky;
          top: calc(var(--nav-h) + 24px);
        }
        .int-cen-form-title {
          font-family: var(--H);
          font-size: clamp(28px, 3vw, 40px);
          font-weight: 900;
          letter-spacing: -0.04em;
          line-height: 1.05;
          margin: 10px 0 12px;
        }
        .int-cen-form-sub {
          font-size: 13px;
          color: var(--muted);
          line-height: 1.75;
          margin-bottom: 28px;
          padding-bottom: 28px;
          border-bottom: 1px solid var(--border);
        }

        /* WAITLIST FORM */
        .cwl-form {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .cwl-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }
        .cwl-field {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .cwl-label {
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .1em;
          text-transform: uppercase;
          color: var(--muted);
        }
        .cwl-optional {
          color: var(--border2);
          text-transform: none;
          letter-spacing: 0;
        }
        .cwl-input {
          background: rgba(255,255,255,0.03);
          border: 1px solid var(--border);
          color: var(--fg);
          font-size: 14px;
          padding: 11px 14px;
          outline: none;
          transition: border-color .2s;
          width: 100%;
          font-family: inherit;
          border-radius: 1px;
        }
        .cwl-input::placeholder { color: var(--border2); }
        .cwl-input:focus { border-color: var(--gold2); }
        .cwl-error {
          font-size: 12px;
          color: #e05252;
          padding: 10px 14px;
          border: 1px solid rgba(224,82,82,0.3);
          background: rgba(224,82,82,0.06);
        }
        .cwl-submit {
          background: var(--gold2);
          color: #000;
          border: none;
          font-family: var(--MONO);
          font-size: 11px;
          letter-spacing: .1em;
          text-transform: uppercase;
          padding: 14px 20px;
          cursor: pointer;
          transition: opacity .2s, transform .15s;
          width: 100%;
          font-weight: 700;
          margin-top: 4px;
        }
        .cwl-submit:hover:not(:disabled) { opacity: .85; transform: translateY(-1px); }
        .cwl-submit:disabled { opacity: .5; cursor: default; }
        .cwl-disclaimer {
          font-size: 11px;
          color: var(--border2);
          text-align: center;
          line-height: 1.5;
          margin: 0;
        }
        .cwl-success {
          text-align: center;
          padding: 40px 20px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }
        .cwl-check {
          font-size: 28px;
          color: var(--gold2);
        }
        .cwl-success-title {
          font-family: var(--H);
          font-size: 22px;
          font-weight: 800;
          letter-spacing: -.03em;
        }
        .cwl-success-sub {
          font-size: 13px;
          color: var(--muted);
          line-height: 1.7;
          max-width: 300px;
        }

        @media (max-width: 1100px) {
          .int-centurion-grid { grid-template-columns: 1fr 400px; }
        }
        @media (max-width: 900px) {
          .int-centurion-grid { grid-template-columns: 1fr; }
          .int-centurion-form-wrap { position: static; }
          .cwl-row { grid-template-columns: 1fr 1fr; }
        }
        @media (max-width: 480px) {
          .cwl-row { grid-template-columns: 1fr; }
          .int-centurion-form-wrap { padding: 28px 20px; }
        }

        /* ── INTELLIGENCE SYSTEMS BASE ── */
        .int-sys {
          padding: 80px 0 0;
          border-top: 1px solid var(--border);
        }
        .int-sys--dark { background: var(--bg); }
        .int-sys--mid  { background: var(--bg1); }
        .int-sys-h2 {
          font-family: var(--H);
          font-size: clamp(52px, 10vw, 130px);
          font-weight: 900;
          letter-spacing: -0.055em;
          line-height: 0.88;
          margin: 20px 0 28px;
        }
        .int-sys-sub {
          font-size: 15px;
          color: var(--muted);
          line-height: 1.85;
          max-width: 640px;
          margin-bottom: 56px;
        }

        /* AFFILIATE */
        .int-aff-grid {
          display: grid;
          grid-template-columns: 220px 1fr;
          gap: 20px;
          margin-bottom: 60px;
          align-items: start;
        }
        .int-aff-big {
          padding: 36px 28px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          text-align: center;
          position: sticky;
          top: calc(var(--nav-h) + 20px);
        }
        .int-aff-big-n {
          font-family: var(--H);
          font-size: clamp(60px, 8vw, 92px);
          font-weight: 900;
          letter-spacing: -0.06em;
          line-height: 1;
        }
        .int-aff-big-label {
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .1em;
          text-transform: uppercase;
          color: var(--muted);
          margin-bottom: 4px;
        }
        .int-aff-big-meta {
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding-top: 16px;
          border-top: 1px solid var(--border);
        }
        .int-aff-meta-item {
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .05em;
          color: var(--gold2);
        }
        .int-pillars-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 14px;
        }
        .int-pillar {
          padding: 32px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          height: 100%;
        }
        .int-pillar-title {
          font-family: var(--H);
          font-size: 16px;
          font-weight: 800;
          letter-spacing: -.02em;
          margin-bottom: 4px;
        }
        .int-pillar-items { display: flex; flex-direction: column; gap: 10px; }

        /* FLOW STRIPS */
        .int-flow {
          border-top: 1px solid var(--border);
          background: rgba(0,0,0,.3);
          margin-top: 60px;
        }
        .int-flow--alt { background: rgba(255,255,255,.015); }
        .int-flow-label {
          padding: 18px var(--page-px);
          border-bottom: 1px solid var(--border);
        }
        .int-flow-strip {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          overflow-x: auto;
        }
        .int-flow-step {
          padding: 28px 22px;
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          gap: 8px;
          min-width: 140px;
        }
        .int-flow-step:last-child { border-right: none; }
        .int-flow-n {
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .08em;
          color: var(--gold2);
        }
        .int-flow-action {
          font-family: var(--H);
          font-size: 13px;
          font-weight: 700;
          letter-spacing: -.01em;
        }
        .int-flow-detail {
          font-size: 11px;
          color: var(--muted);
          line-height: 1.55;
        }

        /* ADS */
        .int-ads-formula-card { padding: 48px; text-align: center; }
        .int-ads-formula {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 20px;
          flex-wrap: wrap;
        }
        .int-ads-formula-item { text-align: center; }
        .int-ads-formula-n {
          font-family: var(--H);
          font-size: clamp(44px, 6vw, 80px);
          font-weight: 900;
          letter-spacing: -0.055em;
          line-height: 1;
        }
        .int-ads-formula-l {
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .08em;
          color: var(--muted);
          text-transform: uppercase;
          margin-top: 6px;
        }
        .int-ads-op {
          font-family: var(--H);
          font-size: 48px;
          font-weight: 200;
          color: var(--border2);
          line-height: 1;
        }
        .int-ads-table {
          border: 1px solid var(--border);
          border-top: none;
        }
        .int-ads-head,
        .int-ads-row {
          display: grid;
          grid-template-columns: 64px 1fr 88px 80px 110px;
          gap: 20px;
          padding: 15px 24px;
          border-bottom: 1px solid var(--border);
          align-items: center;
        }
        .int-ads-head {
          background: rgba(255,255,255,.025);
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .1em;
          color: var(--muted);
          text-transform: uppercase;
        }
        .int-ads-row { transition: background .2s; }
        .int-ads-row:hover { background: var(--glass); }
        .int-ads-row:last-child { border-bottom: none; }
        .int-ads-id {
          font-family: var(--MONO);
          font-size: 11px;
          color: var(--border2);
          letter-spacing: .04em;
        }
        .int-ads-name { font-size: 14px; }
        .int-ads-val {
          font-family: var(--MONO);
          font-size: 14px;
          font-weight: 700;
          text-align: right;
        }
        .int-ads-tech-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 14px;
          margin-top: 20px;
        }
        .int-ads-tech { padding: 32px; }

        /* ANALYTICS EVENTS TABLE */
        .int-events-table {
          border: 1px solid var(--border);
          overflow: hidden;
          margin-bottom: 40px;
        }
        .int-events-head {
          display: grid;
          grid-template-columns: 220px 1fr 260px;
          gap: 20px;
          padding: 13px 24px;
          background: rgba(255,255,255,.025);
          border-bottom: 1px solid var(--border);
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .1em;
          color: var(--muted);
          text-transform: uppercase;
        }
        .int-events-row {
          display: grid;
          grid-template-columns: 220px 1fr 260px;
          gap: 20px;
          padding: 12px 24px;
          border-bottom: 1px solid var(--border);
          align-items: center;
          transition: background .15s;
        }
        .int-events-row:last-child { border-bottom: none; }
        .int-events-row:hover { background: var(--glass); }
        .int-event-name {
          font-family: var(--MONO);
          font-size: 12px;
          color: var(--gold2);
        }
        .int-event-trigger { font-size: 13px; color: var(--muted); }
        .int-event-platforms {
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .04em;
          color: var(--border2);
          text-align: right;
        }

        /* CAPI GRID */
        .int-capi-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 14px;
          padding-bottom: 80px;
        }
        .int-capi-card { padding: 32px; }
        .int-capi-label {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-bottom: 14px;
          border-bottom: 1px solid;
          border-color: inherit;
          margin-bottom: 2px;
        }
        .int-capi-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          flex-shrink: 0;
        }

        /* AUTONOMY */
        .int-auto-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 14px;
          margin-bottom: 40px;
        }
        .int-auto-card { padding: 36px; }
        .int-auto-trigger {
          display: flex;
          align-items: flex-start;
          gap: 16px;
          margin-bottom: 4px;
        }
        .int-auto-icon {
          font-size: 24px;
          color: var(--gold2);
          line-height: 1;
          flex-shrink: 0;
          margin-top: 2px;
        }
        .int-auto-when {
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .1em;
          text-transform: uppercase;
          color: var(--gold2);
          margin-bottom: 4px;
        }
        .int-auto-label {
          font-family: var(--H);
          font-size: 18px;
          font-weight: 800;
          letter-spacing: -.02em;
        }
        .int-auto-footer { padding-bottom: 80px; }
        .int-auto-footer-inner { padding: 48px; }
        .int-auto-advantages {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 32px 48px;
          margin-top: 8px;
        }
        .int-auto-adv-label {
          font-family: var(--H);
          font-size: 20px;
          font-weight: 900;
          letter-spacing: -.03em;
          margin-bottom: 6px;
        }
        .int-auto-adv-detail { font-size: 13px; color: var(--muted); line-height: 1.65; }

        /* SYSTEMS RESPONSIVE */
        @media (max-width: 1100px) {
          .int-pillars-grid    { grid-template-columns: 1fr 1fr; }
          .int-capi-grid       { grid-template-columns: 1fr 1fr; }
          .int-auto-advantages { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 900px) {
          .int-aff-grid    { grid-template-columns: 1fr; }
          .int-aff-big     { position: static; }
          .int-pillars-grid { grid-template-columns: 1fr; }
          .int-ads-tech-grid { grid-template-columns: 1fr; }
          .int-capi-grid   { grid-template-columns: 1fr; }
          .int-auto-grid   { grid-template-columns: 1fr; }
          .int-ads-head,
          .int-ads-row     { grid-template-columns: 64px 1fr 88px; }
          .int-ads-row :nth-child(4),
          .int-ads-head :nth-child(4) { display: none; }
          .int-events-head,
          .int-events-row  { grid-template-columns: 200px 1fr; }
          .int-event-platforms { display: none; }
          .int-auto-advantages { grid-template-columns: 1fr; gap: 24px; }
        }
        @media (max-width: 700px) {
          .int-flow-strip  { grid-template-columns: repeat(4, 1fr); }
          .int-ads-tech-grid { grid-template-columns: 1fr; }
          .int-sys-h2      { font-size: clamp(44px, 12vw, 80px); }
          .int-ads-formula { gap: 12px; }
          .int-auto-footer-inner { padding: 32px 24px; }
        }
        @media (max-width: 480px) {
          .int-flow-strip  { grid-template-columns: repeat(2, 1fr); }
          .int-ads-head,
          .int-ads-row     { grid-template-columns: 1fr 80px; padding: 13px 16px; }
          .int-ads-id,
          .int-ads-head :nth-child(1) { display: none; }
          .int-events-head,
          .int-events-row  { grid-template-columns: 1fr; }
          .int-event-trigger { display: none; }
        }

        @media (max-width: 1000px) {
          .int-stats { grid-template-columns: repeat(3, 1fr); }
          .int-stat:nth-child(3) { border-right: none; }
          .int-intro { grid-template-columns: 1fr; gap: 36px; padding: 40px; }
          .int-agent-row { grid-template-columns: 48px 120px 1fr; }
          .int-agent-task { display: none; }
        }
        @media (max-width: 768px) {
          .int-stats { grid-template-columns: repeat(2, 1fr); }
          .int-stat:nth-child(2) { border-right: none; }
          .int-session { grid-template-columns: 1fr; }
          .int-session-meta { border-right: none; border-bottom: 1px solid var(--border); padding: 28px var(--page-px); }
          .int-agent-row { grid-template-columns: 44px 1fr; gap: 16px; }
          .int-agent-model { display: none; }
        }
        @media (max-width: 480px) {
          .int-stats { grid-template-columns: 1fr 1fr; }
          .int-intro { padding: 28px 24px; }
          .int-session-items { padding: 28px var(--page-px); }
        }
      `}</style>
    </>
  )
}
