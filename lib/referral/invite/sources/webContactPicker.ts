// Web Contact Picker API — Chrome/Edge only (contact-picker feature)
// https://developer.chrome.com/docs/capabilities/web-apis/contact-picker
// Returns null if the API is unavailable (Safari, Firefox)

export interface PickedContact {
  email:      string
  firstName?: string
}

declare global {
  interface Window {
    contacts?: {
      select: (
        properties: string[],
        options?: { multiple?: boolean }
      ) => Promise<{ email?: string[]; name?: string[] }[]>
      getProperties: () => Promise<string[]>
    }
  }
}

export function isContactPickerSupported(): boolean {
  return typeof window !== 'undefined' && 'contacts' in window
}

export async function pickContacts(): Promise<PickedContact[] | null> {
  if (!isContactPickerSupported()) return null

  try {
    const raw = await window.contacts!.select(['email', 'name'], { multiple: true })
    const results: PickedContact[] = []

    for (const entry of raw) {
      for (const email of entry.email ?? []) {
        if (!email) continue
        const firstName = entry.name?.[0]?.split(' ')[0]
        results.push({ email, firstName })
      }
    }

    return results.filter(c => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.email))
  } catch {
    // User cancelled or permission denied
    return null
  }
}
