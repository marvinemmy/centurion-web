import { NextRequest, NextResponse } from 'next/server'

// Progress is stored client-side (localStorage) since the podcast DB is static CDN-based.
// This route is kept as a stub so the client code doesn't need to change if a DB is added later.

export async function POST(_req: NextRequest) {
  return NextResponse.json({ ok: true })
}
