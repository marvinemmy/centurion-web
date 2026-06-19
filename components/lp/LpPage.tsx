'use client'

import { useEffect, useRef, useState } from 'react'
import type { LpContent, LpVariant } from '@/lib/ab'
import { APK_URL, TESTIMONIALS } from '@/lib/ab'

interface Props {
  content: LpContent
  variant: LpVariant
  locale: string
  uiStrings: Record<string, string>
}

/* ─── Magnetic button hook ─────────────────────────────────── */
function useMagneticButton(ref: React.RefObject<HTMLAnchorElement | null>, strength = 0.35) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const dx = (e.clientX - cx) * strength
      const dy = (e.clientY - cy) * strength
      el.style.transform = `translate(${dx}px, ${dy}px)`
    }
    const onLeave = () => { el.style.transform = 'translate(0,0)' }
    el.addEventListener('mousemove', onMove)
    el.addEventListener('mouseleave', onLeave)
    return () => { el.removeEventListener('mousemove', onMove); el.removeEventListener('mouseleave', onLeave) }
  }, [ref, strength])
}

/* ─── Animated counter ─────────────────────────────────── */
function Counter({ target, suffix = '' }: { target: number | string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const numTarget = typeof target === 'string' ? parseFloat(target) : target
    if (isNaN(numTarget)) { el.textContent = String(target) + suffix; return }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      const duration = 1800
      const start = performance.now()
      const tick = (now: number) => {
        const t = Math.min((now - start) / duration, 1)
        const ease = 1 - Math.pow(1 - t, 3)
        const val = numTarget * ease
        el.textContent = (Number.isInteger(numTarget) ? Math.floor(val).toLocaleString() : val.toFixed(1)) + suffix
        if (t < 1) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    }, { threshold: 0.5 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [target, suffix])
  return <span ref={ref}>{typeof target === 'number' ? '0' : target}{suffix}</span>
}

/* ─── Section reveal hook ─────────────────────────────────── */
function useReveal(threshold = 0.12) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        el.style.opacity = '1'
        el.style.transform = 'translateY(0)'
        observer.disconnect()
      }
    }, { threshold })
    observer.observe(el)
    return () => observer.disconnect()
  }, [threshold])
  return ref
}

/* ─── GSAP parallax hero ─────────────────────────────────── */
function useHeroParallax(bgRef: React.RefObject<HTMLDivElement | null>, orbRef: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    let gsap: typeof import('gsap').gsap | undefined
    let ctx: { revert: () => void } | undefined
    ;(async () => {
      const g = await import('gsap')
      const { ScrollTrigger } = await import('gsap/ScrollTrigger')
      g.gsap.registerPlugin(ScrollTrigger)
      gsap = g.gsap
      const g2 = gsap
      ctx = g2.context(() => {
        if (bgRef.current) {
          g2.to(bgRef.current, {
            yPercent: -18,
            ease: 'none',
            scrollTrigger: { trigger: bgRef.current.parentElement, start: 'top top', end: 'bottom top', scrub: true },
          })
        }
        if (orbRef.current) {
          g2.to(orbRef.current, {
            yPercent: -30,
            ease: 'none',
            scrollTrigger: { trigger: orbRef.current.parentElement, start: 'top top', end: 'bottom top', scrub: true },
          })
        }
      })
    })()
    return () => ctx?.revert()
  }, [bgRef, orbRef])
}

/* ─── Word reveal ─────────────────────────────────── */
function WordReveal({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const words = text.split(' ')
    el.innerHTML = words.map(w => `<span class="lp-word" style="display:inline-block;overflow:hidden;vertical-align:bottom"><span class="lp-word-inner" style="display:inline-block;transform:translateY(110%);transition:transform 0.7s cubic-bezier(0.22,1,0.36,1)">${w}</span></span>`).join(' ')
    const inners = el.querySelectorAll<HTMLSpanElement>('.lp-word-inner')
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      inners.forEach((inner, i) => {
        setTimeout(() => { inner.style.transform = 'translateY(0)' }, delay + i * 60)
      })
    }, { threshold: 0.1 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [text, delay])
  return <span ref={ref} className={className}>{text}</span>
}

/* ─── FAQ accordion item ─────────────────────────────────── */
function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', padding: '0' }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '22px 0', textAlign: 'left', gap: 16 }}
        aria-expanded={open}
      >
        <span style={{ fontSize: 16, fontWeight: 600, color: '#F2F2F2', fontFamily: "'Figtree', sans-serif", lineHeight: 1.4 }}>{q}</span>
        <span style={{ color: '#C4963A', fontSize: 20, fontWeight: 300, flexShrink: 0, transition: 'transform 0.3s', transform: open ? 'rotate(45deg)' : 'rotate(0deg)' }}>+</span>
      </button>
      {open && (
        <p style={{ fontSize: 15, color: '#a0a0a0', lineHeight: 1.7, paddingBottom: 22, margin: 0, fontFamily: "'Inter', sans-serif" }}>{a}</p>
      )}
    </div>
  )
}

export default function LpPage({ content, variant, locale, uiStrings }: Props) {
  const isRtl = locale === 'ar'
  const btnRef = useRef<HTMLAnchorElement>(null)
  const bgRef = useRef<HTMLDivElement>(null)
  const orbRef = useRef<HTMLDivElement>(null)
  const r1 = useReveal(); const r2 = useReveal(); const r3 = useReveal()
  const r4 = useReveal(); const r5 = useReveal(); const r6 = useReveal()
  const r7 = useReveal(); const r8 = useReveal()
  const r9 = useReveal(); const r10 = useReveal()
  const r11 = useReveal()

  useMagneticButton(btnRef)
  useHeroParallax(bgRef, orbRef)

  const dl = uiStrings.dl ?? 'Download Free'
  const howTitle = uiStrings.howTitle ?? '3 steps. That\'s all.'
  const howEyebrow = uiStrings.howEyebrow ?? 'HOW IT WORKS'
  const featEyebrow = uiStrings.featEyebrow ?? 'WHAT YOU GET'
  const tTitle = uiStrings.tTitle ?? 'Real people. Real results.'
  const tEyebrow = uiStrings.tEyebrow ?? 'FIELD NOTES'
  const lastEyebrow = uiStrings.lastEyebrow ?? 'ONE TAP AWAY'
  const lastNote = uiStrings.lastNote ?? 'FREE DOWNLOAD · ANDROID · OFFLINE-READY'
  const proof = uiStrings.proof ?? '50,000+ learners • 4.9★ • Free'
  const stickBtn = uiStrings.stickBtn ?? 'Download Free'
  const noCc = uiStrings.noCc ?? 'No credit card required'

  return (
    <div style={{ background: '#0A0A0A', color: '#F2F2F2', fontFamily: "'Inter', sans-serif", direction: isRtl ? 'rtl' : 'ltr' }}>

      {/* ── Funnel Header — logo only, zero exit links ── */}
      <header style={S.funnelHeader}>
        <div style={S.funnelHeaderInner}>
          <div style={S.funnelLogo}>
            <div style={S.funnelLogoDot} />
            <span style={S.funnelLogoText}>Marcus Vance</span>
          </div>
          <a href={APK_URL} download style={S.funnelHeaderCta}>{dl} ↓</a>
        </div>
      </header>

      {/* ── Sticky bottom bar — mobile CTA ── */}
      <div style={S.stickyBar}>
        <span style={S.stickyText}>{uiStrings.stick ?? '877 courses · 113 podcasts · Free on Android'}</span>
        <a href={APK_URL} download style={S.stickyBtn}>{stickBtn}</a>
      </div>

      {/* ══════════════════════════════════════
          SECTION 1 — HERO
      ══════════════════════════════════════ */}
      <section style={S.hero} aria-label="Hero">
        {/* Parallax radial glow */}
        <div ref={bgRef} style={S.heroBg} />
        {/* Parallax orb */}
        <div ref={orbRef} style={S.heroOrb} />
        {/* Grain */}
        <div style={S.grain} />

        <div style={S.heroInner}>
          <div style={S.heroBadge}>
            <span style={S.heroBadgeLabel}>{content.badge}</span>
            <span style={S.heroBadgeDot}>·</span>
            <span style={S.heroBadgeLabel}>MARCUS VANCE — 2026</span>
          </div>

          <div style={S.heroEyebrow}>{content.eyebrow}</div>

          <h1 style={S.heroH1}>
            {content.h1.map((line, i) => (
              <span key={i} style={{ display: 'block' }}>
                {i === content.h1em
                  ? <span style={S.gradText}><WordReveal text={line} delay={i * 80} /></span>
                  : <WordReveal text={line} delay={i * 80} />
                }
              </span>
            ))}
          </h1>

          <p style={S.heroSub}>{content.sub}</p>

          <div style={S.heroCtas}>
            <a ref={btnRef} href={APK_URL} download style={S.ctaPrimary} data-variant={variant}>
              {content.ctaPrimary}
            </a>
            <div style={S.ctaSecondaryWrap}>
              <span style={S.ctaNoCc}>{noCc}</span>
            </div>
          </div>

          {/* Hero stats chips */}
          <div style={S.heroStats}>
            {[
              { val: 50000, suffix: '+', label: uiStrings.statU ?? 'Learners' },
              { val: 877, suffix: '', label: uiStrings.statC ?? 'Courses' },
              { val: '4.9', suffix: '★', label: uiStrings.statR ?? 'Rating' },
              { val: 113, suffix: '', label: uiStrings.statP ?? 'Podcasts' },
            ].map((s, i) => (
              <div key={i} style={S.heroStatChip}>
                <span style={S.heroStatVal}><Counter target={s.val} suffix={s.suffix} /></span>
                <span style={S.heroStatLabel}>{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div style={S.scrollIndicator}>
          <div style={S.scrollLine} />
          <span style={S.scrollLabel}>SCROLL</span>
        </div>
      </section>

      {/* ══════════════════════════════════════
          SECTION 2 — PAIN
      ══════════════════════════════════════ */}
      <section style={S.pain} aria-label="Pain points">
        <div ref={r1} style={S.revealSection} data-visible="false">
          <div style={S.painInner}>
            <span style={S.painEyebrow}>— THE PROBLEM —</span>
            <h2 style={S.painH2}>{content.painTitle}</h2>
            <ul style={S.painList}>
              {content.painPoints.map((point, i) => (
                <li key={i} style={S.painItem}>
                  <span style={S.painNum}>0{i + 1}</span>
                  <span style={S.painText}>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── CTA Bridge 1 — after pain identification ── */}
      <div style={S.ctaBridge}>
        <a href={APK_URL} download style={S.ctaBridgeBtn}>{content.ctaPrimary}</a>
        <span style={S.ctaBridgeNote}>{noCc}</span>
      </div>

      {/* ══════════════════════════════════════
          SECTION 3 — SOLUTION
      ══════════════════════════════════════ */}
      <section style={S.solution} aria-label="Solution">
        <div ref={r2} style={S.revealSection} data-visible="false">
          <div style={S.solutionInner}>
            <div style={S.solutionLeft}>
              <span style={S.solutionEyebrow}>— THE SOLUTION —</span>
              <h2 style={S.solutionH2}>{content.solutionTitle}</h2>
              <p style={S.solutionSub}>{content.solutionSub}</p>
              <a href={APK_URL} download style={S.ctaOutline}>{dl} →</a>
            </div>
            <div style={S.solutionRight}>
              <PhoneMockup />
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          SECTION 4 — FEATURES (benefits)
      ══════════════════════════════════════ */}
      <section style={S.features} aria-label="Features">
        <div ref={r4} style={S.revealSection} data-visible="false">
          <div style={S.sectionHeader}>
            <span style={S.sectionEyebrow}>{featEyebrow}</span>
            <h2 style={S.sectionTitle}>
              {uiStrings.f1t ?? '877+ Courses'} ·{' '}
              <span style={S.gradText}>{uiStrings.f3t ?? '30+ AI Agents'}</span>
            </h2>
          </div>
          <div style={S.featGrid}>
            {[
              { num: '01', title: uiStrings.f1t ?? '877+ Courses', desc: uiStrings.f1d ?? 'Marketing, funnels, business, mindset — built for execution.', icon: '📚' },
              { num: '02', title: uiStrings.f2t ?? '113 Podcasts', desc: uiStrings.f2d ?? 'Exclusive audio series from top operators.', icon: '🎙️' },
              { num: '03', title: uiStrings.f3t ?? '30+ AI Agents', desc: uiStrings.f3d ?? 'ELISE-powered intelligence. Adapts and executes for you.', icon: '⚡' },
            ].map((f, i) => (
              <div key={i} style={S.featCard}>
                <span style={S.featIcon}>{f.icon}</span>
                <span style={S.featNum}>{f.num}</span>
                <h3 style={S.featTitle}>{f.title}</h3>
                <p style={S.featDesc}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          SECTION 5 — STATS (social proof numbers)
      ══════════════════════════════════════ */}
      <section style={S.stats} aria-label="Stats">
        <div ref={r3} style={S.revealSection} data-visible="false">
          <div style={S.statsInner}>
            {[
              { val: 50000, suffix: '+', label: uiStrings.statU ?? 'Active Learners' },
              { val: 877, suffix: '+', label: uiStrings.statC ?? 'Courses' },
              { val: '4.9', suffix: '★', label: uiStrings.statR ?? 'App Rating' },
              { val: 113, suffix: '', label: uiStrings.statP ?? 'Podcasts' },
            ].map((s, i) => (
              <div key={i} style={S.statCard}>
                <span style={S.statVal}><Counter target={s.val} suffix={s.suffix} /></span>
                <span style={S.statLabel}>{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Bridge 2 — after social proof ── */}
      <div ref={r9} style={{ ...S.revealSection, ...S.ctaBridgeLarge }} data-visible="false">
        <div style={S.ctaBridgeLargeInner}>
          <p style={S.ctaBridgeLargeText}>{proof}</p>
          <a href={APK_URL} download style={S.ctaPrimary}>{dl} ↓</a>
          <span style={S.ctaBridgeNote}>{noCc}</span>
        </div>
      </div>

      {/* ══════════════════════════════════════
          SECTION 5B — APP DETAILS
          Courses by category · Podcasts · Quiz · Offline
      ══════════════════════════════════════ */}
      <section style={S.appDetails} aria-label="App features detail">
        <div ref={r7} style={S.revealSection} data-visible="false">
          <div style={S.appDetailsInner}>

            {/* Left: Courses breakdown */}
            <div style={S.adLeft}>
              <span style={S.sectionEyebrow}>{uiStrings.appDetailsEyebrow ?? 'INSIDE THE APP'}</span>
              <h2 style={S.adTitle}>{uiStrings.appDetailsTitle ?? '5 disciplines. 877 courses.'}</h2>
              <p style={S.adSub}>{uiStrings.appDetailsSub ?? 'Each course → lessons → quiz. Validate each module before moving on.'}</p>

              <div style={S.catList}>
                {[
                  { icon: '📣', title: uiStrings.cat1 ?? 'Marketing', desc: uiStrings.cat1desc ?? 'SEO, paid ads, email, brand strategy' },
                  { icon: '🔧', title: uiStrings.cat2 ?? 'Funnels', desc: uiStrings.cat2desc ?? 'Conversion, landing pages, lead gen' },
                  { icon: '💼', title: uiStrings.cat3 ?? 'Business', desc: uiStrings.cat3desc ?? 'Business systems & strategy' },
                  { icon: '🎬', title: uiStrings.cat4 ?? 'Content', desc: uiStrings.cat4desc ?? 'Copywriting, video, storytelling' },
                  { icon: '🧠', title: uiStrings.cat5 ?? 'Mindset', desc: uiStrings.cat5desc ?? 'Productivity, focus, mental models' },
                ].map((cat, i) => (
                  <div key={i} style={S.catRow}>
                    <span style={S.catIcon}>{cat.icon}</span>
                    <div style={S.catInfo}>
                      <span style={S.catTitle}>{cat.title}</span>
                      <span style={S.catDesc}>{cat.desc}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Podcasts + feature pills */}
            <div style={S.adRight}>

              {/* Podcast card */}
              <div style={S.podcastCard}>
                <div style={S.podcastCardHeader}>
                  <span style={S.podcastCardIcon}>🎙️</span>
                  <div>
                    <div style={S.podcastCardTitle}>{uiStrings.f2t ?? '113 Podcasts'}</div>
                    <div style={S.podcastCardSub}>{uiStrings.podcastDetail ?? '7 series · 113 episodes · Offline'}</div>
                  </div>
                </div>
                {/* Fake waveform */}
                <div style={S.waveform}>
                  {Array.from({ length: 32 }).map((_, i) => (
                    <div key={i} style={{ ...S.waveBar, height: `${12 + Math.abs(Math.sin(i * 0.8)) * 28}px` }} />
                  ))}
                </div>
                <div style={S.podcastCardFooter}>
                  <span style={S.podcastSeries}>7 series</span>
                  <span style={S.podcastEp}>113 ep.</span>
                  <span style={S.podcastOffline}>📥 {uiStrings.offlineBadge ?? 'Download offline'}</span>
                </div>
              </div>

              {/* Feature pills */}
              <div style={S.pillGrid}>
                {[
                  { icon: '✓', text: uiStrings.quizBadge ?? 'Quiz with retry + explanations' },
                  { icon: '📥', text: uiStrings.offlineBadge ?? 'Offline — no internet needed' },
                  { icon: '🔄', text: uiStrings.syncBadge ?? 'Progress syncs across devices' },
                  { icon: '🤖', text: uiStrings.aiBadge ?? 'AI recommends what to learn next' },
                ].map((pill, i) => (
                  <div key={i} style={S.pill}>
                    <span style={S.pillIcon}>{pill.icon}</span>
                    <span style={S.pillText}>{pill.text}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          SECTION 5C — CREDITS SYSTEM
      ══════════════════════════════════════ */}
      <section style={S.credits} aria-label="Credits system">
        <div ref={r8} style={S.revealSection} data-visible="false">
          <div style={S.creditsInner}>
            <div style={S.creditsMeta}>
              <span style={S.sectionEyebrow}>{uiStrings.creditsEyebrow ?? 'HOW TO UNLOCK CONTENT'}</span>
              <h2 style={S.creditsTitle}>{uiStrings.creditsTitle ?? 'Two ways to unlock.'}</h2>
              <p style={S.creditsSub}>{uiStrings.creditsSub ?? 'P2P credits or instant gems — your choice.'}</p>
            </div>

            <div style={S.creditsGrid}>

              {/* PATH 1: P2P Credits */}
              <div style={S.creditsCard}>
                <div style={S.creditsCardHeader}>
                  <span style={S.creditsCardEmoji}>🪙</span>
                  <div>
                    <div style={S.creditsCardTitle}>{uiStrings.p2pTitle ?? 'P2P Credits'}</div>
                    <div style={S.creditsCardSub}>{uiStrings.p2pSub ?? 'Earn by contributing'}</div>
                  </div>
                  <span style={S.creditsFree}>{uiStrings.creditsFreeLabel ?? 'FREE'}</span>
                </div>
                <div style={S.creditsSteps}>
                  {[
                    uiStrings.p2pStep1 ?? 'Connect to WiFi + plug in your device',
                    uiStrings.p2pStep2 ?? 'Your phone joins the ELISE P2P network',
                    uiStrings.p2pStep3 ?? 'Earn 🪙 for every hour contributed',
                    uiStrings.p2pStep4 ?? 'Unlock courses (10–100 🪙) or podcasts (5 🪙)',
                  ].map((step, i) => (
                    <div key={i} style={S.creditsStep}>
                      <div style={S.creditsStepNum}>{i + 1}</div>
                      <span style={S.creditsStepText}>{step}</span>
                    </div>
                  ))}
                </div>
                <div style={S.creditsGoal}>
                  <span style={S.creditsGoalNum}>6h</span>
                  <span style={S.creditsGoalLabel}>{uiStrings.p2pGoal ?? '= 1 course or 1 podcast episode unlocked'}</span>
                </div>
              </div>

              {/* Divider OR */}
              <div style={S.creditsOr}>
                <div style={S.creditsOrLine} />
                <span style={S.creditsOrText}>{uiStrings.creditsOr ?? 'OR'}</span>
                <div style={S.creditsOrLine} />
              </div>

              {/* PATH 2: Gems */}
              <div style={{ ...S.creditsCard, ...S.creditsCardGems }}>
                <div style={S.creditsCardHeader}>
                  <span style={S.creditsCardEmoji}>💎</span>
                  <div>
                    <div style={S.creditsCardTitle}>{uiStrings.gemsTitle ?? 'Gems'}</div>
                    <div style={S.creditsCardSub}>{uiStrings.gemsSub ?? 'Instant access'}</div>
                  </div>
                  <span style={S.creditsInstant}>{uiStrings.creditsInstantLabel ?? 'INSTANT'}</span>
                </div>
                <div style={S.gemsList}>
                  {[
                    { val: uiStrings.gemsItem1 ?? 'Buy once, use anytime', icon: '💳' },
                    { val: uiStrings.gemsItem2 ?? '2 💎 per course', icon: '📚' },
                    { val: uiStrings.gemsItem3 ?? '1 💎 per podcast series', icon: '🎙️' },
                    { val: uiStrings.gemsItem4 ?? 'No subscription needed', icon: '✓' },
                  ].map((item, i) => (
                    <div key={i} style={S.gemsItem}>
                      <span style={S.gemsItemIcon}>{item.icon}</span>
                      <span style={S.gemsItemText}>{item.val}</span>
                    </div>
                  ))}
                </div>
                <div style={S.gemsPacks}>
                  {[['5 💎', '$25'], ['10 💎', '$45'], ['20 💎', '$85'], ['50 💎', '$200']].map(([gems, price]) => (
                    <div key={gems} style={S.gemsPack}>
                      <span style={S.gemsPackGems}>{gems}</span>
                      <span style={S.gemsPackPrice}>{price}</span>
                    </div>
                  ))}
                </div>
                <div style={S.gemsUnlimited}>
                  <span style={S.gemsUnlimitedBadge}>⚡ UNLIMITED</span>
                  <span style={S.gemsUnlimitedPrice}>$299</span>
                  <span style={S.gemsUnlimitedDesc}>{uiStrings.gemsUnlimitedLabel ?? 'Unlock everything forever'}</span>
                </div>
                <p style={{ fontSize: 11, color: '#525558', fontFamily: "'IBM Plex Mono', monospace", margin: 0, letterSpacing: '0.04em' }}>
                  Google Pay · Apple Pay · Stripe
                </p>
              </div>

            </div>

            <p style={S.creditsNote}>{uiStrings.gemsCta ?? 'Download free — earn credits while you contribute to the network.'}</p>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          SECTION 5D — AFFILIATE PROGRAM
      ══════════════════════════════════════ */}
      <section style={S.affiliate} aria-label="Affiliate program">
        <div ref={r8} style={{ ...S.revealSection, opacity: 1, transform: 'none' }}>
          <div style={S.affiliateInner}>

            {/* Header */}
            <div style={S.affiliateHeader}>
              <span style={S.sectionEyebrow}>{uiStrings.affEyebrow ?? 'EARN WITH US'}</span>
              <h2 style={S.affiliateTitle}>{uiStrings.affTitle ?? 'Share the app. Earn 20% on every sale.'}</h2>
              <p style={S.affiliateSub}>{uiStrings.affSub ?? 'Refer a user who buys Gems or Unlimited. Receive 20% commission — paid via Wise or USDT.'}</p>
            </div>

            {/* 3 columns */}
            <div style={S.affGrid}>
              {[
                {
                  icon: '🔗',
                  title: uiStrings.affStep1Title ?? 'Get your link',
                  desc: uiStrings.affStep1Desc ?? 'Open the app → Affiliate tab. One tap to generate your unique referral link.',
                },
                {
                  icon: '💳',
                  title: uiStrings.affStep2Title ?? 'Earn 20% per sale',
                  desc: uiStrings.affStep2Desc ?? '30-day cookie. Any Gems or Unlimited purchase in that window earns you 20% commission.',
                },
                {
                  icon: '💸',
                  title: uiStrings.affStep3Title ?? 'Withdraw from $50',
                  desc: uiStrings.affStep3Desc ?? 'Minimum $50 payout via Wise or USDT. Request directly from the Affiliate dashboard in-app.',
                },
              ].map((col, i) => (
                <div key={i} style={S.affCard}>
                  <span style={S.affIcon}>{col.icon}</span>
                  <h3 style={S.affCardTitle}>{col.title}</h3>
                  <p style={S.affCardDesc}>{col.desc}</p>
                </div>
              ))}
            </div>

            {/* Commission highlight */}
            <div style={S.affHighlight}>
              <div style={S.affHighlightLeft}>
                <span style={S.affHighlightPct}>20%</span>
                <span style={S.affHighlightLabel}>{uiStrings.affCommLabel ?? 'recurring commission'}</span>
              </div>
              <div style={S.affHighlightDivider} />
              <div style={S.affHighlightRight}>
                <div style={S.affHighlightRow}>
                  <span style={S.affHighlightKey}>{uiStrings.affCookie ?? 'Cookie'}</span>
                  <span style={S.affHighlightVal}>30 days</span>
                </div>
                <div style={S.affHighlightRow}>
                  <span style={S.affHighlightKey}>{uiStrings.affPayout ?? 'Min. payout'}</span>
                  <span style={S.affHighlightVal}>$50</span>
                </div>
                <div style={S.affHighlightRow}>
                  <span style={S.affHighlightKey}>{uiStrings.affMethod ?? 'Payment'}</span>
                  <span style={S.affHighlightVal}>Wise / USDT</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── CTA Bridge 3 — after credits explanation ── */}
      <div style={S.ctaBridge}>
        <a href={APK_URL} download style={S.ctaBridgeBtn}>{dl} — {noCc}</a>
      </div>

      {/* ══════════════════════════════════════
          SECTION FAQ — handle objections
      ══════════════════════════════════════ */}
      <section style={S.faq} aria-label="FAQ">
        <div ref={r10} style={S.revealSection} data-visible="false">
          <div style={S.faqInner}>
            <span style={S.sectionEyebrow}>FAQ</span>
            <h2 style={S.faqTitle}>Questions fréquentes</h2>
            <div style={S.faqList}>
              {[
                { q: 'Est-ce vraiment gratuit ?', a: 'Oui. Téléchargement gratuit. Tu gagnes des crédits en contribuant au réseau P2P, ou tu achètes des Gems pour un accès instantané.' },
                { q: 'Fonctionne-t-il hors connexion ?', a: 'Oui. Télécharge les cours et podcasts depuis l\'app. Aucune connexion internet requise pour les lire ensuite.' },
                { q: 'Sur quels appareils ?', a: 'Android uniquement pour l\'instant. iOS arrive prochainement.' },
                { q: 'Comment fonctionne le réseau P2P ?', a: 'Quand ton téléphone est branché et connecté au WiFi, il contribue au réseau distribué ELISE. Chaque heure = des crédits 🪙 pour débloquer du contenu.' },
              ].map((item, i) => (
                <FaqItem key={i} q={item.q} a={item.a} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          SECTION 6 — TESTIMONIALS
      ══════════════════════════════════════ */}
      <section style={S.testimonials} aria-label="Testimonials">
        <div ref={r5} style={S.revealSection} data-visible="false">
          <div style={S.sectionHeader}>
            <span style={S.sectionEyebrow}>{tEyebrow}</span>
            <h2 style={S.sectionTitle}>{tTitle}</h2>
          </div>
          <div style={S.tGrid}>
            {TESTIMONIALS.map((t, i) => (
              <div key={i} style={S.tCard}>
                <div style={S.tBadge}>{t.badge}</div>
                <p style={S.tQuote}>"{t.quote}"</p>
                <div style={S.tMeta}>
                  <span style={S.tName}>{t.name}</span>
                  <span style={S.tRole}>{t.role}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          SECTION 7 — HOW IT WORKS
      ══════════════════════════════════════ */}
      <section style={S.steps} aria-label="How it works">
        <div style={S.sectionHeader}>
          <span style={S.sectionEyebrow}>{howEyebrow}</span>
          <h2 style={S.sectionTitle}>{howTitle}</h2>
        </div>
        <div style={S.stepsGrid}>
          {[
            { n: uiStrings.s1n ?? '01', t: uiStrings.s1t ?? 'Download', d: uiStrings.s1d ?? 'One tap. APK installs in seconds on Android.' },
            { n: uiStrings.s2n ?? '02', t: uiStrings.s2t ?? 'Access Everything', d: uiStrings.s2d ?? '877 courses, 113 podcasts. Unlock everything with credits or gems.' },
            { n: uiStrings.s3n ?? '03', t: uiStrings.s3t ?? 'Execute', d: uiStrings.s3d ?? 'Apply the frameworks. Track progress. See results.' },
          ].map((step, i) => (
            <div key={i} style={S.stepCard}>
              <span style={S.stepNum}>{step.n}</span>
              <div style={S.stepLine} />
              <h3 style={S.stepTitle}>{step.t}</h3>
              <p style={S.stepDesc}>{step.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════
          SECTION 8 — ABOUT MARCUS
      ══════════════════════════════════════ */}
      <section style={S.about} aria-label="About Marcus Vance">
        <div ref={r11} style={S.revealSection}>
          <div style={S.aboutInner}>

            {/* Left — story + quote */}
            <div style={S.aboutLeft}>
              <span style={S.sectionEyebrow}>{uiStrings.aboutEyebrow ?? 'THE STORY'}</span>
              <h2 style={S.aboutTitle}>{uiStrings.aboutTitle ?? 'Not a guru. A system builder.'}</h2>
              <p style={S.aboutSub}>{uiStrings.aboutSub ?? 'Started with nothing. Reverse-engineered what actually works. 12+ years documented in 877 courses.'}</p>

              {/* Timeline */}
              <div style={S.aboutTimeline}>
                {[
                  uiStrings.aboutTimeline2014 ?? '2014 — First online venture. Zero revenue. Learning begins.',
                  uiStrings.aboutTimeline2016 ?? '2016 — $10k/month. Cracked digital advertising. Systems documented.',
                  uiStrings.aboutTimeline2020 ?? '2020 — First course. 300 students in 30 days. Method proven.',
                  uiStrings.aboutTimeline2026 ?? '2026 — 877 courses. 12,354+ entrepreneurs. Platform is the mission.',
                ].map((line, i) => (
                  <div key={i} style={S.aboutTimelineRow}>
                    <div style={S.aboutTimelineDot} />
                    <p style={S.aboutTimelineText}>{line}</p>
                  </div>
                ))}
              </div>

              <p style={S.aboutQuote}>{uiStrings.aboutQuote ?? '"Stop studying. Start building."'}</p>
            </div>

            {/* Right — stats + 4 values */}
            <div style={S.aboutRight}>
              {/* Stats */}
              <div style={S.aboutStats}>
                {[
                  { val: uiStrings.aboutStat1 ?? '12,354+', label: uiStrings.aboutStat1Label ?? 'Entrepreneurs trained' },
                  { val: uiStrings.aboutStat2 ?? '877',     label: uiStrings.aboutStat2Label ?? 'Premium courses' },
                  { val: uiStrings.aboutStat3 ?? '4.9/5',   label: uiStrings.aboutStat3Label ?? 'Average rating' },
                  { val: uiStrings.aboutStat4 ?? '6 years', label: uiStrings.aboutStat4Label ?? 'Of execution' },
                ].map((s, i) => (
                  <div key={i} style={S.aboutStatCard}>
                    <span style={S.aboutStatVal}>{s.val}</span>
                    <span style={S.aboutStatLabel}>{s.label}</span>
                  </div>
                ))}
              </div>

              {/* 4 values */}
              <div style={S.aboutValues}>
                {[
                  { n: '01', t: uiStrings.v1title ?? 'Execution over theory',          d: uiStrings.v1desc ?? 'Every course produces a concrete output before the final module.' },
                  { n: '02', t: uiStrings.v2title ?? 'Measurable results',             d: uiStrings.v2desc ?? 'Revenue, leads, conversions — if it cannot be measured, it does not go in a course.' },
                  { n: '03', t: uiStrings.v3title ?? 'Zero compromise on quality',     d: uiStrings.v3desc ?? 'Every course took months to produce. Standards are non-negotiable.' },
                  { n: '04', t: uiStrings.v4title ?? 'Access for everyone',            d: uiStrings.v4desc ?? 'High-value knowledge should not be locked behind $30k masterminds.' },
                ].map((v, i) => (
                  <div key={i} style={S.aboutValueCard}>
                    <span style={S.aboutValueNum}>{v.n}</span>
                    <div>
                      <p style={S.aboutValueTitle}>{v.t}</p>
                      <p style={S.aboutValueDesc}>{v.d}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          SECTION 9 — FINAL CTA
      ══════════════════════════════════════ */}
      <section style={S.finalCta} aria-label="Download CTA">
        <div ref={r6} style={S.revealSection} data-visible="false">
          {/* Gold glow */}
          <div style={S.finalGlow} />
          <div style={S.finalInner}>
            <span style={S.finalEyebrow}>{lastEyebrow}</span>
            <h2 style={S.finalH2}>
              <span style={S.gradText}>{content.finalH1}</span>
            </h2>
            <p style={S.finalSub}>{content.finalSub}</p>

            <a href={APK_URL} download style={S.finalBtn}>
              {dl} ↓
            </a>

            <div style={S.finalProof}>{proof}</div>
            <div style={S.finalNote}>{lastNote}</div>
          </div>
        </div>
      </section>

      <style>{CSS}</style>
    </div>
  )
}

/* ─── Phone Mockup (CSS-only) ─────────────────────────────────── */
function PhoneMockup() {
  return (
    <div style={S.phoneMockup}>
      <div style={S.phoneScreen}>
        <div style={S.phoneStatusBar}>
          <span style={{ fontSize: 10, color: '#888' }}>9:41</span>
          <span style={{ fontSize: 10, color: '#888' }}>●●●●</span>
        </div>
        <div style={S.phoneAppHeader}>
          <div style={S.phoneLogoArea}>
            <div style={S.phoneLogo} />
            <span style={{ fontSize: 12, fontWeight: 700, color: '#F2F2F2', fontFamily: "'Figtree', sans-serif" }}>Marcus Vance</span>
          </div>
        </div>
        <div style={S.phoneMetrics}>
          {[['877+', 'Courses'], ['113', 'Podcasts'], ['30+', 'AI Agents']].map(([v, l]) => (
            <div key={l} style={S.phoneMetric}>
              <span style={S.phoneMetricVal}>{v}</span>
              <span style={S.phoneMetricLabel}>{l}</span>
            </div>
          ))}
        </div>
        <div style={S.phoneCourseList}>
          {['Marketing Mastery', 'Funnel Systems', 'AI for Business', 'Mindset Framework'].map((c, i) => (
            <div key={i} style={S.phoneCourseItem}>
              <div style={{ ...S.phoneCourseThumb, opacity: 1 - i * 0.15 }} />
              <span style={S.phoneCourseTitle}>{c}</span>
            </div>
          ))}
        </div>
      </div>
      {/* Reflection */}
      <div style={S.phoneReflection} />
    </div>
  )
}

/* ─── Styles ─────────────────────────────────────────────────── */
const S: Record<string, React.CSSProperties> = {
  // Sticky bar
  stickyBar: { position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 999, background: 'rgba(10,10,10,0.95)', backdropFilter: 'blur(20px)', borderTop: '1px solid rgba(196,150,58,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 32px', gap: 16 },
  stickyText: { fontSize: 13, color: '#a0a0a0', fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '0.04em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  stickyBtn: { display: 'inline-flex', alignItems: 'center', padding: '9px 22px', background: 'linear-gradient(135deg,#C4963A,#E0B86A)', color: '#000', fontSize: 12, fontWeight: 700, borderRadius: 8, textDecoration: 'none', whiteSpace: 'nowrap', fontFamily: "'Figtree', sans-serif", letterSpacing: '0.06em', transition: 'transform 0.2s,box-shadow 0.2s', flexShrink: 0 },

  // Hero
  hero: { position: 'relative', minHeight: '100vh', overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingBottom: 80 },
  heroBg: { position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% -10%, rgba(196,150,58,0.15) 0%, transparent 60%)', pointerEvents: 'none', zIndex: 0 },
  heroOrb: { position: 'absolute', top: '10%', left: '55%', width: 700, height: 700, borderRadius: '50%', background: 'radial-gradient(circle, rgba(196,150,58,0.07) 0%, transparent 70%)', filter: 'blur(60px)', pointerEvents: 'none', zIndex: 0 },
  grain: { position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1, opacity: 0.04, backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'300\' height=\'300\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.75\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'300\' height=\'300\' filter=\'url(%23n)\'/%3E%3C/svg%3E")', backgroundSize: '300px 300px' },
  heroInner: { position: 'relative', zIndex: 2, maxWidth: 1200, margin: '0 auto', padding: '160px 48px 60px', width: '100%', boxSizing: 'border-box' },
  heroBadge: { display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 14px', border: '1px solid rgba(196,150,58,0.3)', borderRadius: 100, marginBottom: 28, background: 'rgba(196,150,58,0.06)' },
  heroBadgeLabel: { fontSize: 10, fontFamily: "'IBM Plex Mono', monospace", color: '#C4963A', letterSpacing: '0.12em', fontWeight: 500 },
  heroBadgeDot: { color: 'rgba(196,150,58,0.4)', fontSize: 12 },
  heroEyebrow: { fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", color: '#797d82', letterSpacing: '0.18em', marginBottom: 20, textTransform: 'uppercase' },
  heroH1: { fontFamily: "'Figtree', sans-serif", fontSize: 'clamp(52px, 7vw, 100px)', fontWeight: 900, lineHeight: 1.0, letterSpacing: '-0.03em', margin: '0 0 28px', textTransform: 'uppercase', color: '#F2F2F2' },
  heroSub: { fontSize: 'clamp(15px, 1.8vw, 19px)', color: '#a0a0a0', lineHeight: 1.65, maxWidth: 540, marginBottom: 44, fontFamily: "'Inter', sans-serif" },
  heroCtas: { display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap', marginBottom: 64 },
  ctaPrimary: { display: 'inline-flex', alignItems: 'center', padding: '16px 36px', background: 'linear-gradient(135deg,#C4963A,#E0B86A,#F5D07A)', color: '#000', fontSize: 15, fontWeight: 800, borderRadius: 12, textDecoration: 'none', letterSpacing: '0.04em', fontFamily: "'Figtree', sans-serif", transition: 'box-shadow 0.3s,transform 0.3s', boxShadow: '0 0 40px rgba(196,150,58,0.25)', willChange: 'transform' },
  ctaSecondaryWrap: { display: 'flex', flexDirection: 'column', gap: 4 },
  ctaNoCc: { fontSize: 12, color: '#525558', fontFamily: "'IBM Plex Mono', monospace" },
  ctaOutline: { display: 'inline-flex', alignItems: 'center', padding: '13px 28px', border: '1px solid rgba(196,150,58,0.5)', color: '#C4963A', fontSize: 14, fontWeight: 700, borderRadius: 10, textDecoration: 'none', letterSpacing: '0.04em', fontFamily: "'Figtree', sans-serif", marginTop: 28, transition: 'background 0.2s,color 0.2s' },

  // Hero stats
  heroStats: { display: 'flex', gap: 24, flexWrap: 'wrap' },
  heroStatChip: { display: 'flex', flexDirection: 'column', gap: 2, padding: '10px 18px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 10 },
  heroStatVal: { fontSize: 22, fontWeight: 800, fontFamily: "'Figtree', sans-serif", color: '#F2F2F2', letterSpacing: '-0.02em' },
  heroStatLabel: { fontSize: 10, color: '#525558', fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '0.08em', textTransform: 'uppercase' },

  // Scroll indicator
  scrollIndicator: { position: 'absolute', bottom: 32, left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, zIndex: 2 },
  scrollLine: { width: 1, height: 48, background: 'linear-gradient(to bottom, rgba(196,150,58,0.6), transparent)', animation: 'scrollPulse 1.8s ease-in-out infinite' },
  scrollLabel: { fontSize: 9, color: '#525558', fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '0.2em' },

  // Pain section
  pain: { padding: '120px 48px', background: '#0A0A0A', position: 'relative' },
  painInner: { maxWidth: 900, margin: '0 auto' },
  painEyebrow: { fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", color: '#C4963A', letterSpacing: '0.18em', display: 'block', marginBottom: 32 },
  painH2: { fontFamily: "'Figtree', sans-serif", fontSize: 'clamp(36px, 5vw, 64px)', fontWeight: 900, lineHeight: 1.1, letterSpacing: '-0.03em', marginBottom: 56, color: '#F2F2F2' },
  painList: { listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 0 },
  painItem: { display: 'flex', alignItems: 'flex-start', gap: 24, padding: '28px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' },
  painNum: { fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", color: '#C4963A', letterSpacing: '0.1em', minWidth: 28, paddingTop: 2 },
  painText: { fontSize: 'clamp(18px, 2.5vw, 26px)', fontFamily: "'Figtree', sans-serif", fontWeight: 600, color: '#b0b0b0', lineHeight: 1.4, letterSpacing: '-0.01em' },

  // Solution section
  solution: { padding: '120px 48px', background: '#111111', position: 'relative', overflow: 'hidden' },
  solutionInner: { maxWidth: 1200, margin: '0 auto', display: 'flex', gap: 80, alignItems: 'center', flexWrap: 'wrap' },
  solutionLeft: { flex: '1 1 420px' },
  solutionRight: { flex: '1 1 320px', display: 'flex', justifyContent: 'center' },
  solutionEyebrow: { fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", color: '#C4963A', letterSpacing: '0.18em', display: 'block', marginBottom: 24 },
  solutionH2: { fontFamily: "'Figtree', sans-serif", fontSize: 'clamp(36px, 4.5vw, 60px)', fontWeight: 900, lineHeight: 1.1, letterSpacing: '-0.03em', marginBottom: 24, color: '#F2F2F2' },
  solutionSub: { fontSize: 17, color: '#808080', lineHeight: 1.7, marginBottom: 8, fontFamily: "'Inter', sans-serif" },

  // Stats section
  stats: { padding: '80px 48px', background: '#0A0A0A', borderTop: '1px solid rgba(255,255,255,0.04)', borderBottom: '1px solid rgba(255,255,255,0.04)' },
  statsInner: { maxWidth: 1100, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 0 },
  statCard: { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px 24px', borderRight: '1px solid rgba(255,255,255,0.05)', gap: 8 },
  statVal: { fontSize: 'clamp(36px, 5vw, 60px)', fontWeight: 900, fontFamily: "'Figtree', sans-serif", background: 'linear-gradient(135deg,#C4963A,#F5D07A)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: '-0.03em', lineHeight: 1 },
  statLabel: { fontSize: 11, color: '#525558', fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '0.1em', textTransform: 'uppercase', textAlign: 'center' },

  // Features
  features: { padding: '120px 48px', background: '#0f0f0f' },
  featGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, maxWidth: 1100, margin: '0 auto' },
  featCard: { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16, padding: '40px 32px', display: 'flex', flexDirection: 'column', gap: 12, transition: 'border-color 0.3s,transform 0.3s', cursor: 'default', position: 'relative', overflow: 'hidden' },
  featIcon: { fontSize: 28, marginBottom: 4 },
  featNum: { fontSize: 10, fontFamily: "'IBM Plex Mono', monospace", color: '#C4963A', letterSpacing: '0.12em' },
  featTitle: { fontSize: 22, fontWeight: 800, fontFamily: "'Figtree', sans-serif", color: '#F2F2F2', letterSpacing: '-0.02em', margin: 0 },
  featDesc: { fontSize: 15, color: '#606060', lineHeight: 1.6, fontFamily: "'Inter', sans-serif", margin: 0 },

  // Testimonials
  testimonials: { padding: '120px 48px', background: '#0A0A0A' },
  tGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, maxWidth: 1100, margin: '0 auto' },
  tCard: { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 14, padding: '32px 28px', display: 'flex', flexDirection: 'column', gap: 16, position: 'relative' },
  tBadge: { display: 'inline-block', padding: '5px 12px', background: 'rgba(196,150,58,0.12)', border: '1px solid rgba(196,150,58,0.25)', borderRadius: 6, fontSize: 11, fontWeight: 700, color: '#C4963A', fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '0.06em', alignSelf: 'flex-start' },
  tQuote: { fontSize: 15, color: '#b0b0b0', lineHeight: 1.6, fontFamily: "'Inter', sans-serif", fontStyle: 'italic', margin: 0, flexGrow: 1 },
  tMeta: { display: 'flex', flexDirection: 'column', gap: 2, paddingTop: 8, borderTop: '1px solid rgba(255,255,255,0.05)' },
  tName: { fontSize: 14, fontWeight: 700, color: '#F2F2F2', fontFamily: "'Figtree', sans-serif" },
  tRole: { fontSize: 12, color: '#525558', fontFamily: "'IBM Plex Mono', monospace" },

  // App Details
  appDetails: { padding: '120px 48px', background: '#111111' },
  appDetailsInner: { maxWidth: 1200, margin: '0 auto', display: 'flex', gap: 80, alignItems: 'flex-start', flexWrap: 'wrap' },
  adLeft: { flex: '1 1 480px' },
  adRight: { flex: '1 1 340px', display: 'flex', flexDirection: 'column', gap: 20 },
  adTitle: { fontFamily: "'Figtree', sans-serif", fontSize: 'clamp(32px, 4vw, 56px)', fontWeight: 900, lineHeight: 1.1, letterSpacing: '-0.03em', color: '#F2F2F2', margin: '0 0 16px', padding: 0 },
  adSub: { fontSize: 16, color: '#707070', lineHeight: 1.65, marginBottom: 36, fontFamily: "'Inter', sans-serif" },
  catList: { display: 'flex', flexDirection: 'column', gap: 0 },
  catRow: { display: 'flex', alignItems: 'center', gap: 16, padding: '16px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' },
  catIcon: { fontSize: 22, width: 36, textAlign: 'center', flexShrink: 0 },
  catInfo: { display: 'flex', flexDirection: 'column', gap: 2 },
  catTitle: { fontSize: 15, fontWeight: 700, color: '#F2F2F2', fontFamily: "'Figtree', sans-serif" },
  catDesc: { fontSize: 13, color: '#525558', fontFamily: "'IBM Plex Mono', monospace" },

  // Podcast card
  podcastCard: { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16, padding: '24px 20px', display: 'flex', flexDirection: 'column', gap: 16 },
  podcastCardHeader: { display: 'flex', alignItems: 'center', gap: 14 },
  podcastCardIcon: { fontSize: 26 },
  podcastCardTitle: { fontSize: 16, fontWeight: 800, color: '#F2F2F2', fontFamily: "'Figtree', sans-serif" },
  podcastCardSub: { fontSize: 11, color: '#525558', fontFamily: "'IBM Plex Mono', monospace" },
  waveform: { display: 'flex', alignItems: 'center', gap: 3, height: 44, overflow: 'hidden' },
  waveBar: { width: 3, background: 'linear-gradient(to top, #C4963A, #E0B86A)', borderRadius: 2, flexShrink: 0 },
  podcastCardFooter: { display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' },
  podcastSeries: { fontSize: 11, padding: '3px 10px', background: 'rgba(196,150,58,0.1)', border: '1px solid rgba(196,150,58,0.25)', borderRadius: 4, color: '#C4963A', fontFamily: "'IBM Plex Mono', monospace" },
  podcastEp: { fontSize: 11, padding: '3px 10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 4, color: '#888', fontFamily: "'IBM Plex Mono', monospace" },
  podcastOffline: { fontSize: 11, color: '#525558', fontFamily: "'IBM Plex Mono', monospace" },

  // Feature pills
  pillGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 },
  pill: { display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 10 },
  pillIcon: { fontSize: 16, flexShrink: 0 },
  pillText: { fontSize: 12, color: '#a0a0a0', fontFamily: "'Inter', sans-serif", lineHeight: 1.4 },

  // Credits system
  credits: { padding: '120px 48px', background: '#0A0A0A' },
  creditsInner: { maxWidth: 1100, margin: '0 auto' },
  creditsMeta: { textAlign: 'center', marginBottom: 56 },
  creditsTitle: { fontFamily: "'Figtree', sans-serif", fontSize: 'clamp(32px, 4vw, 56px)', fontWeight: 900, letterSpacing: '-0.03em', color: '#F2F2F2', margin: '0 0 16px', lineHeight: 1.1 },
  creditsSub: { fontSize: 17, color: '#707070', fontFamily: "'Inter', sans-serif" },
  creditsGrid: { display: 'flex', gap: 0, alignItems: 'stretch', flexWrap: 'wrap' },
  creditsCard: { flex: '1 1 340px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16, padding: '36px 32px', display: 'flex', flexDirection: 'column', gap: 20 },
  creditsCardGems: { background: 'rgba(196,150,58,0.04)', borderColor: 'rgba(196,150,58,0.2)' },
  creditsCardHeader: { display: 'flex', alignItems: 'center', gap: 14 },
  creditsCardEmoji: { fontSize: 28 },
  creditsCardTitle: { fontSize: 18, fontWeight: 800, color: '#F2F2F2', fontFamily: "'Figtree', sans-serif" },
  creditsCardSub: { fontSize: 12, color: '#525558', fontFamily: "'IBM Plex Mono', monospace" },
  creditsFree: { marginLeft: 'auto', fontSize: 10, padding: '4px 10px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 4, color: '#888', fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '0.08em' },
  creditsInstant: { marginLeft: 'auto', fontSize: 10, padding: '4px 10px', background: 'rgba(196,150,58,0.12)', border: '1px solid rgba(196,150,58,0.3)', borderRadius: 4, color: '#C4963A', fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '0.08em' },
  creditsSteps: { display: 'flex', flexDirection: 'column', gap: 12 },
  creditsStep: { display: 'flex', alignItems: 'flex-start', gap: 12 },
  creditsStepNum: { width: 24, height: 24, borderRadius: '50%', background: 'rgba(196,150,58,0.15)', border: '1px solid rgba(196,150,58,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#C4963A', flexShrink: 0, fontFamily: "'IBM Plex Mono', monospace" },
  creditsStepText: { fontSize: 14, color: '#a0a0a0', lineHeight: 1.5, fontFamily: "'Inter', sans-serif", paddingTop: 2 },
  creditsGoal: { display: 'flex', alignItems: 'baseline', gap: 10, padding: '16px 18px', background: 'rgba(196,150,58,0.06)', border: '1px solid rgba(196,150,58,0.2)', borderRadius: 10, marginTop: 4 },
  creditsGoalNum: { fontSize: 22, fontWeight: 900, fontFamily: "'Figtree', sans-serif", color: '#C4963A', letterSpacing: '-0.02em', flexShrink: 0 },
  creditsGoalLabel: { fontSize: 13, color: '#808080', fontFamily: "'Inter', sans-serif", lineHeight: 1.4 },
  creditsOr: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 20px', gap: 12 },
  creditsOrLine: { width: 1, height: 60, background: 'rgba(255,255,255,0.07)' },
  creditsOrText: { fontSize: 11, color: '#525558', fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '0.1em' },
  gemsList: { display: 'flex', flexDirection: 'column', gap: 10 },
  gemsItem: { display: 'flex', alignItems: 'center', gap: 12 },
  gemsItemIcon: { fontSize: 16, width: 24, textAlign: 'center', flexShrink: 0 },
  gemsItemText: { fontSize: 14, color: '#a0a0a0', fontFamily: "'Inter', sans-serif" },
  gemsPacks: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, marginTop: 4 },
  gemsPack: { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '10px 8px', background: 'rgba(196,150,58,0.06)', border: '1px solid rgba(196,150,58,0.15)', borderRadius: 8, gap: 4 },
  gemsPackGems: { fontSize: 15, fontWeight: 700, color: '#E0B86A', fontFamily: "'Figtree', sans-serif" },
  gemsPackPrice: { fontSize: 12, color: '#525558', fontFamily: "'IBM Plex Mono', monospace" },
  creditsNote: { textAlign: 'center', marginTop: 40, fontSize: 14, color: '#525558', fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '0.04em' },
  gemsUnlimited: { display: 'flex', alignItems: 'center', gap: 10, padding: '14px 16px', background: 'linear-gradient(135deg, rgba(196,150,58,0.1), rgba(245,208,122,0.06))', border: '1px solid rgba(196,150,58,0.35)', borderRadius: 10, marginTop: 4, flexWrap: 'wrap' },
  gemsUnlimitedBadge: { fontSize: 11, fontWeight: 700, color: '#F5D07A', fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '0.08em' },
  gemsUnlimitedPrice: { fontSize: 22, fontWeight: 900, color: '#C4963A', fontFamily: "'Figtree', sans-serif", letterSpacing: '-0.02em' },
  gemsUnlimitedDesc: { fontSize: 12, color: '#a0a0a0', fontFamily: "'Inter', sans-serif", lineHeight: 1.4 },

  // Affiliate section
  affiliate: { padding: '100px 48px', background: '#0f0f0f', borderTop: '1px solid rgba(196,150,58,0.12)', borderBottom: '1px solid rgba(196,150,58,0.12)' },
  affiliateInner: { maxWidth: 1100, margin: '0 auto' },
  affiliateHeader: { textAlign: 'center', marginBottom: 56 },
  affiliateTitle: { fontFamily: "'Figtree', sans-serif", fontSize: 'clamp(28px, 4vw, 52px)', fontWeight: 900, letterSpacing: '-0.03em', color: '#F2F2F2', margin: '0 0 16px', lineHeight: 1.1 },
  affiliateSub: { fontSize: 16, color: '#707070', fontFamily: "'Inter', sans-serif", maxWidth: 560, margin: '0 auto', lineHeight: 1.7 },
  affGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 40 },
  affCard: { padding: '36px 28px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, display: 'flex', flexDirection: 'column', gap: 14 },
  affIcon: { fontSize: 28, lineHeight: 1 },
  affCardTitle: { fontSize: 17, fontWeight: 800, color: '#F2F2F2', fontFamily: "'Figtree', sans-serif", margin: 0, letterSpacing: '-0.02em' },
  affCardDesc: { fontSize: 14, color: '#606060', lineHeight: 1.65, fontFamily: "'Inter', sans-serif", margin: 0 },
  affHighlight: { display: 'flex', alignItems: 'center', gap: 40, padding: '32px 40px', background: 'linear-gradient(135deg, rgba(196,150,58,0.08), rgba(245,208,122,0.04))', border: '1px solid rgba(196,150,58,0.25)', borderRadius: 16 },
  affHighlightLeft: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, flexShrink: 0 },
  affHighlightPct: { fontSize: 'clamp(48px, 6vw, 72px)', fontWeight: 900, fontFamily: "'Figtree', sans-serif", background: 'linear-gradient(135deg,#C4963A,#F5D07A)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', lineHeight: 1, letterSpacing: '-0.04em' },
  affHighlightLabel: { fontSize: 11, color: '#C4963A', fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '0.1em', textTransform: 'uppercase', textAlign: 'center' },
  affHighlightDivider: { width: 1, height: 80, background: 'rgba(196,150,58,0.2)', flexShrink: 0 },
  affHighlightRight: { flex: 1, display: 'flex', flexDirection: 'column', gap: 12 },
  affHighlightRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 },
  affHighlightKey: { fontSize: 12, color: '#525558', fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '0.06em' },
  affHighlightVal: { fontSize: 15, fontWeight: 700, color: '#F2F2F2', fontFamily: "'Figtree', sans-serif" },

  // About Marcus
  about: { padding: '120px 48px', background: '#111111', borderTop: '1px solid rgba(255,255,255,0.04)' },
  aboutInner: { maxWidth: 1200, margin: '0 auto', display: 'flex', gap: 80, alignItems: 'flex-start', flexWrap: 'wrap' },
  aboutLeft: { flex: '1 1 420px' },
  aboutRight: { flex: '1 1 400px', display: 'flex', flexDirection: 'column', gap: 28 },
  aboutTitle: { fontFamily: "'Figtree', sans-serif", fontSize: 'clamp(32px, 4vw, 52px)', fontWeight: 900, lineHeight: 1.1, letterSpacing: '-0.03em', color: '#F2F2F2', margin: '0 0 16px' },
  aboutSub: { fontSize: 16, color: '#808080', lineHeight: 1.75, marginBottom: 36, fontFamily: "'Inter', sans-serif" },
  aboutTimeline: { display: 'flex', flexDirection: 'column', gap: 0, marginBottom: 32 },
  aboutTimelineRow: { display: 'flex', alignItems: 'flex-start', gap: 14, padding: '14px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' },
  aboutTimelineDot: { width: 6, height: 6, borderRadius: '50%', background: '#C4963A', flexShrink: 0, marginTop: 7 },
  aboutTimelineText: { fontSize: 14, color: '#707070', lineHeight: 1.55, fontFamily: "'Inter', sans-serif", margin: 0 },
  aboutQuote: { fontSize: 'clamp(18px, 2vw, 24px)', fontFamily: "'Figtree', sans-serif", fontWeight: 800, color: '#C4963A', lineHeight: 1.35, fontStyle: 'italic', letterSpacing: '-0.01em', margin: 0 },
  aboutStats: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 },
  aboutStatCard: { padding: '20px 18px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, display: 'flex', flexDirection: 'column', gap: 4 },
  aboutStatVal: { fontSize: 26, fontWeight: 900, fontFamily: "'Figtree', sans-serif", background: 'linear-gradient(135deg,#C4963A,#F5D07A)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: '-0.02em', lineHeight: 1.1 },
  aboutStatLabel: { fontSize: 11, color: '#525558', fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '0.08em', textTransform: 'uppercase' },
  aboutValues: { display: 'flex', flexDirection: 'column', gap: 0 },
  aboutValueCard: { display: 'flex', alignItems: 'flex-start', gap: 16, padding: '18px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' },
  aboutValueNum: { fontSize: 10, fontFamily: "'IBM Plex Mono', monospace", color: 'rgba(196,150,58,0.5)', letterSpacing: '0.1em', minWidth: 24, paddingTop: 3 },
  aboutValueTitle: { fontSize: 14, fontWeight: 700, color: '#F2F2F2', fontFamily: "'Figtree', sans-serif", margin: '0 0 4px', letterSpacing: '-0.01em' },
  aboutValueDesc: { fontSize: 13, color: '#525558', fontFamily: "'Inter', sans-serif", lineHeight: 1.6, margin: 0 },

  // Steps
  steps: { padding: '120px 48px', background: '#0f0f0f' },
  stepsGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 0, maxWidth: 1100, margin: '0 auto' },
  stepCard: { padding: '48px 40px', borderRight: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', gap: 12 },
  stepNum: { fontSize: 72, fontWeight: 900, fontFamily: "'Figtree', sans-serif", background: 'linear-gradient(135deg,#C4963A,#E0B86A)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', lineHeight: 1, letterSpacing: '-0.04em' },
  stepLine: { width: 40, height: 2, background: 'rgba(196,150,58,0.4)', marginTop: 4, marginBottom: 4 },
  stepTitle: { fontSize: 22, fontWeight: 800, fontFamily: "'Figtree', sans-serif", color: '#F2F2F2', margin: 0, letterSpacing: '-0.02em' },
  stepDesc: { fontSize: 15, color: '#606060', lineHeight: 1.6, fontFamily: "'Inter', sans-serif", margin: 0 },

  // Final CTA
  finalCta: { padding: '160px 48px', background: '#0A0A0A', position: 'relative', overflow: 'hidden', textAlign: 'center' },
  finalGlow: { position: 'absolute', top: '40%', left: '50%', transform: 'translate(-50%,-50%)', width: 800, height: 800, borderRadius: '50%', background: 'radial-gradient(circle, rgba(196,150,58,0.1) 0%, transparent 65%)', pointerEvents: 'none', filter: 'blur(40px)' },
  finalInner: { position: 'relative', zIndex: 1, maxWidth: 720, margin: '0 auto' },
  finalEyebrow: { fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", color: '#C4963A', letterSpacing: '0.22em', display: 'block', marginBottom: 24 },
  finalH2: { fontFamily: "'Figtree', sans-serif", fontSize: 'clamp(40px, 6vw, 80px)', fontWeight: 900, lineHeight: 1.05, letterSpacing: '-0.03em', marginBottom: 20, color: '#F2F2F2' },
  finalSub: { fontSize: 18, color: '#707070', lineHeight: 1.6, marginBottom: 48, fontFamily: "'Inter', sans-serif" },
  finalBtn: { display: 'inline-flex', alignItems: 'center', padding: '18px 48px', background: 'linear-gradient(135deg,#C4963A,#E0B86A,#F5D07A)', color: '#000', fontSize: 17, fontWeight: 900, borderRadius: 14, textDecoration: 'none', letterSpacing: '0.04em', fontFamily: "'Figtree', sans-serif", boxShadow: '0 0 60px rgba(196,150,58,0.3)', transition: 'transform 0.3s,box-shadow 0.3s', marginBottom: 24 },
  finalProof: { fontSize: 13, color: '#525558', fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '0.04em', marginBottom: 12 },
  finalNote: { fontSize: 10, color: '#3a3a3a', fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '0.14em', textTransform: 'uppercase' },

  // Shared section layout
  sectionHeader: { maxWidth: 1100, margin: '0 auto', marginBottom: 56, textAlign: 'center' },
  sectionEyebrow: { fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", color: '#C4963A', letterSpacing: '0.18em', display: 'block', marginBottom: 20, textTransform: 'uppercase' },
  sectionTitle: { fontFamily: "'Figtree', sans-serif", fontSize: 'clamp(28px, 4vw, 52px)', fontWeight: 900, letterSpacing: '-0.03em', color: '#F2F2F2', margin: 0, lineHeight: 1.1 },

  // Shared gradient text
  gradText: { background: 'linear-gradient(135deg,#C4963A,#E0B86A,#F5D07A)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' },

  // Reveal animation wrapper
  revealSection: { transition: 'opacity 0.8s ease, transform 0.8s ease', opacity: 0, transform: 'translateY(40px)' },

  // Funnel header — logo only, zero exit links
  funnelHeader: { position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000, background: 'rgba(10,10,10,0.92)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.06)' },
  funnelHeaderInner: { maxWidth: 1200, margin: '0 auto', padding: '14px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  funnelLogo: { display: 'flex', alignItems: 'center', gap: 10 },
  funnelLogoDot: { width: 26, height: 26, background: 'linear-gradient(135deg,#C4963A,#E0B86A)', borderRadius: 7 },
  funnelLogoText: { fontSize: 15, fontWeight: 800, color: '#F2F2F2', fontFamily: "'Figtree', sans-serif", letterSpacing: '-0.01em' },
  funnelHeaderCta: { display: 'inline-flex', alignItems: 'center', padding: '8px 20px', background: 'linear-gradient(135deg,#C4963A,#E0B86A)', color: '#000', fontSize: 12, fontWeight: 700, borderRadius: 8, textDecoration: 'none', letterSpacing: '0.05em', fontFamily: "'Figtree', sans-serif" },

  // CTA Bridge — between sections
  ctaBridge: { padding: '40px 48px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, background: 'rgba(196,150,58,0.04)', borderTop: '1px solid rgba(196,150,58,0.1)', borderBottom: '1px solid rgba(196,150,58,0.1)' },
  ctaBridgeBtn: { display: 'inline-flex', alignItems: 'center', padding: '15px 40px', background: 'linear-gradient(135deg,#C4963A,#E0B86A,#F5D07A)', color: '#000', fontSize: 15, fontWeight: 800, borderRadius: 12, textDecoration: 'none', letterSpacing: '0.04em', fontFamily: "'Figtree', sans-serif", boxShadow: '0 0 40px rgba(196,150,58,0.2)' },
  ctaBridgeNote: { fontSize: 11, color: '#525558', fontFamily: "'IBM Plex Mono', monospace" },

  // CTA Bridge Large — prominent mid-page CTA
  ctaBridgeLarge: { padding: '80px 48px' },
  ctaBridgeLargeInner: { maxWidth: 600, margin: '0 auto', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 },
  ctaBridgeLargeText: { fontSize: 14, color: '#525558', fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '0.04em', margin: 0 },

  // FAQ section
  faq: { padding: '100px 48px', background: '#111111' },
  faqInner: { maxWidth: 760, margin: '0 auto' },
  faqTitle: { fontFamily: "'Figtree', sans-serif", fontSize: 'clamp(28px, 3.5vw, 44px)', fontWeight: 900, letterSpacing: '-0.03em', color: '#F2F2F2', margin: '0 0 40px', lineHeight: 1.1 },
  faqList: { display: 'flex', flexDirection: 'column' },

  // Phone mockup
  phoneMockup: { position: 'relative', width: 260, height: 520, background: '#1a1a1a', borderRadius: 36, border: '2px solid rgba(255,255,255,0.1)', overflow: 'hidden', boxShadow: '0 40px 80px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.08)' },
  phoneScreen: { position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', padding: '16px 14px', boxSizing: 'border-box' },
  phoneStatusBar: { display: 'flex', justifyContent: 'space-between', marginBottom: 12 },
  phoneAppHeader: { marginBottom: 16 },
  phoneLogoArea: { display: 'flex', alignItems: 'center', gap: 8 },
  phoneLogo: { width: 28, height: 28, background: 'linear-gradient(135deg,#C4963A,#E0B86A)', borderRadius: 8 },
  phoneMetrics: { display: 'flex', gap: 8, marginBottom: 20 },
  phoneMetric: { flex: 1, background: 'rgba(255,255,255,0.05)', borderRadius: 10, padding: '8px 6px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 },
  phoneMetricVal: { fontSize: 14, fontWeight: 800, color: '#C4963A', fontFamily: "'Figtree', sans-serif" },
  phoneMetricLabel: { fontSize: 8, color: '#525558', fontFamily: "'IBM Plex Mono', monospace" },
  phoneCourseList: { display: 'flex', flexDirection: 'column', gap: 8 },
  phoneCourseItem: { display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: '8px 10px' },
  phoneCourseThumb: { width: 32, height: 32, background: 'linear-gradient(135deg,#C4963A33,#E0B86A22)', borderRadius: 6, flexShrink: 0 },
  phoneCourseTitle: { fontSize: 11, color: '#b0b0b0', fontFamily: "'Inter', sans-serif" },
  phoneReflection: { position: 'absolute', top: 0, left: 0, right: 0, height: 120, background: 'linear-gradient(to bottom, rgba(255,255,255,0.04), transparent)', pointerEvents: 'none', borderRadius: '34px 34px 0 0' },
}

/* ─── Global CSS injected once ─────────────────────────────────── */
const CSS = `
  @keyframes scrollPulse {
    0%,100% { opacity: 0.3; transform: scaleY(0.8); }
    50%      { opacity: 1;   transform: scaleY(1); }
  }

  [data-visible="true"].lp-reveal-target,
  div[data-visible="true"] {
    opacity: 1 !important;
    transform: translateY(0) !important;
  }

  .lp-feat-card:hover {
    border-color: rgba(196,150,58,0.3) !important;
    transform: translateY(-4px) !important;
  }

  .lp-cta-primary:hover {
    box-shadow: 0 0 60px rgba(196,150,58,0.4) !important;
  }

  .lp-final-btn:hover {
    transform: translateY(-2px) !important;
    box-shadow: 0 0 80px rgba(196,150,58,0.45) !important;
  }

  @media (max-width: 768px) {
    .lp-stats-inner { grid-template-columns: repeat(2, 1fr) !important; }
    .lp-feat-grid   { grid-template-columns: 1fr !important; }
    .lp-t-grid      { grid-template-columns: 1fr !important; }
    .lp-steps-grid  { grid-template-columns: 1fr !important; }
    .lp-hero-inner  { padding: 120px 24px 60px !important; }
    .lp-solution-inner { flex-direction: column !important; }
    .lp-step-card   { border-right: none !important; border-bottom: 1px solid rgba(255,255,255,0.05) !important; }
    .lp-stat-card:last-child { border-right: none !important; }
    .lp-sticky-bar  { padding: 12px 16px !important; }
  }

  @media (max-width: 480px) {
    .lp-hero-h1     { font-size: 42px !important; }
    .lp-stats-inner { grid-template-columns: repeat(2, 1fr) !important; }
  }
`
