import { NextRequest, NextResponse } from 'next/server'

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'https://marcus-vance-api.onrender.com'

export async function POST(req: NextRequest): Promise<NextResponse> {
  let code = ''
  try {
    const body = await req.json()
    code = (body.code ?? '').trim().toUpperCase().slice(0, 20)
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 })
  }

  if (!code) return NextResponse.json({ ok: false, reason: 'no_code' })

  try {
    const res = await fetch(`${API_URL}/api/affiliate/click`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, source: 'web' }),
      signal: AbortSignal.timeout(5000),
    })
    const data = await res.json().catch(() => ({ ok: false }))
    return NextResponse.json(data)
  } catch {
    return NextResponse.json({ ok: false, reason: 'upstream_error' })
  }
}
