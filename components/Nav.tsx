'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { locales, localeNames } from '@/i18n/config'
import { currencies, type CurrencyCode } from '@/lib/currency'
import { useCurrency } from './CurrencyProvider'
import { createClient } from '@/lib/supabase/client'

const DEFAULT_LOCALE = 'en'

function getLocaleFromPath(pathname: string): string {
  const seg = pathname.split('/')[1]
  return (locales as readonly string[]).includes(seg) ? seg : DEFAULT_LOCALE
}

function buildLocaleUrl(pathname: string, targetLocale: string, currentLocale: string): string {
  let path = pathname
  if (currentLocale !== DEFAULT_LOCALE) {
    const prefix = `/${currentLocale}`
    if (path.startsWith(prefix + '/')) path = path.slice(prefix.length)
    else if (path === prefix) path = '/'
  }
  if (targetLocale === DEFAULT_LOCALE) return path || '/'
  return `/${targetLocale}${path === '/' ? '' : path}`
}

export default function Nav() {
  const t = useTranslations('nav')
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [openDropdown, setOpenDropdown] = useState<'lang' | 'curr' | null>(null)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const pathname = usePathname()
  const currentLocale = getLocaleFromPath(pathname)
  const { currency, setCurrency, symbol } = useCurrency()

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return
    const supabase = createClient()
    supabase.auth.getSession().then(({ data }) => {
      setIsLoggedIn(!!data.session)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsLoggedIn(!!session)
    })
    return () => subscription.unsubscribe()
  }, [])

  const langOpen = openDropdown === 'lang'
  const currOpen = openDropdown === 'curr'

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  useEffect(() => { setMenuOpen(false); setOpenDropdown(null) }, [pathname])

  const links = [
    { href: '/courses',   label: t('formations') },
    { href: '/podcasts',  label: t('podcast') },
    { href: '/about',     label: t('about') },
    { href: '/blog',      label: t('blog') },
    { href: '/results',   label: t('results') },
    { href: '/pricing',   label: t('pricing') },
  ].map(l => ({ ...l, href: buildLocaleUrl(l.href, currentLocale, DEFAULT_LOCALE) }))

  const featuredLocales = ['en', 'fr', 'es', 'de', 'it', 'pt', 'ar', 'zh', 'ja', 'ko']
  const otherLocales = (locales as unknown as string[]).filter(l => !featuredLocales.includes(l))
  const orderedLocales = [...featuredLocales, ...otherLocales]

  const currencyList = Object.entries(currencies) as [CurrencyCode, typeof currencies[CurrencyCode]][]

  return (
    <>
      <nav className={`v-nav${scrolled ? ' scrolled' : ''}${menuOpen ? ' open' : ''}`}>
        {/* Logo */}
        <Link href={buildLocaleUrl('/', currentLocale, DEFAULT_LOCALE)} className="v-nav-logo">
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

          {/* Currency switcher */}
          <div className={`v-lang${currOpen ? ' open' : ''}`}>
            <button
              className="v-lang-btn"
              onClick={() => setOpenDropdown(o => o === 'curr' ? null : 'curr')}
              aria-label={`${currency} — change currency`}
            >
              <span className="v-curr-sym">{symbol}</span>
              <span>{currency}</span>
            </button>
            {currOpen && (
              <div className="v-curr-drop">
                {currencyList.map(([code, info]) => (
                  <button
                    key={code}
                    className={`v-curr-opt${code === currency ? ' active' : ''}`}
                    onClick={() => { setCurrency(code); setOpenDropdown(null) }}
                  >
                    <span className="v-curr-sym-lg">{info.symbol}</span>
                    <span className="v-curr-code">{code}</span>
                    <span className="v-curr-name">{info.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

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
                    <a
                      key={loc}
                      href={buildLocaleUrl(pathname, loc, currentLocale)}
                      className={`v-lang-opt${loc === currentLocale ? ' active' : ''}`}
                      onClick={() => setOpenDropdown(null)}
                    >
                      <span className="v-lang-code">{loc.toUpperCase()}</span>
                      <span className="v-lang-name">{localeNames[loc as keyof typeof localeNames]}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link href={buildLocaleUrl('/contact', currentLocale, DEFAULT_LOCALE)} className="v-nav-contact">
            <span className="mono" style={{ fontSize: '10px' }}>CONTACT</span>
          </Link>
          {isLoggedIn ? (
            <Link href="/dashboard" className="v-nav-cta v-nav-cta--auth">
              {t('myDashboard')}
            </Link>
          ) : (
            <>
              <Link href={buildLocaleUrl('/login', currentLocale, DEFAULT_LOCALE)} className="v-nav-signin">
                {t('signIn')}
              </Link>
              <Link href={buildLocaleUrl('/pricing', currentLocale, DEFAULT_LOCALE)} className="v-nav-cta">
                {t('start')}
              </Link>
            </>
          )}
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
            <Link href={buildLocaleUrl('/', currentLocale, DEFAULT_LOCALE)} className="v-mm-link">{t('home')}</Link>
            {links.map(l => (
              <Link key={l.href} href={l.href} className="v-mm-link">
                {l.label}
              </Link>
            ))}
            <Link href={buildLocaleUrl('/contact', currentLocale, DEFAULT_LOCALE)} className="v-mm-link">Contact</Link>
          </div>
          <div className="v-mm-footer">
            {isLoggedIn ? (
              <Link href="/dashboard" className="btn-gold" style={{ justifyContent: 'center', width: '100%', fontSize: '14px' }}>
                {t('myDashboard')}
              </Link>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', width: '100%' }}>
                <Link href={buildLocaleUrl('/login', currentLocale, DEFAULT_LOCALE)} className="btn-outline" style={{ justifyContent: 'center', width: '100%', fontSize: '14px' }}>
                  {t('signIn')}
                </Link>
                <Link href={buildLocaleUrl('/pricing', currentLocale, DEFAULT_LOCALE)} className="btn-gold" style={{ justifyContent: 'center', width: '100%', fontSize: '14px' }}>
                  {t('getStarted')}
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Backdrop for dropdowns */}
      {(langOpen || currOpen) && (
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
        /* Currency symbol in button */
        .v-curr-sym {
          font-family: var(--H);
          font-size: 11px;
          font-weight: 700;
          color: var(--gold2);
        }
        /* Currency dropdown */
        .v-curr-drop {
          position: absolute;
          top: calc(100% + 10px);
          right: 0;
          background: rgba(9,11,15,0.97);
          border: 1px solid var(--border2);
          border-radius: 12px;
          padding: 8px;
          backdrop-filter: blur(24px);
          z-index: 10000;
          min-width: 220px;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .v-curr-opt {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 9px 12px;
          border-radius: 6px;
          background: none;
          border: none;
          cursor: pointer;
          transition: background .15s;
          width: 100%;
          text-align: left;
        }
        .v-curr-opt:hover { background: var(--glass2); }
        .v-curr-opt.active { background: rgba(196,150,58,.08); }
        .v-curr-sym-lg {
          font-family: var(--H);
          font-size: 13px;
          font-weight: 700;
          color: var(--gold2);
          width: 22px;
          text-align: center;
          flex-shrink: 0;
        }
        .v-curr-code {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .1em;
          color: var(--fg);
          width: 28px;
          flex-shrink: 0;
        }
        .v-curr-opt.active .v-curr-code { color: var(--gold); }
        .v-curr-name {
          font-size: 11px;
          color: var(--muted);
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
          .v-curr-drop { right: -60px; }
        }
        @media (max-width: 480px) {
          .v-nav-signin { display: none; }
          .v-lang-btn { padding: 5px 8px; font-size: 8px; gap: 4px; }
          .v-curr-sym { font-size: 10px; }
          .v-lang-drop { min-width: 260px; right: -20px; }
          .v-lang-grid { grid-template-columns: repeat(2, 1fr); }
          .v-curr-drop { min-width: 200px; right: -10px; }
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
