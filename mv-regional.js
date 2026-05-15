/*!
 * mv-regional.js v1 — marcusvance.com
 * Multi-region: IP detection · currency display · language offer banner
 * Regions: US (default) · UK · FR · ES · DE · IT
 */
(function () {
  'use strict';

  /* ── Region data ──────────────────────────────────────────────────── */
  var REGIONS = {
    us: { lang:'en', currency:'USD', symbol:'$', position:'before', sep:',', dec:'.',
          monthly:'$47', lifetime:'$297', t1:'$9', t2:'$25', t3:'$50',
          name:'United States', flag:'🇺🇸', url:'/' },
    uk: { lang:'en-GB', currency:'GBP', symbol:'£', position:'before', sep:',', dec:'.',
          monthly:'£39', lifetime:'£249', t1:'£7', t2:'£19', t3:'£39',
          name:'United Kingdom', flag:'🇬🇧', url:'/uk/' },
    fr: { lang:'fr', currency:'EUR', symbol:'€', position:'after', sep:' ', dec:',',
          monthly:'44 €', lifetime:'279 €', t1:'8 €', t2:'22 €', t3:'44 €',
          name:'France', flag:'🇫🇷', url:'/fr/' },
    es: { lang:'es', currency:'EUR', symbol:'€', position:'after', sep:'.', dec:',',
          monthly:'44 €', lifetime:'279 €', t1:'8 €', t2:'22 €', t3:'44 €',
          name:'España', flag:'🇪🇸', url:'/es/' },
    de: { lang:'de', currency:'EUR', symbol:'€', position:'after', sep:'.', dec:',',
          monthly:'44 €', lifetime:'279 €', t1:'8 €', t2:'22 €', t3:'44 €',
          name:'Deutschland', flag:'🇩🇪', url:'/de/' },
    it: { lang:'it', currency:'EUR', symbol:'€', position:'after', sep:'.', dec:',',
          monthly:'44 €', lifetime:'279 €', t1:'8 €', t2:'22 €', t3:'44 €',
          name:'Italia', flag:'🇮🇹', url:'/it/' },
    ca: { lang:'en-CA', currency:'CAD', symbol:'C$', position:'before', sep:',', dec:'.',
          monthly:'C$65', lifetime:'C$399', t1:'C$12', t2:'C$33', t3:'C$65',
          name:'Canada', flag:'🇨🇦', url:'/' },
    au: { lang:'en-AU', currency:'AUD', symbol:'A$', position:'before', sep:',', dec:'.',
          monthly:'A$72', lifetime:'A$449', t1:'A$14', t2:'A$38', t3:'A$75',
          name:'Australia', flag:'🇦🇺', url:'/' },
    ch: { lang:'de', currency:'CHF', symbol:'CHF', position:'before', sep:"'", dec:'.',
          monthly:'CHF 42', lifetime:'CHF 269', t1:'CHF 8', t2:'CHF 22', t3:'CHF 44',
          name:'Schweiz', flag:'🇨🇭', url:'/' },
  };

  /* Country → region key */
  var COUNTRY_MAP = {
    US:'us', GB:'uk', IE:'uk',
    FR:'fr', MC:'fr',
    ES:'es', AD:'es',
    DE:'de', AT:'de', LU:'de',
    IT:'it', SM:'it', VA:'it',
    CA:'ca', AU:'au', NZ:'au',
    CH:'ch', LI:'ch',
    BE:'fr', NL:'de', PT:'es',
    GR:'it', FI:'de', SE:'de', DK:'de', NO:'de',
  };

  /* Phase 1 regions with dedicated translated pages */
  var TRANSLATED = { uk:1, fr:1, es:1, de:1, it:1 };

  /* ── Storage helpers ──────────────────────────────────────────────── */
  var COOKIE_KEY = 'mv_region';
  var CACHE_KEY  = 'mv_geo_cache';
  var DISMISSED  = 'mv_banner_dismissed';

  function setCookie(k, v, days) {
    var d = new Date(); d.setTime(d.getTime() + days * 86400000);
    document.cookie = k + '=' + v + ';expires=' + d.toUTCString() + ';path=/;SameSite=Lax';
  }
  function getCookie(k) {
    var m = document.cookie.match('(?:^|;)\\s*' + k + '=([^;]*)');
    return m ? decodeURIComponent(m[1]) : null;
  }

  /* ── Detect region ────────────────────────────────────────────────── */
  function getRegion(cb) {
    var saved = getCookie(COOKIE_KEY);
    if (saved && REGIONS[saved]) { cb(saved); return; }

    var cached = null;
    try { cached = JSON.parse(localStorage.getItem(CACHE_KEY)); } catch(e){}
    if (cached && cached.ts > Date.now() - 86400000) { // 24h cache
      var r = COUNTRY_MAP[cached.country] || 'us';
      setCookie(COOKIE_KEY, r, 30);
      cb(r);
      return;
    }

    fetch('https://ipapi.co/json/', { cache: 'no-store' })
      .then(function(res){ return res.json(); })
      .then(function(data){
        try { localStorage.setItem(CACHE_KEY, JSON.stringify({ country: data.country_code, ts: Date.now() })); } catch(e){}
        var r = COUNTRY_MAP[data.country_code] || 'us';
        setCookie(COOKIE_KEY, r, 30);
        cb(r);
      })
      .catch(function(){ cb('us'); });
  }

  /* ── Update prices on page ────────────────────────────────────────── */
  function updatePrices(region) {
    var rd = REGIONS[region];
    if (!rd) return;

    // [data-mv-price="monthly|lifetime|t1|t2|t3"] elements
    document.querySelectorAll('[data-mv-price]').forEach(function(el) {
      var key = el.getAttribute('data-mv-price');
      if (rd[key]) el.textContent = rd[key];
    });

    // Replace text patterns like $47, $297, $9, $25, $50 in specific elements
    var sel = '.price-amount,.plan-price,.course-price,.pricing-value,[class*="price"],[class*="Price"]';
    var priceMap = {
      '$47': rd.monthly, '$297': rd.lifetime,
      '$9': rd.t1, '$25': rd.t2, '$50': rd.t3,
    };
    if (region === 'us') return; // already USD

    document.querySelectorAll(sel).forEach(function(el) {
      if (el.children.length > 0) return; // skip containers, only leaf nodes
      var txt = el.textContent;
      Object.keys(priceMap).forEach(function(usd) {
        txt = txt.replace(new RegExp('\\' + usd.replace('$','\\$'), 'g'), priceMap[usd]);
      });
      el.textContent = txt;
    });
  }

  /* ── Currency switcher widget ─────────────────────────────────────── */
  function injectSwitcher(currentRegion) {
    var style = document.createElement('style');
    style.textContent = [
      '#mv-switcher{position:fixed;bottom:24px;left:24px;z-index:999998;font-family:var(--font-b,Inter,sans-serif)}',
      '#mv-switcher-btn{display:flex;align-items:center;gap:6px;padding:8px 12px;',
      'background:rgba(0,0,0,.85);border:1px solid rgba(196,150,58,.3);border-radius:100px;',
      'color:#E8B84B;font-size:12px;font-weight:600;cursor:pointer;letter-spacing:.05em;',
      'backdrop-filter:blur(8px);transition:border-color .2s}',
      '#mv-switcher-btn:hover{border-color:#C4963A}',
      '#mv-switcher-menu{display:none;position:absolute;bottom:44px;left:0;',
      'background:#111;border:1px solid rgba(255,255,255,.1);border-radius:10px;',
      'overflow:hidden;min-width:180px;box-shadow:0 8px 32px rgba(0,0,0,.5)}',
      '#mv-switcher-menu.open{display:block}',
      '#mv-switcher-menu a{display:flex;align-items:center;gap:8px;padding:10px 14px;',
      'color:#ccc;font-size:13px;text-decoration:none;transition:background .15s}',
      '#mv-switcher-menu a:hover{background:rgba(255,255,255,.06);color:#fff}',
      '#mv-switcher-menu a.active{color:#E8B84B}',
    ].join('');
    document.head.appendChild(style);

    var wrap = document.createElement('div'); wrap.id = 'mv-switcher';
    var btn  = document.createElement('div'); btn.id = 'mv-switcher-btn';
    var rd = REGIONS[currentRegion];
    btn.innerHTML = '<span>' + rd.flag + '</span><span>' + rd.currency + '</span><span style="font-size:9px;opacity:.6">▲</span>';

    var menu = document.createElement('div'); menu.id = 'mv-switcher-menu';
    var show = ['us','uk','fr','es','de','it','ca','au','ch'];
    show.forEach(function(k) {
      var r = REGIONS[k];
      var a = document.createElement('a');
      a.href = '#';
      a.className = k === currentRegion ? 'active' : '';
      a.innerHTML = r.flag + ' ' + r.name + ' <span style="margin-left:auto;opacity:.6;font-size:11px">' + r.currency + '</span>';
      a.addEventListener('click', function(e) {
        e.preventDefault();
        setCookie(COOKIE_KEY, k, 30);
        try { localStorage.removeItem(CACHE_KEY); } catch(e2){}
        if (TRANSLATED[k]) {
          window.location.href = r.url;
        } else {
          window.location.reload();
        }
      });
      menu.appendChild(a);
    });

    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      menu.classList.toggle('open');
    });
    document.addEventListener('click', function() { menu.classList.remove('open'); });

    wrap.appendChild(menu); wrap.appendChild(btn);
    document.body.appendChild(wrap);
  }

  /* ── Language offer banner ────────────────────────────────────────── */
  function showBanner(region) {
    if (!TRANSLATED[region]) return;
    if (getCookie(DISMISSED)) return;

    // Only show if not already on the regional page
    var path = window.location.pathname;
    var rd = REGIONS[region];
    if (path.startsWith('/' + region + '/') || path.startsWith(rd.url)) return;

    var msgs = {
      uk: { msg: 'View this page in English (UK) with GBP pricing?', btn: 'Switch to UK', no: 'Stay here' },
      fr: { msg: 'Voir cette page en français avec les prix en euros ?', btn: 'Version française', no: 'Rester en anglais' },
      es: { msg: '¿Ver esta página en español con precios en euros?', btn: 'Versión española', no: 'Quedarme aquí' },
      de: { msg: 'Diese Seite auf Deutsch mit Euro-Preisen anzeigen?', btn: 'Deutsche Version', no: 'Hier bleiben' },
      it: { msg: 'Vuoi vedere questa pagina in italiano con prezzi in euro?', btn: 'Versione italiana', no: 'Rimani qui' },
    };
    var m = msgs[region];
    if (!m) return;

    var style = document.createElement('style');
    style.textContent = [
      '#mv-lang-banner{position:fixed;bottom:80px;left:24px;z-index:999997;',
      'max-width:320px;background:#111;border:1px solid rgba(196,150,58,.4);',
      'border-radius:12px;padding:14px 16px;color:#ccc;font-size:13px;',
      'font-family:var(--font-b,Inter,sans-serif);box-shadow:0 8px 24px rgba(0,0,0,.6);',
      'animation:mvBannerIn .4s cubic-bezier(.22,1,.36,1)}',
      '@keyframes mvBannerIn{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:none}}',
      '#mv-lang-banner p{margin-bottom:10px;line-height:1.4}',
      '#mv-lang-banner .mv-lb-yes{display:inline-block;padding:7px 14px;',
      'background:linear-gradient(90deg,#C4963A,#E8B84B);color:#000;border-radius:8px;',
      'font-weight:700;font-size:12px;text-decoration:none;margin-right:8px}',
      '#mv-lang-banner .mv-lb-no{font-size:11px;color:#666;cursor:pointer;text-decoration:underline}',
    ].join('');
    document.head.appendChild(style);

    var banner = document.createElement('div'); banner.id = 'mv-lang-banner';
    banner.innerHTML = '<p>' + m.msg + '</p>' +
      '<a href="' + rd.url + '" class="mv-lb-yes">' + m.btn + '</a>' +
      '<span class="mv-lb-no">' + m.no + '</span>';
    banner.querySelector('.mv-lb-no').addEventListener('click', function() {
      setCookie(DISMISSED, '1', 30);
      banner.remove();
    });
    document.body.appendChild(banner);
    setTimeout(function(){ if(banner.parentNode) banner.remove(); }, 12000);
  }

  /* ── Inject hreflang tags ─────────────────────────────────────────── */
  function injectHreflang(currentRegion) {
    var base = 'https://marcusvance.com';
    var path = window.location.pathname;
    // Strip any existing region prefix
    var cleanPath = path.replace(/^\/(uk|fr|es|de|it)\//, '/');

    var hreflangs = [
      { lang: 'en-us', href: base + cleanPath },
      { lang: 'en-gb', href: base + '/uk' + cleanPath },
      { lang: 'fr-fr', href: base + '/fr' + cleanPath },
      { lang: 'es-es', href: base + '/es' + cleanPath },
      { lang: 'de-de', href: base + '/de' + cleanPath },
      { lang: 'it-it', href: base + '/it' + cleanPath },
      { lang: 'x-default', href: base + cleanPath },
    ];

    hreflangs.forEach(function(h) {
      var link = document.createElement('link');
      link.rel = 'alternate';
      link.hreflang = h.lang;
      link.href = h.href;
      document.head.appendChild(link);
    });
  }

  /* ── Boot ──────────────────────────────────────────────────────────── */
  function boot() {
    getRegion(function(region) {
      updatePrices(region);
      injectSwitcher(region);
      showBanner(region);
      injectHreflang(region);
      // Expose for other scripts
      window.mvRegion = region;
      window.mvRegionData = REGIONS[region];
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
