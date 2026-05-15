'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'

export default function NavigationProgress() {
  const pathname = usePathname()
  const [width, setWidth] = useState(0)
  const [visible, setVisible] = useState(false)
  const prevPath = useRef(pathname)
  const midTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Intercept clicks on internal links → start bar
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest('a')
      if (!a || !a.href) return
      try {
        const url = new URL(a.href)
        if (url.origin !== location.origin) return
        if (url.pathname === pathname) return
      } catch { return }

      if (hideTimer.current) clearTimeout(hideTimer.current)
      if (midTimer.current) clearTimeout(midTimer.current)
      setVisible(true)
      setWidth(12)
      midTimer.current = setTimeout(() => setWidth(55), 220)
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [pathname])

  // Complete bar when route change lands
  useEffect(() => {
    if (prevPath.current === pathname) return
    prevPath.current = pathname
    if (midTimer.current) clearTimeout(midTimer.current)
    setWidth(100)
    hideTimer.current = setTimeout(() => {
      setVisible(false)
      setWidth(0)
    }, 380)
  }, [pathname])

  if (!visible) return null

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        height: '2px',
        width: `${width}%`,
        background: 'linear-gradient(90deg, #C4963A, #E8B84B, #F5D07A)',
        transition: width === 100 ? 'width 0.25s ease' : 'width 0.6s cubic-bezier(.16,1,.3,1)',
        zIndex: 100000,
        pointerEvents: 'none',
        boxShadow: '0 0 8px rgba(232,184,75,0.6)',
      }}
    />
  )
}
