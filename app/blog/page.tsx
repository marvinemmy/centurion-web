import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import RevealSection from '@/components/RevealSection'
import { getBlogList } from '@/lib/lms'

export const metadata: Metadata = {
  title: 'Blog — Strategies & Business Insights',
  description: 'Premium articles on digital marketing, funnels, entrepreneurship mindset and business strategies that work in 2026.',
}

export default async function BlogPage() {
  const posts = await getBlogList(1, 20).catch(() => [])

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

      <section className="blog-section">
        <div className="container">
          {posts.length > 0 ? (
            <>
              <RevealSection>
                <Link href={`/blog/${posts[0].slug}`} className="blog-featured">
                  <div className="bf-img-wrap">
                    {posts[0].thumbnail_url ? (
                      <Image src={posts[0].thumbnail_url} alt={posts[0].title} width={900} height={500} className="bf-img" priority />
                    ) : (
                      <div className="bf-img-placeholder"><span className="ph-num">01</span></div>
                    )}
                  </div>
                  <div className="bf-body">
                    <span className="blog-date">{new Date(posts[0].published_at).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                    <h2 className="bf-title">{posts[0].title}</h2>
                    <p className="bf-excerpt">{(posts[0].excerpt ?? '').slice(0, 200)}...</p>
                    <span className="btn-text">Read article →</span>
                  </div>
                </Link>
              </RevealSection>

              <div className="blog-grid-section">
                <div className="blog-grid">
                  {posts.slice(1).map((post, i) => (
                    <RevealSection key={post.id} className={`reveal-delay-${(i % 3) + 1}`}>
                      <Link href={`/blog/${post.slug}`} className="blog-card glass-card">
                        <div className="blog-img-wrap">
                          {post.thumbnail_url ? (
                            <Image src={post.thumbnail_url} alt={post.title} width={480} height={270} className="blog-img" />
                          ) : (
                            <div className="blog-img-placeholder">
                              <span className="ph-num">{String(i + 2).padStart(2, '0')}</span>
                            </div>
                          )}
                        </div>
                        <div className="blog-body">
                          <span className="blog-date">{new Date(post.published_at).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                          <h3 className="blog-title">{post.title}</h3>
                          <p className="blog-excerpt">{(post.excerpt ?? '').slice(0, 110)}...</p>
                          <span className="btn-text">Read →</span>
                        </div>
                      </Link>
                    </RevealSection>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div style={{textAlign:'center',padding:'80px 0',color:'var(--muted)'}}>
              <p style={{fontSize:17}}>Articles coming soon...</p>
            </div>
          )}
        </div>
      </section>

      <style>{`
        .blog-hero h1 { font-size:clamp(48px,8vw,100px);font-weight:900;letter-spacing:-0.05em;line-height:0.92;margin:20px 0 20px; }
        .blog-hero p { max-width:480px; }
        .blog-section { padding:60px 0 120px; }
        .blog-featured { display:grid;grid-template-columns:1.5fr 1fr;gap:48px;align-items:center;margin-bottom:80px;text-decoration:none;padding:40px;border:1px solid var(--border);border-radius:24px;background:var(--glass);transition:border-color 0.3s,background 0.3s; }
        .blog-featured:hover { border-color:rgba(196,150,58,0.25);background:var(--glass2); }
        .bf-img-wrap { aspect-ratio:16/9;overflow:hidden;border-radius:16px;background:var(--bg2); }
        .bf-img { width:100%;height:100%;object-fit:cover;transition:transform 0.6s cubic-bezier(0.16,1,0.3,1); }
        .blog-featured:hover .bf-img { transform:scale(1.04); }
        .bf-img-placeholder { width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,var(--bg2),var(--bg1)); }
        .ph-num { font-family:var(--MONO);font-size:32px;color:var(--border2);letter-spacing:.1em; }
        .bf-body { display:flex;flex-direction:column;gap:16px; }
        .blog-date { font-size:11px;color:var(--muted);letter-spacing:.06em;text-transform:uppercase; }
        .bf-title { font-family:var(--H);font-size:clamp(22px,3vw,36px);font-weight:900;letter-spacing:-0.04em;line-height:1.1; }
        .bf-excerpt { font-size:15px;color:var(--muted);line-height:1.75; }
        .blog-grid { display:grid;grid-template-columns:repeat(3,1fr);gap:24px; }
        .blog-card { display:flex;flex-direction:column;overflow:hidden;text-decoration:none; }
        .blog-img-wrap { aspect-ratio:16/9;overflow:hidden;background:var(--bg2); }
        .blog-img { width:100%;height:100%;object-fit:cover;transition:transform 0.5s cubic-bezier(0.16,1,0.3,1); }
        .blog-card:hover .blog-img { transform:scale(1.05); }
        .blog-img-placeholder { width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,var(--bg2),var(--bg1)); }
        .blog-body { padding:22px;flex:1;display:flex;flex-direction:column;gap:10px; }
        .blog-title { font-family:var(--H);font-size:16px;font-weight:700;letter-spacing:-0.02em;line-height:1.35;flex:1; }
        .blog-excerpt { font-size:13px;color:var(--muted);line-height:1.65; }
        @media(max-width:1024px){.blog-grid{grid-template-columns:repeat(2,1fr)}}
        @media(max-width:768px){.blog-featured{grid-template-columns:1fr;gap:24px}.bf-title{font-size:24px}}
        @media(max-width:640px){.blog-grid{grid-template-columns:1fr}}
      `}</style>
    </>
  )
}
