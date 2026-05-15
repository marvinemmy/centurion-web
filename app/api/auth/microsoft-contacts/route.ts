import { NextRequest, NextResponse } from 'next/server'
import { createClient }              from '@/lib/supabase/server'
import { randomBytes }               from 'crypto'

const CLIENT_ID     = process.env.MICROSOFT_CONTACTS_CLIENT_ID ?? ''
const REDIRECT_URI  = `${process.env.NEXT_PUBLIC_APP_URL ?? 'https://marcusvance.com'}/api/auth/microsoft-contacts/callback`
const SCOPES        = 'Contacts.Read offline_access'
const TENANT        = 'common' // allows personal + work accounts

export async function GET(req: NextRequest): Promise<NextResponse> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  if (!CLIENT_ID) {
    return NextResponse.json({ error: 'Microsoft Contacts OAuth not configured.' }, { status: 503 })
  }

  const state = randomBytes(16).toString('hex')
  await supabase.from('oauth_tokens_temp').insert({
    user_id:            user.id,
    provider:           'microsoft_contacts',
    state,
    expires_session_at: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
  })

  const url = new URL(`https://login.microsoftonline.com/${TENANT}/oauth2/v2.0/authorize`)
  url.searchParams.set('client_id',     CLIENT_ID)
  url.searchParams.set('redirect_uri',  REDIRECT_URI)
  url.searchParams.set('response_type', 'code')
  url.searchParams.set('scope',         SCOPES)
  url.searchParams.set('state',         state)
  url.searchParams.set('prompt',        'select_account')

  return NextResponse.redirect(url.toString())
}
