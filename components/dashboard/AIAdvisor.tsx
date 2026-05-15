'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

interface NextCourse {
  slug: string
  title: string
  reason: string
}

interface LearningPath {
  next_courses: NextCourse[]
  insight: string
}

export default function AIAdvisor() {
  const [data, setData] = useState<LearningPath | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/ai/learning-path')
      .then(r => r.json())
      .then(d => { if (!d.error) setData(d) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="ai-adv ai-adv-loading">
      <span className="ai-adv-spinner" />
    </div>
  )

  if (!data) return null

  return (
    <div className="ai-adv">
      <div className="ai-adv-head">
        <span className="ai-adv-badge">AI ADVISOR</span>
        {data.insight && <p className="ai-adv-insight">&ldquo;{data.insight}&rdquo;</p>}
      </div>
      {data.next_courses?.length > 0 && (
        <div className="ai-adv-courses">
          <p className="ai-adv-sub">Recommended for you</p>
          {data.next_courses.map((c, i) => (
            <Link key={c.slug} href={`/courses/${c.slug}`} className="ai-adv-row">
              <span className="ai-adv-idx">{String(i + 1).padStart(2, '0')}</span>
              <div className="ai-adv-info">
                <span className="ai-adv-title">{c.title}</span>
                <span className="ai-adv-reason">{c.reason}</span>
              </div>
              <span className="ai-adv-arrow">→</span>
            </Link>
          ))}
        </div>
      )}

      <style>{`
        .ai-adv {
          background: linear-gradient(135deg, rgba(196,150,58,.06), rgba(232,184,75,.02));
          border: 1px solid rgba(196,150,58,.2);
          border-radius: 14px;
          padding: 20px;
          margin-bottom: 24px;
        }
        .ai-adv-loading {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 80px;
        }
        .ai-adv-spinner {
          width: 18px; height: 18px;
          border: 2px solid rgba(196,150,58,.2);
          border-top-color: var(--gold2);
          border-radius: 50%;
          animation: adv-spin .7s linear infinite;
        }
        @keyframes adv-spin { to { transform: rotate(360deg); } }
        .ai-adv-head { margin-bottom: 16px; }
        .ai-adv-badge {
          font-family: var(--MONO);
          font-size: 8px;
          letter-spacing: .16em;
          color: var(--gold2);
          background: rgba(196,150,58,.1);
          border: 1px solid rgba(196,150,58,.2);
          padding: 2px 10px;
          border-radius: 100px;
          display: inline-block;
          margin-bottom: 10px;
        }
        .ai-adv-insight {
          font-size: 13px;
          color: var(--muted);
          font-style: italic;
          line-height: 1.6;
        }
        .ai-adv-sub {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .12em;
          color: var(--dim);
          text-transform: uppercase;
          margin-bottom: 10px;
        }
        .ai-adv-courses { display: flex; flex-direction: column; gap: 1px; }
        .ai-adv-row {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 10px 12px;
          background: rgba(255,255,255,.02);
          border: 1px solid var(--border);
          border-radius: 8px;
          text-decoration: none;
          color: inherit;
          transition: background .2s, border-color .2s;
          margin-bottom: 6px;
        }
        .ai-adv-row:hover { background: var(--glass); border-color: rgba(196,150,58,.25); }
        .ai-adv-idx {
          font-family: var(--MONO);
          font-size: 16px;
          color: var(--border2);
          letter-spacing: -.04em;
          flex-shrink: 0;
        }
        .ai-adv-info { flex: 1; display: flex; flex-direction: column; gap: 2px; }
        .ai-adv-title { font-family: var(--H); font-size: 13px; font-weight: 700; letter-spacing: -.01em; }
        .ai-adv-reason { font-size: 11px; color: var(--muted); line-height: 1.4; }
        .ai-adv-arrow { font-size: 13px; color: var(--muted); flex-shrink: 0; transition: transform .2s, color .2s; }
        .ai-adv-row:hover .ai-adv-arrow { transform: translateX(3px); color: var(--gold2); }
      `}</style>
    </div>
  )
}
