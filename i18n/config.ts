export const locales = [
  'fr', 'en', 'es', 'de', 'it', 'pt', 'ar', 'zh', 'ja', 'ko',
  'ru', 'nl', 'pl', 'tr', 'vi', 'id', 'hi', 'sv', 'da', 'nb'
] as const

export type Locale = (typeof locales)[number]

export const defaultLocale: Locale = 'en'

export const localeNames: Record<Locale, string> = {
  fr: 'Français',
  en: 'English',
  es: 'Español',
  de: 'Deutsch',
  it: 'Italiano',
  pt: 'Português',
  ar: 'العربية',
  zh: '中文',
  ja: '日本語',
  ko: '한국어',
  ru: 'Русский',
  nl: 'Nederlands',
  pl: 'Polski',
  tr: 'Türkçe',
  vi: 'Tiếng Việt',
  id: 'Bahasa Indonesia',
  hi: 'हिंदी',
  sv: 'Svenska',
  da: 'Dansk',
  nb: 'Norsk'
}

export const rtlLocales: Locale[] = ['ar']
