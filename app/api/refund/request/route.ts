import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createClient } from '@/lib/supabase/server'
import { createClient as createServiceClient } from '@supabase/supabase-js'

const COURSE_LIMIT = 5
const WINDOW_DAYS  = 30

export async function POST() {
  // ── Auth ─────────────────────────────────────────────────────────────────
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // ── Service client (bypasses RLS for admin writes) ───────────────────────
  const service = createServiceClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  // ── Find completed lifetime payment ──────────────────────────────────────
  const { data: payment, error: payErr } = await service
    .from('payments')
    .select('id, created_at, stripe_payment_intent_id, amount, currency')
    .eq('user_id', user.id)
    .eq('plan', 'lifetime')
    .eq('status', 'completed')
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  if (payErr || !payment) {
    return NextResponse.json({ error: 'No eligible lifetime purchase found.' }, { status: 400 })
  }

  const purchasedAt  = new Date(payment.created_at)
  const daysSince    = Math.floor((Date.now() - purchasedAt.getTime()) / 86_400_000)

  // ── Check 30-day window ───────────────────────────────────────────────────
  if (daysSince > WINDOW_DAYS) {
    return NextResponse.json({
      error: `Guarantee window expired. Purchase was ${daysSince} days ago (limit: ${WINDOW_DAYS} days).`,
    }, { status: 400 })
  }

  // ── Count courses consumed in window ─────────────────────────────────────
  const windowEnd = new Date(purchasedAt.getTime() + WINDOW_DAYS * 86_400_000).toISOString()

  const { count, error: cpErr } = await service
    .from('course_progress')
    .select('course_slug', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .gte('created_at', purchasedAt.toISOString())
    .lte('created_at', windowEnd)

  if (cpErr) {
    console.error('[refund] course_progress query error:', cpErr)
    return NextResponse.json({ error: 'Could not verify course consumption.' }, { status: 500 })
  }

  if ((count ?? 0) > COURSE_LIMIT) {
    return NextResponse.json({
      error: `Refund denied. You accessed ${count} courses during the guarantee window (limit: ${COURSE_LIMIT}).`,
    }, { status: 400 })
  }

  // ── Process Stripe refund ─────────────────────────────────────────────────
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

  if (!payment.stripe_payment_intent_id) {
    return NextResponse.json({
      error: 'No Stripe payment intent found. Please contact support to process this refund manually.',
    }, { status: 400 })
  }

  let stripeRefund: Stripe.Refund
  try {
    stripeRefund = await stripe.refunds.create({
      payment_intent: payment.stripe_payment_intent_id,
      reason: 'requested_by_customer',
    })
  } catch (err) {
    console.error('[refund] Stripe refund error:', err)
    const msg = err instanceof Stripe.errors.StripeError ? err.message : 'Stripe refund failed.'
    return NextResponse.json({ error: msg }, { status: 500 })
  }

  // ── Update DB ─────────────────────────────────────────────────────────────
  await Promise.all([
    service.from('payments').update({
      status: 'refunded',
      metadata: { stripe_refund_id: stripeRefund.id, refunded_at: new Date().toISOString() },
    }).eq('id', payment.id),

    service.from('profiles').update({ plan: 'free' }).eq('id', user.id),

    service.from('subscriptions').update({ status: 'cancelled' })
      .eq('user_id', user.id).eq('plan', 'lifetime'),
  ])

  return NextResponse.json({ ok: true, refundId: stripeRefund.id })
}
