'use client'

import { useEffect, useRef } from 'react'

/** Options for the DevTools detection hook */
export interface DevtoolsOptions {
  /** Called when DevTools is detected open */
  onOpen?: () => void
  /** Log detection to server (POST /api/security/devtools) */
  reportToServer?: boolean
  /** Blur the protected element when DevTools is open */
  blurElement?: boolean
}

const SIZE_THRESHOLD = 160

/**
 * Hook to detect DevTools open state.
 * Apply ONLY to premium / protected content zones — never sitewide.
 */
export function useDevtoolsProtection(options: DevtoolsOptions = {}) {
  const { onOpen, reportToServer = false, blurElement = false } = options
  const containerRef = useRef<HTMLDivElement>(null)
  const openRef      = useRef(false)

  useEffect(() => {
    function check() {
      const open =
        window.outerWidth  - window.innerWidth  > SIZE_THRESHOLD ||
        window.outerHeight - window.innerHeight > SIZE_THRESHOLD

      if (open && !openRef.current) {
        openRef.current = true
        onOpen?.()

        if (blurElement && containerRef.current) {
          containerRef.current.style.filter = 'blur(16px)'
        }
        if (reportToServer) {
          void fetch('/api/security/devtools', { method: 'POST' }).catch(() => null)
        }
      }
      if (!open && openRef.current) {
        openRef.current = false
        if (blurElement && containerRef.current) {
          containerRef.current.style.filter = ''
        }
      }
    }

    const id = window.setInterval(check, 1000)
    return () => window.clearInterval(id)
  }, [onOpen, reportToServer, blurElement])

  return containerRef
}

/**
 * Disable right-click, text selection, and copy on a specific element.
 * Use only on premium course content, never sitewide.
 */
export function lockContentElement(el: HTMLElement): () => void {
  const noCtx   = (e: MouseEvent) => e.preventDefault()
  const noCopy  = (e: ClipboardEvent) => e.preventDefault()
  const noSel   = (e: Event) => e.preventDefault()

  el.addEventListener('contextmenu', noCtx)
  el.addEventListener('copy', noCopy)
  el.addEventListener('selectstart', noSel)
  el.style.userSelect = 'none'

  return () => {
    el.removeEventListener('contextmenu', noCtx)
    el.removeEventListener('copy', noCopy)
    el.removeEventListener('selectstart', noSel)
    el.style.userSelect = ''
  }
}

/** Disable F12 / Ctrl+Shift+I / Ctrl+U keyboard shortcuts on a specific element */
export function blockDevtoolsKeys(el: HTMLElement | Document = document): () => void {
  const handler = (e: KeyboardEvent) => {
    const isDevtoolsKey =
      e.key === 'F12' ||
      (e.ctrlKey && e.shiftKey && ['I', 'J', 'C'].includes(e.key)) ||
      (e.ctrlKey && e.key === 'u')
    if (isDevtoolsKey) e.preventDefault()
  }
  el.addEventListener('keydown', handler as EventListener)
  return () => el.removeEventListener('keydown', handler as EventListener)
}
