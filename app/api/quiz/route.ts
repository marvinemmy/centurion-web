import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'

// GET /api/quiz?lessonId=xxx — fetch quiz questions for a lesson
export async function GET(req: NextRequest) {
  const lessonId = req.nextUrl.searchParams.get('lessonId')
  if (!lessonId) return NextResponse.json({ error: 'lessonId required' }, { status: 400 })

  const supabase = await createServiceClient()
  const { data, error } = await supabase
    .from('quiz_questions')
    .select('id, sort_order, question, options, correct_index, explanation')
    .eq('lesson_id', lessonId)
    .order('sort_order')

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ questions: data ?? [] })
}

// POST /api/quiz — submit quiz answers and save result
export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const { lessonId, courseId, answers } = body as {
    lessonId: string
    courseId: string
    answers: number[]  // user's selected option index per question
  }

  if (!lessonId || !courseId || !Array.isArray(answers)) {
    return NextResponse.json({ error: 'lessonId, courseId, answers required' }, { status: 400 })
  }

  const service = await createServiceClient()

  // Fetch the correct answers
  const { data: questions, error: qErr } = await service
    .from('quiz_questions')
    .select('id, correct_index')
    .eq('lesson_id', lessonId)
    .order('sort_order')

  if (qErr || !questions) {
    return NextResponse.json({ error: 'Quiz not found' }, { status: 404 })
  }

  // Score the quiz
  const total   = questions.length
  const score   = questions.reduce((acc, q, i) => acc + (answers[i] === q.correct_index ? 1 : 0), 0)
  const passed  = total > 0 && score / total >= 0.67  // ≥2/3 to pass

  // Save quiz result (upsert — allow re-taking)
  const { error: saveErr } = await service.from('quiz_results').upsert({
    user_id:     user.id,
    lesson_id:   lessonId,
    course_id:   courseId,
    score,
    total,
    passed,
    answers,
    completed_at: new Date().toISOString(),
  }, { onConflict: 'user_id,lesson_id' })

  if (saveErr) console.error('[quiz] save error:', saveErr)

  // If passed: also mark lesson as completed in lesson_progress
  if (passed) {
    interface LessonWithCourse {
      course_id:  string
      section_id: string | null
      course:     { slug: string } | null
    }

    const { data: lesson } = await service
      .from('lessons')
      .select('course_id, section_id, course:courses(slug)')
      .eq('id', lessonId)
      .single() as { data: LessonWithCourse | null; error: unknown }

    if (lesson) {
      const courseSlug = lesson.course?.slug ?? ''
      await service.from('lesson_progress').upsert({
        user_id:     user.id,
        lesson_id:   lessonId,
        course_slug: courseSlug,
        section_id:  lesson.section_id,
        completed:   true,
        completed_at: new Date().toISOString(),
        updated_at:  new Date().toISOString(),
      }, { onConflict: 'user_id,lesson_id' })

      // Update course_progress percent
      const { data: progressData } = await service.rpc('get_course_completion', {
        p_user_id:    user.id,
        p_course_slug: courseSlug,
      })
      if (progressData?.[0]) {
        await service.from('course_progress').upsert({
          user_id:         user.id,
          course_slug:     courseSlug,
          progress_percent: progressData[0].percent,
          completed:       progressData[0].is_complete,
          last_accessed:   new Date().toISOString(),
          updated_at:      new Date().toISOString(),
        }, { onConflict: 'user_id,course_slug' })
      }
    }
  }

  // Build detailed result (include correct answers and explanations)
  const { data: fullQuestions } = await service
    .from('quiz_questions')
    .select('id, correct_index, explanation')
    .eq('lesson_id', lessonId)
    .order('sort_order')

  return NextResponse.json({
    score,
    total,
    passed,
    percent: total > 0 ? Math.round((score / total) * 100) : 0,
    details: (fullQuestions ?? []).map((q, i) => ({
      questionIndex: i,
      userAnswer:    answers[i],
      correctAnswer: q.correct_index,
      isCorrect:     answers[i] === q.correct_index,
      explanation:   q.explanation,
    })),
  })
}
