'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import SplitType from 'split-type'

type Props = {
  html: string
  as?: React.ElementType
  by?: 'words' | 'chars'
  className?: string
  stagger?: number
  duration?: number
  triggerStart?: string  // kept for API compat
  delay?: number
}

export default function AnimatedText({
  html,
  as: Tag = 'div',
  by = 'words',
  className = '',
  stagger = 0.07,
  duration = 1.0,
  delay = 0,
}: Props) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const split = new SplitType(el, {
      types: by === 'chars' ? 'lines,chars' : 'lines,words',
    })
    const targets = by === 'chars' ? split.chars : split.words
    if (!targets?.length) {
      split.revert()
      return
    }

    // If already in viewport, animate in immediately without hiding first
    const rect = el.getBoundingClientRect()
    const inViewport = rect.top < window.innerHeight && rect.bottom > 0
    if (inViewport) {
      gsap.fromTo(targets,
        { y: '110%' },
        { y: 0, duration, ease: 'power4.out', stagger, delay, clearProps: 'transform' }
      )
      return
    }

    // Below fold — hide and reveal on scroll
    targets.forEach(t => { (t as HTMLElement).style.transform = 'translateY(110%)' })

    let revealed = false
    const reveal = () => {
      if (revealed) return
      revealed = true
      clearTimeout(failsafe)
      gsap.to(targets, {
        y: 0,
        duration,
        ease: 'power4.out',
        stagger,
        delay,
        clearProps: 'transform',
      })
    }

    const failsafe = setTimeout(() => {
      targets.forEach(t => { (t as HTMLElement).style.transform = '' })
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
      split.revert()
    }
  }, [by, stagger, duration, delay])

  return (
    <Tag
      ref={ref}
      className={`anim-text ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
