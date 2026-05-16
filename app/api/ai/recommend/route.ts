import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { createClient } from '@/lib/supabase/server'
import { getCourseList } from '@/lib/lms'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { query } = await req.json()
    if (!query || typeof query !== 'string' || query.length > 500) {
      return NextResponse.json({ error: 'Invalid query' }, { status: 400 })
    }

    const courses = await getCourseList()
    const catalogue = courses.map(c => ({
      slug: c.slug,
      title: c.title,
      category: c.category,
      excerpt: (c.excerpt ?? '').slice(0, 120),
    }))

    const message = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 512,
      system: `You are a course advisor for Marcus Vance, an online education platform with courses in: marketing, funnels, business, content creation, and mindset.
Given a user's learning goal, recommend the 3-5 most relevant courses from the provided catalogue.
Respond ONLY with valid JSON in this exact format:
{"recommendations": [{"slug": "...", "reason": "One sentence why this course fits"}]}
No markdown, no explanation outside JSON.`,
      messages: [{
        role: 'user',
        content: `User goal: "${query}"\n\nCatalogue:\n${JSON.stringify(catalogue, null, 2)}`,
      }],
    })

    const raw = message.content[0].type === 'text' ? message.content[0].text : ''
    const parsed = JSON.parse(raw)

    const enriched = parsed.recommendations.map((rec: { slug: string; reason: string }) => {
      const course = courses.find(c => c.slug === rec.slug)
      return course ? { ...rec, title: course.title, category: course.category } : null
    }).filter(Boolean)

    return NextResponse.json({ recommendations: enriched })
  } catch (err) {
    console.error('AI recommend error:', err)
    return NextResponse.json({ error: 'Recommendation service unavailable' }, { status: 503 })
  }
}
