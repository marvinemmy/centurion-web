import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import RevealSection from '@/components/RevealSection'
import ContactForm from './ContactForm'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('contact')
  return {
    title: `Contact — Marcus Vance`,
    description: t('heroSub'),
  }
}

export default async function ContactPage() {
  const t = await getTranslations('contact')

  const infoItems = [
    { titleKey: 'info1Title' as const, descKey: 'info1Desc' as const },
    { titleKey: 'info2Title' as const, descKey: 'info2Desc' as const },
    { titleKey: 'info3Title' as const, descKey: 'info3Desc' as const },
  ]

  return (
    <>
      <section className="page-hero contact-hero">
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

      <section className="contact-section">
        <div className="container contact-layout">
          <div className="contact-info">
            <RevealSection>
              <div className="contact-info-items">
                {infoItems.map((item, i) => (
                  <div key={i} className="ci-item glass-card">
                    <div className="ci-dot" />
                    <div>
                      <h3>{t(item.titleKey)}</h3>
                      <p>{t(item.descKey)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </RevealSection>
          </div>

          <RevealSection>
            <ContactForm />
          </RevealSection>
        </div>
      </section>

      <style>{`
        .contact-hero h1 { font-size:clamp(48px,8vw,100px);font-weight:900;letter-spacing:-0.05em;line-height:0.92;margin:20px 0 20px; }
        .contact-hero p { max-width:460px; }
        .contact-section { padding:60px 0 120px; }
        .contact-layout { display:grid;grid-template-columns:1fr 1.2fr;gap:60px;align-items:start; }
        .contact-info-items { display:flex;flex-direction:column;gap:16px; }
        .ci-item { display:flex;align-items:flex-start;gap:16px;padding:24px; }
        .ci-dot { width:6px;height:6px;border-radius:50%;background:var(--gold);flex-shrink:0;margin-top:6px; }
        .ci-item h3 { font-family:var(--H);font-size:15px;font-weight:700;margin-bottom:6px; }
        .ci-item p { font-size:13px;color:var(--muted);line-height:1.65; }
        @media(max-width:900px){.contact-layout{grid-template-columns:1fr}}
      `}</style>
    </>
  )
}
