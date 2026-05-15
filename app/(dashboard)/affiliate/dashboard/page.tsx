import { createClient } from '@/lib/supabase/server'
import type { Metadata } from 'next'
import AffiliateDashboard from '@/components/affiliate/AffiliateDashboard'

export const metadata: Metadata = { title: 'Affiliate — Marcus Vance' }

export default async function AffiliateDashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'https://marcusvance.com'

  // Fetch or create referral code
  const { data: code } = await supabase
    .from('referral_codes')
    .select('id, slug, is_active, created_at')
    .eq('user_id', user!.id)
    .eq('is_active', true)
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle()

  // If no code yet, create one on first visit
  let activeCode = code
  if (!activeCode) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', user!.id)
      .maybeSingle()

    const firstName = (profile?.full_name as string | null)?.split(' ')[0] ?? 'user'
    const { generateSlug } = await import('@/lib/referral/slug')

    let slug      = generateSlug(firstName)
    let attempts  = 0
    while (attempts < 10) {
      const { data: clash } = await supabase
        .from('referral_codes')
        .select('id')
        .eq('slug', slug)
        .maybeSingle()
      if (!clash) break
      slug = generateSlug(firstName)
      attempts++
    }

    const { data: created } = await supabase
      .from('referral_codes')
      .insert({ user_id: user!.id, slug })
      .select('id, slug, is_active, created_at')
      .single()

    activeCode = created
  }

  // Fetch stats in parallel
  const codeIds = activeCode ? [activeCode.id as string] : []

  const [clicks, convAll, invites] = await Promise.all([
    codeIds.length
      ? supabase
          .from('referral_clicks')
          .select('id', { count: 'exact', head: true })
          .in('referral_code_id', codeIds)
          .then(r => r.count ?? 0)
      : Promise.resolve(0),

    codeIds.length
      ? supabase
          .from('referral_conversions')
          .select('id, conversion_type, commission_amount, commission_status, created_at')
          .in('referral_code_id', codeIds)
          .order('created_at', { ascending: false })
      : Promise.resolve({ data: [] }),

    supabase
      .from('invitations_sent')
      .select('id', { count: 'exact', head: true })
      .eq('sender_user_id', user!.id)
      .then(r => r.count ?? 0),
  ])

  const conversions       = convAll.data ?? []
  const signups           = conversions.filter(c => c.conversion_type === 'signup').length
  const purchases         = conversions.filter(c => c.conversion_type !== 'signup')
  const pendingCommission = purchases
    .filter(c => c.commission_status === 'pending' || c.commission_status === 'approved')
    .reduce((s, c) => s + ((c.commission_amount as number | null) ?? 0), 0)
  const paidCommission = purchases
    .filter(c => c.commission_status === 'paid')
    .reduce((s, c) => s + ((c.commission_amount as number | null) ?? 0), 0)

  const recentConversions = purchases.slice(0, 8).map((c, i) => ({
    ref:       `Lead #${String(i + 1).padStart(4, '0')}`,
    type:      c.conversion_type as string,
    amount:    c.commission_amount as number | null,
    status:    c.commission_status as string,
    createdAt: c.created_at as string,
  }))

  return (
    <AffiliateDashboard
      slug={activeCode?.slug as string | undefined}
      referralUrl={activeCode ? `${APP_URL}/r/${activeCode.slug}` : ''}
      stats={{
        clicks:            clicks as number,
        signups,
        conversions:       purchases.length,
        pendingCommission: Math.round(pendingCommission * 100) / 100,
        paidCommission:    Math.round(paidCommission * 100) / 100,
        invitesSent:       invites as number,
      }}
      recentConversions={recentConversions}
    />
  )
}
