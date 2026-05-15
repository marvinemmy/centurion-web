import { NextResponse } from 'next/server'
import { getStripe } from '@/lib/stripe'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
  const body = await request.text()
  const signature = request.headers.get('stripe-signature')!

  let event
  try {
    event = getStripe().webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch (err) {
    console.error('Webhook signature error:', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  const supabase = await createServiceClient()

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object
    const plan = session.metadata?.plan
    const userId = session.metadata?.user_id

    if (!plan || !userId) return NextResponse.json({ ok: true })

    await supabase.from('subscriptions').upsert({
      user_id: userId,
      plan,
      status: 'active',
      stripe_session_id: session.id,
      stripe_subscription_id: session.subscription as string | null,
      stripe_payment_intent: session.payment_intent as string | null,
      amount: (session.amount_total || 0) / 100,
      currency: (session.currency || 'usd').toUpperCase(),
    }, { onConflict: 'user_id' })

    await supabase.from('profiles').update({ plan }).eq('id', userId)

    await supabase.from('payments').insert({
      user_id: userId,
      amount: (session.amount_total || 0) / 100,
      currency: (session.currency || 'usd').toUpperCase(),
      status: 'completed',
      payment_method: 'stripe',
      plan,
      stripe_payment_intent_id: session.payment_intent as string | null,
      stripe_session_id: session.id,
    })
  }

  // Monthly subscription cancelled or unpaid → revoke access
  if (event.type === 'customer.subscription.deleted' || event.type === 'customer.subscription.paused') {
    const subscription = event.data.object
    const userId = subscription.metadata?.user_id
    if (userId) {
      await supabase.from('profiles').update({ plan: 'free' }).eq('id', userId)
      await supabase.from('subscriptions')
        .update({ status: 'cancelled' })
        .eq('stripe_subscription_id', subscription.id)
    }
  }

  // Lifetime plan refunded within 30-day window
  if (event.type === 'charge.refunded') {
    const charge = event.data.object
    const paymentIntentId = charge.payment_intent as string
    if (paymentIntentId) {
      await supabase.from('payments')
        .update({ status: 'refunded' })
        .eq('stripe_payment_intent_id', paymentIntentId)

      // Find user and revoke lifetime access
      const { data: payment } = await supabase.from('payments')
        .select('user_id, plan')
        .eq('stripe_payment_intent_id', paymentIntentId)
        .single()
      if (payment?.plan === 'lifetime') {
        await supabase.from('profiles').update({ plan: 'free' }).eq('id', payment.user_id)
      }
    }
  }

  return NextResponse.json({ ok: true })
}
