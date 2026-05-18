import { NextResponse } from 'next/server'
import { z } from 'zod'

const schema = z.object({
  firstName: z.string().min(1).max(60),
  lastName:  z.string().min(1).max(60),
  phone:     z.string().min(5).max(30),
  email:     z.string().email(),
  website:   z.string().url().optional().or(z.literal('')),
})

export async function POST(request: Request) {
  try {
    const body = await request.json() as unknown
    const data = schema.parse(body)

    if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const { createServiceClient } = await import('@/lib/supabase/server')
      const supabase = await createServiceClient()
      await supabase
        .from('centurion_waitlist')
        .upsert(
          {
            first_name: data.firstName,
            last_name:  data.lastName,
            phone:      data.phone,
            email:      data.email,
            website:    data.website ?? null,
            joined_at:  new Date().toISOString(),
          },
          { onConflict: 'email' }
        )
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0]?.message ?? 'Invalid data' }, { status: 400 })
    }
    return NextResponse.json({ success: true })
  }
}
