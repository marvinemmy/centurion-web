interface StarRatingProps {
  rating: number        // e.g. 3.5, 4.2
  reviewCount?: number  // shown as "(n)"
  size?: number         // font-size px for stars
  showCount?: boolean
  className?: string
}

// Renders 5 stars with precise partial fill and an optional review count
export default function StarRating({
  rating,
  reviewCount,
  size = 14,
  showCount = false,
  className = '',
}: StarRatingProps) {
  const clamped = Math.max(0, Math.min(5, rating))

  return (
    <span className={`sr-wrap ${className}`} aria-label={`${clamped.toFixed(1)} out of 5 stars`}>
      <span className="sr-stars" style={{ fontSize: size }}>
        {[1, 2, 3, 4, 5].map(n => {
          const fill = Math.min(1, Math.max(0, clamped - (n - 1)))
          return (
            <span key={n} className="sr-star-wrap">
              {/* empty base */}
              <span className="sr-star sr-empty">★</span>
              {/* filled overlay, width = fill% */}
              <span
                className="sr-star sr-filled"
                style={{ width: `${fill * 100}%` }}
              >★</span>
            </span>
          )
        })}
      </span>
      <span className="sr-val" style={{ fontSize: Math.max(9, size * 0.75) }}>
        {clamped.toFixed(1)}
      </span>
      {showCount && reviewCount !== undefined && (
        <span className="sr-count" style={{ fontSize: Math.max(9, size * 0.7) }}>
          ({reviewCount})
        </span>
      )}
      <style>{`
        .sr-wrap  { display:inline-flex; align-items:center; gap:4px; }
        .sr-stars { display:inline-flex; align-items:center; gap:1px; }
        .sr-star-wrap { position:relative; display:inline-block; overflow:hidden; line-height:1; }
        .sr-star  { display:block; line-height:1; }
        .sr-empty { color: var(--border2, #333); }
        .sr-filled { position:absolute; top:0; left:0; overflow:hidden; white-space:nowrap; color: var(--gold2, #C4963A); }
        .sr-val   { font-family: var(--MONO, monospace); color: var(--gold2, #C4963A); letter-spacing:.04em; font-weight:600; }
        .sr-count { font-family: var(--MONO, monospace); color: var(--muted, #888); letter-spacing:.04em; }
      `}</style>
    </span>
  )
}
