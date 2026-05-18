import { unstable_cache } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createClient as createBaseClient } from '@supabase/supabase-js'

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
      .select('*')
      .eq('is_published', true)
      .order('sort_order')
    return (data ?? []) as Course[]
  },
  ['course-list-public'],
  { revalidate: 3600, tags: ['courses'] }
)

export interface Course {
  id: string
  slug: string
  title: string
  excerpt: string | null
  content: string | null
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
  let q = supabase.from('courses').select('*').eq('is_published', true).order('sort_order')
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

export async function getUserProgress(userId: string, courseId: string): Promise<Set<string>> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('lesson_progress')
    .select('lesson_id')
    .eq('user_id', userId)
    .in('lesson_id', (await getLessonsByCourse(courseId)).map(l => l.id))
  return new Set((data ?? []).map((r: { lesson_id: string }) => r.lesson_id))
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
  const { data } = await supabase.from('blog_categories').select('*').order('name')
  return data ?? []
}

// ── ADMIN DATA ACCESS (service role) ─────────────────────────────────────────

export async function adminGetCourses(): Promise<Course[]> {
  const supabase = await createClient()
  const { data } = await supabase.from('courses').select('*').order('sort_order')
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
