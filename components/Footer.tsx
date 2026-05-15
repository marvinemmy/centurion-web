import Link from 'next/link'
import Image from 'next/image'
import { getTranslations } from 'next-intl/server'

export default async function Footer() {
  const t = await getTranslations('footer')
  const tNav = await getTranslations('nav')
  const year = new Date().getFullYear()
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <Image
              src="/logo.png"
              alt="Marcus Vance"
              width={1330}
              height={680}
              className="footer-logo-img"
            />
            <p>{t('tagline')}</p>
          </div>
          <div className="footer-cols">
            <div className="footer-col">
              <p className="footer-col-heading">{t('formations')}</p>
              <Link href="/courses">{t('allFormations')}</Link>
              <Link href="/courses?cat=marketing">Digital Marketing</Link>
              <Link href="/courses?cat=funnels">Funnels &amp; Conversion</Link>
              <Link href="/courses?cat=business">Online Business</Link>
              <Link href="/pricing">{tNav('pricing')}</Link>
            </div>
            <div className="footer-col">
              <p className="footer-col-heading">{t('resources')}</p>
              <Link href="/blog">{tNav('blog')}</Link>
              <Link href="/podcasts">{tNav('podcast')}</Link>
              <Link href="/results">{tNav('results')}</Link>
              <Link href="/about">{tNav('about')}</Link>
              <Link href="/affiliate">Affiliate</Link>
              <Link href="/faq">{tNav('faq')}</Link>
              <Link href="/contact">{tNav('contact')}</Link>
            </div>
            <div className="footer-col">
              <p className="footer-col-heading">{t('legal')}</p>
              <Link href="/privacy">{t('privacy')}</Link>
              <Link href="/terms">{t('terms')}</Link>
              <Link href="/refund">{t('refund')}</Link>
            </div>
            <div className="footer-col">
              <p className="footer-col-heading">Company</p>
              <Link href="/intelligence" style={{ color: 'var(--gold2)' }}>✦ Marcus Intelligence</Link>
              <Link href="/team">The Team — 18 Agents</Link>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>&copy; {year} Lucky North Star LLC &mdash; {t('rights')}</span>
          <div className="footer-socials">
            <a href="https://www.instagram.com/marcusvanceofficial" aria-label="IG — Instagram" target="_blank" rel="noopener noreferrer">IG</a>
            <a href="https://www.youtube.com/@marcusvanceofficial" aria-label="YT — YouTube" target="_blank" rel="noopener noreferrer">YT</a>
            <a href="https://www.linkedin.com/in/marcusvance" aria-label="LI — LinkedIn" target="_blank" rel="noopener noreferrer">LI</a>
          </div>
        </div>
      </div>
      <style>{`
        .site-footer {
          border-top: 1px solid var(--border);
          padding: 80px 0 32px;
          background: var(--bg1);
        }
        .footer-top {
          display: grid;
          grid-template-columns: 1fr 2fr;
          gap: 80px;
          padding-bottom: 60px;
          border-bottom: 1px solid var(--border);
          margin-bottom: 32px;
        }
        .footer-logo-img {
          height: 44px;
          width: auto;
          display: block;
          object-fit: contain;
          margin-bottom: 16px;
        }
        .footer-brand p {
          font-size: 14px;
          color: var(--muted);
          line-height: 1.7;
          max-width: 280px;
        }
        .footer-cols {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 40px;
        }
        .footer-col { display: flex; flex-direction: column; gap: 12px; }
        .footer-col-heading {
          font-family: var(--H);
          font-size: 13px;
          font-weight: 700;
          letter-spacing: .06em;
          text-transform: uppercase;
          color: var(--fg);
          margin-bottom: 4px;
        }
        .footer-col a {
          font-size: 13px;
          color: var(--muted);
          text-decoration: none;
          transition: color 0.2s;
        }
        .footer-col a:hover { color: var(--gold2); }
        .footer-bottom {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 16px;
        }
        .footer-bottom span {
          font-size: 12px;
          color: var(--muted);
        }
        .footer-socials {
          display: flex;
          gap: 16px;
        }
        .footer-socials a {
          font-family: var(--H);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: .08em;
          color: var(--muted);
          text-decoration: none;
          transition: color 0.2s;
        }
        .footer-socials a:hover { color: var(--gold2); }
        @media (max-width: 900px) {
          .footer-top { grid-template-columns: 1fr; gap: 40px; }
          .footer-cols { grid-template-columns: repeat(2, 1fr); }
          .site-footer { padding: 60px 0 28px; }
        }
        @media (max-width: 600px) {
          .footer-cols { grid-template-columns: 1fr 1fr; }
          .site-footer { padding: 48px 0 24px; }
          .footer-top { padding-bottom: 40px; margin-bottom: 24px; }
        }
        @media (max-width: 480px) {
          .footer-cols { grid-template-columns: 1fr; }
          .footer-brand p { max-width: 100%; }
        }
      `}</style>
    </footer>
  )
}
