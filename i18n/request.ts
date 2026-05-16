import { getRequestConfig } from 'next-intl/server'
import { hasLocale } from 'next-intl'
import { locales } from './config'

function deepMerge(base: Record<string, unknown>, override: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = { ...base }
  for (const key of Object.keys(override)) {
    const ov = override[key]
    const bv = base[key]
    if (ov && typeof ov === 'object' && !Array.isArray(ov) && bv && typeof bv === 'object' && !Array.isArray(bv)) {
      result[key] = deepMerge(bv as Record<string, unknown>, ov as Record<string, unknown>)
    } else {
      result[key] = ov
    }
  }
  return result
}

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale
  const locale = hasLocale(locales, requested) ? requested : 'en'

  const enMessages = (await import('../messages/en.json')).default as Record<string, unknown>

  if (locale === 'en') return { locale, messages: enMessages }

  let localeMessages: Record<string, unknown> = {}
  try {
    localeMessages = (await import(`../messages/${locale}.json`)).default as Record<string, unknown>
  } catch { /* fall through to English */ }

  // Merge: locale-specific values override English, missing keys fall back to English
  return { locale, messages: deepMerge(enMessages, localeMessages) }
})
