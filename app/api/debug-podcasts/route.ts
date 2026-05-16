import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { getAllPodcastSeries } from '@/lib/podcasts'

export const dynamic = 'force-dynamic'

export async function GET() {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').trim()
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? '').trim()
  const anonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '').trim()

  // Test 1: direct createClient with service role key — same as first debug
  let direct: unknown = null
  let directError: unknown = null
  try {
    const sb = createClient(url, serviceKey, { auth: { persistSession: false } })
    const res = await sb.from('podcasts').select('id').limit(3)
    direct = { count: res.data?.length, error: res.error }
    directError = res.error
  } catch (e) { directError = String(e) }

  // Test 2: direct createClient with same logic as getClient() in lib/podcasts.ts
  let sameAsLib: unknown = null
  let sameAsLibError: unknown = null
  try {
    const key = serviceKey || anonKey
    const sb = createClient(url, key, { auth: { persistSession: false } })
    const res = await sb.from('podcasts').select('*')
      .order('series_title', { ascending: true })
      .order('episode_number', { ascending: true })
    sameAsLib = { count: res.data?.length, data_null: res.data === null, error: res.error }
    sameAsLibError = res.error
  } catch (e) { sameAsLibError = String(e) }

  // Test 3: call getAllPodcastSeries directly
  let libResult: unknown = null
  let libError: unknown = null
  try {
    const series = await getAllPodcastSeries()
    libResult = { count: series.length, first: series[0]?.series_title }
  } catch (e) { libError = String(e) }

  // Test 4: anon key query
  let anonResult: unknown = null
  try {
    const sb = createClient(url, anonKey, { auth: { persistSession: false } })
    const res = await sb.from('podcasts').select('id').limit(3)
    anonResult = { count: res.data?.length, error: res.error }
  } catch (e) { anonResult = String(e) }

  return NextResponse.json({
    env: { url_len: url.length, url_first20: url.slice(0, 20), service_len: serviceKey.length, anon_len: anonKey.length },
    direct, directError,
    sameAsLib, sameAsLibError,
    libResult, libError,
    anonResult,
  })
}
