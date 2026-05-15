'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'

type Props = {
  children: React.ReactNode
  className?: string
}

export default function RevealSection({ children, className = '' }: Props) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const match = className.match(/reveal-(?:d|delay-)(\d)/)
    const delay = match ? (parseInt(match[1]) - 1) * 0.09 : 0

    // If already in viewport, animate in immediately without hiding first
    const rect = el.getBoundingClientRect()
    const inViewport = rect.top < window.innerHeight && rect.bottom > 0
    if (inViewport) {
      gsap.fromTo(el, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power4.out', delay, clearProps: 'transform,opacity' })
      return
    }

    // Below fold — hide and reveal on scroll
    el.style.opacity = '0'
    el.style.transform = 'translateY(44px)'

    let revealed = false
    const reveal = () => {
      if (revealed) return
      revealed = true
      clearTimeout(failsafe)
      gsap.to(el, { opacity: 1, y: 0, duration: 1.1, ease: 'power4.out', delay, clearProps: 'transform,opacity' })
    }

    const failsafe = setTimeout(() => {
      el.style.opacity = ''
      el.style.transform = ''
    }, 2000)

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        reveal()
        obs.disconnect()
      },
      { threshold: 0.05 }
    )
    obs.observe(el)

    return () => {
      obs.disconnect()
      clearTimeout(failsafe)
    }
  }, [className])

  const strippedClass = className
    .replace(/\breveal-(?:d|delay-)\d\b/g, '')
    .trim()

  return (
    <div ref={ref} className={strippedClass}>
      {children}
    </div>
  )
}
