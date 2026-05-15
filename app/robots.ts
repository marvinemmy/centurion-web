import type { MetadataRoute } from 'next'

const SITE = 'https://marcusvance.com'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // Verified search engines — full public crawl
      {
        userAgent: ['Googlebot', 'Bingbot', 'Slurp', 'DuckDuckBot'],
        allow:     '/',
        disallow:  ['/api/', '/admin/', '/dashboard/', '/trap/', '/checkout/', '/login', '/register'],
      },
      // AI content scrapers — blocked entirely
      {
        userAgent: [
          'GPTBot', 'ChatGPT-User', 'ClaudeBot', 'anthropic-ai',
          'CCBot', 'Google-Extended', 'Omgilibot', 'Bytespider',
          'PerplexityBot', 'YouBot', 'Diffbot', 'img2dataset',
        ],
        disallow: '/',
      },
      // All other crawlers — public pages only
      {
        userAgent: '*',
        allow:     '/',
        disallow:  ['/api/', '/admin/', '/dashboard/', '/trap/', '/checkout/', '/login', '/register'],
      },
    ],
    sitemap: `${SITE}/sitemap.xml`,
    host:    SITE,
  }
}
