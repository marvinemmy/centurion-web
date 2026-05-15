import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import ShareButtons from '@/components/ShareButtons'

export const dynamic = 'force-dynamic'
import { buildMeta } from '@/lib/seo/metadata'
import { articleSchema, breadcrumbSchema } from '@/lib/seo/structuredData'
import { getTranslations } from 'next-intl/server'
import { getBlogPost, getBlogList } from '@/lib/lms'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const post = await getBlogPost(slug).catch(() => null)
  if (!post) return { title: 'Article not found' }
  return buildMeta({
    title: post.title,
    description: post.excerpt?.slice(0, 155) ?? post.title,
    path: `/blog/${slug}`,
    image: post.thumbnail_url ?? undefined,
    type: 'article',
    publishedTime: post.published_at,
    modifiedTime: post.updated_at,
  })
}

export async function generateStaticParams() {
  const posts = await getBlogList(1, 20).catch(() => [])
  return posts.map(p => ({ slug: p.slug }))
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [post, tBlog] = await Promise.all([
    getBlogPost(slug).catch(() => null),
    getTranslations('blog'),
  ])
  if (!post) notFound()
  const t = tBlog

  const related = await getBlogList(1, 4).catch(() => [])
  const relatedFiltered = related.filter(p => p.slug !== slug).slice(0, 3)

  const ldArticle = articleSchema({
    title: post.title,
    description: post.excerpt?.slice(0, 155) ?? '',
    slug,
    imageUrl: post.thumbnail_url ?? undefined,
    datePublished: post.published_at,
  })

  const ldBreadcrumb = breadcrumbSchema([
    { name: 'Home', url: '/' },
    { name: 'Blog', url: '/blog' },
    { name: post.title, url: `/blog/${slug}` },
  ])

  const readTime = Math.ceil(post.content.replace(/<[^>]+>/g, '').length / 1000)

  function sanitizeContent(html: string): string {
    return html
      .replace(/https?:\/\/orchid-cassowary-140406\.hostingersite\.com/g, '')
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/\son\w+="[^"]*"/gi, '')
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ldArticle) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ldBreadcrumb) }} />
      <article className="post-wrap">
        <div className="post-hero">
          <div className="container">
            <Link href="/blog" className="back-link">← Blog</Link>
            <h1 className="post-title">{post.title}</h1>
            <div className="post-meta">
              <span>{new Date(post.published_at).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
              <span className="dot">·</span>
              <span>{readTime} min read</span>
              <span className="dot">·</span>
              <span>{post.author_name}</span>
            </div>
          </div>
        </div>

        {post.thumbnail_url && (
          <div className="post-cover">
            <div className="container">
              <Image src={post.thumbnail_url} alt={post.title} width={1200} height={675} className="post-img" priority />
            </div>
          </div>
        )}

        <div className="container post-layout">
          <div>
            <div className="post-content" dangerouslySetInnerHTML={{ __html: sanitizeContent(post.content) }} />
            <ShareButtons title={post.title} />
          </div>
          <aside className="post-sidebar">
            <div className="sidebar-cta glass-card">
              <div className="sc-icon">🚀</div>
              <h3>Ready to level up?</h3>
              <p>Join 12,400+ entrepreneurs. Access all Marcus Vance premium courses.</p>
              <Link href="/courses" className="btn-gold" style={{ width: '100%', justifyContent: 'center' }}>View courses →</Link>
            </div>
          </aside>
        </div>
      </article>

      {relatedFiltered.length > 0 && (
        <section className="related-section">
          <div className="container">
            <h2 className="section-title" style={{ marginBottom: 40 }}>{t('relatedArticles')}</h2>
            <div className="related-grid">
              {relatedFiltered.map(p => (
                <Link key={p.id} href={`/blog/${p.slug}`} className="blog-card glass-card">
                  <div className="blog-img-wrap">
                    {p.thumbnail_url ? (
                      <Image src={p.thumbnail_url} alt={p.title} width={400} height={225} className="blog-img" />
                    ) : (
                      <div className="blog-img-placeholder"><span>📰</span></div>
                    )}
                  </div>
                  <div className="blog-body">
                    <span className="blog-date">{new Date(p.published_at).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                    <h3 className="blog-title">{p.title}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <style>{`
        .post-wrap { padding-top: var(--nav-h); }
        .post-hero { padding:60px 0 40px;background:radial-gradient(ellipse 60% 40% at 50% 0%, rgba(196,150,58,0.07) 0%, transparent 70%); }
        .back-link { display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600;color:var(--muted);text-decoration:none;margin-bottom:24px;transition:color 0.2s; }
        .back-link:hover { color: var(--gold2); }
        .post-title { font-family:var(--H);font-size:clamp(32px,5vw,64px);font-weight:900;letter-spacing:-0.04em;line-height:1.05;max-width:900px;margin-bottom:20px; }
        .post-meta { display:flex;align-items:center;gap:10px;font-size:13px;color:var(--muted); }
        .dot { color: var(--gold); }
        .post-cover { padding:24px 0 48px; }
        .post-img { width:100%;max-height:560px;object-fit:cover;border-radius:20px; }
        .post-layout { display:grid;grid-template-columns:1fr 320px;gap:60px;padding-bottom:100px;align-items:start; }
        .post-content { font-size:17px;line-height:1.8;color:#ddd;max-width:720px; }
        .post-content h2 { font-family:var(--H);font-size:clamp(22px,3vw,32px);font-weight:800;letter-spacing:-0.03em;margin:48px 0 16px;color:var(--fg); }
        .post-content h3 { font-family:var(--H);font-size:20px;font-weight:700;margin:36px 0 12px;color:var(--fg); }
        .post-content p { margin-bottom:20px; }
        .post-content ul,.post-content ol { margin:20px 0 20px 24px; }
        .post-content li { margin-bottom:8px; }
        .post-content strong { color:var(--fg);font-weight:700; }
        .post-content a { color:var(--gold2);text-decoration:underline;text-decoration-color:rgba(232,184,75,0.4); }
        .post-content blockquote { border-left:3px solid var(--gold);padding:16px 24px;margin:32px 0;background:var(--glass);border-radius:0 12px 12px 0;font-style:italic;color:var(--fg); }
        .post-sidebar { position:sticky;top:calc(var(--nav-h) + 24px); }
        .sidebar-cta { padding:28px;display:flex;flex-direction:column;gap:14px; }
        .sc-icon { font-size:28px; }
        .sidebar-cta h3 { font-family:var(--H);font-size:17px;font-weight:800;letter-spacing:-0.02em; }
        .sidebar-cta p { font-size:13px;color:var(--muted);line-height:1.65; }
        .related-section { padding:80px 0 120px;background:var(--bg1);border-top:1px solid var(--border); }
        .related-grid { display:grid;grid-template-columns:repeat(3,1fr);gap:24px; }
        .blog-card { display:flex;flex-direction:column;overflow:hidden;text-decoration:none; }
        .blog-img-wrap { aspect-ratio:16/9;overflow:hidden;background:var(--bg2); }
        .blog-img { width:100%;height:100%;object-fit:cover;transition:transform 0.5s; }
        .blog-card:hover .blog-img { transform:scale(1.05); }
        .blog-img-placeholder { width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:36px;background:linear-gradient(135deg,var(--bg2),var(--bg1)); }
        .blog-body { padding:20px;flex:1;display:flex;flex-direction:column;gap:8px; }
        .blog-date { font-size:11px;color:var(--muted);letter-spacing:.06em;text-transform:uppercase; }
        .blog-title { font-family:var(--H);font-size:15px;font-weight:700;letter-spacing:-0.02em;line-height:1.35; }
        @media(max-width:900px){.post-layout{grid-template-columns:1fr}.post-sidebar{display:none}.related-grid{grid-template-columns:repeat(2,1fr)}}
        @media(max-width:600px){.related-grid{grid-template-columns:1fr}}
      `}</style>
    </>
  )
}
