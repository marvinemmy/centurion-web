import type { Metadata } from 'next'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import RevealSection from '@/components/RevealSection'
import FaqAccordion from './FaqAccordion'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('faq')
  return {
    title: 'FAQ — Marcus Vance',
    description: t('heroSub'),
  }
}

export default async function FaqPage() {
  const t = await getTranslations('faq')

  type FaqItem = { q: string; a: string }
  type FaqCategory = { cat: string; items: FaqItem[] }

  const rawItems = t.raw('items') as { cat: number; q: string; a: string }[]
  const cats: Record<number, string> = { 1: t('cat1'), 2: t('cat2'), 3: t('cat3'), 4: t('cat4') }

  const faqsByCat = new Map<string, FaqItem[]>()
  for (const item of rawItems) {
    const label = cats[item.cat] ?? cats[1]
    if (!faqsByCat.has(label)) faqsByCat.set(label, [])
    faqsByCat.get(label)!.push({ q: item.q, a: item.a })
  }

  const FAQS: FaqCategory[] = Array.from(faqsByCat.entries()).map(([cat, items]) => ({ cat, items }))

  return (
    <>
      <section className="page-hero faq-hero">
        <div className="container">
          <RevealSection>
            <span className="eyebrow">{t('heroLabel')}</span>
            <h1>
              {t('heroTitle')}<br />
              <em className="grad-text">{t('heroTitleEm')}</em>
            </h1>
            <p>{t('heroSub')}</p>
          </RevealSection>
        </div>
      </section>

      <section className="faq-section">
        <div className="container">
          <FaqAccordion faqs={FAQS} />

          <RevealSection>
            <div className="faq-cta glass-card">
              <div>
                <h3>{t('otherQ')}</h3>
                <p>{t('teamReply')}</p>
              </div>
              <Link href="/contact" className="btn-gold">{t('contactCta')}</Link>
            </div>
          </RevealSection>
        </div>
      </section>

      <style>{`
        .faq-hero h1 { font-size:clamp(48px,8vw,100px);font-weight:900;letter-spacing:-0.05em;line-height:0.92;margin:20px 0 20px; }
        .faq-hero p { max-width:440px; }
        .faq-section { padding:60px 0 120px; max-width:860px; margin:0 auto; }
        .faq-cta { padding:32px 40px;display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap;margin-top:60px; }
        .faq-cta h3 { font-family:var(--H);font-size:18px;font-weight:800;margin-bottom:6px; }
        .faq-cta p { font-size:14px;color:var(--muted); }
      `}</style>
    </>
  )
}
