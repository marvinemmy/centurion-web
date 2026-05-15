/*!
 * mv-premium.js v2 — marcusvance.com
 * Lenis · GSAP ScrollTrigger · custom cursor · magnetic buttons · scroll progress
 * v2: fixes .reveal conflicts, Lenis/scroll-behavior, mobile overlay stacking
 */
(function () {
  'use strict';

  var isMobile = window.matchMedia('(max-width:768px)').matches
    || /Mobi|Android/i.test(navigator.userAgent);
  var reducedMotion = window.matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* ── Loader ──────────────────────────────────────────────────────────── */
  function load(src) {
    return new Promise(function (res) {
      if (document.querySelector('script[src="' + src + '"]')) { res(); return; }
      var s = document.createElement('script');
      s.src = src; s.onload = res; s.onerror = res;
      document.head.appendChild(s);
    });
  }

  /* ── Scroll progress bar ─────────────────────────────────────────────── */
  function initScrollProgress() {
    if (reducedMotion) return;
    var style = document.createElement('style');
    style.textContent = [
      '#mvc-prog{position:fixed;top:0;left:0;height:2px;width:100%;z-index:2147483647;',
      'pointer-events:none;background:linear-gradient(90deg,#C4963A,#E8B84B);',
      'transform-origin:left;transform:scaleX(0)}'
    ].join('');
    document.head.appendChild(style);
    var bar = document.createElement('div');
    bar.id = 'mvc-prog';
    document.body.appendChild(bar);
    // CSS Scroll Timeline (modern) vs JS fallback
    if (CSS.supports('animation-timeline', 'scroll()')) {
      bar.style.cssText += ';animation:mvc-p linear both;animation-timeline:scroll(root)';
      var kf = document.createElement('style');
      kf.textContent = '@keyframes mvc-p{to{transform:scaleX(1)}}';
      document.head.appendChild(kf);
    } else {
      window.addEventListener('scroll', function () {
        var s = document.documentElement;
        bar.style.transform = 'scaleX(' + Math.min(s.scrollTop / (s.scrollHeight - s.clientHeight), 1) + ')';
      }, { passive: true });
    }
  }

  /* ── Enhance existing .reveal animations ────────────────────────────── */
  // Pages (formations, pricing, about) already use .reveal + IntersectionObserver.
  // We upgrade them to feel more premium without conflicting.
  function enhanceReveal() {
    if (reducedMotion) return;
    if (!document.querySelector('.reveal')) return;
    var style = document.createElement('style');
    style.textContent = [
      '.reveal{',
      '  opacity:0!important;',
      '  transform:translateY(36px) scale(0.985)!important;',
      '  filter:blur(6px)!important;',
      '  transition:',
      '    opacity .85s cubic-bezier(.22,1,.36,1),',
      '    transform .85s cubic-bezier(.22,1,.36,1),',
      '    filter .7s cubic-bezier(.22,1,.36,1) !important',
      '}',
      '.reveal.visible{',
      '  opacity:1!important;',
      '  transform:translateY(0) scale(1)!important;',
      '  filter:blur(0)!important',
      '}'
    ].join('');
    document.head.appendChild(style);
  }

  /* ── Hide cookie banners + fix mobile stacking ───────────────────────── */
  function fixOverlaps() {
    var style = document.createElement('style');
    style.textContent = [
      // ── Remove both cookie consent plugins entirely ──
      // CookieYes / Cookie Law Info
      '.cky-consent-container,.cky-modal,.cky-overlay,.cky-notice,',
      '#cookie-law-info-bar,#cookie-law-info-again,.cli-bar-container,',
      '.cli-modal-backdrop,.cli-modal-dialog{display:none!important}',
      // Complianz GDPR
      '.cmplz-cookiebanner-container,.cmplz-banner,.cmplz-banner-container,',
      '.cmplz-revoke,.cmplz-manage-consent,.cmplz-overlay,',
      '#cmplz-consent-bar{display:none!important}',
      // ── Push prompt: hide on mobile ──
      '@media(max-width:768px){#mv-push-prompt{display:none!important}}',
      // ── Nav stays on top ──
      '.mv-nav,nav.mv-nav{z-index:99999!important}'
    ].join('');
    document.head.appendChild(style);
  }

  /* ── Custom cursor ───────────────────────────────────────────────────── */
  function initCursor() {
    if (isMobile || reducedMotion) return;
    var css = document.createElement('style');
    css.textContent = [
      '*,*::before,*::after{cursor:none!important}',
      '#mvc-d{position:fixed;top:0;left:0;width:7px;height:7px;background:#fff;border-radius:50%;',
      'pointer-events:none;z-index:2147483646;transform:translate(-50%,-50%);',
      'transition:width .18s,height .18s,background .18s,opacity .18s}',
      '#mvc-r{position:fixed;top:0;left:0;width:34px;height:34px;',
      'border:1.5px solid rgba(196,150,58,.6);border-radius:50%;pointer-events:none;',
      'z-index:2147483645;transform:translate(-50%,-50%);',
      'transition:width .22s,height .22s,border-color .2s,opacity .3s}',
      '#mvc-r.h{width:50px;height:50px;border-color:#C4963A}',
      '#mvc-r.c{width:26px;height:26px;opacity:.5}',
      '#mvc-d.h{width:4px;height:4px;background:#C4963A}'
    ].join('');
    document.head.appendChild(css);

    var dot  = document.createElement('div'); dot.id  = 'mvc-d';
    var ring = document.createElement('div'); ring.id = 'mvc-r';
    document.body.appendChild(dot);
    document.body.appendChild(ring);

    var mx = -200, my = -200, rx = -200, ry = -200;
    document.addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; });
    document.addEventListener('mousedown', function () { ring.classList.add('c'); });
    document.addEventListener('mouseup',   function () { ring.classList.remove('c'); });
    document.addEventListener('mouseleave', function () { dot.style.opacity = '0'; ring.style.opacity = '0'; });
    document.addEventListener('mouseenter', function () { dot.style.opacity = ''; ring.style.opacity = ''; });

    function bindHovers() {
      document.querySelectorAll('a,button,[role="button"],[class*="btn"],[class*="cta"],input,textarea,select').forEach(function (el) {
        if (el._mvCB) return; el._mvCB = true;
        el.addEventListener('mouseenter', function () { dot.classList.add('h'); ring.classList.add('h'); });
        el.addEventListener('mouseleave', function () { dot.classList.remove('h'); ring.classList.remove('h'); });
      });
    }
    bindHovers();
    new MutationObserver(bindHovers).observe(document.body, { childList: true, subtree: true });

    (function tick() {
      dot.style.left = mx + 'px'; dot.style.top = my + 'px';
      rx += (mx - rx) * 0.11; ry += (my - ry) * 0.11;
      ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
      requestAnimationFrame(tick);
    })();
  }

  /* ── Magnetic buttons ────────────────────────────────────────────────── */
  function initMagnetic() {
    if (isMobile || reducedMotion) return;
    var sel = [
      'a.nav-cta',
      '[class*="hero"] a[class*="cta"]','[class*="hero"] button[class*="cta"]',
      'a[class*="primary"]','button[class*="primary"]',
      '[class*="pricing"] a[class*="btn"]','[class*="plan"] a[class*="btn"]',
      '[class*="cta-section"] a','[class*="cta-section"] button',
      '.fhero a','.pricing-hero a'
    ].join(',');
    document.querySelectorAll(sel).forEach(function (btn) {
      if (btn._mvM) return; btn._mvM = true;
      btn.addEventListener('mousemove', function (e) {
        var r = btn.getBoundingClientRect();
        btn.style.transition = 'transform .1s ease';
        btn.style.transform  = 'translate(' + (e.clientX - r.left - r.width / 2) * 0.28 + 'px,' + (e.clientY - r.top - r.height / 2) * 0.28 + 'px)';
      });
      btn.addEventListener('mouseleave', function () {
        btn.style.transition = 'transform .45s cubic-bezier(.25,.46,.45,.94)';
        btn.style.transform  = '';
      });
    });
  }

  /* ── GSAP ScrollTrigger ──────────────────────────────────────────────── */
  // Only targets elements WITHOUT .reveal (those are handled by page's own system,
  // enhanced above). Avoids double-animation conflicts.
  function initAnimations() {
    if (reducedMotion) return;
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    // h2 / h3 — skip elements inside .reveal containers (they animate with the parent)
    document.querySelectorAll('h2:not(.reveal),h3:not(.reveal)').forEach(function (el) {
      if (el.closest('.reveal') || el.closest('nav') || el.closest('footer')) return;
      gsap.from(el, { y: 28, opacity: 0, duration: .8, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });

    // Paragraphs in sections — skip .reveal descendants
    document.querySelectorAll('section > p,[class*="-hero"] > p,[class*="hero-"] > p').forEach(function (el) {
      if (el.closest('.reveal') || el.classList.contains('reveal')) return;
      gsap.from(el, { y: 18, opacity: 0, duration: .75, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    });

    // Card groups — ONLY cards without .reveal (homepage-style cards)
    var cardSel = [
      '[class*="card"]:not(.reveal)',
      '[class*="feature-item"]:not(.reveal)',
      '[class*="stat-item"]:not(.reveal)',
      '[class*="testimonial-item"]:not(.reveal)'
    ].join(',');
    var groupMap = {};
    document.querySelectorAll(cardSel).forEach(function (el) {
      if (el.closest('.reveal') || el.closest('nav') || el.closest('footer')) return;
      var key = el.parentElement;
      if (!groupMap[key]) groupMap[key] = [];
      groupMap[key].push(el);
    });
    Object.keys(groupMap).forEach(function (k) {
      var g = groupMap[k];
      gsap.from(g, { y: 40, opacity: 0, duration: .7, ease: 'power2.out',
        stagger: g.length > 1 ? .08 : 0,
        scrollTrigger: { trigger: g[0], start: 'top 85%', once: true } });
    });

    // Hero entry — only on pages without .reveal hero
    var heroWrap = document.querySelector('[class*="-hero"]:not(.reveal),[class*="hero-"]:not(.reveal),.hero:not(.reveal)');
    if (heroWrap) {
      var h1 = heroWrap.querySelector('h1:not(.reveal)');
      var p  = heroWrap.querySelector('p:not(.reveal)');
      var as = heroWrap.querySelectorAll('a:not(.reveal)');
      if (h1) gsap.from(h1, { y: 40, opacity: 0, duration: 1, ease: 'power3.out', delay: .15 });
      if (p)  gsap.from(p,  { y: 24, opacity: 0, duration: .9, ease: 'power2.out', delay: .35 });
      if (as.length) gsap.from(as, { y: 18, opacity: 0, duration: .8, stagger: .1, ease: 'power2.out', delay: .5 });
    }

    // Parallax on hero media (desktop)
    if (!isMobile) {
      document.querySelectorAll('[class*="-hero"] img,[class*="hero-"] img,.hero img,.hero video').forEach(function (el) {
        gsap.to(el, { yPercent: 22, ease: 'none',
          scrollTrigger: { trigger: el.closest('[class*="hero"]') || el, start: 'top top', end: 'bottom top', scrub: true } });
      });
    }

    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  }

  /* ── Lenis smooth scroll ─────────────────────────────────────────────── */
  function initLenis(LenisClass) {
    if (reducedMotion) return;
    // Disable CSS scroll-behavior (conflicts with Lenis interpolation)
    document.documentElement.style.scrollBehavior = 'auto';
    document.body.style.scrollBehavior = 'auto';
    var lenis = new LenisClass({
      duration: 1.2,
      easing: function (t) { return 1 - Math.pow(1 - t, 4); },
      smoothWheel: true,
      wheelMultiplier: .85,
      touchMultiplier: 1.5,
      infinite: false
    });
    lenis.on('scroll', function () {
      if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.update();
    });
    (function raf(time) { lenis.raf(time); requestAnimationFrame(raf); })(0);
    window.__mvLenis = lenis;
  }

  /* ── Boot ────────────────────────────────────────────────────────────── */
  async function boot() {
    initScrollProgress();
    fixOverlaps();
    enhanceReveal();
    initCursor();

    if (!reducedMotion) {
      await load('https://cdn.jsdelivr.net/npm/lenis@1.1.14/dist/lenis.min.js');
      if (typeof window.Lenis !== 'undefined') initLenis(window.Lenis);
    }

    if (!isMobile && !reducedMotion) {
      await load('https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js');
      await load('https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js');
      initAnimations();
    }

    initMagnetic();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
