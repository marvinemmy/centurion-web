param(
  [string]$region, [string]$htmlLang, [string]$title, [string]$metaDesc,
  [string]$navCourses, [string]$navPricing, [string]$navAbout, [string]$navContact, [string]$navCta,
  [string]$navUrl, [string]$pricingUrl, [string]$coursesUrl,
  [string]$heroTitle, [string]$heroSub,
  [string]$emailLabel, [string]$emailDesc,
  [string]$addressLabel,
  [string]$bookLabel, [string]$bookDesc,
  [string]$respTitle, [string]$r1l, [string]$r1v, [string]$r2l, [string]$r2v, [string]$r3l, [string]$r3v, [string]$r4l, [string]$r4v,
  [string]$formTitle, [string]$fFname, [string]$fLname, [string]$fEmail, [string]$fSubject, [string]$fMsg, [string]$fBtn, [string]$fSuccess,
  [string]$fOpt1, [string]$fOpt2, [string]$fOpt3, [string]$fOpt4, [string]$fOpt5,
  [string]$faqTitle,
  [string]$q1, [string]$a1, [string]$q2, [string]$a2, [string]$q3, [string]$a3, [string]$q4, [string]$a4, [string]$q5, [string]$a5,
  [string]$footerAbout, [string]$footerPrivacy, [string]$footerTerms, [string]$footerRefund, [string]$footerLegal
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
:root{--bg:#000;--bg2:#080808;--fg:#F2F2F2;--muted:#888;--gold:#C4963A;--gold2:#E8B84B;--glass:rgba(255,255,255,0.022);--border:rgba(255,255,255,0.07);--border-gold:rgba(196,150,58,0.2);--radius:14px;--H:'Sora',sans-serif;--B:'Inter',sans-serif;--max:1240px}
*{margin:0;padding:0;box-sizing:border-box}html{-webkit-font-smoothing:antialiased}
body{background:var(--bg);color:var(--fg);font-family:var(--B)}
.neve-main,.neve-main>.container,.neve-main .row,.nv-single-page-wrap,.nv-content-wrap.entry-content{max-width:100%!important;width:100%!important;padding:0!important;margin:0!important}
nav.mv-nav{position:fixed;top:0;width:100%;z-index:9999;padding:18px 40px;display:flex;align-items:center;justify-content:space-between;background:rgba(0,0,0,.7);backdrop-filter:blur(20px);border-bottom:1px solid transparent;transition:all .3s}
nav.mv-nav.scrolled{border-color:var(--border)}
.nav-logo{font-family:var(--H);font-weight:800;font-size:18px;color:#fff;text-decoration:none;letter-spacing:-.02em}
.nav-logo span{color:var(--gold)}
.nav-links{display:flex;gap:32px;list-style:none}
.nav-links a{color:var(--muted);font-size:14px;text-decoration:none;transition:color .2s}
.nav-links a:hover{color:#fff}
.nav-cta{background:linear-gradient(135deg,var(--gold),var(--gold2));color:#000;font-family:var(--H);font-weight:700;font-size:13px;padding:10px 24px;border-radius:100px;text-decoration:none}
.page-hero{padding:160px 24px 80px;text-align:center;background:radial-gradient(ellipse 60% 40% at 50% 20%,rgba(196,150,58,.08) 0%,transparent 70%)}
.hero-eye{display:inline-flex;align-items:center;background:rgba(196,150,58,.08);border:1px solid rgba(196,150,58,.2);border-radius:100px;padding:6px 16px;font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--gold);margin-bottom:20px}
.page-hero h1{font-family:var(--H);font-size:clamp(36px,5vw,64px);font-weight:800;letter-spacing:-.04em;margin-bottom:16px}
.page-hero p{font-size:18px;color:var(--muted);max-width:560px;margin:0 auto;line-height:1.7}
.contact-grid{max-width:var(--max);margin:0 auto;padding:80px 24px;display:grid;grid-template-columns:1fr 1fr;gap:60px}
@media(max-width:900px){.contact-grid{grid-template-columns:1fr}}
.contact-info h2{font-family:var(--H);font-size:26px;font-weight:700;margin-bottom:32px}
.contact-card{background:var(--glass);border:1px solid var(--border);border-radius:var(--radius);padding:24px;margin-bottom:16px;display:flex;gap:16px;align-items:flex-start}
.contact-card-icon{font-size:22px;flex-shrink:0;padding-top:2px}
.contact-card-title{font-size:12px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--gold);margin-bottom:6px}
.contact-card-val{font-weight:600;font-size:15px;margin-bottom:4px}
.contact-card-desc{font-size:13px;color:var(--muted);line-height:1.6}
.contact-card a{color:var(--gold);text-decoration:none}
.resp-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:24px}
.resp-item{background:var(--glass);border:1px solid var(--border);border-radius:10px;padding:14px 16px}
.resp-label{font-size:11px;color:var(--muted);margin-bottom:4px}
.resp-val{font-size:13px;font-weight:600}
.form-section h2{font-family:var(--H);font-size:26px;font-weight:700;margin-bottom:32px}
.form-row{display:grid;grid-template-columns:1fr 1fr;gap:16px}
@media(max-width:600px){.form-row{grid-template-columns:1fr}}
.form-group{margin-bottom:16px}
.form-group label{display:block;font-size:12px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:var(--muted);margin-bottom:8px}
.form-group input,.form-group select,.form-group textarea{width:100%;background:rgba(255,255,255,.04);border:1px solid var(--border);border-radius:10px;padding:12px 16px;color:var(--fg);font-size:14px;font-family:var(--B);outline:none;transition:border-color .2s}
.form-group input:focus,.form-group select,.form-group textarea:focus{border-color:rgba(196,150,58,.4)}
.form-group textarea{min-height:120px;resize:vertical}
.form-group select{cursor:pointer}
.form-group select option{background:#111}
.form-submit{background:linear-gradient(135deg,var(--gold),var(--gold2));color:#000;font-family:var(--H);font-weight:800;font-size:15px;padding:14px 36px;border-radius:100px;border:none;cursor:pointer;transition:all .3s;display:flex;align-items:center;gap:8px}
.form-success{display:none;background:rgba(196,150,58,.1);border:1px solid rgba(196,150,58,.3);border-radius:12px;padding:20px;text-align:center;font-weight:600;color:var(--gold2)}
.faq-section{max-width:800px;margin:0 auto;padding:80px 24px}
.faq-section h2{font-family:var(--H);font-size:32px;font-weight:700;margin-bottom:40px;text-align:center}
.faq-item{border:1px solid var(--border);border-radius:var(--radius);overflow:hidden;margin-bottom:12px}
.faq-q{width:100%;background:var(--glass);padding:18px 20px;display:flex;justify-content:space-between;align-items:center;cursor:pointer;font-weight:600;font-size:15px;text-align:left;color:var(--fg);border:none;font-family:var(--B)}
.faq-q:hover{background:rgba(255,255,255,.04)}
.faq-icon{color:var(--gold);font-size:18px;flex-shrink:0;margin-left:12px;transition:transform .3s}
.faq-item.open .faq-icon{transform:rotate(45deg)}
.faq-a{max-height:0;overflow:hidden;transition:max-height .4s ease}
.faq-item.open .faq-a{max-height:300px}
.faq-a-inner{padding:16px 20px;font-size:14px;color:var(--muted);line-height:1.7;border-top:1px solid var(--border)}
footer{border-top:1px solid var(--border);padding:60px 24px 40px}
.footer-inner{max-width:var(--max);margin:0 auto;display:flex;justify-content:space-between;flex-wrap:wrap;gap:32px}
.footer-brand{font-family:var(--H);font-size:20px;font-weight:800}
.footer-brand span{color:var(--gold)}
.footer-copy{font-size:12px;color:var(--muted);margin-top:8px;max-width:280px;line-height:1.5}
.footer-links{display:flex;gap:24px;flex-wrap:wrap;align-items:flex-start}
.footer-links a{font-size:13px;color:var(--muted);text-decoration:none;transition:color .2s}
.footer-links a:hover{color:#fff}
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
    <li><a href="#" style="color:#fff">$navContact</a></li>
  </ul>
  <a href="$coursesUrl" class="nav-cta">$navCta</a>
</nav>

<div class="page-hero">
  <div class="hero-eye">✉️ $navContact</div>
  <h1>$heroTitle</h1>
  <p>$heroSub</p>
</div>

<div class="contact-grid">
  <div class="contact-info reveal">
    <h2>$emailLabel</h2>
    <div class="contact-card">
      <div class="contact-card-icon">✉️</div>
      <div>
        <div class="contact-card-title">Email</div>
        <div class="contact-card-val"><a href="mailto:support@marcusvance.com">support@marcusvance.com</a></div>
        <div class="contact-card-desc">$emailDesc</div>
      </div>
    </div>
    <div class="contact-card">
      <div class="contact-card-icon">📍</div>
      <div>
        <div class="contact-card-title">$addressLabel</div>
        <div class="contact-card-val">Lucky North Star LLC</div>
        <div class="contact-card-desc">1309 Coffeen Avenue STE 1200<br>Sheridan, Wyoming 82801, USA</div>
      </div>
    </div>
    <div class="contact-card">
      <div class="contact-card-icon">🗓️</div>
      <div>
        <div class="contact-card-title">$bookLabel</div>
        <div class="contact-card-val"><a href="https://marcusvance.com/contact/">Schedule →</a></div>
        <div class="contact-card-desc">$bookDesc</div>
      </div>
    </div>
    <h2 style="margin-top:32px;margin-bottom:16px;font-size:18px">$respTitle</h2>
    <div class="resp-grid">
      <div class="resp-item"><div class="resp-label">$r1l</div><div class="resp-val">$r1v</div></div>
      <div class="resp-item"><div class="resp-label">$r2l</div><div class="resp-val">$r2v</div></div>
      <div class="resp-item"><div class="resp-label">$r3l</div><div class="resp-val">$r3v</div></div>
      <div class="resp-item"><div class="resp-label">$r4l</div><div class="resp-val">$r4v</div></div>
    </div>
  </div>

  <div class="form-section reveal">
    <h2>$formTitle</h2>
    <div class="form-success" id="form-success">✓ $fSuccess</div>
    <form id="mv-contact-form">
      <div class="form-row">
        <div class="form-group"><label>$fFname</label><input type="text" name="fname" required></div>
        <div class="form-group"><label>$fLname</label><input type="text" name="lname" required></div>
      </div>
      <div class="form-group"><label>Email</label><input type="email" name="email" required></div>
      <div class="form-group"><label>$fSubject</label>
        <select name="subject">
          <option>$fOpt1</option>
          <option>$fOpt2</option>
          <option>$fOpt3</option>
          <option>$fOpt4</option>
          <option>$fOpt5</option>
        </select>
      </div>
      <div class="form-group"><label>$fMsg</label><textarea name="message" required></textarea></div>
      <button type="submit" class="form-submit">$fBtn →</button>
    </form>
  </div>
</div>

<div class="faq-section">
  <h2 class="reveal">$faqTitle</h2>
  <div class="faq-item reveal"><button class="faq-q">$q1<span class="faq-icon">+</span></button><div class="faq-a"><div class="faq-a-inner">$a1</div></div></div>
  <div class="faq-item reveal"><button class="faq-q">$q2<span class="faq-icon">+</span></button><div class="faq-a"><div class="faq-a-inner">$a2</div></div></div>
  <div class="faq-item reveal"><button class="faq-q">$q3<span class="faq-icon">+</span></button><div class="faq-a"><div class="faq-a-inner">$a3</div></div></div>
  <div class="faq-item reveal"><button class="faq-q">$q4<span class="faq-icon">+</span></button><div class="faq-a"><div class="faq-a-inner">$a4</div></div></div>
  <div class="faq-item reveal"><button class="faq-q">$q5<span class="faq-icon">+</span></button><div class="faq-a"><div class="faq-a-inner">$a5</div></div></div>
</div>

<footer>
  <div class="footer-inner">
    <div>
      <div class="footer-brand">marcus<span>vance</span></div>
      <p class="footer-copy">$footerAbout</p>
    </div>
    <div class="footer-links">
      <a href="$coursesUrl">$navCourses</a>
      <a href="$pricingUrl">$navPricing</a>
      <a href="https://marcusvance.com/privacy-policy/">$footerPrivacy</a>
      <a href="https://marcusvance.com/terms-of-service/">$footerTerms</a>
      <a href="https://marcusvance.com/refund-policy/">$footerRefund</a>
    </div>
  </div>
  <div style="max-width:var(--max);margin:24px auto 0;padding-top:20px;border-top:1px solid var(--border);font-size:12px;color:var(--muted)">&copy; 2026 Lucky North Star LLC &mdash; $footerLegal</div>
</footer>
<script>
(function(){
  var nav=document.getElementById('mv-nav');
  window.addEventListener('scroll',function(){nav.classList.toggle('scrolled',window.scrollY>60)},{passive:true});
  document.querySelectorAll('.faq-q').forEach(function(btn){
    btn.addEventListener('click',function(){
      var item=this.closest('.faq-item');
      var was=item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(function(o){o.classList.remove('open')});
      if(!was)item.classList.add('open');
    });
  });
  document.getElementById('mv-contact-form').addEventListener('submit',function(e){
    e.preventDefault();
    var btn=this.querySelector('.form-submit');btn.textContent='...';btn.disabled=true;
    fetch('https://formspree.io/f/xzzeovov',{method:'POST',body:new FormData(this),headers:{'Accept':'application/json'}})
      .then(function(){document.getElementById('form-success').style.display='block';document.getElementById('mv-contact-form').style.display='none';})
      .catch(function(){btn.textContent='$fBtn →';btn.disabled=false;});
  });
  var obs=new IntersectionObserver(function(entries){entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add('visible');obs.unobserve(e.target)}})},{threshold:0.08});
  document.querySelectorAll('.reveal').forEach(function(el){obs.observe(el)});
})();
</script>
</body>
</html>
"@
