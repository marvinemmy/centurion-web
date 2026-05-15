import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  const ua = req.headers.get('user-agent') ?? 'unknown'
  const path = req.nextUrl.pathname

  console.warn(`[HONEYPOT_TRAP] IP=${ip} UA=${ua} path=${path} time=${new Date().toISOString()}`)

  try {
    const supabase = await createServiceClient()
    await supabase.from('banned_ips').upsert(
      { ip, last_seen_at: new Date().toISOString(), reason: `honeypot:${path}`, user_agent: ua },
      { onConflict: 'ip' }
    )
  } catch {
    // Non-blocking — don't fail the response if DB write fails
  }

  // Set a long-lived ban cookie so middleware can block without a DB call
  const res = new NextResponse('Not Found', { status: 404 })
  res.cookies.set('__ban', '1', {
    path: '/',
    maxAge: 60 * 60 * 24 * 365, // 1 year
    httpOnly: true,
    sameSite: 'lax',
  })
  return res
}

export { GET as POST }
