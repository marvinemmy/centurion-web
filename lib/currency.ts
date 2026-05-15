export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'AUD' | 'CAD' | 'BRL' | 'INR' | 'MXN' | 'AED' | 'JPY' | 'CHF'

export const currencies: Record<CurrencyCode, { symbol: string; name: string; rate: number }> = {
  USD: { symbol: '$',    name: 'US Dollar',      rate: 1.00  },
  EUR: { symbol: '€',    name: 'Euro',           rate: 0.92  },
  GBP: { symbol: '£',    name: 'British Pound',  rate: 0.79  },
  AUD: { symbol: 'A$',   name: 'Aus. Dollar',    rate: 1.53  },
  CAD: { symbol: 'C$',   name: 'Can. Dollar',    rate: 1.36  },
  BRL: { symbol: 'R$',   name: 'Brazilian Real', rate: 4.97  },
  INR: { symbol: '₹',    name: 'Indian Rupee',   rate: 83.10 },
  MXN: { symbol: 'MX$',  name: 'Mexican Peso',   rate: 17.15 },
  AED: { symbol: 'AED',  name: 'UAE Dirham',     rate: 3.67  },
  JPY: { symbol: '¥',    name: 'Japanese Yen',   rate: 149.0 },
  CHF: { symbol: 'Fr',   name: 'Swiss Franc',    rate: 0.91  },
}

const COUNTRY_TO_CURRENCY: Record<string, CurrencyCode> = {
  US: 'USD', CA: 'CAD', AU: 'AUD', NZ: 'AUD',
  GB: 'GBP', IE: 'GBP',
  IN: 'INR', BR: 'BRL',
  MX: 'MXN', AR: 'MXN', CL: 'MXN', CO: 'MXN', PE: 'MXN',
  AE: 'AED', SA: 'AED', QA: 'AED', KW: 'AED', BH: 'AED', OM: 'AED',
  JP: 'JPY', CH: 'CHF',
  FR: 'EUR', DE: 'EUR', IT: 'EUR', ES: 'EUR', NL: 'EUR', PT: 'EUR',
  BE: 'EUR', AT: 'EUR', FI: 'EUR', GR: 'EUR', SK: 'EUR', SI: 'EUR',
  EE: 'EUR', LV: 'EUR', LT: 'EUR', LU: 'EUR', MT: 'EUR', CY: 'EUR',
}

export function getDefaultCurrency(country: string): CurrencyCode {
  return COUNTRY_TO_CURRENCY[country] ?? 'USD'
}

export function formatPrice(amount: number, code: CurrencyCode): string {
  const { symbol, rate } = currencies[code]
  const converted = Math.round(amount * rate)
  return `${symbol}${converted.toLocaleString('en-US')}`
}
