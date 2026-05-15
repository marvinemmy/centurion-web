import { NextResponse } from 'next/server'
import { z } from 'zod'

const schema = z.object({
  email: z.string().email(),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email } = schema.parse(body)

    // Persist to Supabase if configured
    if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const { createServiceClient } = await import('@/lib/supabase/server')
      const supabase = await createServiceClient()
      await supabase
        .from('newsletter_subscribers')
        .upsert({ email, subscribed_at: new Date().toISOString() }, { onConflict: 'email' })
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid email address.' }, { status: 400 })
    }
    return NextResponse.json({ success: true }) // silent fail — don't expose errors
  }
}
