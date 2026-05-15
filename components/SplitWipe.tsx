'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'

interface Props {
  children: React.ReactNode
  className?: string
  delay?: number
  speed?: number
  start?: string   // kept for API compat
  bgColor?: string
}

export default function SplitWipe({
  children,
  className = '',
  delay = 0,
  speed = 1.2,
  bgColor = 'var(--bg)',
}: Props) {
  const wrapRef   = useRef<HTMLDivElement>(null)
  const panelARef = useRef<HTMLDivElement>(null)
  const panelBRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const wrap = wrapRef.current
    const a    = panelARef.current
    const b    = panelBRef.current
    if (!wrap || !a || !b) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    // If already in viewport, skip the wipe animation — content is already visible
    const rect = wrap.getBoundingClientRect()
    const inViewport = rect.top < window.innerHeight && rect.bottom > 0
    if (inViewport) return

    // Below fold — activate panels then wipe away on scroll
    a.style.height = '100%'
    b.style.height = '100%'

    let revealed = false
    const reveal = () => {
      if (revealed) return
      revealed = true
      clearTimeout(failsafe)
      gsap.to(a, { height: 0, duration: speed, ease: 'power4.inOut', delay })
      gsap.to(b, { height: 0, duration: speed, ease: 'power4.inOut', delay: delay + 0.07 })
    }

    const failsafe = setTimeout(() => {
      a.style.height = '0'
      b.style.height = '0'
    }, 2000)

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        reveal()
        obs.disconnect()
      },
      { threshold: 0.05 }
    )
    obs.observe(wrap)

    return () => {
      obs.disconnect()
      clearTimeout(failsafe)
    }
  }, [delay, speed])

  return (
    <div
      ref={wrapRef}
      className={className}
      style={{ position: 'relative', overflow: 'hidden' }}
    >
      {children}

      {/* Bottom-left wipe panel */}
      <div
        ref={panelARef}
        style={{
          position: 'absolute',
          bottom: 0, left: 0,
          width: '51%', height: 0,
          background: bgColor,
          willChange: 'height',
          zIndex: 2,
          pointerEvents: 'none',
        }}
      />

      {/* Top-right wipe panel */}
      <div
        ref={panelBRef}
        style={{
          position: 'absolute',
          top: 0, right: 0,
          width: '51%', height: 0,
          background: bgColor,
          willChange: 'height',
          zIndex: 2,
          pointerEvents: 'none',
        }}
      />
    </div>
  )
}
