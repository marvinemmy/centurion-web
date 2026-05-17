'use client'

import { trackBeginCheckout } from '@/lib/tracking/pixels/google'

interface Props {
  href:      string
  planKey:   string
  planName:  string
  price:     number
  className?: string
  style?:    React.CSSProperties
  children:  React.ReactNode
}

export default function PricingCtaButton({ href, planKey, planName, price, className, style, children }: Props) {
  return (
    <a
      href={href}
      className={className}
      style={style}
      onClick={() => trackBeginCheckout(price, planName)}
    >
      {children}
    </a>
  )
}
