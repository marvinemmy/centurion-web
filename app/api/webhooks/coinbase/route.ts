import { NextResponse } from 'next/server'
import { createHmac } from 'crypto'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
  const body = await request.text()
  const signature = request.headers.get('x-cc-webhook-signature') || ''
  const secret = process.env.COINBASE_COMMERCE_WEBHOOK_SECRET!

  // Verify signature
  const expectedSig = createHmac('sha256', secret).update(body).digest('hex')
  if (signature !== expectedSig) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
  }

  const event = JSON.parse(body)
  const eventType = event.event?.type
  const charge = event.event?.data
  const metadata = charge?.metadata || {}
  const plan = metadata.plan
  const userId = metadata.user_id

  if (!['charge:confirmed', 'charge:failed', 'charge:refunded'].includes(eventType)) {
    return NextResponse.json({ ok: true })
  }

  if (!plan || !userId) return NextResponse.json({ ok: true })

  const supabase = await createServiceClient()

  if (eventType === 'charge:confirmed') {
    await supabase.from('subscriptions').insert({
      user_id: userId,
      plan,
      status: 'active',
      coinbase_charge_id: charge.id,
      payment_method: 'crypto',
      amount: parseFloat(charge.pricing?.local?.amount || '0'),
      currency: charge.pricing?.local?.currency || 'USD',
    })

    await supabase.from('profiles').update({ plan }).eq('id', userId)

    await supabase.from('payments').insert({
      user_id: userId,
      amount: parseFloat(charge.pricing?.local?.amount || '0'),
      currency: charge.pricing?.local?.currency || 'USD',
      status: 'completed',
      payment_method: 'crypto',
      plan,
      coinbase_charge_id: charge.id,
      metadata: { timeline: charge.timeline },
    })
  }

  if (eventType === 'charge:failed') {
    await supabase.from('payments').insert({
      user_id: userId,
      amount: parseFloat(charge.pricing?.local?.amount || '0'),
      currency: charge.pricing?.local?.currency || 'USD',
      status: 'failed',
      payment_method: 'crypto',
      plan,
      coinbase_charge_id: charge.id,
      metadata: { timeline: charge.timeline },
    })
    console.error('Coinbase charge failed:', charge.id, 'user:', userId)
  }

  if (eventType === 'charge:refunded') {
    await supabase.from('subscriptions')
      .update({ status: 'canceled' })
      .eq('coinbase_charge_id', charge.id)

    await supabase.from('payments').insert({
      user_id: userId,
      amount: parseFloat(charge.pricing?.local?.amount || '0'),
      currency: charge.pricing?.local?.currency || 'USD',
      status: 'refunded',
      payment_method: 'crypto',
      plan,
      coinbase_charge_id: charge.id,
      metadata: { timeline: charge.timeline },
    })
  }

  return NextResponse.json({ ok: true })
}
