import { NextRequest, NextResponse } from 'next/server'
import { createClient }              from '@/lib/supabase/server'

const CLIENT_ID     = process.env.GOOGLE_CONTACTS_CLIENT_ID     ?? ''
const CLIENT_SECRET = process.env.GOOGLE_CONTACTS_CLIENT_SECRET ?? ''
const REDIRECT_URI  = `${process.env.NEXT_PUBLIC_APP_URL ?? 'https://marcusvance.com'}/api/auth/google-contacts/callback`
const APP_URL       = process.env.NEXT_PUBLIC_APP_URL ?? 'https://marcusvance.com'

interface GoogleContact {
  names?:          { displayName?: string; givenName?: string }[]
  emailAddresses?: { value?: string }[]
}

interface GooglePeopleResponse {
  connections?: GoogleContact[]
  nextPageToken?: string
}

interface TokenResponse {
  access_token?: string
  error?:        string
}

export async function GET(req: NextRequest): Promise<NextResponse> {
  const { searchParams } = req.nextUrl
  const code  = searchParams.get('code')
  const state = searchParams.get('state')
  const err   = searchParams.get('error')

  const errorRedirect = `${APP_URL}/affiliate/invite?source=google&error=`

  if (err || !code || !state) {
    return NextResponse.redirect(`${errorRedirect}${err ?? 'missing_params'}`)
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.redirect(`${APP_URL}/login`)

  // Validate CSRF state
  const { data: tokenRow } = await supabase
    .from('oauth_tokens_temp')
    .select('id, expires_session_at')
    .eq('user_id',  user.id)
    .eq('provider', 'google_contacts')
    .eq('state',    state)
    .maybeSingle()

  if (!tokenRow || new Date(tokenRow.expires_session_at as string) < new Date()) {
    return NextResponse.redirect(`${errorRedirect}invalid_state`)
  }

  // Clean up state row immediately
  await supabase.from('oauth_tokens_temp').delete().eq('id', tokenRow.id)

  // Exchange code for access token
  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method:  'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body:    new URLSearchParams({
      code,
      client_id:     CLIENT_ID,
      client_secret: CLIENT_SECRET,
      redirect_uri:  REDIRECT_URI,
      grant_type:    'authorization_code',
    }).toString(),
  })

  const tokenData = await tokenRes.json() as TokenResponse
  if (!tokenData.access_token) {
    return NextResponse.redirect(`${errorRedirect}token_exchange_failed`)
  }

  // Fetch contacts — paginate up to 500 (well above practical limit)
  const contacts: { email: string; firstName?: string }[] = []
  let pageToken: string | undefined

  do {
    const contactsUrl = new URL('https://people.googleapis.com/v1/people/me/connections')
    contactsUrl.searchParams.set('personFields', 'names,emailAddresses')
    contactsUrl.searchParams.set('pageSize',     '200')
    if (pageToken) contactsUrl.searchParams.set('pageToken', pageToken)

    const r = await fetch(contactsUrl.toString(), {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    })
    const d = await r.json() as GooglePeopleResponse

    for (const person of d.connections ?? []) {
      const email = person.emailAddresses?.[0]?.value
      if (!email) continue
      const firstName = person.names?.[0]?.givenName ?? person.names?.[0]?.displayName?.split(' ')[0]
      contacts.push({ email, firstName })
    }

    pageToken = d.nextPageToken
  } while (pageToken && contacts.length < 500)

  // Redirect to invite page with contacts encoded in URL (short-lived session cookie preferred)
  // We pass as a query param — the invite page reads it once then discards
  // Max ~300 contacts safe in URL; for larger sets use session storage on client
  const payload = JSON.stringify(contacts.slice(0, 300))
  const encoded = Buffer.from(payload).toString('base64url')

  return NextResponse.redirect(
    `${APP_URL}/affiliate/invite?source=google&contacts=${encoded}`
  )
}
