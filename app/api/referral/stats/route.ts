import { NextResponse }  from 'next/server'
import { createClient }  from '@/lib/supabase/server'

export async function GET(): Promise<NextResponse> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Get user's referral code IDs
  const { data: codes } = await supabase
    .from('referral_codes')
    .select('id, slug')
    .eq('user_id', user.id)

  if (!codes?.length) {
    return NextResponse.json({ clicks: 0, signups: 0, conversions: 0, pendingCommission: 0, paidCommission: 0, invitesSent: 0, recentConversions: [] })
  }

  const codeIds = codes.map(c => c.id as string)

  // Parallel fetch of all stats
  const [clicks, convAll, invites] = await Promise.all([
    supabase
      .from('referral_clicks')
      .select('id', { count: 'exact', head: true })
      .in('referral_code_id', codeIds)
      .then(r => r.count ?? 0),

    supabase
      .from('referral_conversions')
      .select('id, conversion_type, commission_amount, commission_status, created_at')
      .in('referral_code_id', codeIds)
      .order('created_at', { ascending: false }),

    supabase
      .from('invitations_sent')
      .select('id', { count: 'exact', head: true })
      .eq('sender_user_id', user.id)
      .then(r => r.count ?? 0),
  ])

  const conversions = convAll.data ?? []
  const signups     = conversions.filter(c => c.conversion_type === 'signup').length
  const purchases   = conversions.filter(c => c.conversion_type !== 'signup')

  const pendingCommission = purchases
    .filter(c => c.commission_status === 'pending' || c.commission_status === 'approved')
    .reduce((sum, c) => sum + ((c.commission_amount as number | null) ?? 0), 0)

  const paidCommission = purchases
    .filter(c => c.commission_status === 'paid')
    .reduce((sum, c) => sum + ((c.commission_amount as number | null) ?? 0), 0)

  // Recent conversions — anonymised (no email or name)
  const recentConversions = purchases.slice(0, 10).map((c, i) => ({
    ref:       `Lead #${String(i + 1).padStart(4, '0')}`,
    type:      c.conversion_type as string,
    amount:    c.commission_amount as number | null,
    status:    c.commission_status as string,
    createdAt: c.created_at as string,
  }))

  return NextResponse.json({
    clicks,
    signups,
    conversions:       purchases.length,
    pendingCommission: Math.round(pendingCommission * 100) / 100,
    paidCommission:    Math.round(paidCommission   * 100) / 100,
    invitesSent:       invites,
    recentConversions,
  })
}
