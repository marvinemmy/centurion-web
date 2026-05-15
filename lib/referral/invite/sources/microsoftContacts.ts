// Microsoft Contacts (Outlook / Hotmail / Work) OAuth source
// Same pattern as googleContacts.ts — server-side OAuth, contacts returned
// via /api/auth/microsoft-contacts/callback redirect.

export interface InviteContact {
  email:      string
  firstName?: string
}

export function startMicrosoftContactsOAuth(): void {
  window.location.href = '/api/auth/microsoft-contacts'
}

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
