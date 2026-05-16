'use client'
import { useState, useEffect, useTransition, useMemo } from 'react'
import Link from 'next/link'
import type { Course, CourseSection, Lesson } from '@/lib/lms'

interface Props {
  course: Course
  lesson: Lesson
  completedIds: string[]
  hasAccess: boolean
  slug: string
}

function sanitizeHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<iframe[\s\S]*?>/gi, '')
    .replace(/\s+on\w+="[^"]*"/gi, '')
    .replace(/\s+on\w+='[^']*'/gi, '')
    .replace(/javascript:/gi, '')
}

export default function LessonPlayerClient({ course, lesson, completedIds, hasAccess, slug }: Props) {
  const [completed, setCompleted] = useState(new Set(completedIds))
  const safeContent = useMemo(() => lesson.content ? sanitizeHtml(lesson.content) : '', [lesson.content])
  const [isPending, startTransition] = useTransition()
  const sections = course.sections ?? []

  const allLessons: Lesson[] = sections.flatMap(s => s.lessons ?? [])
  const currentIdx = allLessons.findIndex(l => l.id === lesson.id)
  const prevLesson = currentIdx > 0 ? allLessons[currentIdx - 1] : null
  const nextLesson = currentIdx < allLessons.length - 1 ? allLessons[currentIdx + 1] : null

  async function markComplete() {
    if (completed.has(lesson.id)) return
    await fetch('/api/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lessonId: lesson.id }),
    })
    setCompleted(prev => new Set([...prev, lesson.id]))
  }

  useEffect(() => {
    if (hasAccess && !completed.has(lesson.id)) {
      const t = setTimeout(() => markComplete(), 30000)
      return () => clearTimeout(t)
    }
  }, [lesson.id])

  const progressPct = allLessons.length > 0 ? Math.round(completed.size / allLessons.length * 100) : 0

  return (
    <div className="lms-shell">
      <aside className="lms-sidebar">
        <div className="lms-sidebar-head">
          <Link href={`/courses/${slug}`} className="lms-back">← {course.title.slice(0, 30)}{course.title.length > 30 ? '...' : ''}</Link>
          <div className="lms-progress-bar">
            <div className="lms-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <span className="lms-progress-label cat-num">{progressPct}% · {completed.size}/{allLessons.length}</span>
        </div>

        <div className="lms-curriculum">
          {sections.map((sec: CourseSection, si: number) => (
            <div key={sec.id} className="lms-sec">
              <div className="lms-sec-title">
                <span className="lms-sec-num">{String(si + 1).padStart(2,'0')}</span>
                <span>{sec.title}</span>
              </div>
              <div className="lms-lessons">
                {(sec.lessons ?? []).map((les: Lesson) => {
                  const isActive = les.id === lesson.id
                  const isDone = completed.has(les.id)
                  const canView = hasAccess || les.is_preview
                  return (
                    <div
                      key={les.id}
                      className={`lms-les-item ${isActive ? 'active' : ''} ${isDone ? 'done' : ''} ${!canView ? 'locked' : ''}`}
                    >
                      {canView ? (
                        <Link href={`/courses/${slug}/learn/${les.id}`} className="lms-les-link">
                          <span className="lms-les-icon">{isDone ? '✓' : les.lesson_type === 'quiz' ? '?' : '▶'}</span>
                          <span className="lms-les-title">{les.title}</span>
                        </Link>
                      ) : (
                        <div className="lms-les-link locked">
                          <span className="lms-les-icon">🔒</span>
                          <span className="lms-les-title">{les.title}</span>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </aside>

      <main className="lms-main">
        <div className="lms-topbar">
          <div className="lms-breadcrumb">
            <span className="cat-num">{course.category.toUpperCase()}</span>
            <span style={{ color: 'var(--border2)' }}>›</span>
            <span className="cat-num" style={{ color: 'var(--muted)' }}>Lesson {currentIdx + 1} of {allLessons.length}</span>
          </div>
          <div className="lms-nav-btns">
            {prevLesson && (
              <Link href={`/courses/${slug}/learn/${prevLesson.id}`} className="lms-nav-btn">← Prev</Link>
            )}
            {nextLesson && (
              <Link href={`/courses/${slug}/learn/${nextLesson.id}`} className="lms-nav-btn primary">Next →</Link>
            )}
          </div>
        </div>

        <div className="lms-content">
          <div className="lms-lesson-head">
            <div className={`lms-type-badge ${lesson.lesson_type}`}>{lesson.lesson_type}</div>
            <h1 className="lms-lesson-title">{lesson.title}</h1>
          </div>

          {!hasAccess && !lesson.is_preview ? (
            <div className="lms-gate glass-card">
              <svg width="32" height="38" viewBox="0 0 32 38" fill="none">
                <rect x="4" y="16" width="24" height="20" rx="4" stroke="var(--gold2)" strokeWidth="1.5"/>
                <path d="M10 16V10a6 6 0 0112 0v6" stroke="var(--gold2)" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
              <h3>Members only</h3>
              <p>Upgrade to access all {allLessons.length} lessons in this course.</p>
              <Link href="/pricing" className="btn-gold" style={{ width: '100%', justifyContent: 'center' }}>See plans →</Link>
            </div>
          ) : safeContent ? (
            <div className="lms-lesson-body" dangerouslySetInnerHTML={{ __html: safeContent }} />
          ) : (
            <div className="lms-empty">
              <p>Content for this lesson is being prepared. Check back soon.</p>
            </div>
          )}

          {(hasAccess || lesson.is_preview) && (
            <div className="lms-bottom-nav">
              {hasAccess && (
                <button
                  onClick={markComplete}
                  disabled={completed.has(lesson.id) || isPending}
                  className={`lms-complete-btn ${completed.has(lesson.id) ? 'done' : ''}`}
                >
                  {completed.has(lesson.id) ? '✓ Completed' : 'Mark complete'}
                </button>
              )}
              <div style={{ flex: 1 }} />
              {prevLesson && <Link href={`/courses/${slug}/learn/${prevLesson.id}`} className="lms-nav-btn">← Previous</Link>}
              {nextLesson && (
                <Link href={`/courses/${slug}/learn/${nextLesson.id}`} className="lms-nav-btn primary" onClick={hasAccess ? markComplete : undefined}>
                  Next lesson →
                </Link>
              )}
            </div>
          )}
        </div>
      </main>

      <style>{`
        body:has(.lms-shell) .v-nav    { display: none !important; }
        body:has(.lms-shell) .site-footer { display: none !important; }
        body:has(.lms-shell) .sb-bar  { display: none !important; }
        .lms-shell { display: flex; min-height: 100vh; background: #050609; padding-top: 0; }
        .lms-sidebar { width: 300px; flex-shrink: 0; position: fixed; top: 0; left: 0; bottom: 0; background: rgba(5,6,9,.98); border-right: 1px solid var(--border); display: flex; flex-direction: column; overflow: hidden; z-index: 50; }
        .lms-sidebar-head { padding: 20px 20px 16px; border-bottom: 1px solid var(--border); flex-shrink: 0; }
        .lms-back { font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; color: var(--muted); text-decoration: none; display: block; margin-bottom: 16px; transition: color .15s; }
        .lms-back:hover { color: var(--gold2); }
        .lms-progress-bar { height: 3px; background: var(--border); border-radius: 2px; margin-bottom: 6px; }
        .lms-progress-fill { height: 100%; background: linear-gradient(90deg,var(--gold),var(--gold2)); border-radius: 2px; transition: width .4s; }
        .lms-progress-label { font-size: 9px; color: var(--muted); }
        .lms-curriculum { flex: 1; overflow-y: auto; padding: 12px 0; }
        .lms-sec { margin-bottom: 4px; }
        .lms-sec-title { display: flex; align-items: center; gap: 8px; padding: 10px 20px 6px; font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; text-transform: uppercase; color: var(--muted); }
        .lms-sec-num { color: var(--border2); min-width: 20px; }
        .lms-lessons { padding: 0 8px; }
        .lms-les-item { border-radius: 8px; overflow: hidden; }
        .lms-les-item.active { background: rgba(196,150,58,.08); }
        .lms-les-link { display: flex; align-items: center; gap: 10px; padding: 9px 12px; text-decoration: none; color: var(--muted); font-size: 12px; transition: color .15s; }
        .lms-les-link:not(.locked):hover { color: var(--fg); }
        .lms-les-item.active .lms-les-link { color: var(--gold2); }
        .lms-les-item.done .lms-les-link { color: var(--fg2); }
        .lms-les-link.locked { opacity: .4; cursor: default; }
        .lms-les-icon { font-size: 10px; width: 14px; flex-shrink: 0; text-align: center; }
        .lms-les-item.done .lms-les-icon { color: #4caf50; }
        .lms-les-title { line-height: 1.4; }
        .lms-main { margin-left: 300px; flex: 1; display: flex; flex-direction: column; min-width: 0; }
        .lms-topbar { display: flex; align-items: center; justify-content: space-between; padding: 16px 48px; border-bottom: 1px solid var(--border); flex-shrink: 0; }
        .lms-breadcrumb { display: flex; align-items: center; gap: 10px; }
        .lms-nav-btns { display: flex; gap: 8px; }
        .lms-nav-btn { font-family: var(--MONO); font-size: 10px; letter-spacing: .06em; padding: 8px 16px; border-radius: 8px; border: 1px solid var(--border); color: var(--muted); text-decoration: none; transition: border-color .15s, color .15s; }
        .lms-nav-btn:hover { border-color: var(--gold2); color: var(--gold2); }
        .lms-nav-btn.primary { background: rgba(196,150,58,.1); border-color: rgba(196,150,58,.3); color: var(--gold2); }
        .lms-nav-btn.primary:hover { background: rgba(196,150,58,.18); }
        .lms-content { padding: 48px; max-width: 860px; flex: 1; }
        .lms-lesson-head { margin-bottom: 32px; }
        .lms-type-badge { display: inline-block; font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; padding: 3px 12px; border-radius: 100px; text-transform: uppercase; margin-bottom: 16px; }
        .lms-type-badge.lesson { background: rgba(196,150,58,.08); color: var(--gold2); border: 1px solid rgba(196,150,58,.15); }
        .lms-type-badge.quiz   { background: rgba(99,102,241,.08); color: #818cf8; border: 1px solid rgba(99,102,241,.2); }
        .lms-type-badge.video  { background: rgba(236,72,153,.08); color: #f472b6; border: 1px solid rgba(236,72,153,.2); }
        .lms-lesson-title { font-family: var(--H); font-size: clamp(24px,3.5vw,44px); font-weight: 900; letter-spacing: -.04em; line-height: 1.1; margin: 0; }
        .lms-lesson-body { font-size: 16px; line-height: 1.85; color: #ccc; }
        .lms-lesson-body h2 { font-family:var(--H);font-size:clamp(20px,2.5vw,28px);font-weight:800;letter-spacing:-.03em;margin:48px 0 16px;color:var(--fg); }
        .lms-lesson-body h3 { font-family:var(--H);font-size:18px;font-weight:700;margin:36px 0 12px;color:var(--fg); }
        .lms-lesson-body p { margin-bottom:20px; }
        .lms-lesson-body ul,.lms-lesson-body ol { margin:20px 0 20px 24px; }
        .lms-lesson-body li { margin-bottom:10px; }
        .lms-lesson-body strong { color:var(--fg);font-weight:700; }
        .lms-lesson-body blockquote { border-left:3px solid var(--gold);padding:16px 24px;margin:28px 0;background:var(--glass);border-radius:0 12px 12px 0;font-style:italic; }
        .lms-gate { padding: 48px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 16px; max-width: 400px; }
        .lms-gate h3 { font-family:var(--H);font-size:20px;font-weight:800;margin:0; }
        .lms-gate p { font-size:14px;color:var(--muted);line-height:1.65;margin:0; }
        .lms-empty { padding: 48px 0; color: var(--muted); font-size: 15px; }
        .lms-bottom-nav { display: flex; align-items: center; gap: 12px; margin-top: 48px; padding-top: 32px; border-top: 1px solid var(--border); }
        .lms-complete-btn { font-family:var(--MONO);font-size:10px;letter-spacing:.08em;padding:10px 20px;border-radius:8px;border:1px solid rgba(196,150,58,.3);background:rgba(196,150,58,.08);color:var(--gold2);cursor:pointer;transition:all .15s; }
        .lms-complete-btn.done { border-color:rgba(76,175,80,.3);background:rgba(76,175,80,.08);color:#4caf50;cursor:default; }
        .lms-complete-btn:not(.done):hover { background:rgba(196,150,58,.15); }
        @media(max-width:900px){.lms-sidebar{width:260px}.lms-main{margin-left:260px}}
        @media(max-width:700px){.lms-sidebar{transform:translateX(-100%);transition:transform .25s}.lms-main{margin-left:0}.lms-content{padding:24px 20px}.lms-topbar{padding:12px 20px}}
      `}</style>
    </div>
  )
}
