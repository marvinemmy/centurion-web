import type { MetadataRoute } from 'next'
import { getBlogList } from '@/lib/lms'
import { getAllPodcastSeries } from '@/lib/podcasts'

const BASE = 'https://marcusvance.com'

const STATIC_PAGES: MetadataRoute.Sitemap = [
  { url: `${BASE}/`,             lastModified: new Date(), changeFrequency: 'weekly',  priority: 1.0 },
  { url: `${BASE}/about`,        lastModified: new Date(), changeFrequency: 'monthly', priority: 0.7 },
  { url: `${BASE}/blog`,         lastModified: new Date(), changeFrequency: 'daily',   priority: 0.9 },
  { url: `${BASE}/pricing`,      lastModified: new Date(), changeFrequency: 'monthly', priority: 0.9 },
  { url: `${BASE}/download`,     lastModified: new Date(), changeFrequency: 'weekly',  priority: 0.8 },
  { url: `${BASE}/intelligence`,  lastModified: new Date(), changeFrequency: 'monthly', priority: 0.7 },
  { url: `${BASE}/podcasts`,     lastModified: new Date(), changeFrequency: 'daily',   priority: 0.8 },
  { url: `${BASE}/affiliate`,     lastModified: new Date(), changeFrequency: 'monthly', priority: 0.7 },
  { url: `${BASE}/network`,      lastModified: new Date(), changeFrequency: 'weekly',  priority: 0.8 },
  { url: `${BASE}/privacy`,      lastModified: new Date(), changeFrequency: 'yearly',  priority: 0.2 },
  { url: `${BASE}/terms`,        lastModified: new Date(), changeFrequency: 'yearly',  priority: 0.2 },
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, series] = await Promise.all([
    getBlogList(1, 200).catch(() => []),
    getAllPodcastSeries().catch(() => []),
  ])

  const blogUrls: MetadataRoute.Sitemap = posts.map(p => ({
    url:             `${BASE}/blog/${p.slug}`,
    lastModified:    p.updated_at ? new Date(p.updated_at) : new Date(p.published_at),
    changeFrequency: 'monthly' as const,
    priority:        0.7,
  }))

  // Link to first episode of each series (episode slugs like "entrepreneurship-ep01")
  const podcastUrls: MetadataRoute.Sitemap = series
    .filter(s => s.episodes.length > 0)
    .map(s => ({
      url:             `${BASE}/podcasts/${s.episodes[0].slug}`,
      lastModified:    new Date(),
      changeFrequency: 'weekly' as const,
      priority:        0.6,
    }))

  return [...STATIC_PAGES, ...blogUrls, ...podcastUrls]
}
