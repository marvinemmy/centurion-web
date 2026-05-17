import { unstable_cache } from 'next/cache'
import { createClient } from '@supabase/supabase-js'

export interface SiteStats {
  courseCount:     number
  disciplineCount: number
  studentCount:    number
  affiliateCount:  number
  monthlyPrice:    number
  lifetimePrice:   number
  commissionRate:  number
  cookieDays:      number
  holdDays:        number
  rating:          number
  satisfactionPct: number
  results90dayPct: number
}

// Fallback values used when DB or WordPress API is unreachable
const DEFAULTS: SiteStats = {
  courseCount:     1000,
  disciplineCount: 5,
  studentCount:    12354,
  affiliateCount:  200,
  monthlyPrice:    47,
  lifetimePrice:   597,
  commissionRate:  40,
  cookieDays:      30,
  holdDays:        45,
  rating:          4.9,
  satisfactionPct: 98,
  results90dayPct: 73,
}

function cfgNum(map: Record<string, number>, key: string, fallback: number): number {
  return map[key] ?? fallback
}

// Cached for 1 hour. Revalidate manually via POST /api/revalidate-stats
// Uses the base supabase-js client (not the SSR cookie helper) because
// unstable_cache runs outside request context.
export const getSiteStats = unstable_cache(
  async (): Promise<SiteStats> => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return DEFAULTS
    }
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
      { auth: { persistSession: false } }
    )

    const [coursesRes, configRes, studentsRes, affiliatesRes] = await Promise.allSettled([
      supabase.from('courses').select('category', { count: 'exact' }).eq('is_published', true),
      supabase.from('site_config').select('key, value'),
      supabase.from('profiles').select('id', { count: 'exact', head: true }),
      supabase
        .from('affiliate_applications')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'approved'),
    ])

    // --- Config values from site_config table ---
    const cfg: Record<string, number> = {}
    if (configRes.status === 'fulfilled' && configRes.value.data) {
      for (const row of configRes.value.data) {
        const v = parseFloat(row.value)
        if (!isNaN(v)) cfg[row.key] = v
      }
    }

    // --- Course count + discipline count from Supabase ---
    const courseRows = coursesRes.status === 'fulfilled' ? coursesRes.value : null
    const courseCount = courseRows?.count ?? DEFAULTS.courseCount
    const disciplineCount = courseRows?.data
      ? new Set(courseRows.data.map((c: { category: string }) => c.category)).size || DEFAULTS.disciplineCount
      : DEFAULTS.disciplineCount

    // --- Student count: configured base + real registrations ---
    const realStudents =
      studentsRes.status === 'fulfilled' && studentsRes.value.count != null
        ? studentsRes.value.count
        : 0
    const studentBase = cfgNum(cfg, 'student_base', 0)
    const studentCount = studentBase > 0
      ? studentBase + realStudents
      : (realStudents > 0 ? realStudents : DEFAULTS.studentCount)

    // --- Approved affiliate count ---
    const affiliateCount =
      affiliatesRes.status === 'fulfilled' && affiliatesRes.value.count != null
        ? affiliatesRes.value.count
        : DEFAULTS.affiliateCount

    return {
      courseCount,
      disciplineCount,
      studentCount,
      affiliateCount,
      monthlyPrice:    cfgNum(cfg, 'monthly_price',    DEFAULTS.monthlyPrice),
      lifetimePrice:   cfgNum(cfg, 'lifetime_price',   DEFAULTS.lifetimePrice),
      commissionRate:  cfgNum(cfg, 'commission_rate',  DEFAULTS.commissionRate),
      cookieDays:      cfgNum(cfg, 'cookie_days',      DEFAULTS.cookieDays),
      holdDays:        cfgNum(cfg, 'hold_days',        DEFAULTS.holdDays),
      rating:          cfgNum(cfg, 'rating',           DEFAULTS.rating),
      satisfactionPct: cfgNum(cfg, 'satisfaction_pct', DEFAULTS.satisfactionPct),
      results90dayPct: cfgNum(cfg, 'results_90day_pct', DEFAULTS.results90dayPct),
    }
  },
  ['site-stats'],
  { revalidate: 3600, tags: ['site-stats'] }
)
