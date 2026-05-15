param(
  [string]$region, [string]$htmlLang, [string]$title, [string]$metaDesc,
  [string]$navUrl, [string]$pricingUrl, [string]$coursesUrl, [string]$contactUrl,
  [string]$navCourses, [string]$navPricing, [string]$navAbout, [string]$navContact, [string]$navCta,
  [string]$heroTitle, [string]$heroSub,
  [string]$statStu, [string]$statCtr, [string]$statRat, [string]$statInc,
  [string]$statStuL, [string]$statCtrL, [string]$statRatL, [string]$statIncL,
  [string]$testimTitle,
  [string]$t1q, [string]$t1n, [string]$t1role, [string]$t1badge,
  [string]$t2q, [string]$t2n, [string]$t2role, [string]$t2badge,
  [string]$t3q, [string]$t3n, [string]$t3role, [string]$t3badge,
  [string]$t4q, [string]$t4n, [string]$t4role, [string]$t4badge,
  [string]$t5q, [string]$t5n, [string]$t5role, [string]$t5badge,
  [string]$t6q, [string]$t6n, [string]$t6role, [string]$t6badge,
  [string]$ctaTitle, [string]$ctaP, [string]$ctaBtn,
  [string]$footerLegal, [string]$footerPrivacy, [string]$footerTerms, [string]$footerRefund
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
:root{--bg:#000;--fg:#F2F2F2;--muted:#888;--gold:#C4963A;--gold2:#E8B84B;--glass:rgba(255,255,255,0.025);--border:rgba(255,255,255,0.07);--radius:16px;--H:'Sora',sans-serif;--B:'Inter',sans-serif}
*{margin:0;padding:0;box-sizing:border-box}html{-webkit-font-smoothing:antialiased}
body{background:var(--bg);color:var(--fg);font-family:var(--B)}
.neve-main,.neve-main>.container,.neve-main .row,.nv-single-page-wrap,.nv-content-wrap.entry-content{max-width:100%!important;width:100%!important;padding:0!important;margin:0!important}
nav.mv-nav{position:fixed;top:0;width:100%;z-index:9999;padding:18px 40px;display:flex;align-items:center;justify-content:space-between;background:rgba(0,0,0,.7);backdrop-filter:blur(20px);border-bottom:1px solid transparent;transition:all .3s}
nav.mv-nav.scrolled{border-color:var(--border)}
.nav-logo{font-family:var(--H);font-weight:800;font-size:18px;color:#fff;text-decoration:none}
.nav-logo span{color:var(--gold)}
.nav-links{display:flex;gap:32px;list-style:none}
.nav-links a{color:var(--muted);font-size:14px;text-decoration:none;transition:color .2s}
.nav-links a:hover{color:#fff}
.nav-cta{background:linear-gradient(135deg,var(--gold),var(--gold2));color:#000;font-family:var(--H);font-weight:700;font-size:13px;padding:10px 24px;border-radius:100px;text-decoration:none}
.hero{padding:160px 24px 80px;text-align:center;background:radial-gradient(ellipse 60% 40% at 50% 20%,rgba(196,150,58,.09) 0%,transparent 70%)}
.eyebrow{display:inline-flex;background:rgba(196,150,58,.08);border:1px solid rgba(196,150,58,.2);border-radius:100px;padding:6px 16px;font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--gold);margin-bottom:20px}
.hero h1{font-family:var(--H);font-size:clamp(36px,5.5vw,68px);font-weight:800;letter-spacing:-.04em;margin-bottom:16px}
.hero p{font-size:18px;color:var(--muted);max-width:560px;margin:0 auto 60px;line-height:1.7}
.stats-row{display:flex;justify-content:center;gap:40px;flex-wrap:wrap;margin-top:20px}
.stat-item{text-align:center}
.stat-n{font-family:var(--H);font-size:40px;font-weight:800;color:var(--gold2);letter-spacing:-.03em}
.stat-l{font-size:13px;color:var(--muted);margin-top:4px}
.testimonials{max-width:1200px;margin:0 auto;padding:100px 24px}
.testimonials h2{font-family:var(--H);font-size:clamp(28px,4vw,48px);font-weight:800;letter-spacing:-.03em;margin-bottom:60px;text-align:center}
.test-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
@media(max-width:1000px){.test-grid{grid-template-columns:repeat(2,1fr)}}
@media(max-width:640px){.test-grid{grid-template-columns:1fr}}
.test-card{background:var(--glass);border:1px solid var(--border);border-radius:var(--radius);padding:28px;display:flex;flex-direction:column;gap:16px;transition:border-color .3s}
.test-card:hover{border-color:rgba(196,150,58,.2)}
.stars{color:var(--gold2);font-size:14px;letter-spacing:2px}
.test-quote{font-size:14px;line-height:1.75;color:var(--fg);flex:1}
.test-author{display:flex;align-items:center;gap:12px;border-top:1px solid var(--border);padding-top:16px}
.test-avatar{width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,rgba(196,150,58,.3),rgba(232,184,75,.1));display:flex;align-items:center;justify-content:center;font-family:var(--H);font-weight:700;font-size:14px;color:var(--gold2);flex-shrink:0}
.test-name{font-weight:700;font-size:13px}
.test-role{font-size:11px;color:var(--muted);margin-top:2px}
.test-badge{margin-left:auto;font-size:11px;font-weight:700;color:var(--gold2);background:rgba(196,150,58,.08);border:1px solid rgba(196,150,58,.15);padding:4px 10px;border-radius:100px;white-space:nowrap}
.cta-section{padding:100px 24px;text-align:center;background:linear-gradient(135deg,rgba(196,150,58,.07) 0%,transparent 60%)}
.cta-inner{max-width:640px;margin:0 auto}
.cta-title{font-family:var(--H);font-size:clamp(28px,4vw,48px);font-weight:800;letter-spacing:-.03em;margin:20px 0 16px}
.cta-p{font-size:17px;color:var(--muted);margin-bottom:32px;line-height:1.7}
.btn-gold{background:linear-gradient(135deg,var(--gold),var(--gold2));color:#000;font-family:var(--H);font-weight:800;font-size:15px;padding:16px 36px;border-radius:100px;text-decoration:none}
footer{border-top:1px solid var(--border);padding:40px 24px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:16px}
.footer-brand{font-family:var(--H);font-size:18px;font-weight:800}
.footer-brand span{color:var(--gold)}
.footer-links{display:flex;gap:20px;flex-wrap:wrap;align-items:center}
.footer-links a{font-size:12px;color:var(--muted);text-decoration:none}
.footer-copy{font-size:12px;color:var(--muted)}
.reveal{opacity:0;transform:translateY(20px);transition:opacity .7s ease,transform .7s ease}
.reveal.visible{opacity:1;transform:none}
</style>
</head>
<body>
<nav class="mv-nav" id="mv-nav">
  <a href="$navUrl" class="nav-logo">marcus<span>vance</span></a>
  <ul class="nav-links">
    <li><a href="$coursesUrl">$navCourses</a></li>
    <li><a href="$pricingUrl">$navPricing</a></li>
    <li><a href="${navUrl}about-stub">$navAbout</a></li>
    <li><a href="$contactUrl">$navContact</a></li>
  </ul>
  <a href="$coursesUrl" class="nav-cta">$navCta</a>
</nav>

<div class="hero">
  <div class="eyebrow">⭐ $heroTitle</div>
  <h1>$heroTitle</h1>
  <p>$heroSub</p>
  <div class="stats-row">
    <div class="stat-item"><div class="stat-n">$statStu</div><div class="stat-l">$statStuL</div></div>
    <div class="stat-item"><div class="stat-n">$statCtr</div><div class="stat-l">$statCtrL</div></div>
    <div class="stat-item"><div class="stat-n">$statRat</div><div class="stat-l">$statRatL</div></div>
    <div class="stat-item"><div class="stat-n">$statInc</div><div class="stat-l">$statIncL</div></div>
  </div>
</div>

<div class="testimonials">
  <h2 class="reveal">$testimTitle</h2>
  <div class="test-grid">
    <div class="test-card reveal">
      <div class="stars">★★★★★</div>
      <div class="test-quote">$t1q</div>
      <div class="test-author">
        <div class="test-avatar">JM</div>
        <div><div class="test-name">$t1n</div><div class="test-role">$t1role</div></div>
        <div class="test-badge">$t1badge</div>
      </div>
    </div>
    <div class="test-card reveal">
      <div class="stars">★★★★★</div>
      <div class="test-quote">$t2q</div>
      <div class="test-author">
        <div class="test-avatar">SA</div>
        <div><div class="test-name">$t2n</div><div class="test-role">$t2role</div></div>
        <div class="test-badge">$t2badge</div>
      </div>
    </div>
    <div class="test-card reveal">
      <div class="stars">★★★★★</div>
      <div class="test-quote">$t3q</div>
      <div class="test-author">
        <div class="test-avatar">KT</div>
        <div><div class="test-name">$t3n</div><div class="test-role">$t3role</div></div>
        <div class="test-badge">$t3badge</div>
      </div>
    </div>
    <div class="test-card reveal">
      <div class="stars">★★★★★</div>
      <div class="test-quote">$t4q</div>
      <div class="test-author">
        <div class="test-avatar">MP</div>
        <div><div class="test-name">$t4n</div><div class="test-role">$t4role</div></div>
        <div class="test-badge">$t4badge</div>
      </div>
    </div>
    <div class="test-card reveal">
      <div class="stars">★★★★★</div>
      <div class="test-quote">$t5q</div>
      <div class="test-author">
        <div class="test-avatar">RD</div>
        <div><div class="test-name">$t5n</div><div class="test-role">$t5role</div></div>
        <div class="test-badge">$t5badge</div>
      </div>
    </div>
    <div class="test-card reveal">
      <div class="stars">★★★★★</div>
      <div class="test-quote">$t6q</div>
      <div class="test-author">
        <div class="test-avatar">AN</div>
        <div><div class="test-name">$t6n</div><div class="test-role">$t6role</div></div>
        <div class="test-badge">$t6badge</div>
      </div>
    </div>
  </div>
</div>

<div class="cta-section">
  <div class="cta-inner">
    <div class="eyebrow">🚀</div>
    <h2 class="cta-title">$ctaTitle</h2>
    <p class="cta-p">$ctaP</p>
    <a href="$coursesUrl" class="btn-gold">$ctaBtn</a>
  </div>
</div>

<footer>
  <div class="footer-brand">marcus<span>vance</span></div>
  <div class="footer-links">
    <a href="https://marcusvance.com/privacy-policy/">$footerPrivacy</a>
    <a href="https://marcusvance.com/terms-of-service/">$footerTerms</a>
    <a href="https://marcusvance.com/refund-policy/">$footerRefund</a>
  </div>
  <span class="footer-copy">&copy; 2026 Lucky North Star LLC &mdash; $footerLegal</span>
</footer>
<script>
(function(){
  var nav=document.getElementById('mv-nav');
  window.addEventListener('scroll',function(){nav.classList.toggle('scrolled',window.scrollY>60)},{passive:true});
  var obs=new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting){x.target.classList.add('visible');obs.unobserve(x.target)}})},{threshold:0.08});
  document.querySelectorAll('.reveal').forEach(function(el){obs.observe(el)});
})();
</script>
</body>
</html>
"@
