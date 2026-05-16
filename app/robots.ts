import type { MetadataRoute } from 'next'

const SITE = 'https://marcusvance.com'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // Verified search engines — full public crawl
      {
        userAgent: ['Googlebot', 'Bingbot', 'Slurp', 'DuckDuckBot'],
        allow:     '/',
        disallow:  ['/api/', '/admin/', '/dashboard/', '/trap/', '/checkout/', '/login'],
      },
      // AI-powered search engines — allow discovery (Perplexity, ChatGPT search, Google AI Overviews)
      {
        userAgent: ['GPTBot', 'ChatGPT-User', 'PerplexityBot', 'YouBot', 'Google-Extended'],
        allow:     '/',
        disallow:  ['/api/', '/admin/', '/dashboard/', '/trap/', '/checkout/'],
      },
      // Pure data scrapers / training crawlers — blocked
      {
        userAgent: ['CCBot', 'ClaudeBot', 'anthropic-ai', 'Omgilibot', 'Bytespider', 'Diffbot', 'img2dataset'],
        disallow:  '/',
      },
      // All other crawlers — public pages only
      {
        userAgent: '*',
        allow:     '/',
        disallow:  ['/api/', '/admin/', '/dashboard/', '/trap/', '/checkout/', '/login'],
      },
    ],
    sitemap: `${SITE}/sitemap.xml`,
    host:    SITE,
  }
}
