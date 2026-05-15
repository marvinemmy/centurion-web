# Tracking & Retargeting Stack — Marcus Vance

## Architecture

```
Browser                          Edge/Server                      Third-party APIs
───────                          ───────────                      ────────────────
TrackingProvider                 /api/_id                         Supabase (visitors table)
  ├─ getVisitorId()  ─────────►  Set-Cookie _vid (13mo)  ──────►  upsert visitors row
  │    cookie > IDB > LS
  │
  ├─ loadMetaPixel()    ◄── ad_storage=granted only
  ├─ loadTikTokPixel()
  └─ loadLinkedInPixel()

fireMetaEvent()       ─────────► /api/capi/meta  ─────────────►  Meta Conversions API
trackGadsConversion() ─────────► /api/capi/google ────────────►  Google Ads EC Upload
fireTikTokEvent()     ─────────► /api/capi/tiktok ────────────►  TikTok Events API

captureAttribution()             cookie _mv_attr (90d)
  gclid, fbclid, ttclid
  li_fat_id, msclkid…

Cron (hourly)         ─────────► /api/audiences/sync ─────────►  Google Customer Match
                                   ├─ Segment visitors           Meta Custom Audiences
                                   └─ Update engagement scores
```

---

## Cookie durations by browser (after implementation)

| Cookie | Mechanism | Chrome | Firefox | Safari (ITP) |
|--------|-----------|--------|---------|---------------|
| `_vid` (visitor ID) | HTTP server-side `Set-Cookie` | 13 months | 13 months | **7 days** (ITP caps "tracking" cookies) |
| `_mv_attr` (attribution) | JS `document.cookie` | 90 days | 90 days | 7 days |
| `_mv_consent` (consent) | JS `document.cookie` | 13 months | 13 months | 7 days |
| `_fbp` (Meta pixel) | JS (Meta SDK) | 90 days | 90 days | 7 days |
| `_ga` (GA4 via GTM) | JS (gtag) | 2 years | 2 years | 7 days |
| `_ga` via **sGTM** | HTTP server-side | 2 years | 2 years | 2 years ✓ |

**Safari ITP workaround:** IndexedDB + localStorage fallback in `lib/tracking/visitor.ts` extends effective identification to ~30 days (Safari clears storage after 7 days of inactivity). Customer Match (email-based) provides unlimited retargeting once email is captured.

---

## Environment variables to add in Vercel

### Tracking pixels (public)
```
NEXT_PUBLIC_GTM_ID=GTM-XXXXXXX
NEXT_PUBLIC_GA4_ID=G-XXXXXXXXXX
NEXT_PUBLIC_GADS_ID=AW-XXXXXXXXX
NEXT_PUBLIC_META_PIXEL_ID=XXXXXXXXXX
NEXT_PUBLIC_TIKTOK_PIXEL_ID=XXXXXXXXXX
NEXT_PUBLIC_LINKEDIN_PARTNER_ID=XXXXXX
```

### Server-side APIs (secret)
```
META_CAPI_PIXEL_ID=XXXXXXXXXX
META_CAPI_TOKEN=EAAxxxxxxxx...
META_CAPI_TEST_CODE=TEST12345          # remove in production
META_AD_ACCOUNT_ID=act_XXXXXXXXXX

GOOGLE_ADS_DEVELOPER_TOKEN=xxxx
GOOGLE_ADS_CUSTOMER_ID=xxx-xxx-xxxx
GOOGLE_ADS_REFRESH_TOKEN=1//xxxx
GOOGLE_CLIENT_ID=xxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=xxxx

TIKTOK_EVENTS_TOKEN=xxxx               # Events API access token
TIKTOK_PIXEL_ID=XXXXXXXXXX            # same as client pixel

HASH_SALT=<random-32-char-secret>
COOKIE_DOMAIN=.marcusvance.com
CRON_SECRET=<random-secret>
```

### Google Audience List IDs (from Google Ads Manager → Audience Manager)
```
GOOGLE_LIST_ALL_EMAIL=123456789
GOOGLE_LIST_VISITED_7D=123456790
GOOGLE_LIST_VISITED_30D=123456791
GOOGLE_LIST_VISITED_90D=123456792
GOOGLE_LIST_PURCHASERS=123456793
```

### Meta Custom Audience IDs (from Meta Ads Manager → Audiences)
```
META_AUDIENCE_ALL_EMAIL=123456789
META_AUDIENCE_VISITED_7D=123456790
META_AUDIENCE_VISITED_30D=123456791
META_AUDIENCE_PURCHASERS=123456792
```

---

## Vercel Cron (vercel.json)

Add to `vercel.json` (create if missing):
```json
{
  "crons": [
    {
      "path": "/api/audiences/sync",
      "schedule": "0 * * * *"
    }
  ]
}
```
Call is authenticated with `Authorization: Bearer $CRON_SECRET` header.

---

## Events tracked

| Event | Trigger | Pixels | CAPI |
|-------|---------|--------|------|
| `PageView` | Every page load | Meta, TikTok, GA4 | Meta |
| `ViewContent` | Course/blog page | Meta, TikTok | Meta, TikTok |
| `InitiateCheckout` | Checkout page load | Meta, TikTok, Google Ads | All |
| `Purchase` | Checkout success | Meta, TikTok, Google Ads | All |
| `Lead` | Newsletter signup | Meta, TikTok | Meta, TikTok |
| `CompleteRegistration` | Register | Meta, TikTok, Google Ads | All |
| `login` | Login | GA4 only | — |

### How to fire an event (example — checkout page)
```typescript
import { fireMetaEvent }        from '@/lib/tracking/pixels/meta'
import { fireTikTokEvent }       from '@/lib/tracking/pixels/tiktok'
import { trackGadsConversion }   from '@/lib/tracking/pixels/google'

// On purchase success:
fireMetaEvent('Purchase', { value: 597, currency: 'USD', orderId: order.id })
fireTikTokEvent('CompletePayment', { value: 597, currency: 'USD' })
await trackGadsConversion({
  conversionLabel: 'PURCHASE_LABEL_FROM_GADS',
  value: 597,
  currency: 'USD',
  transactionId: order.id,
  email: user.email,
})
```

---

## Supabase tables to create

Run in Supabase SQL Editor — see `supabase/schema.sql` (bottom section):
1. `visitors` — one row per anonymous or identified visitor
2. `audience_signals` — engagement score + intent per visitor

---

## Server-side GTM (sGTM) — manual setup

sGTM bypasses adblockers and sets `_ga` via HTTP header (full 2-year duration on all browsers).

### Steps:
1. Go to [tagmanager.google.com](https://tagmanager.google.com) → Create new **Server** container
2. Deploy container to Cloud Run / App Engine (Google provides auto-deploy button)
3. Add a **CNAME** in Hostinger DNS:
   - `metrics` → `[your-cloud-run-url]`
   - SSL auto-provisioned by Google
4. In sGTM interface, add:
   - **GA4 Server Client** (receives from GTM web container)
   - **GA4 Tag** (sends to GA4)
   - **Meta Conversions API tag** (server-side pixel)
   - **Google Ads tag** (Enhanced Conversions)
5. In GTM **web** container:
   - Update GA4 config: `server_container_url = https://metrics.marcusvance.com`
6. Update env: `SGTM_ENDPOINT=https://metrics.marcusvance.com`

---

## Customer Match — manual setup in ad platforms

### Google Ads
1. Google Ads → Tools → Audience Manager → Customer lists
2. Create lists for each segment (All Email, 7d, 30d, 90d, Purchasers)
3. Copy each list ID → add to Vercel env `GOOGLE_LIST_*`
4. Under each list: enable "Allow Customer Match" and set membership duration

### Meta
1. Meta Ads Manager → Audiences → Create Audience → Customer List
2. Create audiences for each segment
3. Copy each audience ID → add to Vercel env `META_AUDIENCE_*`

### TikTok
- TikTok Ads Manager → Assets → Audiences → Create → Customer File
- Upload via API automatically once `TIKTOK_EVENTS_TOKEN` is set

---

## Estimated retargeting coverage

| Scenario | 30 days | 90 days | 365 days |
|----------|---------|---------|----------|
| Cookies only (no email capture) | ~55% | ~25% | ~10% |
| + Customer Match (30% email capture rate) | ~65% | ~55% | ~45% |
| + Customer Match (60% email capture rate) | ~75% | ~65% | ~58% |

Customer Match is the key to long-term retargeting. The email capture flow (newsletter, register, checkout) is the most important lever.

---

## GDPR checklist

- [x] Consent Mode v2 initialized before GTM (`layout.tsx`)
- [x] All ad signals denied by default in EEA/CH/GB
- [x] `ads_data_redaction: true`, `url_passthrough: true`
- [x] CookieBanner with Accept / Decline / Customize
- [x] Consent stored 13 months max (`CONSENT_EXPIRY = 390`)
- [x] Visitor ID cookie: `SameSite=Lax; Secure` (no third-party)
- [x] IP stored only as SHA-256 hash (never raw)
- [x] PII (email, phone) stored only as SHA-256 before sending to APIs
- [x] Ad pixels loaded only when `ad_storage = granted`
- [ ] Add "Manage cookies" link in footer (persistent)
- [ ] Register data processing activities (CNIL)
- [ ] Update Privacy Policy to mention: `_vid` cookie, Conversions APIs, Customer Match
