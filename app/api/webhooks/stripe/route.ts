import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'
import { getStripe } from '@/lib/stripe'

const APP_URL = (process.env.NEXT_PUBLIC_APP_URL ?? 'https://marcusvance.com').trim()

function adminClient() {
  return createClient(
    (process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').trim(),
    (process.env.SUPABASE_SERVICE_ROLE_KEY ?? '').trim(),
    { auth: { autoRefreshToken: false, persistSession: false } }
  )
}

async function provisionUser(email: string, plan: string, stripeCustomerId: string) {
  const supabase = adminClient()

  // Check for existing user in profiles table
  const { data: profile } = await supabase
    .from('profiles')
    .select('id')
    .eq('email', email)
    .maybeSingle()

  if (profile?.id) {
    // Existing user — update their plan and customer ID
    await supabase.from('profiles').update({ plan, stripe_customer_id: stripeCustomerId }).eq('id', profile.id)
    return profile.id
  }

  // New user — invite via magic link
  const { data, error } = await supabase.auth.admin.inviteUserByEmail(email, {
    redirectTo: `${APP_URL}/api/auth/callback?next=/set-password`,
    data: { plan },
  })

  if (error || !data.user) {
    console.error('Failed to invite user:', error?.message)
    return null
  }

  const userId = data.user.id
  await supabase.from('profiles').upsert(
    { id: userId, email, plan, stripe_customer_id: stripeCustomerId },
    { onConflict: 'id' }
  )
  return userId
}

export async function POST(request: Request) {
  const body = await request.text()
  const signature = request.headers.get('stripe-signature')!

  let event: Stripe.Event
  try {
    event = getStripe().webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch (err) {
    console.error('Webhook signature error:', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  const supabase = adminClient()

  // ── Lifetime — one-time payment succeeded ──────────────────────────────────
  if (event.type === 'payment_intent.succeeded') {
    const pi = event.data.object as Stripe.PaymentIntent
    const plan = pi.metadata?.plan
    const email = pi.metadata?.email
    const customerId = pi.customer as string | null

    if (plan === 'lifetime' && email && customerId) {
      const userId = await provisionUser(email, 'lifetime', customerId)
      if (userId) {
        await supabase.from('subscriptions').upsert({
          user_id: userId, plan: 'lifetime', status: 'active',
          stripe_payment_intent: pi.id,
          amount: (pi.amount_received || 0) / 100,
          currency: (pi.currency || 'usd').toUpperCase(),
        }, { onConflict: 'user_id' })

        await supabase.from('payments').insert({
          user_id: userId,
          amount: (pi.amount_received || 0) / 100,
          currency: (pi.currency || 'usd').toUpperCase(),
          status: 'completed', payment_method: 'stripe', plan: 'lifetime',
          stripe_payment_intent_id: pi.id,
        })
      }
    }
  }

  // ── Monthly — first subscription invoice paid ──────────────────────────────
  if (event.type === 'invoice.payment_succeeded') {
    type InvoiceExpanded = Stripe.Invoice & { subscription: string; payment_intent: string | null; billing_reason: string }
    const invoice = event.data.object as InvoiceExpanded
    if (invoice.billing_reason !== 'subscription_create') {
      return NextResponse.json({ ok: true })
    }
    const subscriptionId = invoice.subscription
    const customerId = invoice.customer as string

    const [sub, customer] = await Promise.all([
      getStripe().subscriptions.retrieve(subscriptionId),
      getStripe().customers.retrieve(customerId) as Promise<Stripe.Customer>,
    ])

    const email = customer.email ?? sub.metadata?.email
    const plan = sub.metadata?.plan ?? 'monthly'

    if (email && customerId) {
      const userId = await provisionUser(email, 'monthly', customerId)
      if (userId) {
        await supabase.from('subscriptions').upsert({
          user_id: userId, plan: 'monthly', status: 'active',
          stripe_subscription_id: subscriptionId,
          stripe_payment_intent: invoice.payment_intent,
          amount: (invoice.amount_paid || 0) / 100,
          currency: (invoice.currency || 'usd').toUpperCase(),
        }, { onConflict: 'user_id' })

        await supabase.from('payments').insert({
          user_id: userId,
          amount: (invoice.amount_paid || 0) / 100,
          currency: (invoice.currency || 'usd').toUpperCase(),
          status: 'completed', payment_method: 'stripe', plan: 'monthly',
          stripe_payment_intent_id: invoice.payment_intent,
        })
      }
    }
  }

  // ── Monthly subscription cancelled or paused → revoke access ───────────────
  if (event.type === 'customer.subscription.deleted' || event.type === 'customer.subscription.paused') {
    const subscription = event.data.object as Stripe.Subscription
    const userId = subscription.metadata?.user_id
    if (userId) {
      await supabase.from('profiles').update({ plan: 'free' }).eq('id', userId)
      await supabase.from('subscriptions').update({ status: 'cancelled' }).eq('stripe_subscription_id', subscription.id)
    }
  }

  // ── Lifetime refund within 30-day window ────────────────────────────────────
  if (event.type === 'charge.refunded') {
    const charge = event.data.object as Stripe.Charge
    const paymentIntentId = charge.payment_intent as string
    if (paymentIntentId) {
      await supabase.from('payments').update({ status: 'refunded' }).eq('stripe_payment_intent_id', paymentIntentId)
      const { data: payment } = await supabase.from('payments').select('user_id, plan').eq('stripe_payment_intent_id', paymentIntentId).single()
      if (payment?.plan === 'lifetime') {
        await supabase.from('profiles').update({ plan: 'free' }).eq('id', payment.user_id)
      }
    }
  }

  return NextResponse.json({ ok: true })
}
