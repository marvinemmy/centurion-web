import { NextResponse } from 'next/server'
import { z, ZodError } from 'zod'
import { PLANS, type PlanKey } from '@/lib/stripe'
import { createClient } from '@/lib/supabase/server'

const schema = z.object({ plan: z.enum(['monthly', 'lifetime']) })

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { plan } = schema.parse(body)
    const planConfig = PLANS[plan as PlanKey]
    if (!process.env.COINBASE_COMMERCE_API_KEY) {
      return NextResponse.json({ error: 'Crypto payment service unavailable. Please contact support.' }, { status: 503 })
    }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || new URL(request.url).origin

    const response = await fetch('https://api.commerce.coinbase.com/charges', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CC-Api-Key': process.env.COINBASE_COMMERCE_API_KEY!,
        'X-CC-Version': '2018-03-22',
      },
      body: JSON.stringify({
        name: `Marcus Vance — ${planConfig.name}`,
        description: planConfig.description,
        pricing_type: 'fixed_price',
        local_price: { amount: planConfig.price.toString(), currency: 'USD' },
        metadata: { plan, user_id: user?.id || '' },
        redirect_url: `${baseUrl}/checkout/success`,
        cancel_url: `${baseUrl}/checkout/cancel`,
      }),
    })

    const charge = await response.json()
    if (!charge.data?.hosted_url) throw new Error('Coinbase charge creation failed')

    return NextResponse.json({ url: charge.data.hosted_url })
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json({ error: 'Invalid request data' }, { status: 400 })
    }
    console.error('Crypto checkout error:', err)
    return NextResponse.json({ error: 'Failed to create crypto payment' }, { status: 500 })
  }
}
