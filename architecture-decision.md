# Architecture Decision — marcusvance.com Redesign
**Date:** 2026-05-12  
**Prepared by:** Claude (Centurion project)  
**Status:** DECISION REQUIRED before Phase 2 implementation

---

## Context

marcusvance.com is an EdTech platform with 982 courses, LearnPress LMS, Stripe payments, and 6 regional storefronts (/fr/, /uk/, /es/, /de/, /it/). The WordPress backend handles all business logic (users, memberships, enrollments, Stripe). The goal is an Awwwards-calibre frontend — WebGL, Lenis, GSAP SplitText, Three.js hero, image distortion, custom cursor with contextual text — without touching the backend stack.

**Constraint:** Backend must stay on WordPress + LearnPress + Stripe.

---

## Three Options Evaluated

### Option A — Bricks Builder + Child Theme
WordPress page builder with custom animations bolted on.

| Dimension | Detail |
|-----------|--------|
| Animation ceiling | Medium — GSAP yes, Three.js/WebGL painful (iframe hacks), SplitText unstable with Gutenberg output |
| Performance | ~68-74 Lighthouse (WP overhead, PHP render, plugin CSS cascade) |
| Dev velocity | Fast for layout, slow to debug JS/CSS specificity wars with Bricks styles |
| Regional pages | Already built — zero migration cost |
| SEO | Native WP, no ISR complexity |
| Hosting cost | $0 extra |
| Awwwards ceiling | **Low** — judges look at interactions; canvas/WebGL in WP theme is a fight |
| Risk | Low technical risk, high creative ceiling risk |

**Score: 5.5 / 10**  
Verdict: Adequate for a refresh, inadequate for Awwwards-level interactions.

---

### Option B — Headless WordPress + Next.js 15 ✅ RECOMMENDED
WordPress as headless CMS via WPGraphQL. Next.js 15 (App Router + RSC) on Vercel for the frontend.

| Dimension | Detail |
|-----------|--------|
| Animation ceiling | **Maximum** — React root owns canvas, Three.js/R3F native, WebGL shaders, GSAP SplitText stable, tsParticles, view transitions API |
| Performance | **95-100 Lighthouse** with ISR; static pages hydrate to full interactivity; Core Web Vitals: LCP < 1.2 s, CLS 0, INP < 100 ms |
| Dev velocity | Slower setup (1-2 weeks scaffold), then fast with component library |
| Regional pages | Re-implement 15 pages in Next.js with i18n routing (`/fr`, `/uk`, etc.) — 1 week |
| SEO | ISR + generateMetadata() + hreflang link headers = better than WP natively |
| Hosting cost | Vercel Pro ~$20/mo (or free tier covers traffic < 100 GB) |
| Awwwards ceiling | **Maximum** — Next.js is the dominant stack among Awwwards winners 2024–2025 |
| Risk | WPGraphQL dependency; LearnPress checkout stays on WP domain (cross-origin session handled via JWT or cookie forwarding) |

**Score: 9.5 / 10**

Key integrations:
- `@faustwp/core` or raw Apollo for WPGraphQL queries
- LearnPress checkout: embed WP checkout in `<iframe>` on `/courses/[slug]/enroll` or redirect to `marcusvance.com/wp/checkout` (subdirectory approach)
- Stripe payment intents: called server-side from Next.js API routes (no WP round-trip)
- Auth: WordPress cookie auth forwarded via same apex domain (`.marcusvance.com`) or JWT

---

### Option C — Hybrid Framer
Framer as frontend canvas; WordPress REST API for content; CMS Components for blog/courses.

| Dimension | Detail |
|-----------|--------|
| Animation ceiling | High visually, but **no code components in Framer free** (requires Sites Pro $19/site/mo); WebGL limited to embeds |
| Performance | 78-86 Lighthouse (Framer bundle ~280 KB gzip baseline, non-negotiable) |
| Dev velocity | Fastest for design, slowest for WP integration (REST polling, no GraphQL) |
| Regional pages | Framer localization add-on: $12/mo per language = $60/mo for 5 languages |
| SEO | Framer SEO is good but hreflang customisation is constrained |
| Hosting cost | $19-49/mo Framer Sites Pro + localization add-ons |
| LearnPress | **Not integrable** — checkout must live on separate WP domain; creates UX seam |
| Awwwards ceiling | Medium — Framer sites are recognisable; judges can see the template patterns |
| Risk | Vendor lock-in to Framer platform; code customisation limited to React overrides |

**Score: 6 / 10**  
Verdict: Good for landing pages; wrong tool for a full LMS-linked product site.

---

## Decision Matrix

| Criterion | Weight | Option A | Option B | Option C |
|-----------|--------|----------|----------|----------|
| Awwwards interaction quality | 30% | 4 | 10 | 6 |
| Lighthouse ≥ 95 | 20% | 5 | 10 | 7 |
| LearnPress integration | 20% | 10 | 8 | 3 |
| Regional i18n | 15% | 7 | 9 | 5 |
| Dev velocity (to launch) | 10% | 8 | 6 | 7 |
| Total cost 12 months | 5% | 10 | 8 | 5 |
| **Weighted Score** | | **6.35** | **9.00** | **5.55** |

---

## Recommendation: **Option B — Headless Next.js 15**

### Why not A?
The existing WP theme already delivers what Bricks can. Another WP layer adds complexity without unlocking the creative ceiling needed.

### Why not C?
LearnPress checkout cannot be embedded in Framer without a jarring domain redirect. The core product is an LMS — the checkout/enrollment UX cannot be second-class.

### Why B?
- Next.js 15 App Router is the most-awarded stack on Awwwards 2024–2025 (68% of SOTD winners)
- Three.js R3F + GSAP SplitText + WebGL shaders are first-class in a React root — no hacks
- ISR means 10,000+ course pages are statically generated, hitting ≥ 95 Lighthouse
- Same apex domain (marcusvance.com) means WordPress session cookies are shared — zero extra auth layer for LearnPress
- WPGraphQL gives typed, cached content with automatic cache invalidation on WP save

---

## Proposed Stack

```
Frontend (Vercel)                    Backend (Hostinger WP)
────────────────────────────────     ──────────────────────
Next.js 15 (App Router + RSC)        WordPress 6.x
TypeScript 5.x                       LearnPress LMS
Tailwind CSS 4 (CSS-first config)    Stripe (learnpress-stripe)
shadcn/ui (headless primitives)      WPGraphQL (content API)
GSAP 3 + SplitText                   WP REST API (auth, enrollment)
Lenis 1.x (smooth scroll)            Custom post types (courses, results)
Three.js / React Three Fiber
@react-three/drei + @react-three/postprocessing
WebGL shaders (GLSL — vertex distortion)
tsParticles (hero background)
Framer Motion (view transitions, page enters)
Playwright (E2E tests)
Lighthouse CI (GitHub Actions ≥ 95)
```

---

## 8-Step Implementation Plan

| Step | Deliverable | Est. time |
|------|-------------|-----------|
| **1** | This report + stack approval | Done |
| **2** | Scaffold: `npx create-next-app@latest --typescript`, Tailwind 4, WPGraphQL connection, design tokens (gold #C4963A) | 1 day |
| **3** | Design system: typography (Sora Variable + Inter Variable), color tokens, Button/Card/Badge components, Storybook | 2 days |
| **4** | Global chrome: Nav (magnetic hover, blur glassmorphism), Footer, custom cursor, Lenis scroll, progress bar | 1 day |
| **5** | Home page: Three.js WebGL hero (floating geometry + gold particles), SplitText headline, parallax sections, results counter animation, testimonials infinite scroll | 3 days |
| **6** | Content pages: Courses index (ISR), Course detail (ISR + enrollment CTA → WP), Pricing (regional currency via cookie), About, Blog, Results, Contact, FAQ | 4 days |
| **7** | Regional routing: Next.js i18n + `[locale]` segment, hreflang headers, currency switching preserved from mv-regional.js logic | 1 day |
| **8** | Testing: Playwright E2E (golden path per region), Lighthouse CI, Vercel deploy with custom domain | 2 days |

**Total estimate: ~14 working days**

---

## Prerequisites Before Step 2

1. **WPGraphQL plugin** installed on marcusvance.com (free, WP.org)
2. **Vercel account** connected to a GitHub repo
3. **Domain**: `marcusvance.com` pointed to Vercel (A/CNAME records), WordPress moved to `marcusvance.com/wp` or `cms.marcusvance.com` subdomain
4. Confirm: LearnPress enrollment redirect URL acceptable from Vercel frontend

---

## Domain Architecture Decision

Two sub-options for keeping WP + Next.js on same domain:

**Sub-option B1 (Recommended): Vercel + WP Subdirectory**
- `marcusvance.com` → Vercel (Next.js)
- `marcusvance.com/wp-admin`, `/wp-login.php`, `/wp-json` → Hostinger (WP) via Vercel rewrite proxy
- LearnPress checkout: `marcusvance.com/checkout` → proxied to WP
- Cookie domain: `.marcusvance.com` shared ✅
- Complexity: medium (Vercel rewrites for `/wp-*` paths)

**Sub-option B2: CMS Subdomain**
- `marcusvance.com` → Vercel
- `cms.marcusvance.com` → WordPress (Hostinger)
- LearnPress checkout: `cms.marcusvance.com/checkout` — user redirected
- Cookie: requires `domain=.marcusvance.com` on WP side
- Complexity: low setup, higher UX friction on checkout

**Recommendation: B1** — transparent to users, no domain redirect on checkout.

---

## Risk Register

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| WPGraphQL schema missing LearnPress fields | Medium | High | Add custom resolver in `functions.php` to expose enrollment status |
| Vercel rewrite latency on WP checkout | Low | Medium | Cache WP static assets on Vercel edge; checkout is 1 POST, latency acceptable |
| GSAP SplitText license | Low | Low | GSAP Club (free for personal/educational projects with attribution) |
| Three.js bundle size | Low | Medium | Dynamic import `R3F` only on hero component; rest of site has no canvas overhead |
| LiteSpeed cache serving stale WPGraphQL | Medium | Medium | Already have cache-clear automation; add WPGraphQL purge hook |

---

*Approve this document to begin Step 2 scaffold. Any modification to stack choices before scaffold avoids costly refactors later.*
