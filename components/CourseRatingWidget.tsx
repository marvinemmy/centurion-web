'use client'

import { useState } from 'react'

interface Props {
  slug:           string
  initialRating:  number | null
  initialReview:  string | null
}

export default function CourseRatingWidget({ slug, initialRating, initialReview }: Props) {
  const [rating,   setRating]   = useState<number>(initialRating ?? 0)
  const [hovered,  setHovered]  = useState<number>(0)
  const [review,   setReview]   = useState(initialReview ?? '')
  const [saving,   setSaving]   = useState(false)
  const [saved,    setSaved]    = useState(!!initialRating)
  const [expanded, setExpanded] = useState(!initialRating)

  async function submit() {
    if (!rating) return
    setSaving(true)
    await fetch('/api/courses/rating', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ slug, rating, review: review.trim() || null }),
    })
    setSaving(false)
    setSaved(true)
    setExpanded(false)
  }

  const display = hovered || rating

  return (
    <div className="crw">
      <div className="crw-header">
        <span className="crw-label cat-num">
          {saved ? 'YOUR RATING' : 'RATE THIS COURSE'}
        </span>
        {saved && (
          <button className="crw-edit" onClick={() => setExpanded(e => !e)}>
            {expanded ? 'Cancel' : 'Edit'}
          </button>
        )}
      </div>

      <div className="crw-stars" onMouseLeave={() => setHovered(0)}>
        {[1, 2, 3, 4, 5].map(n => (
          <button
            key={n}
            className={`crw-star ${n <= display ? 'lit' : ''}`}
            onMouseEnter={() => setHovered(n)}
            onClick={() => { setRating(n); setSaved(false); setExpanded(true) }}
            aria-label={`Rate ${n} star${n > 1 ? 's' : ''}`}
          >
            ★
          </button>
        ))}
        {rating > 0 && (
          <span className="crw-val">{rating}/5</span>
        )}
      </div>

      {expanded && (
        <div className="crw-form">
          <textarea
            className="crw-textarea"
            placeholder="Your feedback helps improve this course (private — not shown publicly)"
            value={review}
            onChange={e => setReview(e.target.value)}
            rows={4}
            maxLength={2000}
          />
          <div className="crw-foot">
            <span className="crw-note cat-num">Private · Only visible to instructors</span>
            <button
              className="crw-submit btn-gold"
              onClick={submit}
              disabled={!rating || saving}
            >
              {saving ? 'Saving…' : saved ? 'Update →' : 'Submit →'}
            </button>
          </div>
        </div>
      )}

      {saved && !expanded && review && (
        <p className="crw-saved-review">&ldquo;{review}&rdquo;</p>
      )}

      <style>{`
        .crw { border-top: 1px solid var(--border); padding: 24px 0 0; }
        .crw-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
        .crw-label { font-size: 9px; letter-spacing: .12em; color: var(--muted); }
        .crw-edit { background: none; border: none; font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; color: var(--gold2); cursor: pointer; padding: 0; text-transform: uppercase; }
        .crw-stars { display: flex; align-items: center; gap: 4px; margin-bottom: 4px; }
        .crw-star { background: none; border: none; font-size: 24px; cursor: pointer; color: var(--border2); transition: color .15s, transform .1s; padding: 0 2px; line-height: 1; }
        .crw-star.lit { color: var(--gold2); }
        .crw-star:hover { transform: scale(1.15); }
        .crw-val { font-family: var(--MONO); font-size: 10px; color: var(--muted); margin-left: 6px; letter-spacing: .08em; }
        .crw-form { margin-top: 14px; display: flex; flex-direction: column; gap: 10px; }
        .crw-textarea {
          width: 100%; background: var(--glass); border: 1px solid var(--border); border-radius: 10px;
          padding: 12px 14px; font-family: var(--MONO); font-size: 12px; color: var(--fg);
          resize: vertical; min-height: 90px; outline: none; transition: border-color .2s;
          box-sizing: border-box;
        }
        .crw-textarea:focus { border-color: var(--gold2); }
        .crw-textarea::placeholder { color: var(--dim); }
        .crw-foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
        .crw-note { font-size: 9px; color: var(--dim); letter-spacing: .08em; }
        .crw-submit { font-size: 12px; padding: 10px 22px; cursor: pointer; }
        .crw-submit:disabled { opacity: .5; cursor: not-allowed; }
        .crw-saved-review { font-size: 12px; color: var(--muted); font-style: italic; line-height: 1.6; margin-top: 10px; }
      `}</style>
    </div>
  )
}
