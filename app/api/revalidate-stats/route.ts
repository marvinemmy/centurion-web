import { revalidateTag } from 'next/cache'
import { NextRequest, NextResponse } from 'next/server'

// POST /api/revalidate-stats
// Header: x-revalidate-secret: <CRON_SECRET>
// Call this after adding courses on WordPress, or after editing site_config in Supabase.
export async function POST(req: NextRequest) {
  const secret = req.headers.get('x-revalidate-secret')
  if (!secret || secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  revalidateTag('site-stats', {})
  return NextResponse.json({ revalidated: true, at: new Date().toISOString() })
}
