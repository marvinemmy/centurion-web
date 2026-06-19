'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useTranslations, useLocale } from 'next-intl'
import { locales, localeNames } from '@/i18n/config'
export default function Nav() {
  const t = useTranslations('nav')
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [openDropdown, setOpenDropdown] = useState<'lang' | null>(null)
  const pathname = usePathname()
  const currentLocale = useLocale()

  function switchLocale(locale: string) {
    document.cookie = `NEXT_LOCALE=${locale}; path=/; max-age=31536000; SameSite=Lax`
    setOpenDropdown(null)
    window.location.reload()
  }

  const langOpen = openDropdown === 'lang'

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  useEffect(() => { setMenuOpen(false); setOpenDropdown(null) }, [pathname])

  const LP_PATHS = ['/l/', '/lp/']
  const isLandingPage = LP_PATHS.some(p => pathname.startsWith(p)) || pathname === '/' || pathname === ''

  const links = [
    { href: '/about',      label: t('about') },
    { href: '/blog',       label: t('blog') },
    { href: '/podcasts',   label: 'Podcasts' },
    { href: '/l/marcus',   label: 'MARCUS AI' },
    { href: '/intelligence', label: 'ELISE' },
    { href: '/network',    label: 'Network' },
    { href: '/pricing',    label: 'Pricing' },
    { href: '/download',   label: 'Download' },
  ]

  if (isLandingPage) return null

  const featuredLocales = ['en', 'fr', 'es', 'de', 'it', 'pt', 'ar', 'zh', 'ja', 'ko']
  const otherLocales = (locales as unknown as string[]).filter(l => !featuredLocales.includes(l))
  const orderedLocales = [...featuredLocales, ...otherLocales]

  return (
    <>
      <nav className={`v-nav${scrolled ? ' scrolled' : ''}${menuOpen ? ' open' : ''}`}>
        {/* Logo */}
        <Link href={'/'} className="v-nav-logo">
          <Image
            src="/logo.png"
            alt="Marcus Vance"
            width={1330}
            height={680}
            className="v-nav-logo-img"
            priority
          />
        </Link>

        {/* Center links */}
        <ul className="v-nav-links">
          {links.map(l => (
            <li key={l.href}>
              <Link
                href={l.href}
                className={pathname.startsWith(l.href) ? 'active' : ''}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Right actions */}
        <div className="v-nav-right">

          {/* Language switcher */}
          <div className={`v-lang${langOpen ? ' open' : ''}`}>
            <button
              className="v-lang-btn"
              onClick={() => setOpenDropdown(o => o === 'lang' ? null : 'lang')}
              aria-label={`${currentLocale.toUpperCase()} — change language`}
            >
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                <circle cx="6.5" cy="6.5" r="5.5" stroke="currentColor" strokeWidth="1.1"/>
                <ellipse cx="6.5" cy="6.5" rx="2.6" ry="5.5" stroke="currentColor" strokeWidth="1.1"/>
                <line x1="1" y1="6.5" x2="12" y2="6.5" stroke="currentColor" strokeWidth="1.1"/>
              </svg>
              <span>{currentLocale.toUpperCase()}</span>
            </button>
            {langOpen && (
              <div className="v-lang-drop">
                <div className="v-lang-grid">
                  {orderedLocales.map(loc => (
                    <button
                      key={loc}
                      className={`v-lang-opt${loc === currentLocale ? ' active' : ''}`}
                      onClick={() => switchLocale(loc)}
                    >
                      <span className="v-lang-code">{loc.toUpperCase()}</span>
                      <span className="v-lang-name">{localeNames[loc as keyof typeof localeNames]}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link href={'/download'} className="v-nav-cta">
            Download App
          </Link>
          <button
            className={`v-burger${menuOpen ? ' open' : ''}`}
            onClick={() => setMenuOpen(m => !m)}
            aria-label="Menu"
          >
            <span /><span /><span />
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      <div className={`v-mobile-menu${menuOpen ? ' open' : ''}`}>
        <div className="v-mm-inner">
          <div className="v-mm-links">
            <Link href={'/'} className="v-mm-link">{t('home')}</Link>
            {links.map(l => (
              <Link key={l.href} href={l.href} className="v-mm-link">
                {l.label}
              </Link>
            ))}
          </div>
          <div className="v-mm-footer">
            <Link href={'/download'} className="btn-gold" style={{ justifyContent: 'center', width: '100%', fontSize: '14px' }}>
              Download App
            </Link>
          </div>
        </div>
      </div>

      {/* Backdrop for dropdowns */}
      {langOpen && (
        <div className="v-lang-backdrop" onClick={() => setOpenDropdown(null)} />
      )}

      <style>{`
        .v-nav {
          position: fixed;
          top: 0; left: 0; right: 0;
          z-index: 9999;
          height: var(--nav-h);
          padding: 0 var(--page-px);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          background: transparent;
          border-bottom: 1px solid transparent;
          transition: background .4s, border-color .4s, backdrop-filter .4s;
        }
        .v-nav.scrolled {
          background: rgba(5,6,9,0.82);
          backdrop-filter: blur(28px);
          -webkit-backdrop-filter: blur(28px);
          border-color: var(--border);
        }
        .v-nav-logo {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 4px;
          text-decoration: none;
          flex-shrink: 0;
        }
        .v-nav-logo-img {
          height: 52px;
          width: auto;
          display: block;
          object-fit: contain;
        }
        .v-nav-links {
          display: flex;
          gap: 28px;
          list-style: none;
          align-items: center;
        }
        .v-nav-links a {
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .16em;
          text-transform: uppercase;
          color: var(--muted);
          text-decoration: none;
          transition: color .2s;
          position: relative;
        }
        .v-nav-links a::after {
          content: '';
          position: absolute;
          bottom: -2px; left: 0;
          width: 0; height: 1px;
          background: var(--gold);
          transition: width .3s cubic-bezier(.16,1,.3,1);
        }
        .v-nav-links a:hover, .v-nav-links a.active { color: var(--fg); }
        .v-nav-links a:hover::after, .v-nav-links a.active::after { width: 100%; }
        .v-nav-right {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .v-nav-contact {
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .16em;
          color: var(--muted);
          text-decoration: none;
          transition: color .2s;
          margin-left: 6px;
        }
        .v-nav-contact:hover { color: var(--fg); }
        .v-nav-cta {
          font-family: var(--MONO);
          font-size: 10px;
          font-weight: 400;
          letter-spacing: .16em;
          padding: 9px 18px;
          border: 1px solid rgba(196,150,58,.35);
          border-radius: 100px;
          color: var(--gold2);
          text-decoration: none;
          transition: background .2s, border-color .2s, color .2s;
          white-space: nowrap;
        }
        .v-nav-cta:hover {
          background: var(--gold);
          border-color: var(--gold);
          color: #000;
        }
        .v-nav-cta--auth {
          border-color: rgba(196,150,58,.55);
          color: var(--gold);
        }
        .v-nav-cta--auth:hover {
          background: var(--gold);
          border-color: var(--gold);
          color: #000;
        }
        .v-nav-signin {
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .16em;
          color: var(--muted);
          text-decoration: none;
          transition: color .2s;
          padding: 9px 4px;
          white-space: nowrap;
        }
        .v-nav-signin:hover { color: var(--fg); }
        /* Shared switcher button */
        .v-lang { position: relative; }
        .v-lang-btn {
          display: flex;
          align-items: center;
          gap: 5px;
          background: none;
          border: 1px solid var(--border);
          border-radius: 100px;
          padding: 6px 10px;
          color: var(--muted);
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .12em;
          cursor: pointer;
          transition: border-color .2s, color .2s;
          white-space: nowrap;
        }
        .v-lang-btn:hover, .v-lang.open .v-lang-btn {
          border-color: rgba(196,150,58,.35);
          color: var(--gold2);
        }
        /* Language dropdown */
        .v-lang-drop {
          position: absolute;
          top: calc(100% + 10px);
          right: 0;
          background: rgba(9,11,15,0.97);
          border: 1px solid var(--border2);
          border-radius: 12px;
          padding: 12px;
          backdrop-filter: blur(24px);
          z-index: 10000;
          min-width: 320px;
        }
        .v-lang-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 2px;
        }
        .v-lang-opt {
          display: flex;
          flex-direction: column;
          gap: 2px;
          padding: 8px 10px;
          border-radius: 6px;
          text-decoration: none;
          transition: background .15s;
        }
        .v-lang-opt:hover { background: var(--glass2); }
        .v-lang-opt.active { background: rgba(196,150,58,.08); }
        .v-lang-code {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .1em;
          color: var(--gold2);
        }
        .v-lang-opt.active .v-lang-code { color: var(--gold); }
        .v-lang-name {
          font-size: 10px;
          color: var(--muted);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .v-lang-backdrop {
          position: fixed;
          inset: 0;
          z-index: 9998;
        }
        /* Burger */
        .v-burger {
          display: none;
          flex-direction: column;
          gap: 5px;
          background: none;
          border: none;
          padding: 4px;
          cursor: pointer;
        }
        .v-burger span {
          display: block;
          width: 20px; height: 1.5px;
          background: var(--fg);
          transition: transform .3s, opacity .3s, width .3s;
        }
        .v-burger.open span:nth-child(1) { transform: translateY(6.5px) rotate(45deg); }
        .v-burger.open span:nth-child(2) { opacity: 0; width: 0; }
        .v-burger.open span:nth-child(3) { transform: translateY(-6.5px) rotate(-45deg); }
        /* Mobile */
        .v-mobile-menu {
          position: fixed;
          inset: 0;
          background: rgba(5,6,9,0.98);
          z-index: 9998;
          opacity: 0;
          pointer-events: none;
          transition: opacity .35s;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .v-mobile-menu.open { opacity: 1; pointer-events: all; }
        .v-mm-inner {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 40px;
          padding: 40px 24px;
          width: 100%;
          max-width: 440px;
        }
        .v-mm-links {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 24px;
          width: 100%;
        }
        .v-mm-link {
          font-family: var(--H);
          font-size: clamp(28px, 7vw, 48px);
          font-weight: 900;
          letter-spacing: -0.04em;
          color: var(--fg);
          text-decoration: none;
          transition: color .2s;
        }
        .v-mm-link:hover { color: var(--gold2); }
        .v-mm-footer { width: 100%; }
        @media (max-width: 900px) {
          .v-nav-links, .v-nav-contact { display: none; }
          .v-burger { display: flex; }
        }
        @media (max-width: 600px) {
          .v-nav-cta { display: none; }
          .v-lang-drop { min-width: 280px; right: -40px; }
          .v-lang-grid { grid-template-columns: repeat(3, 1fr); }
        }
        @media (max-width: 480px) {
          .v-nav-signin { display: none; }
          .v-lang-btn { padding: 5px 8px; font-size: 8px; gap: 4px; }
          .v-lang-drop { min-width: 260px; right: -20px; }
          .v-lang-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 360px) {
          .v-nav { padding: 0 14px; }
          .v-nav-right { gap: 6px; }
          .v-nav-logo-tag { display: none; }
        }
      `}</style>
    </>
  )
}
