import { NextRequest, NextResponse } from 'next/server'
import { createClient }              from '@/lib/supabase/server'
import { randomBytes }               from 'crypto'

const CLIENT_ID     = process.env.GOOGLE_CONTACTS_CLIENT_ID    ?? ''
const REDIRECT_URI  = `${process.env.NEXT_PUBLIC_APP_URL ?? 'https://marcusvance.com'}/api/auth/google-contacts/callback`
const SCOPES        = 'https://www.googleapis.com/auth/contacts.readonly'

// GET — initiate OAuth flow for Google Contacts read-only access
export async function GET(req: NextRequest): Promise<NextResponse> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  if (!CLIENT_ID) {
    return NextResponse.json({ error: 'Google Contacts OAuth not configured.' }, { status: 503 })
  }

  // CSRF state token — stored in DB for max 10 minutes
  const state = randomBytes(16).toString('hex')
  await supabase.from('oauth_tokens_temp').insert({
    user_id:            user.id,
    provider:           'google_contacts',
    state,
    expires_session_at: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
  })

  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth')
  url.searchParams.set('client_id',     CLIENT_ID)
  url.searchParams.set('redirect_uri',  REDIRECT_URI)
  url.searchParams.set('response_type', 'code')
  url.searchParams.set('scope',         SCOPES)
  url.searchParams.set('access_type',   'online')
  url.searchParams.set('state',         state)
  // Show account picker even if already signed in
  url.searchParams.set('prompt',        'select_account consent')

  return NextResponse.redirect(url.toString())
}
