import { NextRequest, NextResponse } from 'next/server'
import { createClient }              from '@/lib/supabase/server'

const CLIENT_ID     = process.env.MICROSOFT_CONTACTS_CLIENT_ID     ?? ''
const CLIENT_SECRET = process.env.MICROSOFT_CONTACTS_CLIENT_SECRET ?? ''
const REDIRECT_URI  = `${process.env.NEXT_PUBLIC_APP_URL ?? 'https://marcusvance.com'}/api/auth/microsoft-contacts/callback`
const TENANT        = 'common'
const APP_URL       = process.env.NEXT_PUBLIC_APP_URL ?? 'https://marcusvance.com'

interface MSContact {
  displayName?:    string
  givenName?:      string
  emailAddresses?: { address?: string }[]
}

interface MSContactsResponse {
  value?:         MSContact[]
  '@odata.nextLink'?: string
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

  const errorRedirect = `${APP_URL}/affiliate/invite?source=microsoft&error=`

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
    .eq('provider', 'microsoft_contacts')
    .eq('state',    state)
    .maybeSingle()

  if (!tokenRow || new Date(tokenRow.expires_session_at as string) < new Date()) {
    return NextResponse.redirect(`${errorRedirect}invalid_state`)
  }

  await supabase.from('oauth_tokens_temp').delete().eq('id', tokenRow.id)

  // Exchange code for access token
  const tokenRes = await fetch(
    `https://login.microsoftonline.com/${TENANT}/oauth2/v2.0/token`,
    {
      method:  'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body:    new URLSearchParams({
        code,
        client_id:     CLIENT_ID,
        client_secret: CLIENT_SECRET,
        redirect_uri:  REDIRECT_URI,
        grant_type:    'authorization_code',
        scope:         'Contacts.Read',
      }).toString(),
    }
  )

  const tokenData = await tokenRes.json() as TokenResponse
  if (!tokenData.access_token) {
    return NextResponse.redirect(`${errorRedirect}token_exchange_failed`)
  }

  // Fetch contacts via Microsoft Graph
  const contacts: { email: string; firstName?: string }[] = []
  let nextUrl: string | undefined = 'https://graph.microsoft.com/v1.0/me/contacts?$select=displayName,givenName,emailAddresses&$top=200'

  while (nextUrl && contacts.length < 500) {
    const r = await fetch(nextUrl, {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    })
    const d = await r.json() as MSContactsResponse

    for (const c of d.value ?? []) {
      const email = c.emailAddresses?.[0]?.address
      if (!email) continue
      const firstName = c.givenName ?? c.displayName?.split(' ')[0]
      contacts.push({ email, firstName })
    }

    nextUrl = d['@odata.nextLink']
  }

  const payload = JSON.stringify(contacts.slice(0, 300))
  const encoded = Buffer.from(payload).toString('base64url')

  return NextResponse.redirect(
    `${APP_URL}/affiliate/invite?source=microsoft&contacts=${encoded}`
  )
}
