// Supabase Storage base URL — all images live here
// Bucket `assets` is public; path structure: assets/images/* and assets/courses/*
const BASE = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/assets`

export const STORAGE_URL = BASE

export const IMG = {
  // Static site images
  stmtVisual:     `${BASE}/images/stmt-visual.jpg`,
  marcusProfile:  `${BASE}/images/marcus-profile.png`,
  marcusOfficial: `${BASE}/images/marcus-official.png`,
  marcusVideo:    `${BASE}/images/marcus-video.png`,
  podcastCover:   `${BASE}/images/podcast-cover.png`,
  podcastCover2:  `${BASE}/images/podcast-cover-2.png`,
  audioPodcast:   `${BASE}/images/audio-podcast.png`,
  checklist:      `${BASE}/images/checklist.png`,

  // Blog fallback images (used when article has no thumbnail)
  blogFallbacks: [
    `${BASE}/images/blog-01.jpg`,
    `${BASE}/images/blog-02.jpg`,
    `${BASE}/images/blog-03.jpg`,
  ],

  // Category images (used on blog listing)
  catImages: {
    marketing: `${BASE}/images/cat-marketing.jpg`,
    funnels:   `${BASE}/images/cat-funnels.jpg`,
    business:  `${BASE}/images/cat-business.jpg`,
    content:   `${BASE}/images/cat-content.jpg`,
    mindset:   `${BASE}/images/cat-mindset.jpg`,
  },
}

/** Returns the Supabase Storage URL for a course thumbnail given its slug */
export function courseThumbUrl(slug: string): string {
  return `${BASE}/courses/${slug}.png`
}
