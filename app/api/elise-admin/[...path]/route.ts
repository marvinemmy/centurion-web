import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

const ELISE_API_URL = process.env.ELISE_API_URL ?? 'https://marcus-vance-api.onrender.com'
const ELISE_ADMIN_TOKEN = process.env.ELISE_ADMIN_TOKEN ?? ''
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? 'marvinpkeita@gmail.com'

async function checkAdmin(): Promise<boolean> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    return !!user && user.email === ADMIN_EMAIL
  } catch {
    return false
  }
}

async function handler(req: NextRequest, path: string) {
  if (!(await checkAdmin())) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const upstreamUrl = `${ELISE_API_URL}/admin/${path}${req.nextUrl.search}`
  const isGet = ['GET', 'HEAD'].includes(req.method)

  // Pour multipart/form-data (upload APK) : passer le body tel quel avec ses headers
  const contentType = req.headers.get('content-type') ?? ''
  const isMultipart = contentType.includes('multipart/form-data')

  const upstreamHeaders: Record<string, string> = { 'X-Elise-Admin': ELISE_ADMIN_TOKEN }
  if (!isMultipart && !isGet) upstreamHeaders['Content-Type'] = 'application/json'

  const res = await fetch(upstreamUrl, {
    method: req.method,
    headers: upstreamHeaders,
    body: isGet ? undefined : (isMultipart ? await req.blob() : await req.text()),
    cache: 'no-store',
  })

  const data = await res.text()
  return new NextResponse(data, {
    status: res.status,
    headers: { 'Content-Type': res.headers.get('Content-Type') ?? 'application/json' },
  })
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params
  return handler(req, path.join('/'))
}
export async function POST(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params
  return handler(req, path.join('/'))
}
