# centurion-next — CLAUDE.md

> AGENTS.md contains one important note: this is Next.js 16.2.6 with breaking changes vs older versions. Read `node_modules/next/dist/docs/` if anything is unclear, and heed deprecation notices.

---

## Project Overview

**centurion-next** is the production LMS and marketing platform for **marcusvance.com** — a premium online education business. It handles course delivery, checkout, membership, blog, affiliate commissions, AI-powered support, and full multi-language i18n.

Status: ~95% production-ready. Deployed on Vercel. Live Stripe + Supabase.

---

## Tech Stack

| Layer | Technology | Version |
|---|---|---|
| Framework | Next.js (App Router) | 16.2.6 |
| Language | TypeScript | ^5 |
| Runtime | React | 19.2.4 |
| Database / Auth | Supabase (@supabase/ssr) | ^0.10.3 / ^2.105.4 |
| Payments | Stripe | ^22.1.1 |
| AI | Anthropic Claude (claude-haiku-4-5) | @anthropic-ai/sdk ^0.95.2 |
| i18n | next-intl | ^4.11.2 |
| Animation | GSAP | ^3.15.0 |
| Smooth scroll | @studio-freight/lenis | ^1.0.42 |
| Text animation | split-type | ^0.3.4 |
| Validation | Zod | ^4.4.3 |
| E2E tests | Playwright | ^1.60.0 |
| Build | Turbopack (dev) | bundled with Next.js 16 |

---

## Running the Project

```bash
# Install dependencies
npm install

# Development (Turbopack)
npm run dev
# → http://localhost:3000

# Production build
npm run build
npm run start

# E2E tests
npm run test:e2e
npm run test:e2e:ui      # with Playwright UI
npm run test:e2e:report  # show last report

# Scripts (run manually when needed)
npm run migrate          # migrate course data from WordPress
npm run gen:thumbs       # generate AI course thumbnails
npm run gen:thumbs:blog  # generate AI blog thumbnails
npm run gen:thumbs:dry   # dry-run (no writes)
```

---

## Environment Variables

Create `.env.local` at the root. All keys below are required unless marked optional.

```bash
# Anthropic (AI support ticket responses, course content generation)
ANTHROPIC_API_KEY=

# OpenAI (thumbnail generation only — optional for dev)
OPENAI_API_KEY=

# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Stripe
STRIPE_SECRET_KEY=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_WEBHOOK_SECRET=         # from "stripe listen" CLI
STRIPE_PRICE_MONTHLY=          # Stripe Price or Product ID for monthly plan
STRIPE_PRICE_LIFETIME=         # Stripe Price or Product ID for lifetime plan

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000   # https://marcusvance.com in prod

# Analytics (optional in dev — leave empty to suppress hits)
NEXT_PUBLIC_GA4_ID=
NEXT_PUBLIC_GADS_ID=
NEXT_PUBLIC_GTM_ID=

# Google Ads conversion labels (optional — leave empty if using GA4 import)
NEXT_PUBLIC_GADS_LABEL_LIFETIME=
NEXT_PUBLIC_GADS_LABEL_MONTHLY=
NEXT_PUBLIC_GADS_LABEL_PURCHASE=

# Google Ads CAPI (optional)
# GOOGLE_ADS_DEVELOPER_TOKEN=
# GOOGLE_ADS_CUSTOMER_ID=
# GOOGLE_CLIENT_ID=
# GOOGLE_CLIENT_SECRET=
# GOOGLE_ADS_REFRESH_TOKEN=

# Meta / TikTok CAPI (optional)
# META_PIXEL_ID=
# META_ACCESS_TOKEN=
# TIKTOK_PIXEL_ID=
# TIKTOK_ACCESS_TOKEN=

# Email (optional — enables referral invitation emails)
# RESEND_API_KEY=

# Google Search Console verification (optional)
# GOOGLE_SITE_VERIFICATION=
```

---

## Folder Structure

```
centurion-next/
├── app/                    # Next.js App Router — all pages and API routes
│   ├── (auth)/             # Route group: public auth pages (no shared layout)
│   ├── (dashboard)/        # Route group: authenticated member area
│   ├── admin/              # Admin panel (protected, service role)
│   ├── api/                # All API route handlers (see API Routes section)
│   ├── blog/               # Public blog list + [slug] detail
│   ├── courses/            # Public course catalogue + [slug] detail + learn/[lessonId]
│   ├── checkout/           # [plan] checkout page, /cancel, /success
│   ├── affiliate/          # Public affiliate programme landing page
│   ├── podcasts/           # Podcast list + [slug] detail
│   ├── pricing/            # Pricing page
│   ├── about/              # About page
│   ├── contact/            # Contact / smart contact flow
│   ├── faq/                # FAQ accordion page
│   ├── intelligence/       # AI feature landing page
│   ├── results/            # Results / social proof page
│   ├── team/               # Team page
│   ├── terms/              # Terms of service
│   ├── privacy/            # Privacy policy
│   ├── refund/             # Refund policy
│   ├── formations/         # Legacy redirect target (→ /courses via next.config.ts)
│   ├── r/[slug]/           # Short referral URL redirector
│   ├── layout.tsx          # Root layout: i18n, currency, nav, footer, tracking
│   ├── page.tsx            # Homepage
│   ├── sitemap.ts          # Dynamic XML sitemap
│   ├── robots.ts           # robots.txt
│   └── manifest.ts         # PWA manifest
│
├── components/             # Shared React components
│   ├── Nav.tsx             # Navigation bar
│   ├── Footer.tsx          # Footer
│   ├── SmoothScroll.tsx    # Lenis wrapper
│   ├── Cursor.tsx          # Custom cursor
│   ├── CurrencyProvider.tsx # Currency context (USD/EUR/GBP…)
│   ├── CookieBanner.tsx    # GDPR consent banner
│   ├── TrackingProvider.tsx # Pixel + visitor ID init after consent
│   ├── GTMLoader.tsx       # GTM + Consent Mode v2
│   ├── AISearch.tsx        # AI-powered search
│   ├── PodcastPlayer.tsx   # Audio player
│   ├── CourseRatingWidget.tsx
│   ├── CourseFavoriteButton.tsx
│   ├── HorizontalCourses.tsx
│   ├── PricingCtaButton.tsx
│   ├── StarRating.tsx
│   ├── AnimatedText.tsx / AnimatedCounter.tsx / ClipReveal.tsx / RevealSection.tsx
│   └── affiliate/          # Affiliate dashboard components
│
├── lib/                    # Server-side and shared utilities
│   ├── supabase/
│   │   ├── client.ts       # Browser Supabase client (createBrowserClient)
│   │   └── server.ts       # Server Supabase client + service role client
│   ├── stripe.ts           # Stripe singleton + PLANS config
│   ├── anthropic.ts        # Claude AI (ticket responses, prompt caching)
│   ├── lms.ts              # All course/blog/lesson data access + TypeScript interfaces
│   ├── site-stats.ts       # ISR-cached course/student/price stats
│   ├── podcasts.ts         # Podcast data access
│   ├── currency.ts         # Currency detection by country code
│   ├── wordpress.ts        # WordPress API (migration scripts)
│   ├── storage.ts          # Supabase Storage helpers
│   ├── capi-guard.ts       # Server-side Conversion API gate
│   ├── analytics/          # GTM dataLayer helpers, consent management
│   ├── referral/           # Referral code, email, rate-limiting, contact importers
│   ├── tracking/           # Server-side pixel events (Meta, Google, TikTok, LinkedIn)
│   ├── seo/                # Metadata helpers, structured data (JSON-LD)
│   └── security/           # Honeypot, signed requests, fingerprinting
│
├── i18n/
│   ├── config.ts           # Locale list, RTL locales, locale names
│   └── request.ts          # next-intl server request config
│
├── messages/               # Translation JSON files (20 locales)
│   └── en.json, fr.json, es.json, de.json, it.json, pt.json,
│       ar.json, zh.json, ja.json, ko.json, ru.json, nl.json,
│       pl.json, tr.json, vi.json, id.json, hi.json, sv.json,
│       da.json, nb.json
│
├── supabase/
│   ├── schema.sql          # Full DB schema
│   └── migrations/         # SQL migration files
│
├── scripts/                # One-off Node scripts (not part of the app)
│   ├── migrate-courses.ts  # WordPress → Supabase course migration
│   ├── generate-course-thumbnails.mjs
│   └── seed-*.mjs          # Various seed scripts
│
├── docs/                   # Internal docs (tracking, affiliate, etc.)
├── e2e/                    # Playwright end-to-end tests
├── next.config.ts          # Next.js config: i18n plugin, security headers, image domains
├── tsconfig.json
├── playwright.config.ts
└── .env.local              # Local secrets (never commit)
```

---

## Application Routes (26 pages)

### Public pages
| Route | Purpose |
|---|---|
| `/` | Homepage — hero, courses preview, testimonials |
| `/courses` | Full course catalogue with filtering |
| `/courses/[slug]` | Individual course detail + purchase CTA |
| `/courses/[slug]/learn` | Course player (members only) |
| `/courses/[slug]/learn/[lessonId]` | Individual lesson view |
| `/blog` | Blog post list |
| `/blog/[slug]` | Blog post detail |
| `/podcasts` | Podcast list |
| `/podcasts/[slug]` | Podcast player + show notes |
| `/pricing` | Pricing page (Monthly $47 / Lifetime $597) |
| `/checkout/[plan]` | Stripe checkout (monthly or lifetime) |
| `/checkout/success` | Post-purchase confirmation |
| `/checkout/cancel` | Abandoned checkout |
| `/affiliate` | Public affiliate programme application |
| `/contact` | Smart contact form with AI routing |
| `/about` | About Marcus Vance |
| `/results` | Student results / social proof |
| `/team` | Team page |
| `/faq` | FAQ accordion |
| `/intelligence` | AI features landing |
| `/terms` | Terms of service |
| `/privacy` | Privacy policy |
| `/refund` | Refund policy |

### Auth pages (group: `(auth)`)
| Route | Purpose |
|---|---|
| `/login` | Email/password login |
| `/register` | Registration (redirects → `/pricing`) |
| `/forgot-password` | Password reset request |
| `/reset-password` | Password reset confirmation |
| `/set-password` | Set password after magic link invite |

### Dashboard pages (group: `(dashboard)`, authenticated)
| Route | Purpose |
|---|---|
| `/dashboard` | Member home — welcome, quick links |
| `/dashboard/courses` | My enrolled courses |
| `/dashboard/podcasts` | Saved / in-progress podcasts |
| `/dashboard/billing` | Subscription and billing management |
| `/dashboard/settings` | Profile settings |
| `/dashboard/tickets` | Support ticket history |
| `/dashboard/tickets/[id]` | Individual ticket thread |
| `/affiliate/dashboard` | Affiliate earnings dashboard |
| `/affiliate/invite` | Invite contacts (CSV / Google / Microsoft) |

### Admin pages (protected)
| Route | Purpose |
|---|---|
| `/admin` | Admin overview |
| `/admin/courses` | Course list management |
| `/admin/courses/new` | Create course |
| `/admin/courses/[id]` | Edit course + sections |
| `/admin/courses/[id]/lessons` | Manage lessons |
| `/admin/blog` | Blog post list |
| `/admin/blog/new` | Create blog post |
| `/admin/blog/[id]` | Edit blog post |
| `/admin/members` | Member list |
| `/admin/refunds` | Refund review queue |

### Short URL
| Route | Purpose |
|---|---|
| `/r/[slug]` | Referral short URL → redirects with `?aff=CODE` |

---

## API Routes (32 endpoints)

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/auth/callback` | GET | Supabase OAuth callback handler |
| `/api/auth/register` | POST | Register new user |
| `/api/auth/google-contacts` | GET | Start Google Contacts OAuth |
| `/api/auth/google-contacts/callback` | GET | Google Contacts OAuth callback |
| `/api/auth/microsoft-contacts` | GET | Start Microsoft Contacts OAuth |
| `/api/auth/microsoft-contacts/callback` | GET | Microsoft Contacts OAuth callback |
| `/api/checkout` | POST | Create Stripe checkout session |
| `/api/webhooks/stripe` | POST | Stripe webhook (provision users, record commissions) |
| `/api/webhooks/coinbase` | POST | Crypto payment webhook (placeholder) |
| `/api/progress` | GET/POST | Lesson completion progress |
| `/api/courses/rating` | POST | Submit course rating |
| `/api/favorites/course` | GET/POST/DELETE | Course favourites |
| `/api/podcasts/favorites` | GET/POST/DELETE | Podcast favourites |
| `/api/podcasts/progress` | GET/POST | Podcast listening progress |
| `/api/tickets` | GET/POST | Support tickets |
| `/api/affiliate-apply` | POST | Submit affiliate application |
| `/api/referral/code` | GET | Get or create user's referral code |
| `/api/referral/invite` | POST | Send referral invitation emails |
| `/api/referral/stats` | GET | Affiliate stats (clicks, conversions, commissions) |
| `/api/referral/unsubscribe` | GET | Unsubscribe from referral emails |
| `/api/refund/request` | POST | Submit refund request |
| `/api/admin/refund-check` | GET | Admin: check pending refunds |
| `/api/newsletter` | POST | Newsletter subscription |
| `/api/centurion/waitlist` | POST | Centurion product waitlist |
| `/api/audiences/sync` | POST | Sync email audiences |
| `/api/ai/learning-path` | POST | Claude AI: generate personalised learning path |
| `/api/ai/recommend` | POST | Claude AI: course recommendations |
| `/api/capi/meta` | POST | Meta Conversions API server event |
| `/api/capi/google` | POST | Google Ads Enhanced Conversions |
| `/api/capi/tiktok` | POST | TikTok Events API |
| `/api/revalidate-podcasts` | POST | ISR revalidation for podcasts |
| `/api/revalidate-stats` | POST | ISR revalidation for site stats |
| `/api/trap` | POST | Security honeypot endpoint |
| `/api/_id` | GET | Generate anonymous visitor ID |
| `/api/crypto-checkout` | POST | Crypto checkout flow (placeholder) |

---

## Authentication (Supabase)

Authentication uses `@supabase/ssr` with **two separate client factories**:

- `lib/supabase/client.ts` — `createBrowserClient()` for Client Components
- `lib/supabase/server.ts` — `createServerClient()` for Server Components / Route Handlers, plus `createServiceClient()` with `SUPABASE_SERVICE_ROLE_KEY` for admin operations

**Auth flow:**
1. User registers or purchases → `supabase.auth.admin.inviteUserByEmail()` sends magic link
2. Magic link → `/api/auth/callback` → redirects to `/set-password`
3. User sets password, session cookie is written via `cookieStore`
4. Protected routes (dashboard, admin) call `supabase.auth.getUser()` to verify session

**Role model:** The `profiles` table stores `plan` (`free` | `monthly` | `lifetime`). Stripe webhook updates this on payment/cancellation.

---

## Payments (Stripe)

Two plans defined in `lib/stripe.ts`:
- **Monthly** — $47/month recurring subscription (`STRIPE_PRICE_MONTHLY`)
- **Lifetime** — $597 one-time payment (`STRIPE_PRICE_LIFETIME`)

**Checkout flow:**
1. `/checkout/[plan]` → calls `POST /api/checkout` → creates Stripe PaymentIntent or Subscription
2. Stripe redirects to `/checkout/success` on payment
3. Stripe fires webhook to `/api/webhooks/stripe`
4. Webhook provisions user account (invite by email) and records subscription in Supabase

**Webhook events handled:**
- `payment_intent.succeeded` — lifetime purchase
- `invoice.payment_succeeded` — monthly subscription activated
- `customer.subscription.deleted` / `.paused` — revoke access
- `charge.refunded` — mark refunded, cancel affiliate commission if < 30 days

**Local webhook testing:**
```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
# Copy the displayed signing secret to STRIPE_WEBHOOK_SECRET
```

---

## Affiliate System

Every customer is automatically an affiliate (commission rate: 40%).

**Data model (Supabase tables):**
- `affiliates` — affiliate accounts (code, commission rate, balance, wise_recipient_id)
- `affiliate_applications` — pending programme applications
- `affiliate_commissions` — per-sale commission records (pending → approved → paid, 30-day hold)
- `affiliate_bank_submissions` — Wise payout onboarding submissions
- `referral_codes` — unique slugs per user
- `referral_clicks` — click tracking
- `referral_conversions` — attributed conversions

**Referral link format:** `https://marcusvance.com?aff=AFF-XXXXXX`

Short URLs `/r/[slug]` redirect to the homepage with `?aff=` appended.

Commission is automatically cancelled if a refund occurs within 30 days.

---

## Internationalisation (next-intl)

20 supported locales: `en`, `fr`, `es`, `de`, `it`, `pt`, `ar`, `zh`, `ja`, `ko`, `ru`, `nl`, `pl`, `tr`, `vi`, `id`, `hi`, `sv`, `da`, `nb`.

Default locale: `en`. RTL: `ar` only.

Translation files live in `messages/[locale].json`. The `next-intl` plugin is configured in `next.config.ts` via `createNextIntlPlugin('./i18n/request.ts')`.

The root layout reads locale server-side (`getLocale()`, `getMessages()`) and sets `<html lang dir>` accordingly. Currency is detected from the Vercel `x-vercel-ip-country` header.

---

## AI Features (Anthropic Claude)

Used in two contexts:

1. **Support tickets** (`lib/anthropic.ts`): `claude-haiku-4-5-20251001`, max 350 tokens, prompt caching enabled on the system prompt. The system prompt is built dynamically from `getSiteStats()` (ISR-cached, 1h TTL), which keeps cache hit rates high.

2. **Learning path / recommendations** (`/api/ai/learning-path`, `/api/ai/recommend`): Generates personalised learning paths and course recommendations based on user input.

---

## Tracking & Analytics

All tracking is **consent-gated** via Google Consent Mode v2:
- Consent defaults to `denied` for EEA/CH/GB on page load (before GTM fires)
- `CookieBanner` sets consent grants, which are forwarded to GTM
- `TrackingProvider` loads pixels only after consent is granted

**Pixels supported:** Google Analytics 4, Google Ads, Meta, TikTok, LinkedIn

**Server-side Conversion API (CAPI):** Meta, Google, TikTok events can be fired server-side via `/api/capi/*` routes for improved attribution.

---

## Key Code Patterns

### Server vs Client components
- Pages and layouts are **server components** by default
- Use `'use client'` only when browser APIs, state, or event handlers are needed
- Never import server-only modules (cookies, headers) into client components

### Data fetching
- Use `unstable_cache` from `next/cache` for public data (courses, blog) with appropriate `revalidate` and `tags`
- Call `revalidateTag('courses')` (or via `/api/revalidate-*`) when data changes
- Auth-gated data fetches always call `supabase.auth.getUser()` first

### Supabase client usage
```ts
// Server component / Route Handler
import { createClient } from '@/lib/supabase/server'
const supabase = await createClient()

// Client component
import { createClient } from '@/lib/supabase/client'
const supabase = createClient()

// Admin operations (service role)
import { createServiceClient } from '@/lib/supabase/server'
const supabase = await createServiceClient()
```

### Path aliases
`@/` maps to the project root (configured in `tsconfig.json`).

### Route Groups
- `(auth)` — shared auth layout, no dashboard chrome
- `(dashboard)` — shared dashboard layout with sidebar

### Security
- All routes have `X-Frame-Options: DENY`, CSP, HSTS, and other security headers
- Honeypot endpoint at `/api/trap` detects bot traffic
- Signed request verification in `lib/security/signedRequest.ts`
- Console warning deters script injection

---

## What Is Live vs In Development

### Live in production
- Full course catalogue (1000+ courses from WordPress migration)
- Stripe checkout (monthly + lifetime)
- Supabase auth + user provisioning
- Affiliate system (40% commission, Wise payouts)
- Blog
- Podcast player
- i18n (20 languages)
- Google Analytics 4 + Ads tracking
- AI support tickets

### Partially implemented / placeholder
- Crypto checkout (`/api/crypto-checkout`, `/api/webhooks/coinbase`) — structure exists, logic not complete
- LinkedIn CAPI — pixel fires client-side, server CAPI route exists
- Centurion waitlist (`/api/centurion/waitlist`) — collects emails, product not yet launched
- `formations/` page — redirect shim for legacy French URL, points to `/courses`

---

## Database Schema (key tables)

| Table | Purpose |
|---|---|
| `profiles` | User profiles — id, email, plan, stripe_customer_id |
| `subscriptions` | Active subscriptions (plan, status, Stripe IDs) |
| `payments` | Payment history |
| `courses` | Course data (slug, title, content, category, thumbnail) |
| `course_sections` | Sections within a course |
| `lessons` | Individual lessons (content, type, sort_order) |
| `lesson_progress` | Which lessons a user has completed |
| `blog_posts` | Blog articles |
| `blog_categories` | Blog categories |
| `affiliates` | Affiliate accounts |
| `affiliate_applications` | Pending applications |
| `affiliate_commissions` | Commission records |
| `affiliate_bank_submissions` | Wise onboarding submissions |
| `referral_codes` | User referral codes |
| `referral_clicks` | Click tracking |
| `referral_conversions` | Attribution records |
| `invitations_sent` | Referral email log |
| `tickets` | Support tickets |

Full schema in `supabase/schema.sql`.
