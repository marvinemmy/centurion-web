import { createClient } from '@/lib/supabase/server'
import { createClient as createAdminClient } from '@supabase/supabase-js'
import type { Metadata } from 'next'
import AffiliateDashboard from '@/components/affiliate/AffiliateDashboard'

export const metadata: Metadata = { title: 'Affiliate — Marcus Vance' }

function generateAffiliateCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let code = 'AFF-'
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)]
  return code
}

export default async function AffiliateDashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const APP_URL      = process.env.NEXT_PUBLIC_APP_URL ?? 'https://marcusvance.com'
  const supabaseUrl  = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''

  // Look up affiliate by logged-in email
  let { data: affiliate } = await supabase
    .from('affiliates')
    .select('id, name, email, affiliate_code, commission_rate, balance_usd, total_earned_usd, total_paid_usd, wise_recipient_id, status')
    .eq('email', user!.email!)
    .eq('status', 'active')
    .maybeSingle()

  // Auto-create affiliate on first dashboard visit (every customer is an affiliate)
  if (!affiliate && user?.email) {
    const adminSupabase = createAdminClient(
      supabaseUrl,
      process.env.SUPABASE_SERVICE_ROLE_KEY ?? '',
      { auth: { autoRefreshToken: false, persistSession: false } }
    )

    const code = generateAffiliateCode()
    const name = user.user_metadata?.full_name ?? user.email.split('@')[0]

    const { data: created } = await adminSupabase
      .from('affiliates')
      .insert({
        name,
        email:           user.email,
        affiliate_code:  code,
        commission_rate: 0.40,
        status:          'active',
      })
      .select('id, name, email, affiliate_code, commission_rate, balance_usd, total_earned_usd, total_paid_usd, wise_recipient_id, status')
      .single()

    affiliate = created
  }

  if (!affiliate) {
    // Should rarely happen — show empty dashboard while account loads
    return (
      <AffiliateDashboard
        affiliate={null}
        bankStatus="none"
        onboardUrl=""
        referralUrl=""
        stats={{ conversions: 0, pendingCommission: 0, paidCommission: 0, balanceUsd: 0, totalEarned: 0 }}
        recentCommissions={[]}
      />
    )
  }

  const referralUrl = `${APP_URL}?aff=${affiliate.affiliate_code}`
  const onboardUrl  = `${supabaseUrl}/functions/v1/affiliate-onboard?token=${affiliate.affiliate_code}`

  const { data: bankSub } = await supabase
    .from('affiliate_bank_submissions')
    .select('status')
    .eq('affiliate_id', affiliate.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  const bankStatus = bankSub?.status ?? 'none'

  const { data: commissions } = await supabase
    .from('affiliate_commissions')
    .select('id, order_id, order_total_usd, commission_usd, status, hold_until, created_at')
    .eq('affiliate_id', affiliate.id)
    .order('created_at', { ascending: false })
    .limit(10)

  const rows = commissions ?? []

  const pendingCommission  = rows.filter(c => c.status === 'pending').reduce((s, c) => s + (c.commission_usd ?? 0), 0)
  const approvedCommission = rows.filter(c => c.status === 'approved').reduce((s, c) => s + (c.commission_usd ?? 0), 0)
  const paidCommission     = rows.filter(c => c.status === 'paid').reduce((s, c) => s + (c.commission_usd ?? 0), 0)

  const recentCommissions = rows.map((c, i) => ({
    ref:           `Order #${c.order_id ?? String(i + 1).padStart(4, '0')}`,
    commissionUsd: c.commission_usd as number,
    status:        c.status as string,
    holdUntil:     c.hold_until as string,
    createdAt:     c.created_at as string,
  }))

  return (
    <AffiliateDashboard
      affiliate={{
        name:           affiliate.name as string,
        email:          affiliate.email as string,
        affiliateCode:  affiliate.affiliate_code as string,
        commissionRate: affiliate.commission_rate as number,
        wiseConfigured: !!affiliate.wise_recipient_id,
      }}
      bankStatus={bankStatus as 'none' | 'pending' | 'approved' | 'rejected'}
      onboardUrl={onboardUrl}
      referralUrl={referralUrl}
      stats={{
        conversions:       rows.filter(c => c.status !== 'cancelled').length,
        pendingCommission: Math.round((pendingCommission + approvedCommission) * 100) / 100,
        paidCommission:    Math.round(paidCommission * 100) / 100,
        balanceUsd:        (affiliate.balance_usd as number) ?? 0,
        totalEarned:       (affiliate.total_earned_usd as number) ?? 0,
      }}
      recentCommissions={recentCommissions}
    />
  )
}
