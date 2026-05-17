'use client'

import { useEffect } from 'react'

interface Plan { key: string; name: string; price: number }

export default function PricingPageTracker({ plans }: { plans: Plan[] }) {
  useEffect(() => {
    if (typeof window === 'undefined') return
    const w = window as Window & { gtag?: (...args: unknown[]) => void }
    if (typeof w.gtag !== 'function') return
    w.gtag('event', 'view_item_list', {
      item_list_id:   'pricing_plans',
      item_list_name: 'Pricing Plans',
      items: plans.map((p, i) => ({
        item_id:   p.key,
        item_name: p.name,
        price:     p.price,
        currency:  'USD',
        index:     i,
        quantity:  1,
      })),
    })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return null
}
