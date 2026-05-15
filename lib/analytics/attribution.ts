// Capture UTM / gclid params on first landing, store 90 days

const COOKIE = '_mv_attr'
const DAYS   = 90

export interface AttributionData {
  utm_source?:    string
  utm_medium?:    string
  utm_campaign?:  string
  utm_content?:   string
  utm_term?:      string
  gclid?:         string
  gbraid?:        string
  wbraid?:        string
  fbclid?:        string
  msclkid?:       string
  ttclid?:        string
  li_fat_id?:     string
  landing_page?:  string
  captured_at?:   string
}

const TRACKED_PARAMS: (keyof AttributionData)[] = [
  'utm_source','utm_medium','utm_campaign','utm_content','utm_term',
  'gclid','gbraid','wbraid','fbclid','msclkid','ttclid','li_fat_id',
]

export function captureAttribution(): void {
  if (typeof window === 'undefined') return
  const params = new URLSearchParams(window.location.search)
  const found: AttributionData = {}

  for (const key of TRACKED_PARAMS) {
    const val = params.get(key)
    if (val) found[key] = val
  }

  if (Object.keys(found).length === 0) return

  found.landing_page = window.location.pathname
  found.captured_at  = new Date().toISOString()

  const exp = new Date()
  exp.setDate(exp.getDate() + DAYS)
  document.cookie =
    `${COOKIE}=${encodeURIComponent(JSON.stringify(found))};` +
    `expires=${exp.toUTCString()};path=/;SameSite=Lax;Secure`

  try { localStorage.setItem(COOKIE, JSON.stringify(found)) } catch { /* ignore */ }
}

export function getAttribution(): AttributionData | null {
  if (typeof document === 'undefined') return null
  const m = document.cookie.match(new RegExp(`${COOKIE}=([^;]+)`))
  if (m) {
    try { return JSON.parse(decodeURIComponent(m[1])) as AttributionData }
    catch { /* fall through */ }
  }
  try {
    const ls = localStorage.getItem(COOKIE)
    if (ls) return JSON.parse(ls) as AttributionData
  } catch { /* ignore */ }
  return null
}
