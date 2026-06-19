import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import RevealSection from '@/components/RevealSection'
import { getAllPodcastSeries, formatDuration } from '@/lib/podcasts'
import type { PodcastSeries } from '@/lib/podcasts'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Podcasts — Marcus Vance Network',
  description: 'Exclusive podcast series on entrepreneurship, marketing, AI, and business strategy. Stream or download for offline listening. Free on the Marcus Vance app.',
  openGraph: {
    title: 'Podcasts — Marcus Vance Network',
    description: 'Exclusive podcast series — marketing, funnels, mindset, AI. Download the app to listen offline.',
  },
}

const CAT_COLORS: Record<string, string> = {
  marketing:      '#E8B84B',
  funnels:        '#A78BFA',
  business:       '#38BDF8',
  mindset:        '#4ADE80',
  entrepreneurship: '#FB923C',
  ai:             '#F472B6',
}

function seriesColor(s: PodcastSeries): string {
  const cat = (s.category ?? '').toLowerCase()
  return CAT_COLORS[cat] ?? '#C4963A'
}

export default async function PodcastsPage() {
  const series = await getAllPodcastSeries().catch(() => [] as PodcastSeries[])

  const totalEpisodes = series.reduce((n, s) => n + s.episode_count, 0)

  return (
    <>
      <section className="pod-hero">
        <div className="container">
          <RevealSection>
            <span className="eyebrow">EXCLUSIVE AUDIO — PODCASTS</span>
            <h1>
              Listen &amp; Learn.<br />
              <em className="grad-text">Anywhere.</em>
            </h1>
            <p className="pod-hero-sub">
              {series.length} exclusive series · {totalEpisodes}+ episodes · Business, marketing, AI, mindset.
              Download the app for offline listening.
            </p>
          </RevealSection>
        </div>
      </section>

      <section className="pod-grid-section">
        <div className="container">
          <div className="pod-grid">
            {series.map(s => {
              const color = seriesColor(s)
              const firstEp = s.episodes[0]
              return (
                <RevealSection key={s.series_title}>
                  <Link href={firstEp ? `/podcasts/${firstEp.slug}` : '/download'} className="pod-card glass-card">
                    <div className="pod-art-wrap" style={{ background: `${color}18` }}>
                      {s.artwork_url ? (
                        <Image
                          src={s.artwork_url}
                          alt={s.series_title}
                          width={200}
                          height={200}
                          className="pod-art"
                        />
                      ) : (
                        <div className="pod-art-placeholder" style={{ color }}>
                          <span className="pod-art-icon">◉</span>
                        </div>
                      )}
                    </div>
                    <div className="pod-body">
                      {s.category && (
                        <span className="pod-cat" style={{ color }}>
                          {s.category}
                        </span>
                      )}
                      <h2 className="pod-title">{s.series_title}</h2>
                      <div className="pod-meta">
                        <span className="pod-count">{s.episode_count} episodes</span>
                        {firstEp?.duration_sec && (
                          <>
                            <span className="pod-dot">·</span>
                            <span>{formatDuration(firstEp.duration_sec)} avg</span>
                          </>
                        )}
                      </div>
                    </div>
                  </Link>
                </RevealSection>
              )
            })}
          </div>

          {series.length === 0 && (
            <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--muted)' }}>
              <p>Episodes coming soon — download the app to get early access.</p>
              <Link href="/download" className="btn-text" style={{ marginTop: 16, display: 'inline-flex' }}>
                Download Free →
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="pod-cta-section">
        <div className="container">
          <RevealSection>
            <div className="pod-cta-inner glass-card">
              <div>
                <span className="eyebrow" style={{ color: 'var(--gold2)' }}>OFFLINE MODE</span>
                <h2 className="pod-cta-title">Download. Listen. Learn.</h2>
                <p className="pod-cta-sub">
                  All series available offline on the Marcus Vance app. No internet required after download.
                </p>
              </div>
              <Link href="/download" className="btn-gold" style={{ flexShrink: 0 }}>
                Download Free →
              </Link>
            </div>
          </RevealSection>
        </div>
      </section>

      <style>{`
        .pod-hero { padding: 120px 0 80px; }
        .pod-hero h1 {
          font-size: clamp(52px, 8vw, 100px);
          font-weight: 900;
          letter-spacing: -0.05em;
          line-height: 0.92;
          margin: 20px 0;
        }
        .pod-hero-sub { color: var(--muted); font-size: 16px; line-height: 1.7; max-width: 480px; }

        .pod-grid-section { padding: 60px 0 80px; }
        .pod-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
        }
        .pod-card {
          display: flex;
          flex-direction: column;
          text-decoration: none;
          overflow: hidden;
          transition: border-color .3s, transform .3s;
        }
        .pod-card:hover { border-color: rgba(196,150,58,.25); transform: translateY(-2px); }
        .pod-art-wrap {
          aspect-ratio: 1;
          overflow: hidden;
          position: relative;
        }
        .pod-art { width: 100%; height: 100%; object-fit: cover; }
        .pod-art-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .pod-art-icon { font-size: 48px; opacity: .5; }
        .pod-body { padding: 20px; }
        .pod-cat {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .14em;
          text-transform: uppercase;
          display: block;
          margin-bottom: 6px;
        }
        .pod-title {
          font-family: var(--H);
          font-size: 16px;
          font-weight: 700;
          letter-spacing: -0.02em;
          line-height: 1.35;
          margin-bottom: 8px;
        }
        .pod-meta {
          display: flex;
          align-items: center;
          gap: 6px;
          font-family: var(--MONO);
          font-size: 11px;
          color: var(--muted);
        }
        .pod-dot { opacity: .4; }

        .pod-cta-section { padding: 0 0 100px; }
        .pod-cta-inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 32px;
          padding: 48px 56px;
          flex-wrap: wrap;
        }
        .pod-cta-title {
          font-family: var(--H);
          font-size: clamp(22px, 3vw, 36px);
          font-weight: 900;
          letter-spacing: -0.04em;
          margin: 10px 0 10px;
        }
        .pod-cta-sub { color: var(--muted); font-size: 15px; line-height: 1.7; max-width: 420px; }

        .btn-gold {
          display: inline-flex;
          align-items: center;
          background: linear-gradient(135deg, var(--gold), var(--gold2));
          color: #000;
          font-family: var(--MONO);
          font-size: 12px;
          font-weight: 700;
          letter-spacing: .1em;
          text-transform: uppercase;
          padding: 16px 32px;
          border-radius: 100px;
          text-decoration: none;
          transition: opacity .2s, transform .2s;
          white-space: nowrap;
        }
        .btn-gold:hover { opacity: .88; transform: translateY(-1px); }
        .btn-text {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: var(--gold2);
          font-family: var(--MONO);
          font-size: 11px;
          letter-spacing: .08em;
          text-transform: uppercase;
          text-decoration: none;
        }
        .btn-text:hover { opacity: .75; }

        @media(max-width: 1024px) { .pod-grid { grid-template-columns: repeat(2, 1fr); } }
        @media(max-width: 640px) {
          .pod-grid { grid-template-columns: 1fr; }
          .pod-cta-inner { padding: 32px 24px; flex-direction: column; align-items: flex-start; }
        }
      `}</style>
    </>
  )
}
