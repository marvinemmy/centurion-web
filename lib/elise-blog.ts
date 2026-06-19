import type { BlogPost } from '@/lib/lms'

const ELISE_API = process.env.ELISE_API_URL ?? 'https://marcus-vance-api.onrender.com'

interface EliseArticle {
  id: string
  slug: string
  title: string
  excerpt: string | null
  category: string
  thumbnail_url: string | null
  thumbnail_icon: string | null
  thumbnail_color: string | null
  thumbnail_bg: string | null
  published_at: string
}

function toMvBlogPost(a: EliseArticle): BlogPost {
  return {
    id:           a.id,
    slug:         a.slug,
    title:        a.title,
    excerpt:      a.excerpt,
    content:      '',
    thumbnail_url: a.thumbnail_url,
    published_at: a.published_at,
    wp_id:        null,
    category_id:  null,
    author_name:  'Marcus Intelligence',
    is_published: true,
    created_at:   a.published_at,
    updated_at:   a.published_at,
    category: a.category
      ? { id: a.category, slug: a.category.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name: a.category, description: null }
      : undefined,
  }
}

export async function getEliseBlogPosts(page = 1, perPage = 20, category = ''): Promise<BlogPost[]> {
  try {
    const params = new URLSearchParams({ page: String(page), per_page: String(perPage) })
    if (category) params.set('category', category)
    const res = await fetch(`${ELISE_API}/public/articles?${params}`, {
      next: { revalidate: 3600 },
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) return []
    const { articles } = await res.json() as { articles: EliseArticle[] }
    return (articles ?? []).map(toMvBlogPost)
  } catch {
    return []
  }
}
