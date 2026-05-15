import { NextResponse } from 'next/server'
import { z, ZodError } from 'zod'
import Stripe from 'stripe'
import { getStripe, PLANS, type PlanKey } from '@/lib/stripe'
import { createClient } from '@/lib/supabase/server'

const schema = z.object({
  plan: z.enum(['monthly', 'lifetime']),
  currency: z.string().default('USD'),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { plan, currency } = schema.parse(body)
    const planConfig = PLANS[plan as PlanKey]

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || new URL(request.url).origin

    let stripeCustomerId: string | undefined

    if (user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('stripe_customer_id, email')
        .eq('id', user.id)
        .single()

      if (profile?.stripe_customer_id) {
        stripeCustomerId = profile.stripe_customer_id
      } else {
        const customer = await getStripe().customers.create({
          email: user.email ?? undefined,
          metadata: { user_id: user.id },
        })
        stripeCustomerId = customer.id
        await supabase.from('profiles')
          .update({ stripe_customer_id: customer.id })
          .eq('id', user.id)
      }
    }

    const isRecurring = PLANS[plan as PlanKey].recurring
    const session = await getStripe().checkout.sessions.create({
      mode: isRecurring ? 'subscription' : 'payment',
      customer: stripeCustomerId,
      line_items: [{
        price: planConfig.priceId,
        quantity: 1,
      }],
      success_url: `${baseUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/pricing`,
      metadata: {
        plan,
        user_id: user?.id || '',
      },
      ...(isRecurring ? {
        subscription_data: { metadata: { plan, user_id: user?.id || '' } },
      } : {
        payment_intent_data: { metadata: { plan, user_id: user?.id || '' } },
      }),
    })

    return NextResponse.json({ url: session.url })
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json({ error: 'Invalid request data' }, { status: 400 })
    }
    if (err instanceof Stripe.errors.StripeError) {
      console.error('Stripe error:', err.type, err.message)
      return NextResponse.json({ error: err.message }, { status: 502 })
    }
    if (err instanceof Error && err.message.includes('not set')) {
      console.error('Stripe config error:', err.message)
      return NextResponse.json({ error: 'Payment service unavailable. Please contact support.' }, { status: 503 })
    }
    console.error('Checkout error:', err)
    return NextResponse.json({ error: 'Failed to create checkout session' }, { status: 500 })
  }
}
