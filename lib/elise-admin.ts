const ELISE_API_URL = process.env.ELISE_API_URL ?? 'https://marcus-vance-api.onrender.com'
const ELISE_ADMIN_TOKEN = process.env.ELISE_ADMIN_TOKEN ?? ''

export async function eliseAdmin<T = unknown>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const url = `${ELISE_API_URL}/admin/${path.replace(/^\//, '')}`
  const res = await fetch(url, {
    ...options,
    headers: {
      'X-Elise-Admin': ELISE_ADMIN_TOKEN,
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
    cache: 'no-store',
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`Élise API ${res.status}: ${text}`)
  }
  return res.json() as Promise<T>
}
