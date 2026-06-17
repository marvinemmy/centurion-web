import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// ---------------------------------------------------------------------------
// In-memory rate limiter: max 60 requests per user per minute.
// Resets on server restart — acceptable as a first line of defence.
// ---------------------------------------------------------------------------
interface RateEntry { count: number; resetAt: number }
const rateLimitMap = new Map<string, RateEntry>()
const RATE_LIMIT_MAX = 60
const RATE_LIMIT_WINDOW_MS = 60_000 // 1 minute

function checkRateLimit(userId: string): { allowed: boolean; retryAfterMs: number } {
  const now  = Date.now()
  const entry = rateLimitMap.get(userId)

  if (!entry || now >= entry.resetAt) {
    // New window
    rateLimitMap.set(userId, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS })
    return { allowed: true, retryAfterMs: 0 }
  }

  if (entry.count >= RATE_LIMIT_MAX) {
    return { allowed: false, retryAfterMs: entry.resetAt - now }
  }

  entry.count++
  return { allowed: true, retryAfterMs: 0 }
}

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Rate limit check
  const { allowed, retryAfterMs } = checkRateLimit(user.id)
  if (!allowed) {
    return NextResponse.json(
      { error: 'Too Many Requests' },
      {
        status: 429,
        headers: {
          'Retry-After': String(Math.ceil(retryAfterMs / 1000)),
          'X-RateLimit-Limit': String(RATE_LIMIT_MAX),
        },
      }
    )
  }

  const body = await req.json()
  const { lessonId } = body as { lessonId: string }
  if (!lessonId) return NextResponse.json({ error: 'Missing lessonId' }, { status: 400 })

  // Verify user has an active paid plan before writing progress
  const { data: profile } = await supabase.from('profiles').select('plan').eq('id', user.id).single()
  const plan = profile?.plan ?? 'free'
  const hasPaidAccess = plan === 'monthly' || plan === 'lifetime' || plan === 'elite' || plan === 'pro'
  if (!hasPaidAccess) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  // Parse optional body fields
  const { sectionId, timeSpentSeconds, timeSpentS } = body as { lessonId: string; sectionId?: string; timeSpentSeconds?: number; timeSpentS?: number }

  // 1. Get lesson → course info first (needed for course_slug which is NOT NULL)
  const { data: lesson } = await supabase
    .from('lessons')
    .select('course_id, section_id')
    .eq('id', lessonId)
    .single()

  if (!lesson?.course_id) return NextResponse.json({ ok: true })

  const { data: course } = await supabase
    .from('courses')
    .select('id, slug, title')
    .eq('id', lesson.course_id)
    .single()

  if (!course) return NextResponse.json({ ok: true })

  // 2. Save lesson completion (enhanced with section + time tracking)
  await supabase.from('lesson_progress').upsert(
    {
      user_id:     user.id,
      lesson_id:   lessonId,
      course_slug: course.slug,
      section_id:  sectionId ?? lesson.section_id ?? null,
      completed:   true,
      completed_at: new Date().toISOString(),
      time_spent_s: timeSpentS ?? timeSpentSeconds ?? 0,
      updated_at:  new Date().toISOString(),
    },
    { onConflict: 'user_id,lesson_id' }
  )

  // 3. Count total lessons and completed lessons for this course
  const [{ count: totalLessons }, { count: completedLessons }] = await Promise.all([
    supabase
      .from('lessons')
      .select('id', { count: 'exact', head: true })
      .eq('course_id', course.id),
    supabase
      .from('lesson_progress')
      .select('lesson_id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .in(
        'lesson_id',
        await supabase
          .from('lessons')
          .select('id')
          .eq('course_id', course.id)
          .then(r => (r.data ?? []).map((l: { id: string }) => l.id))
      ),
  ])

  const total     = totalLessons ?? 0
  const done      = completedLessons ?? 0
  const pct       = total > 0 ? Math.round((done / total) * 100) : 0
  const completed = pct >= 100

  // 4. Upsert course_progress
  await supabase.from('course_progress').upsert(
    {
      user_id:          user.id,
      course_slug:      course.slug,
      progress_percent: pct,
      completed,
      updated_at:       new Date().toISOString(),
    },
    { onConflict: 'user_id,course_slug' }
  )

  // 5. Auto-create enrollment
  await supabase.from('enrollments').upsert(
    { user_id: user.id, course_slug: course.slug, course_title: course.title, granted_by: 'subscription' },
    { onConflict: 'user_id,course_slug' }
  )

  return NextResponse.json({ ok: true, progress: pct, completed })
}

export async function DELETE(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { lessonId } = await req.json()
  if (!lessonId) return NextResponse.json({ error: 'Missing lessonId' }, { status: 400 })

  await supabase.from('lesson_progress').delete().eq('user_id', user.id).eq('lesson_id', lessonId)

  return NextResponse.json({ ok: true })
}
