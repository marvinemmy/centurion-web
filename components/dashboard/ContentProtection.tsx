'use client'

import { useEffect } from 'react'
import { lockContentElement, blockDevtoolsKeys, useDevtoolsProtection } from '@/lib/security/devtoolsDetection'

export default function ContentProtection({ children }: { children: React.ReactNode }) {
  const containerRef = useDevtoolsProtection({ blurElement: true, reportToServer: true })

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const unlockContent = lockContentElement(el)
    const unlockKeys = blockDevtoolsKeys(document)
    return () => {
      unlockContent()
      unlockKeys()
    }
  }, [containerRef])

  return (
    <div ref={containerRef} style={{ userSelect: 'none' }}>
      {children}
    </div>
  )
}
