import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { lessonId } = await req.json()
  if (!lessonId) return NextResponse.json({ error: 'Missing lessonId' }, { status: 400 })

  await supabase.from('lesson_progress').upsert(
    { user_id: user.id, lesson_id: lessonId, completed_at: new Date().toISOString() },
    { onConflict: 'user_id,lesson_id' }
  )

  // Auto-create enrollment so the course appears in the dashboard
  const { data: lesson } = await supabase
    .from('lessons')
    .select('course_id')
    .eq('id', lessonId)
    .single()

  if (lesson?.course_id) {
    const { data: course } = await supabase
      .from('courses')
      .select('slug, title')
      .eq('id', lesson.course_id)
      .single()

    if (course) {
      await supabase.from('enrollments').upsert(
        { user_id: user.id, course_slug: course.slug, course_title: course.title, granted_by: 'subscription' },
        { onConflict: 'user_id,course_slug' }
      )
    }
  }

  return NextResponse.json({ ok: true })
}

export async function DELETE(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { lessonId } = await req.json()
  await supabase.from('lesson_progress').delete().eq('user_id', user.id).eq('lesson_id', lessonId)

  return NextResponse.json({ ok: true })
}
