import { notFound, redirect } from 'next/navigation'
import { getCourseBySlug, getLessonById } from '@/lib/lms'
import { createClient } from '@/lib/supabase/server'
import LessonPlayerClient from './LessonPlayerClient'

export default async function LessonPlayerPage({ params }: { params: Promise<{ slug: string; lessonId: string }> }) {
  const { slug, lessonId } = await params
  const [course, lesson, supabase] = await Promise.all([
    getCourseBySlug(slug).catch(() => null),
    getLessonById(lessonId).catch(() => null),
    createClient(),
  ])
  if (!course || !lesson) notFound()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect(`/login?redirect=/courses/${slug}/learn/${lessonId}`)

  const { data: profile } = await supabase.from('profiles').select('plan').eq('id', user.id).single()
  const plan = profile?.plan ?? 'free'
  const access = plan === 'monthly' || plan === 'lifetime' || plan === 'elite' || plan === 'pro'

  if (!access && !lesson.is_preview) {
    redirect(`/courses/${slug}`)
  }

  let completedIds: string[] = []
  if (access) {
    const { data: prog } = await supabase
      .from('lesson_progress')
      .select('lesson_id')
      .eq('user_id', user.id)
    completedIds = (prog ?? []).map((r: { lesson_id: string }) => r.lesson_id)
  }

  return (
    <LessonPlayerClient
      course={course}
      lesson={lesson}
      completedIds={completedIds}
      hasAccess={access}
      slug={slug}
    />
  )
}
