import Anthropic from '@anthropic-ai/sdk'
import { createClient as createBaseClient } from '@supabase/supabase-js'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! })

function getServiceClient() {
  return createBaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  )
}

interface ReviewRow {
  id: string
  rating: number
  review: string | null
  created_at: string
}

interface PatternResult {
  topic: string
  reviewIds: string[]
  count: number
}

// ── Triggered after a review with text is submitted ───────────────────────────
export async function analyzeComplaintsForCourse(courseSlug: string): Promise<void> {
  const supabase = getServiceClient()

  // Fetch all text reviews for this course
  const { data: reviews } = await supabase
    .from('course_ratings')
    .select('id, rating, review, created_at')
    .eq('course_slug', courseSlug)
    .not('review', 'is', null)
    .order('created_at', { ascending: false })
    .limit(100)

  if (!reviews || reviews.length < 2) return // Not enough data

  const reviewTexts = (reviews as ReviewRow[])
    .filter(r => r.review && r.review.trim().length > 10)

  if (reviewTexts.length < 2) return

  const formatted = reviewTexts.map((r, i) =>
    `[Review ${i + 1} | id:${r.id} | stars:${r.rating}]\n${r.review}`
  ).join('\n\n---\n\n')

  // Ask Claude to identify recurring complaint topics
  const response = await anthropic.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 1024,
    system: `You are a course quality analyst. Analyze student reviews and identify RECURRING complaint topics.
A topic is recurring if 3 or more reviews mention the same issue (explicitly or implicitly).
Be precise about the specific issue (e.g. "audio too low in module 2" not just "audio issues").
Only flag genuine complaints — not praise or suggestions.
Respond with a JSON array of objects: { "topic": string, "review_ids": string[], "count": number }
If no recurring complaints exist, respond with an empty array: []`,
    messages: [
      {
        role: 'user',
        content: `Course slug: ${courseSlug}\n\nReviews to analyze:\n\n${formatted}`,
      },
    ],
  })

  const text = response.content[0].type === 'text' ? response.content[0].text : ''
  let patterns: PatternResult[] = []

  try {
    const match = text.match(/\[[\s\S]*\]/)
    if (match) patterns = JSON.parse(match[0])
  } catch {
    return // Malformed JSON — skip silently
  }

  // Only process patterns that hit the threshold (3+)
  const triggered = patterns.filter(p => p.count >= 3)
  if (triggered.length === 0) return

  // Fetch all existing patterns for this course in one query instead of N queries
  const { data: existingPatterns } = await supabase
    .from('complaint_patterns')
    .select('id, topic, occurrence_count')
    .eq('course_slug', courseSlug)
    .in('topic', triggered.map(p => p.topic))
    .neq('status', 'resolved')

  const existingMap = new Map((existingPatterns ?? []).map(e => [e.topic, e]))

  const toInsert: typeof triggered = []
  const toUpdate: { id: string; count: number; reviewIds: string[] }[] = []

  for (const pattern of triggered) {
    const existing = existingMap.get(pattern.topic)
    if (existing) {
      if (pattern.count > existing.occurrence_count) {
        toUpdate.push({ id: existing.id, count: pattern.count, reviewIds: pattern.reviewIds })
      }
    } else {
      toInsert.push(pattern)
    }
  }

  const now = new Date().toISOString()

  // Batch insert new patterns + batch update changed patterns in parallel
  const [insertedResult] = await Promise.all([
    toInsert.length > 0
      ? supabase
          .from('complaint_patterns')
          .insert(toInsert.map(p => ({
            course_slug: courseSlug,
            topic: p.topic,
            occurrence_count: p.count,
            review_ids: p.reviewIds,
            status: 'investigating',
          })))
          .select('id, topic')
      : Promise.resolve({ data: [] as { id: string; topic: string }[], error: null }),
    ...toUpdate.map(u =>
      supabase.from('complaint_patterns').update({
        occurrence_count: u.count,
        review_ids: u.reviewIds,
        updated_at: now,
      }).eq('id', u.id)
    ),
  ])

  // Fire correction cells only for newly inserted patterns
  for (const row of (insertedResult.data ?? [])) {
    await triggerCorrectionCell(courseSlug, row.id, row.topic, reviewTexts)
  }
}

// ── Calls the content-correction-agent edge function ─────────────────────────
async function triggerCorrectionCell(
  courseSlug: string,
  patternId: string,
  topic: string,
  reviews: ReviewRow[]
): Promise<void> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const serviceKey  = process.env.SUPABASE_SERVICE_ROLE_KEY!

  const relevantReviews = reviews
    .filter(r => r.review && r.review.toLowerCase().includes(topic.split(' ')[0].toLowerCase()))
    .map(r => r.review)
    .slice(0, 10)

  // Non-blocking — we don't await the response
  fetch(`${supabaseUrl}/functions/v1/content-correction-agent`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${serviceKey}`,
    },
    body: JSON.stringify({ courseSlug, patternId, topic, reviews: relevantReviews }),
  }).catch(() => {}) // intentionally fire-and-forget
}
