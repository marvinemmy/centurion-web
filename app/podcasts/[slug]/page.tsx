import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getPodcastEpisode, getSeriesEpisodes, formatDuration } from '@/lib/podcasts'
import PodcastPlayer from '@/components/PodcastPlayer'
import RevealSection from '@/components/RevealSection'
import { createClient } from '@/lib/supabase/server'

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const ep = await getPodcastEpisode(slug)
  if (!ep) return { title: 'Episode not found' }
  return {
    title: `${ep.series_title} Ep.${ep.episode_number} — Marcus Vance Podcast`,
    description: ep.episode_title,
  }
}

export default async function PodcastEpisodePage({ params }: Props) {
  const { slug } = await params
  const ep = await getPodcastEpisode(slug)
  if (!ep) notFound()

  const allEpisodes = await getSeriesEpisodes(ep.series_title)

  // Check if the logged-in user has an active subscription
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  let hasAccess = false
  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('plan')
      .eq('id', user.id)
      .single()
    hasAccess = profile?.plan === 'monthly' || profile?.plan === 'lifetime'
  }

  return (
    <>
      <section className="pep-hero">
        <div className="container">
          <RevealSection>
            <div className="pep-breadcrumb">
              <Link href="/podcasts" className="pep-back cat-num">← ALL SERIES</Link>
              <span className="pep-sep cat-num">/</span>
              <span className="cat-num" style={{ color: 'var(--gold2)' }}>{ep.series_title.toUpperCase()}</span>
            </div>
            <h1 className="pep-h1">{ep.series_title}</h1>
            <p className="pep-sub">
              {allEpisodes.length} episode{allEpisodes.length !== 1 ? 's' : ''}
              {ep.duration_sec ? ` · Ep.${ep.episode_number}: ${formatDuration(ep.duration_sec)}` : ''}
              {' · '}Exclusive member content
            </p>
          </RevealSection>
        </div>
      </section>

      <section className="pep-section">
        <div className="container pep-container">
          <RevealSection>
            <PodcastPlayer
              episodes={allEpisodes}
              initialSlug={slug}
              artworkUrl={ep.artwork_url}
              seriesTitle={ep.series_title}
              previewMode={!hasAccess}
            />
          </RevealSection>

          {!hasAccess && (
            <RevealSection>
              <div className="pep-gate glass-card">
                <div className="pep-gate-lock">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--gold2)" strokeWidth="1.5">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                </div>
                <div>
                  <h3>Members only</h3>
                  <p>Full audio access requires a Monthly or Lifetime subscription.</p>
                  <div style={{ display: 'flex', gap: 12, marginTop: 16, flexWrap: 'wrap' }}>
                    <Link href="/pricing" className="btn-gold" style={{ fontSize: 13 }}>Subscribe to listen →</Link>
                    {!user && <Link href="/login" className="btn-outline" style={{ fontSize: 13 }}>Sign in</Link>}
                  </div>
                </div>
              </div>
            </RevealSection>
          )}
        </div>
      </section>

      <style>{`
        .pep-hero {
          padding: calc(var(--nav-h) + 48px) 0 48px;
          border-bottom: 1px solid var(--border);
        }
        .pep-breadcrumb { display:flex;align-items:center;gap:10px;margin-bottom:20px;font-size:9px;letter-spacing:.1em; }
        .pep-back { color:var(--muted);text-decoration:none;transition:color .2s; }
        .pep-back:hover { color:var(--fg); }
        .pep-sep { color:var(--border2); }
        .pep-h1 { font-family:var(--H);font-size:clamp(36px,6vw,80px);font-weight:900;letter-spacing:-0.05em;line-height:0.92;margin-bottom:16px; }
        .pep-sub { font-size:14px;color:var(--muted); }
        .pep-section { padding:60px 0 120px; }
        .pep-container { display:flex;flex-direction:column;gap:32px;max-width:860px; }
        .pep-gate { display:flex;align-items:flex-start;gap:20px;padding:28px;border-left:3px solid var(--gold); }
        .pep-gate-lock { flex-shrink:0;width:40px;height:40px;border-radius:50%;background:rgba(196,150,58,.08);border:1px solid rgba(196,150,58,.2);display:flex;align-items:center;justify-content:center; }
        .pep-gate h3 { font-family:var(--H);font-size:16px;font-weight:800;margin-bottom:6px; }
        .pep-gate p { font-size:13px;color:var(--muted); }
      `}</style>
    </>
  )
}
