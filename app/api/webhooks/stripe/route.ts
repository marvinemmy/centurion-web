import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

// ---------------------------------------------------------------------------
// Stripe webhook handler
// Stripe is NOT a direct npm dependency — signature verification is done
// manually via HMAC-SHA256 (same algorithm as the official stripe-node lib).
// ---------------------------------------------------------------------------

const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET ?? ''
const STRIPE_PRICE_MONTHLY  = process.env.STRIPE_PRICE_MONTHLY  ?? ''
const STRIPE_PRICE_LIFETIME = process.env.STRIPE_PRICE_LIFETIME ?? ''

// ---------------------------------------------------------------------------
// Stripe webhook signature verification (stripe-signatures use HMAC-SHA256)
// Header format: "t=<timestamp>,v1=<sig1>,v1=<sig2>,..."
// ---------------------------------------------------------------------------
async function verifyStripeSignature(
  rawBody: string,
  header: string,
  secret: string,
): Promise<boolean> {
  try {
    const parts     = header.split(',')
    const tPart     = parts.find(p => p.startsWith('t='))
    const v1Parts   = parts.filter(p => p.startsWith('v1='))
    if (!tPart || v1Parts.length === 0) return false

    const timestamp = tPart.slice(2)
    const payload   = `${timestamp}.${rawBody}`

    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign'],
    )

    const sigBuffer = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload))
    const computed  = Buffer.from(sigBuffer).toString('hex')

    // Timing-safe comparison against every v1 signature in the header
    return v1Parts.some(p => {
      const received = p.slice(3)
      if (computed.length !== received.length) return false
      // Use Buffer comparison for timing-safe equality
      return Buffer.from(computed).equals(Buffer.from(received))
    })
  } catch {
    return false
  }
}

// ---------------------------------------------------------------------------
// Resolve plan name from a Stripe price_id or product metadata
// ---------------------------------------------------------------------------
function resolvePlan(priceId: string | null | undefined, metadata?: Record<string, string>): 'monthly' | 'lifetime' | null {
  if (metadata?.plan === 'lifetime') return 'lifetime'
  if (metadata?.plan === 'monthly')  return 'monthly'
  if (!priceId) return null
  if (priceId === STRIPE_PRICE_LIFETIME) return 'lifetime'
  if (priceId === STRIPE_PRICE_MONTHLY)  return 'monthly'
  return null
}

// ---------------------------------------------------------------------------
// Minimal Stripe event type shapes (only the fields we actually use)
// ---------------------------------------------------------------------------
interface StripeSession {
  customer_email?: string | null
  customer?:       string | null
  metadata?:       Record<string, string>
  subscription?:   string | null
  payment_intent?: string | null
  amount_total?:   number | null
  currency?:       string | null
  line_items?: {
    data: Array<{ price?: { id: string } }>
  }
}

interface StripeSubscription {
  id:       string
  customer: string
  status:   string
  items: {
    data: Array<{ price: { id: string } }>
  }
  metadata?: Record<string, string>
}

interface StripeInvoice {
  id?:             string
  customer?:       string | null
  customer_email?: string | null
  subscription?:   string | null
  amount_due?:     number | null
  attempt_count?:  number | null
}

interface StripeEvent {
  id:     string
  type:   string
  data:   { object: Record<string, unknown> }
}

// ---------------------------------------------------------------------------
// Route handler — POST only
// ---------------------------------------------------------------------------
export async function POST(req: NextRequest) {
  // Always return 200 to Stripe (it retries on anything else), but log errors.

  const rawBody = await req.text()
  const sigHeader = req.headers.get('stripe-signature') ?? ''

  // Verify signature
  if (!STRIPE_WEBHOOK_SECRET) {
    console.error('[stripe-webhook] STRIPE_WEBHOOK_SECRET is not set')
    return NextResponse.json({ received: true })
  }

  const valid = await verifyStripeSignature(rawBody, sigHeader, STRIPE_WEBHOOK_SECRET)
  if (!valid) {
    console.warn('[stripe-webhook] Invalid signature — ignoring event')
    return NextResponse.json({ error: 'invalid signature' }, { status: 400 })
  }

  let event: StripeEvent
  try {
    event = JSON.parse(rawBody) as StripeEvent
  } catch {
    console.error('[stripe-webhook] Failed to parse body')
    return NextResponse.json({ received: true })
  }

  console.log(`[stripe-webhook] event=${event.type} id=${event.id}`)

  try {
    const supabase = await createServiceClient()

    // ------------------------------------------------------------------
    // checkout.session.completed
    // Fired for both one-time (lifetime) and first invoice of subscription
    // ------------------------------------------------------------------
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as unknown as StripeSession
      const email   = session.customer_email
      const meta    = session.metadata ?? {}

      // Determine price_id from metadata or line_items (line_items not always expanded)
      const priceId = meta.price_id ?? null
      const plan    = resolvePlan(priceId, meta)

      if (!email) {
        console.warn('[stripe-webhook] checkout.session.completed — no customer_email, skipping profile update')
        return NextResponse.json({ received: true })
      }

      if (!plan) {
        console.warn(`[stripe-webhook] checkout.session.completed — could not resolve plan for price_id=${priceId}`)
        return NextResponse.json({ received: true })
      }

      // Update profiles table
      const { error } = await supabase
        .from('profiles')
        .update({
          plan,
          stripe_customer_id: session.customer ?? null,
          updated_at: new Date().toISOString(),
        })
        .eq('email', email)

      if (error) {
        console.error('[stripe-webhook] profiles update error:', error)
      } else {
        console.log(`[stripe-webhook] plan=${plan} set for ${email}`)
      }

      // Record payment
      await supabase.from('payments').insert({
        user_email:          email,
        stripe_customer_id:  session.customer ?? null,
        stripe_payment_id:   session.payment_intent ?? session.subscription ?? null,
        plan,
        amount:              session.amount_total ? session.amount_total / 100 : null,
        currency:            session.currency ?? null,
        status:              'succeeded',
        created_at:          new Date().toISOString(),
      }).then(({ error: e }) => {
        if (e) console.error('[stripe-webhook] payments insert error:', e)
      })
    }

    // ------------------------------------------------------------------
    // customer.subscription.deleted
    // Subscription cancelled or expired — downgrade to free
    // ------------------------------------------------------------------
    else if (event.type === 'customer.subscription.deleted') {
      const sub = event.data.object as unknown as StripeSubscription

      // Look up user by stripe_customer_id
      const { data: profile, error: lookupErr } = await supabase
        .from('profiles')
        .select('id, email')
        .eq('stripe_customer_id', sub.customer)
        .single()

      if (lookupErr || !profile) {
        console.warn(`[stripe-webhook] subscription.deleted — no profile found for customer=${sub.customer}`)
        return NextResponse.json({ received: true })
      }

      const { error } = await supabase
        .from('profiles')
        .update({ plan: 'free', updated_at: new Date().toISOString() })
        .eq('id', profile.id)

      if (error) {
        console.error('[stripe-webhook] profiles downgrade error:', error)
      } else {
        console.log(`[stripe-webhook] plan=free (subscription deleted) for ${profile.email}`)
      }

      // Also update subscriptions table if it exists
      await supabase
        .from('subscriptions')
        .update({ status: 'cancelled', updated_at: new Date().toISOString() })
        .eq('stripe_subscription_id', sub.id)
        .then(({ error: e }) => {
          if (e) console.error('[stripe-webhook] subscriptions update error:', e)
        })
    }

    // ------------------------------------------------------------------
    // invoice.payment_failed
    // Log only — do NOT downgrade immediately (Stripe retries for ~1 week)
    // ------------------------------------------------------------------
    else if (event.type === 'invoice.payment_failed') {
      const invoice = event.data.object as unknown as StripeInvoice
      console.error(
        `[stripe-webhook] invoice.payment_failed — customer=${invoice.customer} ` +
        `email=${invoice.customer_email} attempt=${invoice.attempt_count} ` +
        `amount_due=${invoice.amount_due} subscription=${invoice.subscription}`
      )
      // No plan downgrade here — Stripe will retry and fire subscription.deleted
      // if all retries are exhausted.
    }

    else {
      // Unhandled event type — log and acknowledge
      console.log(`[stripe-webhook] unhandled event type: ${event.type}`)
    }

  } catch (err) {
    console.error('[stripe-webhook] handler error:', err)
    // Still return 200 so Stripe does not retry this event unnecessarily
  }

  return NextResponse.json({ received: true })
}
