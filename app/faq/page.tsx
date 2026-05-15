import type { Metadata } from 'next'
import Link from 'next/link'
import RevealSection from '@/components/RevealSection'
import FaqAccordion from './FaqAccordion'

export const metadata: Metadata = {
  title: 'FAQ — Frequently asked questions',
  description: 'All your questions about Marcus Vance courses, access, guarantees, and results.',
}

const FAQS = [
  {
    cat: 'Courses & Access',
    items: [
      { q: 'How do I access courses after purchase?', a: 'As soon as your order is confirmed, you receive an email with your login credentials. You can start immediately from any device — computer, tablet, or mobile.' },
      { q: 'Is lifetime access really included?', a: 'Yes, absolutely. Once you purchase, you have lifetime access to the course and all future updates at no extra cost.' },
      { q: 'Are courses updated regularly?', a: 'Yes. Digital marketing evolves constantly. Our courses are updated at least twice a year to stay aligned with the latest strategies that work.' },
      { q: 'Can I access courses from multiple devices?', a: 'Yes, your access is personal but multi-device. You can log in from your computer, tablet, and smartphone simultaneously.' },
    ]
  },
  {
    cat: 'Payment & Pricing',
    items: [
      { q: 'What payment methods do you accept?', a: 'Credit card (Visa, Mastercard, Amex), PayPal, and 3–4 installment payment on select offers. All transactions are SSL secured.' },
      { q: 'Are there hidden fees?', a: 'None. The displayed price is the final price. No subscription, no monthly fees, no surprises.' },
      { q: 'Is installment payment available?', a: 'Yes, depending on the offer and amount, 3-installment payment with no fees is available. Details are shown on each course page.' },
    ]
  },
  {
    cat: 'Guarantees',
    items: [
      { q: 'What is your refund policy?', a: 'We offer an unconditional 30-day money-back guarantee. If you are not satisfied within 30 days of purchase, you are fully refunded, no questions asked.' },
      { q: 'Does the guarantee apply to all courses?', a: 'Yes, all individual courses benefit from the 30-day guarantee. Bundles may have specific conditions noted on their page.' },
    ]
  },
  {
    cat: 'Results',
    items: [
      { q: 'How quickly can I see results?', a: '73% of our students report their first measurable results within the first 90 days. This of course depends on application and time invested.' },
      { q: 'Do these courses work if I start from zero?', a: 'Absolutely. Many of our best testimonials come from students who started with no experience or audience. Every course starts from the basics and builds up progressively.' },
      { q: 'Is there support if I have questions?', a: 'Yes, every course includes access to our private community where you can ask questions, interact with other students, and receive feedback. A support team is also available by email.' },
    ]
  },
]

export default function FaqPage() {
  return (
    <>
      <section className="page-hero faq-hero">
        <div className="container">
          <RevealSection>
            <span className="eyebrow">FAQ — SUPPORT</span>
            <h1>
              All your<br />
              <em className="grad-text">answers.</em>
            </h1>
            <p>The most frequently asked questions about our courses, our method, and our guarantees.</p>
          </RevealSection>
        </div>
      </section>

      <section className="faq-section">
        <div className="container">
          <FaqAccordion faqs={FAQS} />

          <RevealSection>
            <div className="faq-cta glass-card">
              <div>
                <h3>Still have questions?</h3>
                <p>Our team responds within 24 business hours.</p>
              </div>
              <Link href="/contact" className="btn-gold">Contact support →</Link>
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
