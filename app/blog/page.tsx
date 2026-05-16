import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import RevealSection from '@/components/RevealSection'
import { getBlogList, getBlogCategories } from '@/lib/lms'
import type { BlogPost, BlogCategory } from '@/lib/lms'
import { getPosts, stripHtml } from '@/lib/wordpress'

export const metadata: Metadata = {
  title: 'Blog — Strategies & Business Insights',
  description: 'Premium articles on digital marketing, funnels, entrepreneurship mindset and business strategies that work in 2026.',
}

const CAT_GRADIENTS: Record<string, [string, string]> = {
  marketing: ['#C4963A', '#1a1005'],
  funnels:   ['#3A7FC4', '#05101a'],
  business:  ['#3AC47A', '#051a10'],
  content:   ['#9A3AC4', '#120518'],
  mindset:   ['#C43A3A', '#1a0505'],
  default:   ['#C4963A', '#0f1116'],
}

function thumbStyle(post: BlogPost, index: number): React.CSSProperties {
  const catSlug = (post.category as { slug?: string } | null)?.slug ?? 'default'
  const [accent, bg] = CAT_GRADIENTS[catSlug] ?? CAT_GRADIENTS.default
  const angles = [135, 148, 122, 155, 115, 140]
  const angle = angles[index % angles.length]
  return {
    background: `linear-gradient(${angle}deg, ${bg} 0%, ${accent}22 100%)`,
    borderLeft: `3px solid ${accent}55`,
  }
}

interface PageProps {
  searchParams: Promise<{ cat?: string }>
}

export default async function BlogPage({ searchParams }: PageProps) {
  const { cat } = await searchParams

  const [supabasePosts, supabaseCategories, wpPostsRaw] = await Promise.all([
    getBlogList(1, 60, cat || undefined).catch(() => []),
    getBlogCategories().catch(() => []),
    getPosts(1, 60).catch(() => []),
  ])

  // Fall back to live WordPress API when Supabase blog_posts table is empty
  let posts: BlogPost[] = supabasePosts
  let categories = supabaseCategories

  if (posts.length === 0) {
    const wpPosts = wpPostsRaw
    const allWpPosts: BlogPost[] = wpPosts.map(wp => ({
      id:           String(wp.id),
      slug:         wp.slug,
      title:        stripHtml(wp.title.rendered),
      excerpt:      stripHtml(wp.excerpt.rendered) || null,
      content:      '',
      thumbnail_url: wp._embedded?.['wp:featuredmedia']?.[0]?.source_url ?? null,
      published_at: wp.date,
      wp_id:        wp.id,
      category_id:  null,
      author_name:  'Marcus Vance',
      is_published: true,
      created_at:   wp.date,
      updated_at:   wp.date,
      category: (wp._embedded?.['wp:term']?.[0]?.[0])
        ? { id: String(wp._embedded['wp:term'][0][0].id), slug: wp._embedded['wp:term'][0][0].slug, name: wp._embedded['wp:term'][0][0].name, description: null }
        : undefined,
    }))

    // Extract unique categories from WP posts
    if (categories.length === 0) {
      const seen = new Set<string>()
      categories = allWpPosts
        .filter(p => p.category)
        .reduce<BlogCategory[]>((acc, p) => {
          const c = p.category as { id: string; slug: string; name: string; description: null }
          if (!seen.has(c.slug)) { seen.add(c.slug); acc.push(c) }
          return acc
        }, [])
    }

    // Filter by category slug if requested
    posts = cat
      ? allWpPosts.filter(p => (p.category as { slug?: string } | undefined)?.slug === cat)
      : allWpPosts
  } else {
    // Supabase has posts — fill in missing thumbnails from WordPress
    const wpThumbMap = new Map(
      wpPostsRaw.map(wp => [wp.id, wp._embedded?.['wp:featuredmedia']?.[0]?.source_url ?? null])
    )
    posts = posts.map(p => ({
      ...p,
      thumbnail_url: p.thumbnail_url ?? (p.wp_id != null ? wpThumbMap.get(p.wp_id) ?? null : null),
    }))
  }

  return (
    <>
      <section className="page-hero blog-hero">
        <div className="container">
          <RevealSection>
            <span className="eyebrow">INSIGHTS — BLOG</span>
            <h1>Insights &amp; <br /><em className="grad-text">Strategies.</em></h1>
            <p>Premium articles on digital marketing, funnels, and online business. Updated every week.</p>
          </RevealSection>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="blog-cats">
          <div className="container">
            <div className="blog-cat-bar">
              <Link href="/blog" className={`blog-cat-btn${!cat ? ' bcat-active' : ''}`}>
                All
              </Link>
              {categories.map(c => (
                <Link
                  key={c.id}
                  href={`/blog?cat=${c.slug}`}
                  className={`blog-cat-btn${cat === c.slug ? ' bcat-active' : ''}`}
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="blog-section">
        <div className="container">
          {posts.length > 0 ? (
            <>
              {/* Featured first post */}
              <RevealSection>
                <Link href={`/blog/${posts[0].slug}`} className="blog-featured">
                  <div className="bf-img-wrap">
                    {posts[0].thumbnail_url ? (
                      <Image
                        src={posts[0].thumbnail_url}
                        alt={posts[0].title}
                        width={900}
                        height={500}
                        className="bf-img"
                        priority
                      />
                    ) : (
                      <div className="bf-img-placeholder" style={thumbStyle(posts[0], 0)}>
                        <div className="bfp-inner">
                          <span className="bfp-num">01</span>
                          <span className="bfp-cat">
                            {(posts[0].category as { name?: string } | null)?.name ?? 'Article'}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="bf-body">
                    {posts[0].category && (
                      <span className="blog-cat-tag">
                        {(posts[0].category as { name?: string }).name}
                      </span>
                    )}
                    <span className="blog-date">
                      {new Date(posts[0].published_at).toLocaleDateString('en-US', {
                        day: 'numeric', month: 'long', year: 'numeric',
                      })}
                    </span>
                    <h2 className="bf-title">{posts[0].title}</h2>
                    <p className="bf-excerpt">{(posts[0].excerpt ?? '').slice(0, 200)}...</p>
                    <span className="btn-text">Read article →</span>
                  </div>
                </Link>
              </RevealSection>

              {/* Grid */}
              <div className="blog-grid">
                {posts.slice(1).map((post, i) => (
                  <RevealSection key={post.id}>
                    <Link href={`/blog/${post.slug}`} className="blog-card glass-card">
                      <div className="blog-img-wrap">
                        {post.thumbnail_url ? (
                          <Image
                            src={post.thumbnail_url}
                            alt={post.title}
                            width={480}
                            height={270}
                            className="blog-img"
                          />
                        ) : (
                          <div className="blog-img-placeholder" style={thumbStyle(post, i + 1)}>
                            <div className="bfp-inner">
                              <span className="bfp-num">{String(i + 2).padStart(2, '0')}</span>
                              <span className="bfp-cat">
                                {(post.category as { name?: string } | null)?.name ?? 'Article'}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="blog-body">
                        {post.category && (
                          <span className="blog-cat-tag">
                            {(post.category as { name?: string }).name}
                          </span>
                        )}
                        <span className="blog-date">
                          {new Date(post.published_at).toLocaleDateString('en-US', {
                            day: 'numeric', month: 'long', year: 'numeric',
                          })}
                        </span>
                        <h3 className="blog-title">{post.title}</h3>
                        <p className="blog-excerpt">{(post.excerpt ?? '').slice(0, 110)}...</p>
                        <span className="btn-text">Read →</span>
                      </div>
                    </Link>
                  </RevealSection>
                ))}
              </div>
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--muted)' }}>
              <p style={{ fontSize: 17 }}>
                {cat ? 'No articles in this category yet.' : 'Articles coming soon...'}
              </p>
              {cat && (
                <Link href="/blog" className="btn-text" style={{ marginTop: 16, display: 'inline-flex' }}>
                  ← View all articles
                </Link>
              )}
            </div>
          )}
        </div>
      </section>

      <style>{`
        .blog-hero h1 {
          font-size: clamp(48px,8vw,100px);
          font-weight: 900;
          letter-spacing: -0.05em;
          line-height: 0.92;
          margin: 20px 0 20px;
        }
        .blog-hero p { max-width: 480px; }

        /* Category filter bar */
        .blog-cats {
          border-bottom: 1px solid var(--border);
          padding: 0;
        }
        .blog-cat-bar {
          display: flex;
          gap: 4px;
          overflow-x: auto;
          padding: 16px 0;
          scrollbar-width: none;
        }
        .blog-cat-bar::-webkit-scrollbar { display: none; }
        .blog-cat-btn {
          flex-shrink: 0;
          padding: 7px 18px;
          border: 1px solid var(--border);
          border-radius: 100px;
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .1em;
          text-transform: uppercase;
          color: var(--muted);
          text-decoration: none;
          transition: all .2s;
          white-space: nowrap;
        }
        .blog-cat-btn:hover { border-color: var(--border2); color: var(--fg); }
        .blog-cat-btn.bcat-active {
          border-color: rgba(196,150,58,.5);
          background: rgba(196,150,58,.08);
          color: var(--gold2);
        }

        .blog-section { padding: 60px 0 120px; }
        .blog-cat-tag {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .12em;
          text-transform: uppercase;
          color: var(--gold2);
        }
        .blog-featured {
          display: grid;
          grid-template-columns: 1.5fr 1fr;
          gap: 48px;
          align-items: center;
          margin-bottom: 56px;
          text-decoration: none;
          padding: 40px;
          border: 1px solid var(--border);
          border-radius: 24px;
          background: var(--glass);
          transition: border-color .3s, background .3s;
        }
        .blog-featured:hover { border-color: rgba(196,150,58,.25); background: var(--glass2); }
        .bf-img-wrap { aspect-ratio: 16/9; overflow: hidden; border-radius: 16px; background: var(--bg2); }
        .bf-img { width: 100%; height: 100%; object-fit: cover; transition: transform .6s cubic-bezier(.16,1,.3,1); }
        .blog-featured:hover .bf-img { transform: scale(1.04); }
        .bf-img-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: opacity .3s;
        }
        .blog-featured:hover .bf-img-placeholder { opacity: .85; }
        .bfp-inner { display: flex; flex-direction: column; align-items: center; gap: 8px; }
        .bfp-num {
          font-family: var(--MONO);
          font-size: clamp(32px,6vw,64px);
          font-weight: 400;
          color: rgba(255,255,255,.12);
          letter-spacing: -.06em;
          line-height: 1;
        }
        .bfp-cat {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .18em;
          text-transform: uppercase;
          color: rgba(255,255,255,.25);
        }
        .bf-body { display: flex; flex-direction: column; gap: 14px; }
        .blog-date { font-size: 11px; color: var(--muted); letter-spacing: .06em; text-transform: uppercase; }
        .bf-title {
          font-family: var(--H);
          font-size: clamp(22px,3vw,36px);
          font-weight: 900;
          letter-spacing: -0.04em;
          line-height: 1.1;
        }
        .bf-excerpt { font-size: 15px; color: var(--muted); line-height: 1.75; }

        .blog-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 24px; }
        .blog-card { display: flex; flex-direction: column; overflow: hidden; text-decoration: none; }
        .blog-img-wrap { aspect-ratio: 16/9; overflow: hidden; background: var(--bg2); }
        .blog-img { width: 100%; height: 100%; object-fit: cover; transition: transform .5s cubic-bezier(.16,1,.3,1); }
        .blog-card:hover .blog-img { transform: scale(1.05); }
        .blog-img-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: opacity .3s;
        }
        .blog-card:hover .blog-img-placeholder { opacity: .8; }
        .blog-body { padding: 20px; flex: 1; display: flex; flex-direction: column; gap: 8px; }
        .blog-title { font-family: var(--H); font-size: 16px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.35; flex: 1; }
        .blog-excerpt { font-size: 13px; color: var(--muted); line-height: 1.65; }

        @media(max-width:1024px) { .blog-grid { grid-template-columns: repeat(2,1fr); } }
        @media(max-width:768px) {
          .blog-featured { grid-template-columns: 1fr; gap: 24px; padding: 24px; }
          .bf-title { font-size: 24px; }
        }
        @media(max-width:640px) { .blog-grid { grid-template-columns: 1fr; } }
      `}</style>
    </>
  )
}
