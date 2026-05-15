// Honeypot helpers — trap bots in forms and DOM

export const HONEYPOT_FIELD = 'website' // common bots fill this

/** Returns true if the honeypot field was filled (bot detected) */
export function isHoneypotTripped(formData: FormData | Record<string, string>): boolean {
  const val = formData instanceof FormData
    ? formData.get(HONEYPOT_FIELD)
    : formData[HONEYPOT_FIELD]
  return Boolean(val && String(val).length > 0)
}

/** Inline styles to hide the honeypot field from real users */
export const honeypotStyle: React.CSSProperties = {
  position: 'absolute',
  left: '-9999px',
  top: '-9999px',
  opacity: 0,
  pointerEvents: 'none',
  tabIndex: -1,
} as React.CSSProperties & { tabIndex: number }

/** Props to spread on the hidden honeypot <input> */
export function honeypotInputProps() {
  return {
    type:         'text' as const,
    name:         HONEYPOT_FIELD,
    autoComplete: 'off',
    tabIndex:     -1,
    'aria-hidden': true,
    style:        {
      position:      'absolute',
      left:          '-9999px',
      opacity:       0,
      pointerEvents: 'none',
    } as React.CSSProperties,
  }
}
