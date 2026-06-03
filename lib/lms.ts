import { unstable_cache } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createClient as createBaseClient } from '@supabase/supabase-js'

// Columns needed for list/card views — excludes the large `content` HTML field
const COURSE_LIST_COLS = 'id,slug,title,excerpt,category,subcategory,thumbnail_url,wp_id,sort_order,is_published,public_rating,review_count,tags,keywords,difficulty,estimated_hours,students_count,language,created_at,updated_at'

function getBaseClient() {
  return createBaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } }
  )
}

export const getCourseListCached = unstable_cache(
  async (): Promise<Course[]> => {
    const supabase = getBaseClient()
    const { data } = await supabase
      .from('courses')
      .select(COURSE_LIST_COLS)
      .eq('is_published', true)
      .order('sort_order')
    return (data ?? []) as Course[]
  },
  ['course-list-public'],
  { revalidate: 3600, tags: ['courses'] }
)

export const getCourseBySlugCached = unstable_cache(
  async (slug: string): Promise<Course | null> => {
    const supabase = getBaseClient()
    const { data } = await supabase
      .from('courses')
      .select('*, course_sections(*, lessons(*))')
      .eq('slug', slug)
      .eq('is_published', true)
      .single()
    if (!data) return null
    if (data.course_sections) {
      data.course_sections.sort((a: CourseSection, b: CourseSection) => a.sort_order - b.sort_order)
      data.course_sections.forEach((s: CourseSection) => {
        if (s.lessons) s.lessons.sort((a: Lesson, b: Lesson) => a.sort_order - b.sort_order)
      })
    }
    return { ...data, sections: data.course_sections }
  },
  ['course-by-slug'],
  { revalidate: 300, tags: ['courses'] }
)

export interface Course {
  id: string
  slug: string
  title: string
  excerpt: string | null
  content?: string | null   // excluded from list-view queries, present on detail queries
  category: 'marketing' | 'funnels' | 'business' | 'content' | 'mindset'
  thumbnail_url: string | null
  wp_id: number | null
  sort_order: number
  is_published: boolean
  public_rating: number
  review_count: number
  created_at: string
  updated_at: string
  sections?: CourseSection[]
}

export interface CourseSection {
  id: string
  course_id: string
  title: string
  description: string | null
  sort_order: number
  lessons?: Lesson[]
}

export interface Lesson {
  id: string
  section_id: string
  course_id: string
  title: string
  content: string | null
  sort_order: number
  is_preview: boolean
  lesson_type: 'lesson' | 'quiz' | 'video'
  wp_id: number | null
  created_at: string
  updated_at: string
  // Enhanced fields (from 20260603 migration)
  estimated_minutes?: number | null
  video_url?: string | null
  resources?: Array<{ label: string; url: string }> | null
  key_points?: string[] | null
}

export interface QuizQuestion {
  id: string
  lesson_id: string
  course_id: string
  sort_order: number
  question: string
  options: string[]
  correct_index: number
  explanation: string | null
}

export interface BlogPost {
  id: string
  slug: string
  title: string
  excerpt: string | null
  content: string
  category_id: string | null
  thumbnail_url: string | null
  wp_id: number | null
  author_name: string
  is_published: boolean
  published_at: string
  created_at: string
  updated_at: string
  category?: BlogCategory
}

export interface BlogCategory {
  id: string
  slug: string
  name: string
  description: string | null
}

// ── COURSES ──────────────────────────────────────────────────────────────────

export async function getCourseList(category?: string): Promise<Course[]> {
  const supabase = await createClient()
  let q = supabase.from('courses').select(COURSE_LIST_COLS).eq('is_published', true).order('sort_order')
  if (category && category !== 'all') q = q.eq('category', category)
  const { data } = await q
  return data ?? []
}

export async function getCourseBySlug(slug: string): Promise<Course | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('courses')
    .select(`*, course_sections(*, lessons(*))`)
    .eq('slug', slug)
    .eq('is_published', true)
    .single()
  if (!data) return null
  // Sort sections and lessons
  if (data.course_sections) {
    data.course_sections.sort((a: CourseSection, b: CourseSection) => a.sort_order - b.sort_order)
    data.course_sections.forEach((s: CourseSection) => {
      if (s.lessons) s.lessons.sort((a: Lesson, b: Lesson) => a.sort_order - b.sort_order)
    })
  }
  return { ...data, sections: data.course_sections }
}

export async function getLessonById(lessonId: string): Promise<Lesson | null> {
  const supabase = await createClient()
  const { data } = await supabase.from('lessons').select('*').eq('id', lessonId).single()
  return data ?? null
}

export async function getLessonsByCourse(courseId: string): Promise<Lesson[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('lessons')
    .select('*')
    .eq('course_id', courseId)
    .order('sort_order')
  return data ?? []
}

// ── PROGRESS ─────────────────────────────────────────────────────────────────

export async function getUserProgress(userId: string, lessonIds: string[]): Promise<Set<string>> {
  if (lessonIds.length === 0) return new Set()
  const supabase = await createClient()
  const { data } = await supabase
    .from('lesson_progress')
    .select('lesson_id')
    .eq('user_id', userId)
    .in('lesson_id', lessonIds)
  return new Set((data ?? []).map((r: { lesson_id: string }) => r.lesson_id))
}

export async function getQuizQuestions(lessonId: string): Promise<QuizQuestion[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('quiz_questions')
    .select('*')
    .eq('lesson_id', lessonId)
    .order('sort_order')
  return data ?? []
}

export async function getLessonWithQuiz(lessonId: string): Promise<Lesson | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('lessons')
    .select('*, quiz_questions(*)')
    .eq('id', lessonId)
    .single()
  if (!data) return null
  if (data.quiz_questions) {
    data.quiz_questions.sort((a: QuizQuestion, b: QuizQuestion) => a.sort_order - b.sort_order)
  }
  return { ...data, quiz_questions: data.quiz_questions }
}

export async function getUserLessonProgress(
  userId: string,
  courseSlug: string
): Promise<{ completedIds: Set<string>; totalCount: number; percent: number }> {
  const supabase = await createClient()
  const [progressRes, countRes] = await Promise.all([
    supabase
      .from('lesson_progress')
      .select('lesson_id')
      .eq('user_id', userId)
      .eq('course_slug', courseSlug)
      .eq('completed', true),
    supabase
      .from('lessons')
      .select('id, course_id!inner(slug)', { count: 'exact', head: true })
      .eq('course_id.slug', courseSlug),
  ])
  const completedIds = new Set((progressRes.data ?? []).map((r: { lesson_id: string }) => r.lesson_id))
  const totalCount   = countRes.count ?? 0
  const percent      = totalCount > 0 ? Math.round((completedIds.size / totalCount) * 100) : 0
  return { completedIds, totalCount, percent }
}

export async function getLearningStreak(userId: string) {
  const supabase = await createClient()
  const { data } = await supabase
    .from('learning_streaks')
    .select('*')
    .eq('user_id', userId)
    .single()
  return data ?? null
}

export async function markLessonComplete(
  userId: string,
  lessonId: string,
  courseSlug: string,
  sectionId?: string,
  timeSpentSeconds = 0
): Promise<void> {
  const supabase = await createClient()
  await supabase.from('lesson_progress').upsert({
    user_id:     userId,
    lesson_id:   lessonId,
    course_slug: courseSlug,
    section_id:  sectionId ?? null,
    completed:   true,
    completed_at: new Date().toISOString(),
    time_spent_s: timeSpentSeconds,
    updated_at:  new Date().toISOString(),
  }, { onConflict: 'user_id,lesson_id' })
}

export async function saveQuizResult(params: {
  userId: string
  lessonId: string
  courseId: string
  score: number
  total: number
  answers: number[]
}): Promise<void> {
  const supabase = await createClient()
  await supabase.from('quiz_results').upsert({
    user_id:     params.userId,
    lesson_id:   params.lessonId,
    course_id:   params.courseId,
    score:       params.score,
    total:       params.total,
    passed:      params.score / params.total >= 0.67,
    answers:     params.answers,
    completed_at: new Date().toISOString(),
  }, { onConflict: 'user_id,lesson_id' })
}

// ── BLOG ─────────────────────────────────────────────────────────────────────

export async function getBlogList(page = 1, perPage = 12, categorySlug?: string): Promise<BlogPost[]> {
  const supabase = await createClient()
  const from = (page - 1) * perPage

  if (categorySlug) {
    const { data: cat } = await supabase
      .from('blog_categories')
      .select('id')
      .eq('slug', categorySlug)
      .single()
    if (!cat) return []
    const { data } = await supabase
      .from('blog_posts')
      .select('*, category:blog_categories(*)')
      .eq('is_published', true)
      .eq('category_id', cat.id)
      .order('published_at', { ascending: false })
      .range(from, from + perPage - 1)
    return data ?? []
  }

  const { data } = await supabase
    .from('blog_posts')
    .select('*, category:blog_categories(*)')
    .eq('is_published', true)
    .order('published_at', { ascending: false })
    .range(from, from + perPage - 1)
  return data ?? []
}

export async function getBlogPost(slug: string): Promise<BlogPost | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('blog_posts')
    .select('*, category:blog_categories(*)')
    .eq('slug', slug)
    .eq('is_published', true)
    .single()
  return data ?? null
}

export async function getBlogCategories(): Promise<BlogCategory[]> {
  const supabase = await createClient()
  const { data } = await supabase.from('blog_categories').select('id,slug,name,description').order('name')
  return data ?? []
}

// ── ADMIN DATA ACCESS (service role) ─────────────────────────────────────────

export async function adminGetCourses(): Promise<Course[]> {
  const supabase = await createClient()
  const { data } = await supabase.from('courses').select(COURSE_LIST_COLS).order('sort_order')
  return data ?? []
}

export async function adminGetCourseFull(id: string): Promise<Course | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('courses')
    .select(`*, course_sections(*, lessons(*))`)
    .eq('id', id)
    .single()
  if (!data) return null
  if (data.course_sections) {
    data.course_sections.sort((a: CourseSection, b: CourseSection) => a.sort_order - b.sort_order)
    data.course_sections.forEach((s: CourseSection) => {
      if (s.lessons) s.lessons.sort((a: Lesson, b: Lesson) => a.sort_order - b.sort_order)
    })
  }
  return { ...data, sections: data.course_sections }
}

export async function adminGetBlogPosts(): Promise<BlogPost[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('blog_posts')
    .select('*, category:blog_categories(*)')
    .order('published_at', { ascending: false })
  return data ?? []
}
