'use client'

import { useEffect, useRef } from 'react'

interface Props {
  children: React.ReactNode
  className?: string
  direction?: 'up' | 'left' | 'fade'
  delay?: number
  duration?: number   // kept for API compat
  start?: string      // kept for API compat
}

export default function ClipReveal({
  children,
  className = '',
  direction = 'up',
  delay = 0,
}: Props) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const initClass   = `cr-init-${direction}`
    const revealClass = `cr-reveal-${direction}`

    // If element is already in viewport, animate in immediately without hiding it first
    const rect = el.getBoundingClientRect()
    const inViewport = rect.top < window.innerHeight && rect.bottom > 0
    if (inViewport) {
      setTimeout(() => el.classList.add(revealClass), delay * 1000)
      return
    }

    el.classList.add(initClass)

    let revealed = false
    const reveal = () => {
      if (revealed) return
      revealed = true
      clearTimeout(failsafe)
      setTimeout(() => {
        el.classList.remove(initClass)
        el.classList.add(revealClass)
      }, delay * 1000)
    }

    const failsafe = setTimeout(() => {
      el.classList.remove(initClass)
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
  }, [direction, delay])

  return (
    <div ref={ref} className={`cr-wrap ${className}`} style={{ willChange: 'clip-path, transform, opacity' }}>
      {children}
    </div>
  )
}
