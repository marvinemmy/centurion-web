import { revalidateTag } from 'next/cache'
import { NextResponse } from 'next/server'

export async function GET() {
  revalidateTag('podcasts', {})
  return NextResponse.json({ revalidated: true, tag: 'podcasts', at: new Date().toISOString() })
}
