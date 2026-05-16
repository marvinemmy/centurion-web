import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const dynamic = 'force-dynamic'

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? ''
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ''

  const urlClean = url.replace(/^﻿/, '').trim()
  const keyUsed = serviceKey ? 'service_role' : 'anon'
  const key = (serviceKey || anonKey).trim()

  let result: unknown = null
  let error: unknown = null

  try {
    const sb = createClient(urlClean, key, { auth: { persistSession: false } })
    const res = await sb.from('podcasts').select('id, slug', { count: 'exact', head: false }).limit(3)
    result = { count: res.count, data: res.data, error: res.error }
    error = res.error
  } catch (e) {
    error = String(e)
  }

  return NextResponse.json({
    url_raw_length: url.length,
    url_has_bom: url.startsWith('﻿'),
    url_clean: urlClean,
    key_used: keyUsed,
    key_length: key.length,
    result,
    error,
  })
}
