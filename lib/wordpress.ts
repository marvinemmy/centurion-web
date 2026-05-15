const WP_ROOT = 'https://orchid-cassowary-140406.hostingersite.com/wp-json'
const WP_API = `${WP_ROOT}/wp/v2`

export interface WPPost {
  id: number
  slug: string
  title: { rendered: string }
  excerpt: { rendered: string }
  content: { rendered: string }
  date: string
  featured_media: number
  _embedded?: {
    'wp:featuredmedia'?: Array<{ source_url: string; alt_text: string }>
    'wp:term'?: Array<Array<{ id: number; name: string; slug: string }>>
  }
  yoast_head_json?: { og_image?: Array<{ url: string }> }
}

export interface WPCourse {
  id: number
  slug: string
  title: { rendered: string }
  excerpt: { rendered: string }
  content: { rendered: string }
  featured_media: number
  meta?: Record<string, unknown>
  _embedded?: {
    'wp:featuredmedia'?: Array<{ source_url: string; alt_text: string }>
    'wp:term'?: Array<Array<{ id: number; name: string; slug: string }>>
  }
}

export interface WPCategory {
  id: number
  name: string
  slug: string
  count: number
  description: string
}

async function fetchWP<T>(endpoint: string, params: Record<string, string | number> = {}): Promise<T> {
  const url = new URL(`${WP_API}${endpoint}`)
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, String(v)))
  const res = await fetch(url.toString(), {
    next: { revalidate: 3600 },
    headers: { 'Accept': 'application/json' },
    cache: 'force-cache',
  })
  if (!res.ok) throw new Error(`WP API error ${res.status}: ${endpoint}`)
  return res.json()
}

export async function getPosts(page = 1, perPage = 12): Promise<WPPost[]> {
  return fetchWP<WPPost[]>('/posts', { page, per_page: perPage, _embed: 1 })
}

export async function getPost(slug: string): Promise<WPPost | null> {
  const posts = await fetchWP<WPPost[]>('/posts', { slug, _embed: 1 })
  return posts[0] ?? null
}

export async function getCourses(perPage = 100): Promise<WPCourse[]> {
  return fetchWP<WPCourse[]>('/lp_course', { per_page: perPage, _embed: 1 })
}

export async function getCourse(slug: string): Promise<WPCourse | null> {
  const courses = await fetchWP<WPCourse[]>('/lp_course', { slug, _embed: 1 })
  return courses[0] ?? null
}

export async function getCourseCategories(): Promise<WPCategory[]> {
  return fetchWP<WPCategory[]>('/lp_course_category', { per_page: 100 })
}

export async function getPostCategories(): Promise<WPCategory[]> {
  return fetchWP<WPCategory[]>('/categories', { per_page: 100 })
}

export function getCourseImageUrl(courseId: number): string {
  return `https://orchid-cassowary-140406.hostingersite.com/wp-content/uploads/2026/05/mv-visual-${courseId}.png`
}

export function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, '').replace(/&[^;]+;/g, ' ').trim()
}

export function categorizeCourseName(title: string): string {
  const t = title.toLowerCase()
  if (t.includes('market') || t.includes('ads') || t.includes('seo') || t.includes('email') || t.includes('brand') || t.includes('social')) return 'marketing'
  if (t.includes('funnel') || t.includes('landing') || t.includes('convert') || t.includes('sales page') || t.includes('opt-in') || t.includes('lead')) return 'funnels'
  if (t.includes('mindset') || t.includes('productiv') || t.includes('focus') || t.includes('habit') || t.includes('success') || t.includes('mental')) return 'mindset'
  if (t.includes('content') || t.includes('copy') || t.includes('writ') || t.includes('video') || t.includes('podcast') || t.includes('story')) return 'content'
  return 'business'
}
