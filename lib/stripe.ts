import Stripe from 'stripe'

let _stripe: Stripe | null = null
export function getStripe(): Stripe {
  if (!_stripe) {
    if (!process.env.STRIPE_SECRET_KEY) throw new Error('STRIPE_SECRET_KEY is not set')
    _stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2026-04-22.dahlia' })
  }
  return _stripe
}

export const PLANS = {
  monthly: {
    name: 'Monthly',
    price: 47,
    get priceId() {
      const id = process.env.STRIPE_PRICE_MONTHLY
      if (!id) throw new Error('STRIPE_PRICE_MONTHLY is not set')
      return id
    },
    description: 'Full access to all courses — billed monthly',
    recurring: true,
    guarantee: false,
  },
  lifetime: {
    name: 'Lifetime',
    price: 597,
    get priceId() {
      const id = process.env.STRIPE_PRICE_LIFETIME
      if (!id) throw new Error('STRIPE_PRICE_LIFETIME is not set')
      return id
    },
    description: 'Full access to all courses — pay once, access forever',
    recurring: false,
    guarantee: true,
  },
} as const

export type PlanKey = keyof typeof PLANS
