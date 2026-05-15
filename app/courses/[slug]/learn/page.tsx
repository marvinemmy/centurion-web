import { redirect } from 'next/navigation'
import { getCourseBySlug } from '@/lib/lms'

export default async function LearnRedirect({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const course = await getCourseBySlug(slug).catch(() => null)
  const firstLesson = course?.sections?.[0]?.lessons?.[0]
  if (firstLesson) redirect(`/courses/${slug}/learn/${firstLesson.id}`)
  redirect(`/courses/${slug}`)
}
