// Referral slug generation and validation
// Format: {firstname-lowercase}-{4 random alphanumeric chars}
// Example: jordan-7k2j

const CHARSET = 'abcdefghijklmnopqrstuvwxyz0123456789'
const SLUG_SUFFIX_LENGTH = 4

function randomSuffix(): string {
  const arr = new Uint8Array(SLUG_SUFFIX_LENGTH)
  crypto.getRandomValues(arr)
  return Array.from(arr).map(b => CHARSET[b % CHARSET.length]).join('')
}

function sanitizeName(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // remove accents
    .replace(/[^a-z0-9]/g, '')       // keep alphanumeric only
    .slice(0, 20)
    || 'user'
}

export function generateSlug(firstName: string): string {
  const base   = sanitizeName(firstName)
  const suffix = randomSuffix()
  return `${base}-${suffix}`
}

export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9][a-z0-9-]{2,62}[a-z0-9]$/.test(slug)
}

// Custom slug validation (user-chosen)
export function isValidCustomSlug(slug: string): boolean {
  if (slug.length < 4 || slug.length > 40) return false
  return /^[a-z0-9][a-z0-9-]*[a-z0-9]$/.test(slug)
}
