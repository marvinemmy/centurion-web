import type { Metadata } from 'next'
import RevealSection from '@/components/RevealSection'
import ContactForm from './ContactForm'

export const metadata: Metadata = {
  title: 'Contact — Marcus Vance',
  description: 'A question about our courses? Our team responds within 24h.',
}

export default function ContactPage() {
  return (
    <>
      <section className="page-hero contact-hero">
        <div className="container">
          <RevealSection>
            <span className="eyebrow">CONTACT — SUPPORT</span>
            <h1>
              Solve it<br />
              <em className="grad-text">in seconds.</em>
            </h1>
            <p>Select your topic — most issues resolve instantly without opening a ticket. A human agent is always available if needed.</p>
          </RevealSection>
        </div>
      </section>

      <section className="contact-section">
        <div className="container contact-layout">
          <div className="contact-info">
            <RevealSection>
              <div className="contact-info-items">
                {[
                  { title: 'Self-serve first', desc: 'Most issues — refunds, billing, access — resolve in under 60 seconds using the knowledge base. No wait.' },
                  { title: 'AI response', desc: 'If you open a ticket, Marcus AI reviews it within minutes and provides a personalised answer.' },
                  { title: 'Human follow-up', desc: 'A human agent reviews every open ticket. Complex issues are escalated within 24h.' },
                ].map((item, i) => (
                  <div key={i} className="ci-item glass-card">
                    <div className="ci-dot" />
                    <div>
                      <h3>{item.title}</h3>
                      <p>{item.desc}</p>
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
