param(
  [string]$lang, [string]$region, [string]$htmlLang,
  [string]$title, [string]$metaDesc,
  [string]$navCourses, [string]$navPricing, [string]$navAbout, [string]$navContact,
  [string]$navCta, [string]$navUrl, [string]$pricingUrl, [string]$coursesUrl, [string]$contactUrl,
  [string]$eyebrow, [string]$heroH1a, [string]$heroH1gold, [string]$heroH1b,
  [string]$heroLead, [string]$heroCta1, [string]$heroCta2,
  [string]$stat1n, [string]$stat1l, [string]$stat2n, [string]$stat2l,
  [string]$stat3n, [string]$stat3l, [string]$stat4n, [string]$stat4l,
  [string]$sectionStoryTitle, [string]$sectionStoryEye,
  [string]$storyP1, [string]$quote, [string]$storyP2, [string]$storyP3,
  [string]$valuesTitle, [string]$valuesEye,
  [string]$v1t, [string]$v1d, [string]$v2t, [string]$v2d,
  [string]$v3t, [string]$v3d, [string]$v4t, [string]$v4d,
  [string]$v5t, [string]$v5d, [string]$v6t, [string]$v6d,
  [string]$timelineTitle, [string]$timelineEye,
  [string]$tl1y, [string]$tl1t, [string]$tl1d,
  [string]$tl2y, [string]$tl2t, [string]$tl2d,
  [string]$tl3y, [string]$tl3t, [string]$tl3d,
  [string]$tl4y, [string]$tl4t, [string]$tl4d,
  [string]$tl5y, [string]$tl5t, [string]$tl5d,
  [string]$ctaEye, [string]$ctaH2, [string]$ctaP, [string]$ctaBtn,
  [string]$footerAbout,
  [string]$footerLinkCourses, [string]$footerLinkPricing, [string]$footerLinkResults,
  [string]$footerLinkContact, [string]$footerLinkBlog,
  [string]$footerLegal, [string]$footerPrivacy, [string]$footerTerms, [string]$footerRefund,
  [string]$monthly, [string]$lifetime
)

return @"
<!DOCTYPE html>
<html lang="$htmlLang">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>$title</title>
<meta name="description" content="$metaDesc">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Sora:wght@300;400;600;700;800&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
<script>!function(){var l=document.createElement("link");l.rel="stylesheet";l.href="https://vymqilweddwdsqqoyqaq.supabase.co/storage/v1/object/public/public-assets/mv-unified.css";document.head.appendChild(l);var s=document.createElement("script");s.src="https://vymqilweddwdsqqoyqaq.supabase.co/storage/v1/object/public/public-assets/mv-premium.js?v=2";s.defer=true;document.head.appendChild(s)}();document.cookie="mv_region=$region;path=/;max-age=2592000;SameSite=Lax";</script>
<script defer src="https://vymqilweddwdsqqoyqaq.supabase.co/storage/v1/object/public/public-assets/mv-regional.js?v=1"></script>
<style>
:root{--bg:#000;--fg:#F0F0F0;--muted:#888;--gold:#C4963A;--gold2:#E8B84B;--glass:rgba(255,255,255,0.03);--border:rgba(255,255,255,0.07);--radius:16px;--H:'Sora',sans-serif;--B:'Inter',sans-serif}
*{margin:0;padding:0;box-sizing:border-box}html{scroll-behavior:smooth}
body{background:var(--bg);color:var(--fg);font-family:var(--B);-webkit-font-smoothing:antialiased}
.neve-main,.neve-main>.container,.neve-main .row,.nv-single-page-wrap,.nv-content-wrap.entry-content{max-width:100%!important;width:100%!important;padding:0!important;margin:0!important}
.wrapper{padding:0!important;margin:0!important;background:var(--bg)!important}
nav.mv-nav{position:fixed;top:0;width:100%;z-index:9999;padding:18px 40px;display:flex;align-items:center;justify-content:space-between;background:rgba(0,0,0,.7);backdrop-filter:blur(20px);border-bottom:1px solid transparent;transition:all .3s}
nav.mv-nav.scrolled{border-color:var(--border);padding:14px 40px}
.nav-logo{font-family:var(--H);font-weight:800;font-size:18px;color:#fff;text-decoration:none;letter-spacing:-.02em}
.nav-logo span{color:var(--gold)}
.nav-links{display:flex;gap:32px;list-style:none}
.nav-links a{color:var(--muted);font-size:14px;text-decoration:none;transition:color .2s}
.nav-links a:hover{color:#fff}
.nav-cta{background:linear-gradient(135deg,var(--gold),var(--gold2));color:#000;font-family:var(--H);font-weight:700;font-size:13px;padding:10px 24px;border-radius:100px;text-decoration:none;transition:all .3s}
.nav-cta:hover{transform:translateY(-1px);box-shadow:0 8px 24px rgba(196,150,58,.35)}
.hero{position:relative;min-height:100vh;display:flex;align-items:center;overflow:hidden;padding-top:80px}
.hero-bg{position:absolute;inset:0;background:radial-gradient(ellipse 80% 60% at 60% 40%,rgba(196,150,58,.10) 0%,transparent 60%)}
.hero-inner{max-width:1200px;margin:0 auto;padding:80px 24px;display:grid;grid-template-columns:1fr 1fr;gap:80px;align-items:center;position:relative;z-index:1}
@media(max-width:800px){.hero-inner{grid-template-columns:1fr;gap:48px;text-align:center}}
.eyebrow{display:inline-flex;align-items:center;gap:8px;background:rgba(196,150,58,.08);border:1px solid rgba(196,150,58,.2);border-radius:100px;padding:6px 16px;font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--gold);margin-bottom:28px}
h1{font-family:var(--H);font-size:clamp(36px,5.5vw,72px);font-weight:800;line-height:1.06;letter-spacing:-.04em;margin-bottom:24px}
.gold{background:linear-gradient(135deg,var(--gold),var(--gold2));-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
.lead{font-size:18px;line-height:1.7;color:var(--muted);margin-bottom:36px;max-width:480px}
@media(max-width:800px){.lead{max-width:100%}}
.cta-row{display:flex;gap:12px;flex-wrap:wrap}
@media(max-width:800px){.cta-row{justify-content:center}}
.btn-gold{background:linear-gradient(135deg,var(--gold),var(--gold2));color:#000;font-family:var(--H);font-weight:800;font-size:15px;padding:16px 36px;border-radius:100px;text-decoration:none;display:inline-block;transition:all .3s;box-shadow:0 0 40px rgba(196,150,58,.25)}
.btn-ghost{border:1px solid rgba(255,255,255,.15);color:#fff;font-size:15px;padding:16px 36px;border-radius:100px;text-decoration:none;display:inline-block;transition:all .3s}
.hero-avatar{display:flex;align-items:center;justify-content:center}
.avatar-wrap{width:380px;height:380px;border-radius:32px;background:linear-gradient(135deg,rgba(196,150,58,.15),rgba(232,184,75,.05));border:1px solid rgba(196,150,58,.2);display:flex;align-items:center;justify-content:center;font-size:160px;position:relative;overflow:hidden}
@media(max-width:800px){.avatar-wrap{width:240px;height:240px;font-size:100px;border-radius:24px}}
.stats-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:16px;margin-top:40px}
@media(max-width:800px){.stats-grid{justify-items:center}}
.stat-card{background:var(--glass);border:1px solid var(--border);border-radius:var(--radius);padding:20px 24px}
.stat-n{font-family:var(--H);font-size:28px;font-weight:800;color:var(--gold2);letter-spacing:-.02em}
.stat-l{font-size:12px;color:var(--muted);margin-top:4px}
section{padding:120px 24px}
.section-inner{max-width:1200px;margin:0 auto}
.section-eye{font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--gold);margin-bottom:16px}
.section-title{font-family:var(--H);font-size:clamp(28px,4vw,52px);font-weight:800;letter-spacing:-.03em;margin-bottom:24px;line-height:1.1}
.story-grid{display:grid;grid-template-columns:1fr 1fr;gap:80px;align-items:start;margin-top:60px}
@media(max-width:900px){.story-grid{grid-template-columns:1fr}}
.story-text p{color:var(--muted);line-height:1.8;margin-bottom:20px;font-size:16px}
.quote-block{border-left:3px solid var(--gold);padding:20px 28px;background:rgba(196,150,58,.05);border-radius:0 12px 12px 0;margin:28px 0;font-size:17px;font-style:italic;color:var(--fg)}
.story-visual{position:sticky;top:120px}
.story-badge{background:rgba(196,150,58,.08);border:1px solid rgba(196,150,58,.2);border-radius:20px;padding:28px 32px;margin-bottom:20px}
.story-badge-title{font-family:var(--H);font-size:18px;font-weight:700;margin-bottom:8px}
.story-badge-val{font-size:32px;font-weight:800;color:var(--gold2);font-family:var(--H)}
.values-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-top:60px}
@media(max-width:900px){.values-grid{grid-template-columns:1fr 1fr}}
@media(max-width:600px){.values-grid{grid-template-columns:1fr}}
.value-card{background:var(--glass);border:1px solid var(--border);border-radius:var(--radius);padding:28px;transition:border-color .3s}
.value-card:hover{border-color:rgba(196,150,58,.3)}
.value-icon{font-size:28px;margin-bottom:16px}
.value-title{font-family:var(--H);font-size:17px;font-weight:700;margin-bottom:10px}
.value-desc{font-size:14px;color:var(--muted);line-height:1.7}
.timeline{margin-top:60px;position:relative}
.timeline::before{content:'';position:absolute;left:24px;top:0;bottom:0;width:1px;background:var(--border)}
.tl-item{display:flex;gap:32px;margin-bottom:48px;position:relative}
.tl-dot{width:48px;height:48px;border-radius:50%;background:rgba(196,150,58,.1);border:1px solid rgba(196,150,58,.3);display:flex;align-items:center;justify-content:center;font-family:var(--H);font-size:11px;font-weight:700;color:var(--gold);flex-shrink:0;z-index:1}
.tl-content{flex:1;padding-top:12px}
.tl-title{font-family:var(--H);font-size:18px;font-weight:700;margin-bottom:8px}
.tl-desc{font-size:14px;color:var(--muted);line-height:1.7}
.cta-section{padding:120px 24px;background:linear-gradient(135deg,rgba(196,150,58,.08) 0%,transparent 60%)}
.cta-inner{max-width:700px;margin:0 auto;text-align:center}
footer{border-top:1px solid var(--border);padding:60px 24px 40px;margin-top:0}
.footer-inner{max-width:1200px;margin:0 auto;display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:48px}
@media(max-width:900px){.footer-inner{grid-template-columns:1fr 1fr}}
@media(max-width:600px){.footer-inner{grid-template-columns:1fr}}
.footer-brand{font-family:var(--H);font-size:20px;font-weight:800;margin-bottom:12px}
.footer-brand span{color:var(--gold)}
.footer-about{font-size:13px;color:var(--muted);line-height:1.7;max-width:280px}
.footer-col h4{font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin-bottom:16px}
.footer-col a{display:block;font-size:13px;color:var(--muted);text-decoration:none;margin-bottom:10px;transition:color .2s}
.footer-col a:hover{color:#fff}
.footer-bottom{max-width:1200px;margin:40px auto 0;padding-top:24px;border-top:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px}
.footer-copy{font-size:12px;color:var(--muted)}
.reveal{opacity:0;transform:translateY(28px);transition:opacity .7s ease,transform .7s ease}
.reveal.visible{opacity:1;transform:none}
</style>
</head>
<body>
<nav class="mv-nav" id="mv-nav">
  <a href="$navUrl" class="nav-logo">marcus<span>vance</span></a>
  <ul class="nav-links">
    <li><a href="$coursesUrl">$navCourses</a></li>
    <li><a href="$pricingUrl">$navPricing</a></li>
    <li><a href="$navUrl/about-stub">$navAbout</a></li>
    <li><a href="$contactUrl">$navContact</a></li>
  </ul>
  <a href="$coursesUrl" class="nav-cta">$navCta</a>
</nav>

<section class="hero">
  <div class="hero-bg"></div>
  <div class="hero-inner">
    <div>
      <div class="eyebrow">$eyebrow</div>
      <h1>$heroH1a <span class="gold">$heroH1gold</span>$heroH1b</h1>
      <p class="lead">$heroLead</p>
      <div class="cta-row">
        <a href="$coursesUrl" class="btn-gold">$heroCta1</a>
        <a href="$contactUrl" class="btn-ghost">$heroCta2</a>
      </div>
      <div class="stats-grid reveal">
        <div class="stat-card"><div class="stat-n">$stat1n</div><div class="stat-l">$stat1l</div></div>
        <div class="stat-card"><div class="stat-n">$stat2n</div><div class="stat-l">$stat2l</div></div>
        <div class="stat-card"><div class="stat-n">$stat3n</div><div class="stat-l">$stat3l</div></div>
        <div class="stat-card"><div class="stat-n">$stat4n</div><div class="stat-l">$stat4l</div></div>
      </div>
    </div>
    <div class="hero-avatar">
      <div class="avatar-wrap">🎓</div>
    </div>
  </div>
</section>

<section style="padding:120px 24px;background:#050505">
  <div class="section-inner">
    <div class="section-eye reveal">$sectionStoryEye</div>
    <h2 class="section-title reveal">$sectionStoryTitle</h2>
    <div class="story-grid">
      <div class="story-text reveal">
        <p>$storyP1</p>
        <div class="quote-block">"$quote"</div>
        <p>$storyP2</p>
        <p>$storyP3</p>
      </div>
      <div class="story-visual reveal">
        <div class="story-badge"><div class="story-badge-title">$stat1l</div><div class="story-badge-val">$stat1n</div></div>
        <div class="story-badge"><div class="story-badge-title">$stat2l</div><div class="story-badge-val">$stat2n</div></div>
        <div class="story-badge"><div class="story-badge-title">$stat3l</div><div class="story-badge-val">$stat3n</div></div>
        <div class="story-badge"><div class="story-badge-title">$stat4l</div><div class="story-badge-val">$stat4n</div></div>
      </div>
    </div>
  </div>
</section>

<section style="padding:120px 24px">
  <div class="section-inner">
    <div class="section-eye reveal">$valuesEye</div>
    <h2 class="section-title reveal">$valuesTitle</h2>
    <div class="values-grid">
      <div class="value-card reveal"><div class="value-icon">🎯</div><div class="value-title">$v1t</div><div class="value-desc">$v1d</div></div>
      <div class="value-card reveal"><div class="value-icon">🔓</div><div class="value-title">$v2t</div><div class="value-desc">$v2d</div></div>
      <div class="value-card reveal"><div class="value-icon">⚡</div><div class="value-title">$v3t</div><div class="value-desc">$v3d</div></div>
      <div class="value-card reveal"><div class="value-icon">🌍</div><div class="value-title">$v4t</div><div class="value-desc">$v4d</div></div>
      <div class="value-card reveal"><div class="value-icon">🤝</div><div class="value-title">$v5t</div><div class="value-desc">$v5d</div></div>
      <div class="value-card reveal"><div class="value-icon">🧠</div><div class="value-title">$v6t</div><div class="value-desc">$v6d</div></div>
    </div>
  </div>
</section>

<section style="padding:120px 24px;background:#050505">
  <div class="section-inner">
    <div class="section-eye reveal">$timelineEye</div>
    <h2 class="section-title reveal">$timelineTitle</h2>
    <div class="timeline">
      <div class="tl-item reveal"><div class="tl-dot">$tl1y</div><div class="tl-content"><div class="tl-title">$tl1t</div><div class="tl-desc">$tl1d</div></div></div>
      <div class="tl-item reveal"><div class="tl-dot">$tl2y</div><div class="tl-content"><div class="tl-title">$tl2t</div><div class="tl-desc">$tl2d</div></div></div>
      <div class="tl-item reveal"><div class="tl-dot">$tl3y</div><div class="tl-content"><div class="tl-title">$tl3t</div><div class="tl-desc">$tl3d</div></div></div>
      <div class="tl-item reveal"><div class="tl-dot">$tl4y</div><div class="tl-content"><div class="tl-title">$tl4t</div><div class="tl-desc">$tl4d</div></div></div>
      <div class="tl-item reveal"><div class="tl-dot">$tl5y</div><div class="tl-content"><div class="tl-title">$tl5t</div><div class="tl-desc">$tl5d</div></div></div>
    </div>
  </div>
</section>

<div class="cta-section">
  <div class="cta-inner">
    <div class="eyebrow" style="margin:0 auto 20px">$ctaEye</div>
    <h2 class="section-title reveal" style="font-size:clamp(32px,5vw,60px)">$ctaH2</h2>
    <p style="font-size:18px;color:var(--muted);line-height:1.7;margin-bottom:36px" class="reveal">$ctaP</p>
    <a href="$coursesUrl" class="btn-gold reveal">$ctaBtn</a>
  </div>
</div>

<footer>
  <div class="footer-inner">
    <div>
      <div class="footer-brand">marcus<span>vance</span></div>
      <p class="footer-about">$footerAbout</p>
    </div>
    <div class="footer-col">
      <h4>Platform</h4>
      <a href="$coursesUrl">$footerLinkCourses</a>
      <a href="$pricingUrl">$footerLinkPricing</a>
      <a href="https://marcusvance.com/results/">$footerLinkResults</a>
      <a href="https://marcusvance.com/blog/">$footerLinkBlog</a>
    </div>
    <div class="footer-col">
      <h4>Support</h4>
      <a href="$contactUrl">$footerLinkContact</a>
      <a href="https://marcusvance.com/affiliate/">Affiliate</a>
    </div>
    <div class="footer-col">
      <h4>Legal</h4>
      <a href="https://marcusvance.com/privacy-policy/">$footerPrivacy</a>
      <a href="https://marcusvance.com/terms-of-service/">$footerTerms</a>
      <a href="https://marcusvance.com/refund-policy/">$footerRefund</a>
    </div>
  </div>
  <div class="footer-bottom">
    <span class="footer-copy">&copy; 2026 Lucky North Star LLC &mdash; $footerLegal</span>
    <div style="display:flex;gap:16px">
      <a href="https://marcusvance.com/fr/" style="font-size:11px;color:var(--muted);text-decoration:none">🇫🇷 FR</a>
      <a href="https://marcusvance.com/uk/" style="font-size:11px;color:var(--muted);text-decoration:none">🇬🇧 UK</a>
      <a href="https://marcusvance.com/es/" style="font-size:11px;color:var(--muted);text-decoration:none">🇪🇸 ES</a>
      <a href="https://marcusvance.com/de/" style="font-size:11px;color:var(--muted);text-decoration:none">🇩🇪 DE</a>
      <a href="https://marcusvance.com/it/" style="font-size:11px;color:var(--muted);text-decoration:none">🇮🇹 IT</a>
    </div>
  </div>
</footer>
<script>
(function(){
  var nav=document.getElementById('mv-nav');
  window.addEventListener('scroll',function(){nav.classList.toggle('scrolled',window.scrollY>60)},{passive:true});
  var obs=new IntersectionObserver(function(entries){entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add('visible');obs.unobserve(e.target)}})},{threshold:0.08,rootMargin:'0px 0px -40px 0px'});
  document.querySelectorAll('.reveal').forEach(function(el){obs.observe(el)});
})();
</script>
</body>
</html>
"@
