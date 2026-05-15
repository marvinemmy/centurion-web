import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { createClient } from '@/lib/supabase/server'
import { getCourseList } from '@/lib/lms'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const [enrollRes, progressRes, profileRes, allCourses] = await Promise.all([
      supabase.from('enrollments').select('course_slug').eq('user_id', user.id),
      supabase.from('lesson_progress').select('lesson_id').eq('user_id', user.id),
      supabase.from('profiles').select('plan').eq('id', user.id).single(),
      getCourseList(),
    ])

    const enrolledSlugs = (enrollRes.data || []).map((e: { course_slug: string }) => e.course_slug)
    const lessonsCompleted = progressRes.data?.length || 0
    const plan = profileRes.data?.plan || 'free'

    const enrolledCourses = allCourses.filter(c => enrolledSlugs.includes(c.slug)).map(c => ({
      slug: c.slug,
      title: c.title,
      category: c.category,
    }))
    const availableCourses = allCourses.filter(c => !enrolledSlugs.includes(c.slug)).map(c => ({
      slug: c.slug,
      title: c.title,
      category: c.category,
    }))

    const prompt = `A student has:
- Plan: ${plan}
- Enrolled in ${enrolledCourses.length} courses: ${JSON.stringify(enrolledCourses)}
- Completed ${lessonsCompleted} lessons so far

Available courses not yet enrolled: ${JSON.stringify(availableCourses.slice(0, 30))}

Suggest the 3 best next courses to take and one motivational insight about their progress.
Respond ONLY with valid JSON:
{
  "next_courses": [{"slug": "...", "title": "...", "reason": "one sentence why"}],
  "insight": "one short motivational sentence about their progress"
}`

    const message = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 400,
      messages: [{ role: 'user', content: prompt }],
    })

    const raw = message.content[0].type === 'text' ? message.content[0].text : '{}'
    const parsed = JSON.parse(raw)

    return NextResponse.json(parsed, {
      headers: { 'Cache-Control': 'private, max-age=3600' },
    })
  } catch (err) {
    console.error('AI learning path error:', err)
    return NextResponse.json({ error: 'Service unavailable' }, { status: 503 })
  }
}
