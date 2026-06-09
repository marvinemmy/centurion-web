import { NextRequest, NextResponse } from 'next/server'

// Favorites are stored client-side (localStorage) since the podcast DB is static CDN-based.
// These routes are kept as stubs so the client code doesn't need to change if a DB is added later.

export async function GET() {
  return NextResponse.json([])
}

export async function POST(_req: NextRequest) {
  return NextResponse.json({ action: 'client-side' })
}
