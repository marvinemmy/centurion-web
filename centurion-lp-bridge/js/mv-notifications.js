/* mv-notifications.js — Marcus Vance Live Social Proof Notifications
   < 10KB · Zero dependencies · Geo-aware · Hybrid real/simulated data
   Phase 14 spec: bottom-left, 5-7s duration, 15-45s interval, 8-15s initial delay */
(function () {
  'use strict';

  // Don't run during checkout or if disabled
  if (document.body.classList.contains('woocommerce-checkout') ||
      document.body.classList.contains('lp-checkout') ||
      localStorage.getItem('mv_notif_disabled') === '1') return;

  // ── Region detection (timezone-based) ────────────────────────────────────────
  function getRegion() {
    try {
      var lang = (navigator.language || '').toLowerCase().split('-')[1];
      var m = { us:'us', gb:'uk', uk:'uk', au:'au', ca:'ca', fr:'fr', sn:'fr', ci:'fr', cm:'fr', be:'fr', ch:'fr' };
      if (lang && m[lang]) return m[lang];
      var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      if (tz.includes('London')) return 'uk';
      if (tz.includes('Paris') || tz.includes('Dakar') || tz.includes('Abidjan')) return 'fr';
      if (tz.includes('Berlin') || tz.includes('Amsterdam') || tz.includes('Zurich')) return 'de';
      if (tz.includes('Sydney') || tz.includes('Melbourne') || tz.includes('Perth')) return 'au';
      if (tz.includes('Toronto') || tz.includes('Vancouver') || tz.includes('Montreal')) return 'ca';
      if (tz.includes('America')) return 'us';
      if (tz.includes('Africa')) return 'fr';
    } catch (e) {}
    return 'default';
  }

  // ── Name + City pools by region ───────────────────────────────────────────────
  var POOLS = {
    us: {
      names: ['James','Michael','David','Sarah','Ashley','Jessica','Tyler','Brandon','Kevin','Rachel','Chris','Amanda','Brian','Nicole','Ryan'],
      cities: ['New York','Los Angeles','Chicago','Houston','Phoenix','Miami','Seattle','Denver','Atlanta','Dallas','Boston','Austin']
    },
    uk: {
      names: ['Oliver','Harry','Jack','Emily','Olivia','Sophie','Charlie','George','William','Isla','Ethan','Amelia','Noah','Grace'],
      cities: ['London','Manchester','Birmingham','Edinburgh','Glasgow','Bristol','Leeds','Liverpool','Cardiff','Nottingham','Sheffield']
    },
    fr: {
      names: ['Lucas','Hugo','Nathan','Emma','Léa','Chloé','Awa','Fatou','Mamadou','Ibrahima','Amina','Kofi','Jean','Marie','Sébastien'],
      cities: ['Paris','Dakar','Abidjan','Lyon','Marseille','Bordeaux','Montréal','Toulouse','Nice','Bruxelles','Genève','Douala']
    },
    au: {
      names: ['Liam','Noah','Jack','Charlotte','Mia','Ava','Oliver','James','Lucas','Chloe','Sophie','Ethan'],
      cities: ['Sydney','Melbourne','Brisbane','Perth','Adelaide','Canberra','Gold Coast','Hobart']
    },
    ca: {
      names: ['Noah','Liam','Ethan','Emma','Olivia','Ava','Logan','Mason','Lucas','Sophia'],
      cities: ['Toronto','Vancouver','Montreal','Calgary','Ottawa','Edmonton','Winnipeg','Halifax']
    },
    de: {
      names: ['Lukas','Leon','Felix','Mia','Hannah','Emma','Tim','Jan','Finn','Laura','Sophie'],
      cities: ['Berlin','Munich','Hamburg','Cologne','Frankfurt','Stuttgart','Düsseldorf','Zurich']
    },
    default: {
      names: ['Alex','Jordan','Sam','Taylor','Morgan','Casey','Riley','Avery','Quinn','Blake','Jamie'],
      cities: ['London','New York','Sydney','Toronto','Paris','Dubai','Singapore','Tokyo','Lagos','Nairobi']
    }
  };

  // ── Message templates ─────────────────────────────────────────────────────────
  var MSGS = {
    joined:     '{name} from {city} just joined',
    started:    '{name} from {city} started a course',
    completed:  '{name} from {city} completed a module',
    upgraded:   '{name} from {city} just got lifetime access',
    count_hour: '+{n} people enrolled in the last hour',
    count_now:  '+{n} students online right now',
    review:     '"{quote}" — {city}',
    scarcity:   'Only {n} spots left this month'
  };

  var REVIEWS = [
    'Best investment I made this year',
    'First $1k week after module 3',
    'Finally built the system that works',
    'Worth 10x the price',
    'Changed how I think about business'
  ];

  // ── Random helpers ────────────────────────────────────────────────────────────
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

  // Dynamic numbers based on day of month
  var _d = new Date().getDate();
  var BASE_HOUR = 18 + _d % 9;
  var BASE_NOW  = 80 + _d * 3 + _d % 7;
  var SPOTS     = Math.max(3, 42 - Math.floor(_d * 1.2) + _d % 4);

  // ── Build notification content ────────────────────────────────────────────────
  function buildNotif(region) {
    var pool  = POOLS[region] || POOLS.default;
    var name  = pick(pool.names);
    var city  = pick(pool.cities);
    var type  = pick(['joined','started','joined','count_hour','count_now','joined','completed','upgraded','review','scarcity']);

    var icon = '👤', msg = '', sub = '';

    switch (type) {
      case 'joined':
        icon = '🎓'; msg = MSGS.joined.replace('{name}', name).replace('{city}', city);
        sub = 'New enrollment · just now'; break;
      case 'started':
        icon = '▶️'; msg = MSGS.started.replace('{name}', name).replace('{city}', city);
        sub = 'Started learning · ' + rand(1,8) + 'm ago'; break;
      case 'completed':
        icon = '✅'; msg = MSGS.completed.replace('{name}', name).replace('{city}', city);
        sub = 'Progress update · ' + rand(2,15) + 'm ago'; break;
      case 'upgraded':
        icon = '⭐'; msg = MSGS.upgraded.replace('{name}', name).replace('{city}', city);
        sub = 'Lifetime access · just now'; break;
      case 'count_hour':
        icon = '🔥'; msg = MSGS.count_hour.replace('{n}', BASE_HOUR + rand(-3,5));
        sub = 'Community activity · last 60 minutes'; break;
      case 'count_now':
        icon = '👥'; msg = MSGS.count_now.replace('{n}', BASE_NOW + rand(-8,12));
        sub = 'Live stat · right now'; break;
      case 'review':
        icon = '⭐'; msg = '"' + pick(REVIEWS) + '"';
        sub = 'Verified review — ' + city; break;
      case 'scarcity':
        icon = '⚡'; msg = MSGS.scarcity.replace('{n}', SPOTS);
        sub = 'Monthly cohort · limited seats'; break;
    }
    return { icon: icon, msg: msg, sub: sub };
  }

  // ── DOM: create notification element ─────────────────────────────────────────
  function createEl() {
    var el = document.createElement('div');
    el.id  = 'mv-live-notif';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.innerHTML =
      '<button id="mv-notif-close" aria-label="Close">&times;</button>' +
      '<div class="mv-notif-inner">' +
        '<div class="mv-notif-avatar" id="mv-notif-icon"></div>' +
        '<div class="mv-notif-body">' +
          '<div class="mv-notif-msg" id="mv-notif-msg"></div>' +
          '<div class="mv-notif-sub" id="mv-notif-sub"></div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(el);

    document.getElementById('mv-notif-close').addEventListener('click', function () {
      el.classList.remove('mv-notif-visible');
      localStorage.setItem('mv_notif_disabled', '1');
    });

    el.addEventListener('mouseenter', function () { el.classList.add('mv-notif-paused'); });
    el.addEventListener('mouseleave', function () { el.classList.remove('mv-notif-paused'); });
    return el;
  }

  // ── Show a notification ───────────────────────────────────────────────────────
  var el, hideTimer, region;

  function show() {
    if (!el) el = createEl();
    if (document.body.classList.contains('woocommerce-checkout')) return;
    if (el.classList.contains('mv-notif-paused')) return;

    var data = buildNotif(region);
    document.getElementById('mv-notif-icon').textContent = data.icon;
    document.getElementById('mv-notif-msg').textContent  = data.msg;
    document.getElementById('mv-notif-sub').textContent  = data.sub;

    el.classList.add('mv-notif-visible');
    clearTimeout(hideTimer);
    var duration = rand(5000, 7000);
    hideTimer = setTimeout(function () {
      el.classList.remove('mv-notif-visible');
    }, duration);
  }

  // ── Inject inline styles (avoids extra CSS file request) ─────────────────────
  function injectStyles() {
    var css = [
      '#mv-live-notif{',
        'position:fixed;bottom:24px;left:24px;z-index:99999;',
        'background:#111;border:1px solid rgba(196,150,58,.25);',
        'border-radius:14px;padding:14px 18px;max-width:300px;min-width:240px;',
        'box-shadow:0 12px 40px rgba(0,0,0,.6),0 0 30px rgba(196,150,58,.08);',
        'transform:translateX(-130%);opacity:0;',
        'transition:transform .45s cubic-bezier(.16,1,.3,1),opacity .45s;',
        'pointer-events:auto;',
      '}',
      '#mv-live-notif.mv-notif-visible{transform:translateX(0);opacity:1;}',
      '#mv-notif-close{',
        'position:absolute;top:8px;right:10px;background:none;border:none;',
        'color:#555;font-size:16px;cursor:pointer;line-height:1;padding:2px 4px;',
        'transition:color .2s;',
      '}',
      '#mv-notif-close:hover{color:#999;}',
      '.mv-notif-inner{display:flex;align-items:center;gap:12px;}',
      '.mv-notif-avatar{',
        'width:36px;height:36px;border-radius:50%;',
        'background:rgba(196,150,58,.12);border:1px solid rgba(196,150,58,.22);',
        'display:flex;align-items:center;justify-content:center;',
        'font-size:18px;flex-shrink:0;',
      '}',
      '.mv-notif-body{flex:1;min-width:0;}',
      '.mv-notif-msg{font-size:13px;font-weight:600;color:#F2F2F2;line-height:1.35;margin-bottom:3px;font-family:\'Inter\',sans-serif;}',
      '.mv-notif-sub{font-size:11px;color:#666;font-family:\'Inter\',sans-serif;}',
      '@media(max-width:480px){#mv-live-notif{left:12px;right:12px;max-width:none;bottom:16px;}}'
    ].join('');
    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
  }

  // ── Boot ──────────────────────────────────────────────────────────────────────
  region = getRegion();
  injectStyles();

  var initialDelay = rand(8000, 15000);
  var interval     = rand(20000, 45000);

  // Listen for real Stripe events (optional — webhook can push to window)
  window.addEventListener('mv_stripe_event', function (e) {
    if (e.detail && e.detail.name && e.detail.city) {
      var data = e.detail;
      if (!el) el = createEl();
      document.getElementById('mv-notif-icon').textContent = '🎓';
      document.getElementById('mv-notif-msg').textContent  = data.name + ' from ' + data.city + ' just enrolled';
      document.getElementById('mv-notif-sub').textContent  = 'New enrollment · just now';
      el.classList.add('mv-notif-visible');
      clearTimeout(hideTimer);
      hideTimer = setTimeout(function () { el.classList.remove('mv-notif-visible'); }, 6000);
    }
  });

  // Start cycle
  setTimeout(function () {
    show();
    setInterval(show, interval);
  }, initialDelay);

})();
