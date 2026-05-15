# deploy-main-pages.ps1
# Deploy /results/ (13711), /contact/ (11124), /faq/ (13714)

$creds    = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes("admin@marcusvance.com:61l0 GtUA FTPj skno XtH8 qov3"))
$auth     = "Basic $creds"
$utf8NoBom = New-Object System.Text.UTF8Encoding $false

function Build-ElPage([string]$html) {
    $wid = [Guid]::NewGuid().ToString("N").Substring(0,7)
    $cid = [Guid]::NewGuid().ToString("N").Substring(0,7)
    $sid = [Guid]::NewGuid().ToString("N").Substring(0,7)
    $data = @(@{
        id=$sid; elType="section"
        settings=@{layout="full_width";column_gap="no"}
        elements=@(@{
            id=$cid; elType="column"
            settings=@{_column_size=100}
            elements=@(@{
                id=$wid; elType="widget"; widgetType="html"
                settings=@{html=$html}
            })
        })
    })
    return (ConvertTo-Json -InputObject $data -Depth 20 -Compress)
}

function Deploy-Page([int]$id, [string]$elData, [string]$name) {
    $tmp = [System.IO.Path]::GetTempFileName() + ".json"
    $payload = [ordered]@{
        status = "publish"
        meta   = [ordered]@{
            _elementor_edit_mode   = "builder"
            _elementor_data        = $elData
            neve_meta_disable_header = "on"
            neve_meta_disable_footer = "on"
            neve_meta_disable_title  = "on"
        }
    }
    [System.IO.File]::WriteAllText($tmp, ($payload | ConvertTo-Json -Depth 10 -Compress), $utf8NoBom)
    Write-Host "Deploying $name (ID $id)..."
    $r = curl.exe -s -X POST "https://marcusvance.com/wp-json/wp/v2/pages/$id" `
        -H "Authorization: $auth" `
        -H "Content-Type: application/json" `
        --data-binary "@$tmp" | ConvertFrom-Json
    Remove-Item $tmp -Force
    if ($r.id) { Write-Host "  OK -> $($r.link)" -ForegroundColor Green }
    else        { Write-Host "  ERROR: $($r | ConvertTo-Json -Compress)" -ForegroundColor Red }
    return $r
}

# ═══════════════════════════════════════════════════════════════
# SHARED CSS + NAV  (single-quoted — no PS variable expansion)
# ═══════════════════════════════════════════════════════════════
$CSS_NAV = @'
<style>
@import url('https://fonts.googleapis.com/css2?family=Sora:wght@200;300;400;600;700;800&family=Inter:wght@300;400;500;600&display=swap');
:root{--bg:#000;--bg2:#080808;--fg:#F2F2F2;--muted:#888;--gold:#C4963A;--gold2:#E8B84B;--glass:rgba(255,255,255,.022);--border:rgba(255,255,255,.07);--bdr-gold:rgba(196,150,58,.2);--radius:14px;--H:'Sora',sans-serif;--B:'Inter',sans-serif;--max:1240px}
*{margin:0;padding:0;box-sizing:border-box}html{-webkit-font-smoothing:antialiased}
body{background:var(--bg);color:var(--fg);font-family:var(--B);overflow-x:hidden}
.elementor-section,.elementor-container,.elementor-column,.elementor-column-wrap,.elementor-widget-wrap,.elementor-widget-html{padding:0!important;margin:0!important;max-width:100%!important;width:100%!important}
.neve-main,.neve-main>.container,.neve-main .row,.nv-single-page-wrap,.nv-content-wrap.entry-content{max-width:100%!important;width:100%!important;padding:0!important;margin:0!important}
nav.mv-nav{position:fixed;top:0;width:100%;z-index:9999;padding:18px 40px;display:flex;align-items:center;justify-content:space-between;background:rgba(0,0,0,.7);backdrop-filter:blur(20px);border-bottom:1px solid transparent;transition:all .3s}
nav.mv-nav.scrolled{border-color:var(--border)}
.nav-logo{font-family:var(--H);font-weight:800;font-size:18px;color:#fff;text-decoration:none;letter-spacing:-.02em}
.nav-logo span{color:var(--gold)}
.nav-links{display:flex;gap:32px;list-style:none}
.nav-links a{color:var(--muted);font-size:14px;text-decoration:none;transition:color .2s}
.nav-links a:hover,.nav-links a.active{color:#fff}
.nav-cta{background:linear-gradient(135deg,var(--gold),var(--gold2));color:#000;font-family:var(--H);font-weight:700;font-size:13px;padding:10px 24px;border-radius:100px;text-decoration:none;white-space:nowrap}
@media(max-width:900px){.nav-links{display:none}.nav-hamburger{display:flex;flex-direction:column;gap:5px;cursor:pointer;padding:4px}}
@media(min-width:901px){.nav-hamburger{display:none}}
.nav-hamburger span{width:22px;height:2px;background:#fff;border-radius:2px;transition:all .3s}
.nav-mobile{position:fixed;top:61px;left:0;width:100%;background:rgba(0,0,0,.95);backdrop-filter:blur(20px);padding:24px;display:none;flex-direction:column;gap:20px;border-bottom:1px solid var(--border);z-index:9998}
.nav-mobile.open{display:flex}
.nav-mobile a{color:var(--muted);font-size:15px;text-decoration:none;padding:8px 0;border-bottom:1px solid var(--border)}
.nav-mobile a:last-child{border-bottom:none}
.eyebrow{display:inline-flex;align-items:center;gap:6px;background:rgba(196,150,58,.08);border:1px solid rgba(196,150,58,.2);border-radius:100px;padding:6px 16px;font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--gold);margin-bottom:20px}
footer.mv-footer{border-top:1px solid var(--border);padding:60px 24px 40px;background:var(--bg)}
.footer-inner{max-width:var(--max);margin:0 auto;display:flex;justify-content:space-between;flex-wrap:wrap;gap:32px;align-items:flex-start}
.footer-brand{font-family:var(--H);font-size:20px;font-weight:800;text-decoration:none;color:#fff}
.footer-brand span{color:var(--gold)}
.footer-tagline{font-size:12px;color:var(--muted);margin-top:8px;max-width:260px;line-height:1.5}
.footer-links{display:flex;gap:24px;flex-wrap:wrap;align-items:flex-start}
.footer-links a{font-size:13px;color:var(--muted);text-decoration:none;transition:color .2s}
.footer-links a:hover{color:#fff}
.footer-bottom{max-width:var(--max);margin:24px auto 0;padding-top:20px;border-top:1px solid var(--border);display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px}
.footer-copy{font-size:12px;color:var(--muted)}
.reveal{opacity:0;transform:translateY(20px);transition:opacity .7s ease,transform .7s ease}
.reveal.visible{opacity:1;transform:none}
.btn-gold{background:linear-gradient(135deg,var(--gold),var(--gold2));color:#000;font-family:var(--H);font-weight:800;font-size:15px;padding:16px 36px;border-radius:100px;text-decoration:none;display:inline-block;transition:opacity .2s}
.btn-gold:hover{opacity:.88}
.cta-section{padding:100px 24px;text-align:center;background:linear-gradient(135deg,rgba(196,150,58,.07) 0%,transparent 60%)}
.cta-inner{max-width:640px;margin:0 auto}
.cta-title{font-family:var(--H);font-size:clamp(28px,4vw,48px);font-weight:800;letter-spacing:-.03em;margin:20px 0 16px}
.cta-p{font-size:17px;color:var(--muted);margin-bottom:32px;line-height:1.7}
</style>
<nav class="mv-nav" id="mv-nav">
  <a href="/" class="nav-logo">marcus<span>vance</span></a>
  <ul class="nav-links">
    <li><a href="/courses/">Courses</a></li>
    <li><a href="/pricing/">Pricing</a></li>
    <li><a href="/results/">Results</a></li>
    <li><a href="/contact/">Contact</a></li>
  </ul>
  <a href="/courses/" class="nav-cta">Start Free</a>
  <div class="nav-hamburger" id="mv-tog"><span></span><span></span><span></span></div>
</nav>
<div class="nav-mobile" id="mv-mob">
  <a href="/courses/">Courses</a>
  <a href="/pricing/">Pricing</a>
  <a href="/results/">Results</a>
  <a href="/contact/">Contact</a>
  <a href="/courses/" style="color:var(--gold);font-weight:700">Start Free &#x2192;</a>
</div>
'@

# ═══════════════════════════════════════════════════════════════
# SHARED FOOTER HTML
# ═══════════════════════════════════════════════════════════════
$FOOTER_HTML = @'
<footer class="mv-footer">
  <div class="footer-inner">
    <div>
      <a href="/" class="footer-brand">marcus<span>vance</span></a>
      <p class="footer-tagline">Practical education for the modern entrepreneur. Trusted by 8,500+ students in 47 countries.</p>
    </div>
    <div class="footer-links">
      <a href="/courses/">Courses</a>
      <a href="/pricing/">Pricing</a>
      <a href="/results/">Results</a>
      <a href="/contact/">Contact</a>
      <a href="https://marcusvance.com/privacy-policy/">Privacy</a>
      <a href="https://marcusvance.com/terms-of-service/">Terms</a>
      <a href="https://marcusvance.com/refund-policy/">Refund Policy</a>
    </div>
  </div>
  <div class="footer-bottom">
    <span class="footer-copy">&copy; 2026 Lucky North Star LLC &mdash; All rights reserved</span>
  </div>
</footer>
'@

# ═══════════════════════════════════════════════════════════════
# SHARED BASE JS (nav scroll + hamburger + IntersectionObserver + premium.js)
# ═══════════════════════════════════════════════════════════════
$BASE_JS = @'
<script>
!function(){
  var s=document.createElement("script");
  s.src="https://vymqilweddwdsqqoyqaq.supabase.co/storage/v1/object/public/public-assets/mv-premium.js?v=2";
  s.defer=true;document.head.appendChild(s);
  var n=document.getElementById("mv-nav");
  if(n)window.addEventListener("scroll",function(){n.classList.toggle("scrolled",window.scrollY>60)},{passive:true});
  var t=document.getElementById("mv-tog"),m=document.getElementById("mv-mob");
  if(t&&m)t.addEventListener("click",function(){m.classList.toggle("open")});
  var obs=new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if(e.isIntersecting){e.target.classList.add("visible");obs.unobserve(e.target)}
    });
  },{threshold:.08});
  document.querySelectorAll(".reveal").forEach(function(el){obs.observe(el)});
}();
</script>
'@

# ═══════════════════════════════════════════════════════════════
# RESULTS PAGE CONTENT
# ═══════════════════════════════════════════════════════════════
$RESULTS_CONTENT = @'
<style>
.hero{padding:160px 24px 80px;text-align:center;background:radial-gradient(ellipse 60% 40% at 50% 20%,rgba(196,150,58,.09) 0%,transparent 70%)}
.hero h1{font-family:var(--H);font-size:clamp(36px,5.5vw,68px);font-weight:800;letter-spacing:-.04em;margin-bottom:16px;line-height:1.1}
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
.test-card:hover{border-color:rgba(196,150,58,.25)}
.stars{color:var(--gold2);font-size:14px;letter-spacing:2px}
.test-quote{font-size:14px;line-height:1.75;color:var(--fg);flex:1}
.test-author{display:flex;align-items:center;gap:12px;border-top:1px solid var(--border);padding-top:16px}
.test-avatar{width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,rgba(196,150,58,.3),rgba(232,184,75,.1));display:flex;align-items:center;justify-content:center;font-family:var(--H);font-weight:700;font-size:14px;color:var(--gold2);flex-shrink:0}
.test-name{font-weight:700;font-size:13px}
.test-role{font-size:11px;color:var(--muted);margin-top:2px}
.test-badge{margin-left:auto;font-size:11px;font-weight:700;color:var(--gold2);background:rgba(196,150,58,.08);border:1px solid rgba(196,150,58,.15);padding:4px 10px;border-radius:100px;white-space:nowrap}
</style>

<div class="hero">
  <div class="eyebrow">&#11088; Student Success Stories</div>
  <h1>Real Students.<br>Real Results. Real Income.</h1>
  <p>Every metric below comes from our student community. No paid actors, no cherry-picked screenshots &#8212; just outcomes from people who committed to the process.</p>
  <div class="stats-row">
    <div class="stat-item"><div class="stat-n">8,500+</div><div class="stat-l">Students Trained</div></div>
    <div class="stat-item"><div class="stat-n">47+</div><div class="stat-l">Countries</div></div>
    <div class="stat-item"><div class="stat-n">4.9/5</div><div class="stat-l">Average Rating</div></div>
    <div class="stat-item"><div class="stat-n">3.2&#215;</div><div class="stat-l">Avg. Income Increase</div></div>
  </div>
</div>

<div class="testimonials">
  <h2 class="reveal">What Our Students Are Saying</h2>
  <div class="test-grid">
    <div class="test-card reveal">
      <div class="stars">&#9733;&#9733;&#9733;&#9733;&#9733;</div>
      <div class="test-quote">"Marcus's frameworks changed everything for me. I went from struggling freelancer making 2,400/month to landing two retainer clients at 4,500 each &#8212; within 60 days of finishing the program."</div>
      <div class="test-author">
        <div class="test-avatar">JM</div>
        <div><div class="test-name">James Mitchell</div><div class="test-role">Digital Strategist, UK</div></div>
        <div class="test-badge">+187% Income</div>
      </div>
    </div>
    <div class="test-card reveal">
      <div class="stars">&#9733;&#9733;&#9733;&#9733;&#9733;</div>
      <div class="test-quote">"I was skeptical at first &#8212; I had bought other courses that promised the world. This was different. Practical, no fluff, and Marcus actually responds in the community."</div>
      <div class="test-author">
        <div class="test-avatar">SA</div>
        <div><div class="test-name">Sofia Andrade</div><div class="test-role">E-commerce Founder, Brazil</div></div>
        <div class="test-badge">6-Figure Revenue</div>
      </div>
    </div>
    <div class="test-card reveal">
      <div class="stars">&#9733;&#9733;&#9733;&#9733;&#9733;</div>
      <div class="test-quote">"The pricing module alone was worth 10x the course price. I raised my rates by 120% and kept 90% of my clients. I genuinely didn&#8217;t believe it was possible until it happened."</div>
      <div class="test-author">
        <div class="test-avatar">KT</div>
        <div><div class="test-name">Kwame Tetteh</div><div class="test-role">Creative Consultant, Ghana</div></div>
        <div class="test-badge">2.2&#215; Revenue</div>
      </div>
    </div>
    <div class="test-card reveal">
      <div class="stars">&#9733;&#9733;&#9733;&#9733;&#9733;</div>
      <div class="test-quote">"Three months after completing the course, I quit my 9-to-5. It wasn&#8217;t impulsive &#8212; the math just worked. I&#8217;ve never looked back."</div>
      <div class="test-author">
        <div class="test-avatar">MP</div>
        <div><div class="test-name">Mia Petrov</div><div class="test-role">Online Educator, Germany</div></div>
        <div class="test-badge">Full-time Month 3</div>
      </div>
    </div>
    <div class="test-card reveal">
      <div class="stars">&#9733;&#9733;&#9733;&#9733;&#9733;</div>
      <div class="test-quote">"The affiliate module built me a 3,200/month passive income stream in 90 days. That&#8217;s more than my old salary. I&#8217;m still processing that this is my reality now."</div>
      <div class="test-author">
        <div class="test-avatar">RD</div>
        <div><div class="test-name">Rashid Diouf</div><div class="test-role">Entrepreneur, Senegal</div></div>
        <div class="test-badge">3,200/mo Passive</div>
      </div>
    </div>
    <div class="test-card reveal">
      <div class="stars">&#9733;&#9733;&#9733;&#9733;&#9733;</div>
      <div class="test-quote">"I launched my consulting practice with zero clients. Six months later I have a waitlist. The network Marcus gives you access to is genuinely invaluable."</div>
      <div class="test-author">
        <div class="test-avatar">AN</div>
        <div><div class="test-name">Aiko Nakamura</div><div class="test-role">Business Consultant, Japan</div></div>
        <div class="test-badge">Fully Booked</div>
      </div>
    </div>
  </div>
</div>

<div class="cta-section">
  <div class="cta-inner">
    <div class="eyebrow">&#128640; Ready?</div>
    <h2 class="cta-title">Your Results Are Waiting</h2>
    <p class="cta-p">Every student you read about above started exactly where you are. The only variable is whether you take the first step.</p>
    <a href="/courses/" class="btn-gold">Start Your Transformation</a>
  </div>
</div>
'@

# ═══════════════════════════════════════════════════════════════
# CONTACT PAGE CONTENT
# ═══════════════════════════════════════════════════════════════
$CONTACT_CONTENT = @'
<style>
.page-hero{padding:160px 24px 80px;text-align:center;background:radial-gradient(ellipse 60% 40% at 50% 20%,rgba(196,150,58,.08) 0%,transparent 70%)}
.page-hero h1{font-family:var(--H);font-size:clamp(36px,5vw,64px);font-weight:800;letter-spacing:-.04em;margin-bottom:16px}
.page-hero p{font-size:18px;color:var(--muted);max-width:560px;margin:0 auto;line-height:1.7}
.contact-wrap{max-width:var(--max);margin:0 auto;padding:80px 24px;display:grid;grid-template-columns:1fr 1fr;gap:60px}
@media(max-width:900px){.contact-wrap{grid-template-columns:1fr}}
.contact-info-title{font-family:var(--H);font-size:26px;font-weight:700;margin-bottom:28px}
.c-card{background:var(--glass);border:1px solid var(--border);border-radius:var(--radius);padding:22px;margin-bottom:14px;display:flex;gap:16px;align-items:flex-start;transition:border-color .3s}
.c-card:hover{border-color:var(--bdr-gold)}
.c-card-icon{font-size:22px;flex-shrink:0;padding-top:1px}
.c-card-label{font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--gold);margin-bottom:5px}
.c-card-val{font-weight:600;font-size:15px;margin-bottom:3px}
.c-card-val a{color:var(--gold);text-decoration:none}
.c-card-desc{font-size:13px;color:var(--muted);line-height:1.6}
.resp-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:24px}
.resp-item{background:var(--glass);border:1px solid var(--border);border-radius:10px;padding:14px 16px}
.resp-label{font-size:11px;color:var(--muted);margin-bottom:4px}
.resp-val{font-size:13px;font-weight:600}
.form-section-title{font-family:var(--H);font-size:26px;font-weight:700;margin-bottom:28px}
.form-row{display:grid;grid-template-columns:1fr 1fr;gap:14px}
@media(max-width:600px){.form-row{grid-template-columns:1fr}}
.form-group{margin-bottom:14px}
.form-group label{display:block;font-size:11px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--muted);margin-bottom:8px}
.form-group input,.form-group select,.form-group textarea{width:100%;background:rgba(255,255,255,.04);border:1px solid var(--border);border-radius:10px;padding:12px 16px;color:var(--fg);font-size:14px;font-family:var(--B);outline:none;transition:border-color .2s;-webkit-appearance:none}
.form-group input:focus,.form-group select:focus,.form-group textarea:focus{border-color:rgba(196,150,58,.45)}
.form-group textarea{min-height:120px;resize:vertical}
.form-group select option{background:#111;color:#fff}
.form-submit{background:linear-gradient(135deg,var(--gold),var(--gold2));color:#000;font-family:var(--H);font-weight:800;font-size:15px;padding:14px 36px;border-radius:100px;border:none;cursor:pointer;transition:opacity .2s}
.form-submit:hover{opacity:.88}
.form-submit:disabled{opacity:.5;cursor:not-allowed}
.form-success{display:none;background:rgba(196,150,58,.1);border:1px solid rgba(196,150,58,.3);border-radius:12px;padding:20px;text-align:center;font-weight:600;color:var(--gold2);margin-bottom:20px}
.contact-faq{max-width:800px;margin:0 auto;padding:40px 24px 100px}
.contact-faq h2{font-family:var(--H);font-size:32px;font-weight:700;margin-bottom:36px;text-align:center}
.faq-item{border:1px solid var(--border);border-radius:var(--radius);overflow:hidden;margin-bottom:10px}
.faq-q{width:100%;background:var(--glass);padding:18px 20px;display:flex;justify-content:space-between;align-items:center;cursor:pointer;font-weight:600;font-size:15px;text-align:left;color:var(--fg);border:none;font-family:var(--B);gap:12px}
.faq-q:hover{background:rgba(255,255,255,.04)}
.faq-icon{color:var(--gold);font-size:20px;flex-shrink:0;transition:transform .3s;line-height:1}
.faq-item.open .faq-icon{transform:rotate(45deg)}
.faq-a{max-height:0;overflow:hidden;transition:max-height .4s ease}
.faq-item.open .faq-a{max-height:400px}
.faq-a-inner{padding:16px 20px;font-size:14px;color:var(--muted);line-height:1.8;border-top:1px solid var(--border)}
</style>

<div class="page-hero">
  <div class="eyebrow">&#9993;&#65039; Get in Touch</div>
  <h1>Let&#8217;s Talk</h1>
  <p>Have a question before enrolling? Running into something? We&#8217;re a real team with a real inbox. You&#8217;ll hear back from a human.</p>
</div>

<div class="contact-wrap">
  <div class="reveal">
    <h2 class="contact-info-title">Contact Information</h2>
    <div class="c-card">
      <div class="c-card-icon">&#9993;&#65039;</div>
      <div>
        <div class="c-card-label">Email</div>
        <div class="c-card-val"><a href="mailto:support@marcusvance.com">support@marcusvance.com</a></div>
        <div class="c-card-desc">We respond to every message within 24&#8211;48 business hours.</div>
      </div>
    </div>
    <div class="c-card">
      <div class="c-card-icon">&#128205;</div>
      <div>
        <div class="c-card-label">Address</div>
        <div class="c-card-val">Lucky North Star LLC</div>
        <div class="c-card-desc">1309 Coffeen Avenue STE 1200<br>Sheridan, Wyoming 82801, USA</div>
      </div>
    </div>
    <div class="c-card">
      <div class="c-card-icon">&#128197;</div>
      <div>
        <div class="c-card-label">Book a Call</div>
        <div class="c-card-val"><a href="https://marcusvance.com/contact/">Schedule a free call &#8594;</a></div>
        <div class="c-card-desc">15-min discovery call to see if the program fits your goals.</div>
      </div>
    </div>
    <p style="font-size:13px;font-weight:700;color:var(--fg);margin:28px 0 12px">Response Times</p>
    <div class="resp-grid">
      <div class="resp-item"><div class="resp-label">General Support</div><div class="resp-val">24&#8211;48 hours</div></div>
      <div class="resp-item"><div class="resp-label">Technical Issues</div><div class="resp-val">Same day</div></div>
      <div class="resp-item"><div class="resp-label">Enrolment Questions</div><div class="resp-val">1&#8211;2 hours</div></div>
      <div class="resp-item"><div class="resp-label">Refund Requests</div><div class="resp-val">24 hours</div></div>
    </div>
  </div>

  <div class="reveal">
    <h2 class="form-section-title">Send Us a Message</h2>
    <div class="form-success" id="form-success">&#10003; Message sent! We&#8217;ll be in touch within 24 hours.</div>
    <form id="mv-contact-form">
      <div class="form-row">
        <div class="form-group"><label>First Name</label><input type="text" name="fname" required></div>
        <div class="form-group"><label>Last Name</label><input type="text" name="lname" required></div>
      </div>
      <div class="form-group"><label>Email</label><input type="email" name="email" required></div>
      <div class="form-group">
        <label>Subject</label>
        <select name="subject">
          <option>Enrolment Question</option>
          <option>Technical Support</option>
          <option>Partnership Inquiry</option>
          <option>Refund Request</option>
          <option>Other</option>
        </select>
      </div>
      <div class="form-group"><label>Message</label><textarea name="message" required></textarea></div>
      <button type="submit" class="form-submit">Send Message &#8594;</button>
    </form>
  </div>
</div>

<div class="contact-faq">
  <h2 class="reveal">Quick Answers</h2>
  <div class="faq-item reveal">
    <button class="faq-q">What is your refund policy?<span class="faq-icon">+</span></button>
    <div class="faq-a"><div class="faq-a-inner">We offer a 30-day money-back guarantee on all courses. If you&#8217;re not satisfied for any reason, email support@marcusvance.com and we&#8217;ll process your refund within 2&#8211;3 business days &#8212; no questions asked.</div></div>
  </div>
  <div class="faq-item reveal">
    <button class="faq-q">Do you offer payment plans?<span class="faq-icon">+</span></button>
    <div class="faq-a"><div class="faq-a-inner">Yes. Most of our courses offer 3-month and 6-month payment plan options. Look for the &#8220;Pay in instalments&#8221; option on the checkout page.</div></div>
  </div>
  <div class="faq-item reveal">
    <button class="faq-q">Is the content available in multiple languages?<span class="faq-icon">+</span></button>
    <div class="faq-a"><div class="faq-a-inner">The core course content is in English. We have regional landing pages and community support in French, Spanish, Portuguese, Arabic, and more languages.</div></div>
  </div>
  <div class="faq-item reveal">
    <button class="faq-q">How long do I have access to the course?<span class="faq-icon">+</span></button>
    <div class="faq-a"><div class="faq-a-inner">Lifetime access. Once you enrol, the content &#8212; including all future updates &#8212; is yours forever.</div></div>
  </div>
  <div class="faq-item reveal">
    <button class="faq-q">Can I access the course on mobile?<span class="faq-icon">+</span></button>
    <div class="faq-a"><div class="faq-a-inner">Absolutely. Our LMS is fully mobile-responsive. Students access content on phones, tablets, and desktops worldwide.</div></div>
  </div>
</div>

<script>
(function(){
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
    var btn=this.querySelector('.form-submit');
    btn.textContent='Sending...';btn.disabled=true;
    fetch('https://formspree.io/f/xzzeovov',{
      method:'POST',
      body:new FormData(this),
      headers:{'Accept':'application/json'}
    }).then(function(){
      document.getElementById('form-success').style.display='block';
      document.getElementById('mv-contact-form').style.display='none';
    }).catch(function(){
      btn.textContent='Send Message';btn.disabled=false;
    });
  });
})();
</script>
'@

# ═══════════════════════════════════════════════════════════════
# FAQ PAGE CONTENT
# ═══════════════════════════════════════════════════════════════
$FAQ_CONTENT = @'
<style>
.page-hero{padding:160px 24px 80px;text-align:center;background:radial-gradient(ellipse 60% 40% at 50% 20%,rgba(196,150,58,.07) 0%,transparent 70%)}
.page-hero h1{font-family:var(--H);font-size:clamp(32px,5vw,60px);font-weight:800;letter-spacing:-.04em;margin-bottom:16px}
.page-hero p{font-size:17px;color:var(--muted);max-width:520px;margin:0 auto;line-height:1.7}
.faq-wrap{max-width:860px;margin:0 auto;padding:60px 24px 120px}
.faq-cat{font-family:var(--H);font-size:20px;font-weight:700;color:var(--gold2);margin:40px 0 16px;padding-bottom:10px;border-bottom:1px solid var(--border)}
.faq-cat:first-child{margin-top:0}
.faq-item{border:1px solid var(--border);border-radius:var(--radius);overflow:hidden;margin-bottom:10px}
.faq-q{width:100%;background:var(--glass);padding:18px 20px;display:flex;justify-content:space-between;align-items:center;cursor:pointer;font-weight:600;font-size:15px;text-align:left;color:var(--fg);border:none;font-family:var(--B);gap:12px}
.faq-q:hover{background:rgba(255,255,255,.04)}
.faq-icon{color:var(--gold);font-size:20px;flex-shrink:0;transition:transform .3s;line-height:1}
.faq-item.open .faq-icon{transform:rotate(45deg)}
.faq-a{max-height:0;overflow:hidden;transition:max-height .4s ease}
.faq-item.open .faq-a{max-height:400px}
.faq-a-inner{padding:16px 20px;font-size:14px;color:var(--muted);line-height:1.8;border-top:1px solid var(--border)}
</style>

<div class="page-hero">
  <div class="eyebrow">&#10067; FAQ</div>
  <h1>Frequently Asked Questions</h1>
  <p>Everything you need to know before, during, and after your enrollment. Can&#8217;t find what you&#8217;re looking for? Email <a href="mailto:support@marcusvance.com" style="color:var(--gold)">support@marcusvance.com</a>.</p>
</div>

<div class="faq-wrap">

  <div class="faq-cat">Courses &amp; Content</div>

  <div class="faq-item">
    <button class="faq-q">What courses does Marcus Vance offer?<span class="faq-icon">+</span></button>
    <div class="faq-a"><div class="faq-a-inner">We offer programs in digital entrepreneurship, income scaling, affiliate marketing, e-commerce, and online consulting. All courses are self-paced with lifetime access and include community membership.</div></div>
  </div>
  <div class="faq-item">
    <button class="faq-q">How long are the courses?<span class="faq-icon">+</span></button>
    <div class="faq-a"><div class="faq-a-inner">Most courses run 6&#8211;10 hours of core content, spread across 30&#8211;60 short lessons. You can complete them in a focused weekend or pace yourself over a few weeks &#8212; there&#8217;s no deadline.</div></div>
  </div>
  <div class="faq-item">
    <button class="faq-q">Do I need prior experience?<span class="faq-icon">+</span></button>
    <div class="faq-a"><div class="faq-a-inner">No. Our programs start from the fundamentals and build progressively. Complete beginners consistently achieve results alongside experienced entrepreneurs who want to systemise or scale.</div></div>
  </div>
  <div class="faq-item">
    <button class="faq-q">Are the courses updated regularly?<span class="faq-icon">+</span></button>
    <div class="faq-a"><div class="faq-a-inner">Yes. All courses receive quarterly content reviews and major updates at least once per year. Enrolled students get all updates at no extra cost &#8212; this is the advantage of lifetime access.</div></div>
  </div>

  <div class="faq-cat">Pricing &amp; Payment</div>

  <div class="faq-item">
    <button class="faq-q">What do the courses cost?<span class="faq-icon">+</span></button>
    <div class="faq-a"><div class="faq-a-inner">Pricing varies by course. Our flagship programs typically range from 197 to 497 USD one-time. We also offer a Premium bundle which includes all current and future courses &#8212; check <a href="/pricing/" style="color:var(--gold)">/pricing/</a> for the most current rates.</div></div>
  </div>
  <div class="faq-item">
    <button class="faq-q">Are there payment plans available?<span class="faq-icon">+</span></button>
    <div class="faq-a"><div class="faq-a-inner">Yes. All flagship programs offer 3-month and 6-month instalment options at checkout. No interest, no hidden fees.</div></div>
  </div>
  <div class="faq-item">
    <button class="faq-q">What is your refund policy?<span class="faq-icon">+</span></button>
    <div class="faq-a"><div class="faq-a-inner">30-day full money-back guarantee, no questions asked. Email support@marcusvance.com with your order number and we process refunds within 2&#8211;3 business days.</div></div>
  </div>
  <div class="faq-item">
    <button class="faq-q">Do you offer student or group discounts?<span class="faq-icon">+</span></button>
    <div class="faq-a"><div class="faq-a-inner">We run periodic promotional pricing through our email list. For team or corporate enrolments of 5 or more people, email support@marcusvance.com and we&#8217;ll put together a custom quote.</div></div>
  </div>

  <div class="faq-cat">Results &amp; Community</div>

  <div class="faq-item">
    <button class="faq-q">Are the student results real?<span class="faq-icon">+</span></button>
    <div class="faq-a"><div class="faq-a-inner">Every testimonial and case study on our results page is from a verified student. We have purchase records and correspondence on file for all featured outcomes. No paid actors or simulated results.</div></div>
  </div>
  <div class="faq-item">
    <button class="faq-q">Is there a community included?<span class="faq-icon">+</span></button>
    <div class="faq-a"><div class="faq-a-inner">Yes &#8212; every course comes with access to our private student community where you can ask questions, share wins, and connect with peers from 47+ countries. Marcus himself participates regularly.</div></div>
  </div>
  <div class="faq-item">
    <button class="faq-q">How quickly can I see results?<span class="faq-icon">+</span></button>
    <div class="faq-a"><div class="faq-a-inner">It depends on your starting point and how consistently you apply the material. Our fastest students report first income within 30 days. Most see meaningful change within 60&#8211;90 days of consistent implementation.</div></div>
  </div>

  <div class="faq-cat">Technical Support</div>

  <div class="faq-item">
    <button class="faq-q">I can&#8217;t access my course. What should I do?<span class="faq-icon">+</span></button>
    <div class="faq-a"><div class="faq-a-inner">First, try logging out and back in. If the issue persists, email support@marcusvance.com with your email address and the course name &#8212; we&#8217;ll resolve it same day.</div></div>
  </div>
  <div class="faq-item">
    <button class="faq-q">What devices can I use to access the content?<span class="faq-icon">+</span></button>
    <div class="faq-a"><div class="faq-a-inner">All courses are fully accessible on desktop, laptop, tablet, and smartphone. The platform is browser-based &#8212; no app required.</div></div>
  </div>
  <div class="faq-item">
    <button class="faq-q">What if I change my email address?<span class="faq-icon">+</span></button>
    <div class="faq-a"><div class="faq-a-inner">Email support@marcusvance.com from your old address (or new address if you no longer have access to the old one) and we&#8217;ll update your account &#8212; usually within a few hours.</div></div>
  </div>

</div>

<div class="cta-section">
  <div class="cta-inner">
    <div class="eyebrow">&#128640; Ready to Start?</div>
    <h2 class="cta-title">Still Have Questions?</h2>
    <p class="cta-p">Our team responds to every inquiry. Or jump straight in &#8212; every course comes with a 30-day money-back guarantee.</p>
    <a href="/courses/" class="btn-gold">Browse All Courses</a>
    &nbsp;&nbsp;
    <a href="/contact/" style="color:var(--gold);font-size:14px;text-decoration:none;margin-left:4px">Contact us &#8594;</a>
  </div>
</div>

<script>
(function(){
  document.querySelectorAll('.faq-q').forEach(function(btn){
    btn.addEventListener('click',function(){
      var item=this.closest('.faq-item');
      var was=item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(function(o){o.classList.remove('open')});
      if(!was)item.classList.add('open');
    });
  });
})();
</script>
'@

# ═══════════════════════════════════════════════════════════════
# BUILD & DEPLOY
# ═══════════════════════════════════════════════════════════════

Write-Host "`n=== BUILDING PAGES ===" -ForegroundColor Cyan

$resultsHtml  = $CSS_NAV + $RESULTS_CONTENT  + $FOOTER_HTML + $BASE_JS
$contactHtml  = $CSS_NAV + $CONTACT_CONTENT  + $FOOTER_HTML + $BASE_JS
$faqHtml      = $CSS_NAV + $FAQ_CONTENT      + $FOOTER_HTML + $BASE_JS

Write-Host "Results HTML size : $($resultsHtml.Length) chars"
Write-Host "Contact HTML size : $($contactHtml.Length) chars"
Write-Host "FAQ HTML size     : $($faqHtml.Length) chars"

$elResults = Build-ElPage $resultsHtml
$elContact = Build-ElPage $contactHtml
$elFaq     = Build-ElPage $faqHtml

Write-Host "`n=== DEPLOYING ===" -ForegroundColor Cyan

$r1 = Deploy-Page 13711 $elResults "Results"
Start-Sleep -Seconds 2
$r2 = Deploy-Page 11124 $elContact "Contact"
Start-Sleep -Seconds 2
$r3 = Deploy-Page 13714 $elFaq     "FAQ"

Write-Host "`n=== DONE ===" -ForegroundColor Cyan
Write-Host "Results : $($r1.link)"
Write-Host "Contact : $($r2.link)"
Write-Host "FAQ     : $($r3.link)"
