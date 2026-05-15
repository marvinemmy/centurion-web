import type { MetadataRoute } from 'next'
import { getCourses, getPosts } from '@/lib/wordpress'

const BASE = 'https://marcusvance.com'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [courses, posts] = await Promise.all([
    getCourses(200).catch(() => []),
    getPosts(1, 100).catch(() => []),
  ])

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: BASE,               lastModified: new Date(), changeFrequency: 'weekly',  priority: 1.0 },
    { url: `${BASE}/courses`,  lastModified: new Date(), changeFrequency: 'daily',   priority: 0.9 },
    { url: `${BASE}/pricing`,  lastModified: new Date(), changeFrequency: 'monthly', priority: 0.9 },
    { url: `${BASE}/blog`,     lastModified: new Date(), changeFrequency: 'daily',   priority: 0.8 },
    { url: `${BASE}/podcasts`, lastModified: new Date(), changeFrequency: 'weekly',  priority: 0.7 },
    { url: `${BASE}/contact`,  lastModified: new Date(), changeFrequency: 'yearly',  priority: 0.5 },
  ]

  const courseRoutes: MetadataRoute.Sitemap = courses.map(c => ({
    url:             `${BASE}/courses/${c.slug}`,
    lastModified:    new Date(),
    changeFrequency: 'monthly' as const,
    priority:        0.8,
  }))

  const postRoutes: MetadataRoute.Sitemap = posts.map(p => ({
    url:             `${BASE}/blog/${p.slug}`,
    lastModified:    new Date(p.date),
    changeFrequency: 'monthly' as const,
    priority:        0.7,
  }))

  return [...staticRoutes, ...courseRoutes, ...postRoutes]
}
