import { NextResponse } from 'next/server'
import { z, ZodError } from 'zod'
import Stripe from 'stripe'
import { getStripe, PLANS, type PlanKey } from '@/lib/stripe'

const schema = z.object({
  plan:          z.enum(['monthly', 'lifetime']),
  email:         z.string().email('Please enter a valid email address'),
  affiliateCode: z.string().regex(/^AFF-[A-Z0-9]{4,10}$/).optional(),
})

export async function POST(request: Request) {
  try {
    const { plan, email, affiliateCode } = schema.parse(await request.json())
    const affMeta = affiliateCode ? { affiliate_code: affiliateCode } : {}
    const stripe = getStripe()

    // Find or create Stripe customer by email
    const existing = await stripe.customers.list({ email, limit: 1 })
    const customer = existing.data[0] ?? await stripe.customers.create({ email, metadata: { plan } })

    if (plan === 'lifetime') {
      const pi = await stripe.paymentIntents.create({
        amount: PLANS.lifetime.price * 100,
        currency: 'usd',
        customer: customer.id,
        metadata: { plan, email, ...affMeta },
        automatic_payment_methods: { enabled: true },
      })
      return NextResponse.json({ clientSecret: pi.client_secret })
    }

    // Monthly — resolve price ID (auto-convert product ID if misconfigured)
    let monthlyPriceId = PLANS.monthly.priceId
    if (monthlyPriceId.startsWith('prod_')) {
      const product = await stripe.products.retrieve(monthlyPriceId, { expand: ['default_price'] })
      const defaultPrice = product.default_price as Stripe.Price | null
      if (!defaultPrice?.id) throw new Error('Product has no default price configured in Stripe')
      monthlyPriceId = defaultPrice.id
    }

    const sub = await stripe.subscriptions.create({
      customer: customer.id,
      items: [{ price: monthlyPriceId }],
      payment_behavior: 'default_incomplete',
      payment_settings: { save_default_payment_method: 'on_subscription' },
      expand: ['latest_invoice.payment_intent'],
      metadata: { plan, email, ...affMeta },
    })
    const invoice = sub.latest_invoice as Stripe.Invoice & { payment_intent: Stripe.PaymentIntent | null }
    const pi = invoice.payment_intent
    if (!pi?.client_secret) throw new Error('No payment intent on invoice')
    return NextResponse.json({ clientSecret: pi.client_secret })

  } catch (err) {
    if (err instanceof ZodError) return NextResponse.json({ error: err.issues[0]?.message ?? 'Invalid data' }, { status: 400 })
    if (err instanceof Stripe.errors.StripeError) return NextResponse.json({ error: err.message }, { status: 502 })
    if (err instanceof Error && err.message.includes('not set')) return NextResponse.json({ error: 'Payment service unavailable. Contact support.' }, { status: 503 })
    console.error('Checkout error:', err)
    return NextResponse.json({ error: 'Failed to initialise payment. Please try again.' }, { status: 500 })
  }
}
