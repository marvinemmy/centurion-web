'use client'

import { useCurrency } from './CurrencyProvider'

export default function PriceDisplay({ amount }: { amount: number }) {
  const { format } = useCurrency()
  return <>{format(amount)}</>
}
