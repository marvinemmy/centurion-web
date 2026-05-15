param(
  [string]$region, [string]$htmlLang, [string]$title, [string]$metaDesc,
  [string]$navUrl, [string]$pricingUrl, [string]$coursesUrl, [string]$contactUrl,
  [string]$navCourses, [string]$navPricing, [string]$navAbout, [string]$navContact, [string]$navCta,
  [string]$heroTitle, [string]$heroSub,
  [string]$cat1, [string]$cat2, [string]$cat3, [string]$cat4,
  [hashtable]$faqs,
  [string]$ctaTitle, [string]$ctaP, [string]$ctaBtn,
  [string]$footerLegal, [string]$footerPrivacy, [string]$footerTerms, [string]$footerRefund
)

$faqHtml = ""
foreach ($cat in @($cat1, $cat2, $cat3, $cat4)) {
  $catFaqs = $faqs[$cat]
  $faqHtml += "<h3 style='font-family:var(--H);font-size:20px;font-weight:700;color:var(--gold2);margin:40px 0 20px'>$cat</h3>"
  foreach ($pair in $catFaqs) {
    $faqHtml += "<div class='faq-item'><button class='faq-q'>$($pair.q)<span class='faq-icon'>+</span></button><div class='faq-a'><div class='faq-a-inner'>$($pair.a)</div></div></div>"
  }
}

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
:root{--bg:#000;--fg:#F2F2F2;--muted:#888;--gold:#C4963A;--gold2:#E8B84B;--glass:rgba(255,255,255,0.025);--border:rgba(255,255,255,0.07);--radius:14px;--H:'Sora',sans-serif;--B:'Inter',sans-serif}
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
.page-hero{padding:160px 24px 80px;text-align:center;background:radial-gradient(ellipse 60% 40% at 50% 20%,rgba(196,150,58,.07) 0%,transparent 70%)}
.hero-eye{display:inline-flex;background:rgba(196,150,58,.08);border:1px solid rgba(196,150,58,.2);border-radius:100px;padding:6px 16px;font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--gold);margin-bottom:20px}
.page-hero h1{font-family:var(--H);font-size:clamp(32px,5vw,60px);font-weight:800;letter-spacing:-.04em;margin-bottom:16px}
.page-hero p{font-size:17px;color:var(--muted);max-width:520px;margin:0 auto;line-height:1.7}
.faq-wrap{max-width:860px;margin:0 auto;padding:60px 24px 120px}
.faq-item{border:1px solid var(--border);border-radius:var(--radius);overflow:hidden;margin-bottom:10px}
.faq-q{width:100%;background:var(--glass);padding:18px 20px;display:flex;justify-content:space-between;align-items:center;cursor:pointer;font-weight:600;font-size:15px;text-align:left;color:var(--fg);border:none;font-family:var(--B)}
.faq-q:hover{background:rgba(255,255,255,.04)}
.faq-icon{color:var(--gold);font-size:18px;flex-shrink:0;margin-left:12px;transition:transform .3s}
.faq-item.open .faq-icon{transform:rotate(45deg)}
.faq-a{max-height:0;overflow:hidden;transition:max-height .4s ease}
.faq-item.open .faq-a{max-height:400px}
.faq-a-inner{padding:16px 20px;font-size:14px;color:var(--muted);line-height:1.8;border-top:1px solid var(--border)}
.cta-section{padding:100px 24px;text-align:center;background:linear-gradient(135deg,rgba(196,150,58,.07) 0%,transparent 60%)}
.cta-inner{max-width:640px;margin:0 auto}
.eyebrow{display:inline-flex;background:rgba(196,150,58,.08);border:1px solid rgba(196,150,58,.2);border-radius:100px;padding:6px 16px;font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--gold);margin-bottom:20px}
.cta-title{font-family:var(--H);font-size:clamp(28px,4vw,48px);font-weight:800;letter-spacing:-.03em;margin-bottom:16px}
.cta-p{font-size:17px;color:var(--muted);margin-bottom:32px;line-height:1.7}
.btn-gold{background:linear-gradient(135deg,var(--gold),var(--gold2));color:#000;font-family:var(--H);font-weight:800;font-size:15px;padding:16px 36px;border-radius:100px;text-decoration:none}
footer{border-top:1px solid var(--border);padding:40px 24px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:16px;max-width:100%}
.footer-brand{font-family:var(--H);font-size:18px;font-weight:800}
.footer-brand span{color:var(--gold)}
.footer-links{display:flex;gap:20px;flex-wrap:wrap;align-items:center}
.footer-links a{font-size:12px;color:var(--muted);text-decoration:none;transition:color .2s}
.footer-links a:hover{color:#fff}
.footer-copy{font-size:12px;color:var(--muted)}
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

<div class="page-hero">
  <div class="hero-eye">❓ FAQ</div>
  <h1>$heroTitle</h1>
  <p>$heroSub</p>
</div>

<div class="faq-wrap">
$faqHtml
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
    <a href="$contactUrl">$navContact</a>
  </div>
  <span class="footer-copy">&copy; 2026 Lucky North Star LLC &mdash; $footerLegal</span>
</footer>
<script>
(function(){
  var nav=document.getElementById('mv-nav');
  window.addEventListener('scroll',function(){nav.classList.toggle('scrolled',window.scrollY>60)},{passive:true});
  document.querySelectorAll('.faq-q').forEach(function(btn){
    btn.addEventListener('click',function(){
      var item=this.closest('.faq-item');var was=item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(function(o){o.classList.remove('open')});
      if(!was)item.classList.add('open');
    });
  });
})();
</script>
</body>
</html>
"@
