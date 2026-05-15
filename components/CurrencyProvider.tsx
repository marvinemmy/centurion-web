'use client'

import { createContext, useContext, useState, useEffect } from 'react'
import { currencies, formatPrice, type CurrencyCode } from '@/lib/currency'

interface CurrencyCtx {
  currency: CurrencyCode
  setCurrency: (c: CurrencyCode) => void
  format: (amount: number) => string
  symbol: string
}

const CurrencyContext = createContext<CurrencyCtx>({
  currency: 'USD',
  setCurrency: () => {},
  format: (n) => `$${n}`,
  symbol: '$',
})

export function CurrencyProvider({
  children,
  defaultCurrency,
}: {
  children: React.ReactNode
  defaultCurrency: CurrencyCode
}) {
  const [currency, setCurrencyState] = useState<CurrencyCode>(defaultCurrency)

  useEffect(() => {
    const saved = localStorage.getItem('mv-currency') as CurrencyCode | null
    if (saved && saved in currencies) setCurrencyState(saved)
  }, [])

  function setCurrency(c: CurrencyCode) {
    setCurrencyState(c)
    localStorage.setItem('mv-currency', c)
  }

  return (
    <CurrencyContext.Provider value={{
      currency,
      setCurrency,
      format: (amount) => formatPrice(amount, currency),
      symbol: currencies[currency].symbol,
    }}>
      {children}
    </CurrencyContext.Provider>
  )
}

export function useCurrency() {
  return useContext(CurrencyContext)
}
