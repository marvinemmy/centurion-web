import type { Metadata } from 'next'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import RevealSection from '@/components/RevealSection'
import { getSiteStats } from '@/lib/site-stats'

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteStats()
  return {
    title: `Results & Testimonials — ${s.studentCount.toLocaleString('en-US')}+ entrepreneurs transformed`,
    description: 'Real results from real students. Revenue multiplied, freedom achieved, businesses built from scratch.',
  }
}

const testimonials = [
  { q: "In 3 months I quit my job. I generated $11,000 applying exactly what Marcus teaches in the funnel module. The method is surgical.", n: 'Jordan M.', role: 'Ex-employee → Online Entrepreneur', badge: '+$11k/mo', init: 'JM', cat: 'funnels' },
  { q: "The content marketing method is a nuclear bomb. My Instagram went from 200 to 18,000 followers organically in 6 weeks. Revenue: ×4.", n: 'Sarah A.', role: 'Wellness Coach', badge: '×90 audience', init: 'SA', cat: 'content' },
  { q: "I tried 4 other courses before. None came close. This is concrete, immediately actionable. ROI in under 2 weeks.", n: 'Kevin T.', role: 'E-commerce', badge: '4×ROI', init: 'KT', cat: 'business' },
  { q: "The mindset module literally changed my life. I finally understand why I was failing before. Revenue ×3 in 4 months. Thank you Marcus.", n: 'Marie P.', role: 'Freelance Consultant', badge: '×3 revenue', init: 'MP', cat: 'mindset' },
  { q: "Facebook Ads course — I reduced my CPL from $18 to $3.40 while doubling my lead volume. Absolutely insane.", n: 'Romain D.', role: 'Media Buyer', badge: 'CPL -81%', init: 'RD', cat: 'marketing' },
  { q: "Best investment of my career. ROI over the last 12 months: 847%. I recommend it without hesitation to all my clients.", n: 'Aïcha N.', role: 'Digital Agency', badge: '×8.5 ROI', init: 'AN', cat: 'business' },
  { q: "The email marketing course saved my business. Open rate went from 12% to 47%. I recovered tens of thousands of dollars in revenue.", n: 'Thomas L.', role: 'Infopreneur', badge: '+47% open rate', init: 'TL', cat: 'marketing' },
  { q: "I was skeptical. Then I took the copywriting module. My landing pages now convert at 23%. Industry average is 2–5%.", n: 'Camille R.', role: 'SaaS Founder', badge: '23% conversion', init: 'CR', cat: 'content' },
  { q: "Started from zero in SEO. Today: 85,000 organic visitors/month. The advanced SEO module alone is worth 100× its price.", n: 'David M.', role: 'Blogger / Publisher', badge: '85k visits/mo', init: 'DM', cat: 'marketing' },
  { q: "The funnel strategy taught here is exactly what top marketers use. $312k in revenue in 6 months on my first launch.", n: 'Léa B.', role: 'Business Coach', badge: '$312k in 6 months', init: 'LB', cat: 'funnels' },
  { q: "I launched my agency following the business program. First year: 8 recurring clients, $14,000/month MRR. Exceptional.", n: 'Nabil S.', role: 'Social Media Agency', badge: '$14k MRR', init: 'NS', cat: 'business' },
  { q: "The mindset workshop gave me the tools to overcome chronic procrastination. 3× my productivity. 3× my revenue. Correlated? Absolutely.", n: 'Isabelle F.', role: 'Freelance Designer', badge: '×3 productivity', init: 'IF', cat: 'mindset' },
]

export default async function ResultsPage() {
  const [siteStats, t] = await Promise.all([getSiteStats(), getTranslations('results')])

  const stats = [
    { n: `${siteStats.studentCount.toLocaleString('en-US')}+`, label: t('statStudents') },
    { n: `${siteStats.satisfactionPct}%`,                       label: t('statSatisfaction') },
    { n: `${siteStats.rating}/5`,                               label: t('statRating') },
    { n: `${siteStats.results90dayPct}%`,                       label: t('statResults') },
  ]
  return (
    <>
      <section className="page-hero res-hero">
        <div className="container">
          <RevealSection>
            <span className="eyebrow">{t('heroLabel')}</span>
            <h1>
              <em className="grad-text">{siteStats.studentCount.toLocaleString('en-US')}+</em> {t('heroTitle')}<br />
              {t('heroTitleSuffix')}
            </h1>
            <p>{t('heroSub')}</p>
          </RevealSection>

          <RevealSection>
            <div className="res-stats">
              {stats.map((s, i) => (
                <div key={i} className="res-stat">
                  <div className="res-stat-n grad-text">{s.n}</div>
                  <div className="res-stat-l">{s.label}</div>
                </div>
              ))}
            </div>
          </RevealSection>
        </div>
      </section>

      <section className="res-section">
        <div className="container">
          <div className="test-masonry">
            {testimonials.map((t, i) => (
              <RevealSection key={i} className={`reveal-delay-${(i % 4) + 1}`}>
                <div className="test-card glass-card">
                  <div className="test-stars">★★★★★</div>
                  <p className="test-quote">&ldquo;{t.q}&rdquo;</p>
                  <div className="test-author">
                    <div className="test-avatar">{t.init}</div>
                    <div>
                      <div className="test-name">{t.n}</div>
                      <div className="test-role">{t.role}</div>
                    </div>
                    <div className="test-badge">{t.badge}</div>
                  </div>
                </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      <section className="res-cta">
        <div className="container">
          <RevealSection>
            <div style={{textAlign:'center'}}>
              <h2 className="section-title" style={{marginBottom:16}}>
                Ready to become the<br />
                <em className="grad-text">next testimonial?</em>
              </h2>
              <p className="section-sub" style={{margin:'0 auto 40px',textAlign:'center'}}>
                Join those who chose to act. Access the same courses that changed their lives.
              </p>
              <Link href="/courses" className="btn-gold" style={{fontSize:'16px',padding:'18px 44px'}}>
                Browse all courses →
              </Link>
            </div>
          </RevealSection>
        </div>
      </section>

      <style>{`
        .res-hero h1 { font-size:clamp(48px,8vw,100px);font-weight:900;letter-spacing:-0.05em;line-height:0.92;margin:20px 0 20px; }
        .res-hero p { max-width:480px; }
        .res-stats { display:flex;gap:60px;flex-wrap:wrap;margin-top:60px;padding-top:48px;border-top:1px solid var(--border); }
        .res-stat-n { font-family:var(--H);font-size:clamp(36px,5vw,60px);font-weight:900;letter-spacing:-0.05em;line-height:1; }
        .res-stat-l { font-size:13px;color:var(--muted);margin-top:8px; }
        .res-section { padding:80px 0 120px; }
        .test-masonry { display:grid;grid-template-columns:repeat(3,1fr);gap:20px;align-items:start; }
        .test-card { padding:28px;display:flex;flex-direction:column;gap:16px; }
        .test-stars { color:var(--gold2);font-size:14px;letter-spacing:2px; }
        .test-quote { font-size:14px;line-height:1.8;color:var(--fg);flex:1;font-style:italic; }
        .test-author { display:flex;align-items:center;gap:12px;border-top:1px solid var(--border);padding-top:16px; }
        .test-avatar { width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,rgba(196,150,58,0.3),rgba(232,184,75,0.1));display:flex;align-items:center;justify-content:center;font-family:var(--H);font-weight:700;font-size:13px;color:var(--gold2);flex-shrink:0; }
        .test-name { font-family:var(--H);font-weight:700;font-size:13px; }
        .test-role { font-size:11px;color:var(--muted);margin-top:2px; }
        .test-badge { margin-left:auto;font-size:11px;font-weight:700;color:var(--gold2);background:rgba(196,150,58,0.08);border:1px solid rgba(196,150,58,0.15);padding:4px 10px;border-radius:100px;white-space:nowrap;flex-shrink:0; }
        .res-cta { padding:100px 0; background:linear-gradient(135deg,rgba(196,150,58,0.05) 0%,transparent 60%);border-top:1px solid var(--border); }
        @media(max-width:1024px){.test-masonry{grid-template-columns:repeat(2,1fr)}}
        @media(max-width:640px){.test-masonry{grid-template-columns:1fr}.res-stats{gap:32px}}
      `}</style>
    </>
  )
}
