import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { redirect } from 'next/navigation'
import { getAllPodcastSeries } from '@/lib/podcasts'
import { getSiteStats } from '@/lib/site-stats'
import { createClient } from '@/lib/supabase/server'
import RevealSection from '@/components/RevealSection'
import PodcastsGrid from '@/components/PodcastsGrid'
import { IMG } from '@/lib/storage'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const series = await getAllPodcastSeries()
  const count = series.reduce((acc, s) => acc + s.episode_count, 0)
  return {
    title: 'Podcast — Marcus Vance',
    description: `${series.length} podcast series · ${count} episodes. Marketing, business, mindset — on audio. Exclusive for members.`,
  }
}

function formatTotalHours(totalSec: number): string {
  const h = Math.floor(totalSec / 3600)
  if (h >= 100) return `${h}h`
  const m = Math.floor((totalSec % 3600) / 60)
  return m > 0 ? `${h}h ${m}m` : `${h}h`
}

export default async function PodcastPage() {
  // Redirect members directly to their podcast library
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (user) {
    const { data: profile } = await supabase.from('profiles').select('plan').eq('id', user.id).single()
    if (profile?.plan === 'monthly' || profile?.plan === 'lifetime') {
      redirect('/dashboard/podcasts')
    }
  }

  const [series, stats] = await Promise.all([getAllPodcastSeries(), getSiteStats()])

  const totalEpisodes = series.reduce((acc, s) => acc + s.episode_count, 0)
  const totalDurationSec = series.reduce(
    (acc, s) => acc + s.episodes.reduce((a, e) => a + (e.duration_sec ?? 0), 0),
    0,
  )
  const hasContent = series.length > 0

  return (
    <>
      <section className="pod-hero">
        <div className="container">
          <div className="pod-hero-inner">
            <div className="pod-hero-text">
              <RevealSection>
                <span className="cat-num" style={{ display: 'block', marginBottom: 16 }}>
                  THE MARCUS VANCE PODCAST — SEASON 2026
                </span>
                <h1 className="pod-h1">
                  The playbook,<br />
                  <em className="grad-text" style={{ fontStyle: 'normal' }}>on audio.</em>
                </h1>
                <p className="pod-sub">
                  Marketing strategies, business systems, mindset —
                  distilled into focused episodes. Exclusive for Monthly and Lifetime members.
                </p>
              </RevealSection>
              {hasContent && (
                <RevealSection>
                  <div className="pod-hero-stats">
                    <div className="pod-stat">
                      <span className="pod-stat-n grad-text">{series.length}</span>
                      <span className="pod-stat-l">Series</span>
                    </div>
                    <div className="pod-stat">
                      <span className="pod-stat-n grad-text">{totalEpisodes}</span>
                      <span className="pod-stat-l">Episodes</span>
                    </div>
                    <div className="pod-stat">
                      <span className="pod-stat-n grad-text">{formatTotalHours(totalDurationSec)}</span>
                      <span className="pod-stat-l">of audio</span>
                    </div>
                    <div className="pod-stat">
                      <span className="pod-stat-n grad-text">{stats.courseCount}+</span>
                      <span className="pod-stat-l">Courses included</span>
                    </div>
                  </div>
                </RevealSection>
              )}
              <RevealSection>
                <div className="pod-hero-actions">
                  <Link href="/pricing" className="btn-gold" style={{ fontSize: 14 }}>
                    Subscribe to listen →
                  </Link>
                  <Link href="/login" className="btn-outline" style={{ fontSize: 13 }}>
                    Sign in
                  </Link>
                </div>
              </RevealSection>
            </div>
            <div className="pod-hero-cover">
              <div className="pod-cover-art">
                <Image
                  src={IMG.podcastCover}
                  alt="Marcus Vance Podcast"
                  width={320}
                  height={320}
                  className="pod-cover-img"
                />
                <div className="pod-cover-badge">
                  <span className="cat-num">PODCAST</span>
                  <span className="pod-cover-count">
                    {hasContent ? `${totalEpisodes} episodes` : 'Coming soon'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="pod-section">
        <div className="container">
          {!hasContent ? (
            <div className="pod-empty">
              <div className="pod-empty-icon">
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                  <circle cx="16" cy="16" r="14" stroke="var(--border2)" strokeWidth="1.5"/>
                  <path d="M12 12a4 4 0 018 0v6a4 4 0 01-8 0v-6z" stroke="var(--border2)" strokeWidth="1.5"/>
                  <path d="M10 18a6 6 0 0012 0" stroke="var(--border2)" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </div>
              <h3>Episodes coming soon</h3>
              <p>
                New episodes are being recorded. The full library will be available shortly.
                Subscribe now to get instant access the moment they go live.
              </p>
              <Link href="/pricing" className="btn-outline" style={{ marginTop: 8, fontSize: 13 }}>
                Subscribe now →
              </Link>
            </div>
          ) : (
            <>
              <RevealSection>
                <div className="pod-grid-header">
                  <span className="cat-num">ALL SERIES — {series.length} SHOWS</span>
                </div>
              </RevealSection>
              <PodcastsGrid series={series} />
            </>
          )}
        </div>
      </section>

      <style>{`
        .pod-hero {
          padding: calc(var(--nav-h) + 60px) 0 80px;
          border-bottom: 1px solid var(--border);
          background: radial-gradient(ellipse 70% 60% at 50% 0%, rgba(196,150,58,0.07) 0%, transparent 70%);
        }
        .pod-hero-inner { display:grid;grid-template-columns:1fr auto;gap:80px;align-items:center; }
        .pod-h1 { font-family:var(--H);font-size:clamp(44px,7vw,88px);font-weight:900;letter-spacing:-0.05em;line-height:0.9;margin-bottom:24px; }
        .pod-sub { font-size:16px;color:var(--muted);line-height:1.75;max-width:480px;margin-bottom:32px; }
        .pod-hero-stats { display:flex;gap:48px;margin-bottom:36px;padding-top:24px;border-top:1px solid var(--border); }
        .pod-stat { display:flex;flex-direction:column;gap:4px; }
        .pod-stat-n { font-family:var(--H);font-size:clamp(24px,3.5vw,40px);font-weight:900;letter-spacing:-0.05em;line-height:1; }
        .pod-stat-l { font-size:12px;color:var(--muted); }
        .pod-hero-actions { display:flex;gap:12px;flex-wrap:wrap; }
        .pod-hero-cover { flex-shrink:0; }
        .pod-cover-art { position:relative;width:280px;height:280px;border-radius:20px;overflow:hidden;border:1px solid var(--border); }
        .pod-cover-img { width:100%;height:100%;object-fit:cover; }
        .pod-cover-badge { position:absolute;bottom:16px;left:16px;right:16px;background:rgba(5,6,9,.85);backdrop-filter:blur(12px);border:1px solid var(--border2);border-radius:10px;padding:10px 14px;display:flex;justify-content:space-between;align-items:center; }
        .pod-cover-count { font-family:var(--H);font-size:12px;font-weight:700;color:var(--gold2); }
        .pod-section { padding:60px 0 120px; }
        .pod-empty { display:flex;flex-direction:column;align-items:center;gap:16px;text-align:center;padding:80px 24px; }
        .pod-empty-icon { width:80px;height:80px;border-radius:50%;background:var(--glass);border:1px solid var(--border);display:flex;align-items:center;justify-content:center; }
        .pod-empty h3 { font-family:var(--H);font-size:22px;font-weight:800;letter-spacing:-.03em; }
        .pod-empty p { font-size:14px;color:var(--muted);line-height:1.7;max-width:480px; }
        .pod-grid-header { padding-bottom:20px;border-bottom:1px solid var(--border);margin-bottom:28px; }
        .pod-grid { display:grid;grid-template-columns:repeat(3,1fr);gap:20px; }
        .pod-card { display:flex;gap:20px;padding:24px;text-decoration:none;color:inherit;transition:border-color .25s; }
        .pod-card:hover { border-color:rgba(196,150,58,.3); }
        .pod-card-art { flex-shrink:0;width:80px;height:80px;border-radius:10px;overflow:hidden;border:1px solid var(--border); }
        .pod-card-art img { width:100%;height:100%;object-fit:cover; }
        .pod-card-art-placeholder { width:100%;height:100%;background:var(--glass);display:flex;align-items:center;justify-content:center; }
        .pod-card-info { flex:1;display:flex;flex-direction:column;gap:6px;min-width:0; }
        .pod-card-cat { font-size:8px;letter-spacing:.1em;color:var(--gold2); }
        .pod-card-title { font-family:var(--H);font-size:14px;font-weight:800;letter-spacing:-.02em;color:var(--fg);line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word; }
        .pod-card-meta { display:flex;align-items:center;justify-content:space-between;font-size:11px;color:var(--muted);margin-top:auto;padding-top:8px;border-top:1px solid var(--border); }
        .pod-card-arrow { color:var(--gold2);transition:transform .2s; }
        .pod-card:hover .pod-card-arrow { transform:translateX(4px); }
        @media(max-width:1024px) { .pod-grid { grid-template-columns:repeat(2,1fr); } }
        @media(max-width:900px) { .pod-hero-inner { grid-template-columns:1fr; } .pod-hero-cover { display:none; } }
        @media(max-width:640px) { .pod-grid { grid-template-columns:1fr; } .pod-hero-stats { gap:24px;flex-wrap:wrap; } }
      `}</style>
    </>
  )
}
