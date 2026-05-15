// Google Contacts OAuth source
// Initiates server-side OAuth flow. Contacts arrive back on the invite page
// via the /api/auth/google-contacts/callback redirect (base64url ?contacts= param).

export interface InviteContact {
  email:      string
  firstName?: string
}

export function startGoogleContactsOAuth(): void {
  window.location.href = '/api/auth/google-contacts'
}

// Decode contacts returned by the OAuth callback redirect
export function decodeContactsParam(encoded: string): InviteContact[] {
  try {
    const json = atob(encoded.replace(/-/g, '+').replace(/_/g, '/'))
    const data = JSON.parse(json) as unknown[]
    if (!Array.isArray(data)) return []
    return data.filter(
      (c): c is InviteContact =>
        typeof c === 'object' && c !== null && typeof (c as InviteContact).email === 'string'
    )
  } catch {
    return []
  }
}
