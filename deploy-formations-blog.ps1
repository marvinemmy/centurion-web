# deploy-formations-blog.ps1
# Builds /formations/ (75 courses), /blog/ (magazine), redirects /courses/

Add-Type -AssemblyName System.Web

$creds    = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes("admin@marcusvance.com:61l0 GtUA FTPj skno XtH8 qov3"))
$auth     = "Basic $creds"
$utf8NoBom = New-Object System.Text.UTF8Encoding $false

function Build-ElPage([string]$html) {
    $wid = [Guid]::NewGuid().ToString("N").Substring(0,7)
    $cid = [Guid]::NewGuid().ToString("N").Substring(0,7)
    $sid = [Guid]::NewGuid().ToString("N").Substring(0,7)
    $data = @(@{id=$sid;elType="section";settings=@{layout="full_width";column_gap="no"};elements=@(@{id=$cid;elType="column";settings=@{_column_size=100};elements=@(@{id=$wid;elType="widget";widgetType="html";settings=@{html=$html}})})})
    return (ConvertTo-Json -InputObject $data -Depth 20 -Compress)
}

function Deploy-Page([int]$id, [string]$elData, [string]$name) {
    $tmp = [System.IO.Path]::GetTempFileName() + ".json"
    $payload = [ordered]@{status="publish";meta=[ordered]@{_elementor_edit_mode="builder";_elementor_data=$elData;neve_meta_disable_header="on";neve_meta_disable_footer="on";neve_meta_disable_title="on"}}
    [System.IO.File]::WriteAllText($tmp, ($payload | ConvertTo-Json -Depth 10 -Compress), $utf8NoBom)
    Write-Host "  Deploying $name (ID $id)..."
    $r = curl.exe -s -X POST "https://marcusvance.com/wp-json/wp/v2/pages/$id" -H "Authorization: $auth" -H "Content-Type: application/json" --data-binary "@$tmp" | ConvertFrom-Json
    Remove-Item $tmp -Force
    if ($r.id) { Write-Host "  OK -> $($r.link)" -ForegroundColor Green }
    else        { Write-Host "  ERROR: $($r | ConvertTo-Json -Compress -Depth 2)" -ForegroundColor Red }
    return $r
}

function Create-WPPage([string]$title, [string]$slug) {
    $existing = curl.exe -s "https://marcusvance.com/wp-json/wp/v2/pages?slug=$slug&_fields=id,link" -H "Authorization: $auth" | ConvertFrom-Json
    if ($existing.Count -gt 0) { Write-Host "  Page /$slug/ exists: ID=$($existing[0].id)"; return $existing[0].id }
    $tmp = [System.IO.Path]::GetTempFileName() + ".json"
    $p = [ordered]@{title=$title;slug=$slug;status="publish";meta=[ordered]@{neve_meta_disable_header="on";neve_meta_disable_footer="on";neve_meta_disable_title="on"}}
    [System.IO.File]::WriteAllText($tmp, ($p | ConvertTo-Json -Depth 5 -Compress), $utf8NoBom)
    $r = curl.exe -s -X POST "https://marcusvance.com/wp-json/wp/v2/pages" -H "Authorization: $auth" -H "Content-Type: application/json" --data-binary "@$tmp" | ConvertFrom-Json
    Remove-Item $tmp -Force
    Write-Host "  Created /$slug/ page: ID=$($r.id)"
    return $r.id
}

function Get-CourseCategory([string]$title) {
    $t = $title.ToLower()
    if ($t -match 'linkedin market|tiktok|facebook ad|marketing auto|list building|inbox|email.*market|marketing.*perform|traffic|repurpose method|social media|strategic marketing|ad training|ads training') { return 'marketing' }
    if ($t -match 'funnel|sales funnel|split test|a/b test|conversion arch|clicks.*cash|cashflow|proof.*profit|persuasive|words that win|voices that|sales growth engine|clickfunnel') { return 'funnels' }
    if ($t -match 'capcut|clipchamp|podcast|blog.*secret|audacity|authorpreneur|creator|video edit|zoom master|content creat') { return 'content' }
    if ($t -match 'values.*driven|transform your life|make things happen|consistency|focus master|productivity|procrastin|crush excuses|mindstate|execution edge|efficient home|beat procrastin|personal growth|art of consist') { return 'mindset' }
    return 'business'
}

# ═══════════════════════════════════════════════════════════════
# FETCH DATA
# ═══════════════════════════════════════════════════════════════
Write-Host "`n=== FETCHING DATA ===" -ForegroundColor Cyan

$courses = curl.exe -s "https://marcusvance.com/wp-json/wp/v2/lp_course?per_page=100&page=1&_fields=id,title,link,featured_media" -H "Authorization: $auth" | ConvertFrom-Json
Write-Host "Courses: $($courses.Count)"

$allMediaIds = ($courses | Where-Object { $_.featured_media -gt 0 } | ForEach-Object { $_.featured_media }) -join ","
$allMedias   = curl.exe -s "https://marcusvance.com/wp-json/wp/v2/media?include=$allMediaIds&per_page=100&_fields=id,source_url" -H "Authorization: $auth" | ConvertFrom-Json
$mediaMap = @{}; $allMedias | ForEach-Object { $mediaMap[$_.id] = $_.source_url }
Write-Host "Media: $($allMedias.Count)"

$posts = curl.exe -s "https://marcusvance.com/wp-json/wp/v2/posts?per_page=10&_fields=id,title,link,excerpt,date,slug" -H "Authorization: $auth" | ConvertFrom-Json
Write-Host "Blog posts: $($posts.Count)"

# ═══════════════════════════════════════════════════════════════
# CATEGORIZE COURSES + COUNT
# ═══════════════════════════════════════════════════════════════
$catLabels = @{ marketing='Marketing'; funnels='Sales & Funnels'; business='Business'; content='Contenu'; mindset='Mindset' }
$catIcons  = @{ marketing='&#128200;'; funnels='&#128264;'; business='&#128188;'; content='&#127916;'; mindset='&#129504;' }
$catColors = @{ marketing='#4A9EFF'; funnels='#FF6B6B'; business='#4AE89A'; content='#C44AFF'; mindset='#FF9F4A' }
$catCount  = @{ marketing=0; funnels=0; business=0; content=0; mindset=0 }

foreach ($c in $courses) {
    $title = [System.Web.HttpUtility]::HtmlDecode($c.title.rendered)
    $cat   = Get-CourseCategory $title
    $catCount[$cat]++
}
Write-Host "Categories: marketing=$($catCount.marketing) funnels=$($catCount.funnels) business=$($catCount.business) content=$($catCount.content) mindset=$($catCount.mindset)"

# ═══════════════════════════════════════════════════════════════
# GENERATE COURSE CARDS
# ═══════════════════════════════════════════════════════════════
$cardsHtml = ""
$idx = 0
foreach ($c in $courses) {
    $idx++
    $rawTitle = [System.Web.HttpUtility]::HtmlDecode($c.title.rendered)
    $cat      = Get-CourseCategory $rawTitle
    $img      = if ($mediaMap[$c.featured_media]) { $mediaMap[$c.featured_media] } else { "https://marcusvance.com/wp-content/uploads/2026/05/mv-visual-$($c.id).png" }
    $url      = $c.link
    $label    = $catLabels[$cat]
    $color    = $catColors[$cat]
    $safeTitle = ($rawTitle -replace '"','&quot;') -replace "'","&#x27;"
    $dispTitle = if ($rawTitle.Length -gt 72) { $rawTitle.Substring(0,69) + "&#8230;" } else { $rawTitle }

    $cardsHtml += "<div class='course-card reveal' data-cat='$cat' style='animation-delay:$([math]::Round(($idx % 9) * 0.07, 2))s'>"
    $cardsHtml += "<div class='cc-thumb'><img src='$img' alt='$safeTitle' loading='lazy'><div class='cc-overlay'><a href='$url' class='cc-cta-btn'>Acceder au cours &#x2192;</a></div></div>"
    $cardsHtml += "<div class='cc-body'><span class='cc-cat' style='color:$color;border-color:${color}55'>$label</span><h3 class='cc-title'>$dispTitle</h3><a href='$url' class='cc-link'>Commencer &#x2192;</a></div>"
    $cardsHtml += "</div>`n"
}

$totalCount = $courses.Count

# ═══════════════════════════════════════════════════════════════
# FORMATIONS PAGE HTML
# ═══════════════════════════════════════════════════════════════
$FORMATIONS_CSS = @'
<style>
@import url('https://fonts.googleapis.com/css2?family=Sora:wght@200;300;400;600;700;800;900&family=Inter:wght@300;400;500;600&display=swap');
:root{--bg:#000;--bg2:#070707;--fg:#F2F2F2;--muted:#777;--gold:#C4963A;--gold2:#E8B84B;--glass:rgba(255,255,255,.025);--border:rgba(255,255,255,.065);--bdr-gold:rgba(196,150,58,.25);--radius:14px;--H:'Sora',sans-serif;--B:'Inter',sans-serif;--max:1280px}
*{margin:0;padding:0;box-sizing:border-box}html{-webkit-font-smoothing:antialiased;scroll-behavior:smooth}
body{background:var(--bg);color:var(--fg);font-family:var(--B);overflow-x:hidden}
.elementor-section,.elementor-container,.elementor-column,.elementor-column-wrap,.elementor-widget-wrap,.elementor-widget-html{padding:0!important;margin:0!important;max-width:100%!important;width:100%!important}
.neve-main,.neve-main>.container,.neve-main .row,.nv-single-page-wrap,.nv-content-wrap.entry-content{max-width:100%!important;width:100%!important;padding:0!important;margin:0!important}
/* ── NAV ── */
nav.mv-nav{position:fixed;top:0;width:100%;z-index:9999;padding:16px 48px;display:flex;align-items:center;justify-content:space-between;background:rgba(0,0,0,0);backdrop-filter:blur(24px);border-bottom:1px solid transparent;transition:all .4s}
nav.mv-nav.scrolled{background:rgba(0,0,0,.8);border-color:var(--border)}
.nav-logo{font-family:var(--H);font-weight:900;font-size:17px;color:#fff;text-decoration:none;letter-spacing:.02em}
.nav-logo span{color:var(--gold)}
.nav-links{display:flex;gap:36px;list-style:none}
.nav-links a{color:rgba(255,255,255,.5);font-size:13px;text-decoration:none;letter-spacing:.02em;transition:color .2s}
.nav-links a:hover,.nav-links a.active{color:#fff}
.nav-cta{background:linear-gradient(135deg,var(--gold),var(--gold2));color:#000;font-family:var(--H);font-weight:700;font-size:12px;padding:9px 22px;border-radius:100px;text-decoration:none;letter-spacing:.02em;transition:opacity .2s}
.nav-cta:hover{opacity:.85}
@media(max-width:900px){.nav-links{display:none}.nav-hamburger{display:flex!important}}
.nav-hamburger{display:none;flex-direction:column;gap:5px;cursor:pointer;padding:4px}
.nav-hamburger span{width:22px;height:2px;background:#fff;border-radius:2px}
.nav-mobile{position:fixed;top:57px;left:0;width:100%;background:rgba(0,0,0,.97);backdrop-filter:blur(24px);padding:28px 24px;display:none;flex-direction:column;gap:20px;z-index:9998;border-bottom:1px solid var(--border)}
.nav-mobile.open{display:flex}
.nav-mobile a{color:rgba(255,255,255,.6);font-size:15px;text-decoration:none;padding:8px 0;border-bottom:1px solid var(--border)}
/* ── HERO ── */
.f-hero{position:relative;padding:140px 48px 80px;overflow:hidden;min-height:70vh;display:flex;flex-direction:column;justify-content:flex-end}
.f-hero-bg{position:absolute;inset:0;background:radial-gradient(ellipse 80% 60% at 50% 0%,rgba(196,150,58,.06) 0%,transparent 65%),radial-gradient(ellipse 40% 40% at 90% 80%,rgba(196,150,58,.03) 0%,transparent 60%)}
.f-hero-grain{position:absolute;inset:0;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.03'/%3E%3C/svg%3E");opacity:.4;pointer-events:none}
.f-hero-label{font-size:11px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:var(--gold);margin-bottom:20px;position:relative}
.f-hero h1{font-family:var(--H);font-size:clamp(56px,9vw,130px);font-weight:900;letter-spacing:-.05em;line-height:.9;position:relative;margin-bottom:28px}
.f-hero h1 em{font-style:normal;color:var(--gold)}
.f-hero-sub{font-size:17px;color:var(--muted);max-width:540px;line-height:1.7;position:relative;margin-bottom:48px}
.f-stats{display:flex;gap:48px;flex-wrap:wrap;position:relative}
.f-stat-n{font-family:var(--H);font-size:28px;font-weight:800;color:#fff;display:block}
.f-stat-l{font-size:12px;color:var(--muted);margin-top:2px;letter-spacing:.04em}
@media(max-width:768px){.f-hero{padding:120px 24px 60px}.f-hero h1{font-size:clamp(44px,12vw,80px)}.f-stats{gap:24px}}
/* ── FILTER BAR ── */
.f-filter-wrap{position:sticky;top:57px;z-index:100;background:rgba(0,0,0,.85);backdrop-filter:blur(20px);border-bottom:1px solid var(--border);border-top:1px solid var(--border)}
.f-filter{max-width:var(--max);margin:0 auto;padding:16px 48px;display:flex;align-items:center;gap:10px;flex-wrap:wrap}
@media(max-width:768px){.f-filter{padding:12px 16px}}
.filt-btn{background:transparent;border:1px solid var(--border);border-radius:100px;padding:7px 18px;font-size:12px;font-weight:600;color:var(--muted);cursor:pointer;transition:all .25s;display:flex;align-items:center;gap:6px;font-family:var(--B);letter-spacing:.02em;white-space:nowrap}
.filt-btn:hover{border-color:rgba(255,255,255,.2);color:#fff}
.filt-btn.active{background:var(--gold);border-color:var(--gold);color:#000}
.filt-btn span{font-size:10px;opacity:.7;font-weight:700}
.filt-count{margin-left:auto;font-size:12px;color:var(--muted);white-space:nowrap}
/* ── COURSE GRID ── */
.f-grid-wrap{max-width:var(--max);margin:0 auto;padding:48px 48px 80px}
@media(max-width:768px){.f-grid-wrap{padding:32px 16px 60px}}
.f-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
@media(max-width:1100px){.f-grid{grid-template-columns:repeat(2,1fr)}}
@media(max-width:640px){.f-grid{grid-template-columns:1fr}}
/* ── COURSE CARD ── */
.course-card{background:var(--glass);border:1px solid var(--border);border-radius:16px;overflow:hidden;transition:border-color .3s,transform .3s;cursor:pointer}
.course-card:hover{border-color:rgba(196,150,58,.3);transform:translateY(-3px)}
.cc-thumb{position:relative;aspect-ratio:16/9;overflow:hidden;background:#0a0a0a}
.cc-thumb img{width:100%;height:100%;object-fit:cover;transition:transform .6s cubic-bezier(.25,.46,.45,.94)}
.course-card:hover .cc-thumb img{transform:scale(1.06)}
.cc-overlay{position:absolute;inset:0;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .3s}
.course-card:hover .cc-overlay{opacity:1}
.cc-cta-btn{background:linear-gradient(135deg,var(--gold),var(--gold2));color:#000;font-family:var(--H);font-weight:800;font-size:13px;padding:12px 28px;border-radius:100px;text-decoration:none;transform:translateY(8px);transition:transform .3s}
.course-card:hover .cc-cta-btn{transform:translateY(0)}
.cc-body{padding:18px 20px 20px}
.cc-cat{font-size:10px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;padding:3px 10px;border:1px solid;border-radius:100px;display:inline-block;margin-bottom:10px}
.cc-title{font-family:var(--H);font-size:14px;font-weight:700;line-height:1.4;margin-bottom:12px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;letter-spacing:-.01em}
.cc-link{font-size:12px;color:var(--gold);text-decoration:none;font-weight:600;letter-spacing:.02em;transition:opacity .2s}
.cc-link:hover{opacity:.7}
.course-card.hidden{display:none}
/* ── CTA ── */
.f-cta{padding:80px 48px;text-align:center;background:linear-gradient(135deg,rgba(196,150,58,.07) 0%,transparent 55%);border-top:1px solid var(--border)}
.f-cta-inner{max-width:600px;margin:0 auto}
.eyebrow{display:inline-flex;align-items:center;gap:6px;background:rgba(196,150,58,.08);border:1px solid rgba(196,150,58,.2);border-radius:100px;padding:5px 14px;font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--gold);margin-bottom:20px}
.f-cta h2{font-family:var(--H);font-size:clamp(28px,4vw,48px);font-weight:900;letter-spacing:-.04em;margin-bottom:16px;line-height:1.1}
.f-cta p{font-size:16px;color:var(--muted);margin-bottom:28px;line-height:1.7}
.btn-gold{background:linear-gradient(135deg,var(--gold),var(--gold2));color:#000;font-family:var(--H);font-weight:800;font-size:14px;padding:14px 32px;border-radius:100px;text-decoration:none;display:inline-block;transition:opacity .2s}
.btn-gold:hover{opacity:.88}
/* ── FOOTER ── */
footer.mv-footer{border-top:1px solid var(--border);padding:56px 48px 40px;background:var(--bg)}
@media(max-width:768px){footer.mv-footer{padding:40px 24px 32px}}
.footer-inner{max-width:var(--max);margin:0 auto;display:flex;justify-content:space-between;flex-wrap:wrap;gap:32px;align-items:flex-start}
.footer-brand{font-family:var(--H);font-size:18px;font-weight:900;text-decoration:none;color:#fff;letter-spacing:-.01em}
.footer-brand span{color:var(--gold)}
.footer-tagline{font-size:11px;color:var(--muted);margin-top:8px;max-width:240px;line-height:1.5;letter-spacing:.02em}
.footer-links{display:flex;gap:24px;flex-wrap:wrap;align-items:flex-start}
.footer-links a{font-size:12px;color:var(--muted);text-decoration:none;transition:color .2s;letter-spacing:.02em}
.footer-links a:hover{color:#fff}
.footer-bottom{max-width:var(--max);margin:20px auto 0;padding-top:20px;border-top:1px solid var(--border);font-size:11px;color:rgba(255,255,255,.3);letter-spacing:.02em}
/* ── REVEAL ── */
.reveal{opacity:0;transform:translateY(18px);transition:opacity .6s ease,transform .6s ease}
.reveal.visible{opacity:1;transform:none}
</style>
'@

$FORMATIONS_NAV = @'
<nav class="mv-nav" id="mv-nav">
  <a href="/" class="nav-logo">marcus<span>vance</span></a>
  <ul class="nav-links">
    <li><a href="/formations/" class="active">Formations</a></li>
    <li><a href="/pricing/">Pricing</a></li>
    <li><a href="/results/">Results</a></li>
    <li><a href="/contact/">Contact</a></li>
  </ul>
  <a href="/pricing/" class="nav-cta">Start Free</a>
  <div class="nav-hamburger" id="mv-tog"><span></span><span></span><span></span></div>
</nav>
<div class="nav-mobile" id="mv-mob">
  <a href="/formations/" style="color:#fff">Formations</a>
  <a href="/pricing/">Pricing</a>
  <a href="/results/">Results</a>
  <a href="/contact/">Contact</a>
  <a href="/pricing/" style="color:var(--gold);font-weight:700">Start Free &#x2192;</a>
</div>
'@

$FORMATIONS_FOOTER_JS = @'
<footer class="mv-footer">
  <div class="footer-inner">
    <div>
      <a href="/" class="footer-brand">marcus<span>vance</span></a>
      <p class="footer-tagline">Practical education for the modern entrepreneur. 8,500+ students. 47 countries.</p>
    </div>
    <div class="footer-links">
      <a href="/formations/">Formations</a>
      <a href="/pricing/">Pricing</a>
      <a href="/results/">Results</a>
      <a href="/contact/">Contact</a>
      <a href="/blog/">Blog</a>
      <a href="https://marcusvance.com/privacy-policy/">Privacy</a>
      <a href="https://marcusvance.com/refund-policy/">Refund Policy</a>
    </div>
  </div>
  <div class="footer-bottom">&copy; 2026 Lucky North Star LLC &mdash; All rights reserved</div>
</footer>
<script>
!function(){
  var s=document.createElement("script");s.src="https://vymqilweddwdsqqoyqaq.supabase.co/storage/v1/object/public/public-assets/mv-premium.js?v=2";s.defer=true;document.head.appendChild(s);
  var n=document.getElementById("mv-nav");
  if(n)window.addEventListener("scroll",function(){n.classList.toggle("scrolled",window.scrollY>40)},{passive:true});
  var t=document.getElementById("mv-tog"),m=document.getElementById("mv-mob");
  if(t&&m)t.addEventListener("click",function(){m.classList.toggle("open")});
  // Reveal animations
  var obs=new IntersectionObserver(function(entries){entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add("visible");obs.unobserve(e.target)}});},{threshold:.06,rootMargin:"0px 0px -40px 0px"});
  document.querySelectorAll(".reveal").forEach(function(el){obs.observe(el)});
  // Counter animation
  document.querySelectorAll("[data-target]").forEach(function(el){
    var target=parseInt(el.dataset.target,10),current=0,step=Math.ceil(target/40);
    var iv=setInterval(function(){current=Math.min(current+step,target);el.textContent=current;if(current>=target)clearInterval(iv);},30);
  });
  // Course filter
  var total=document.querySelectorAll(".course-card").length;
  var countEl=document.getElementById("course-count");
  document.querySelectorAll(".filt-btn").forEach(function(btn){
    btn.addEventListener("click",function(){
      var cat=this.dataset.cat;
      document.querySelectorAll(".filt-btn").forEach(function(b){b.classList.remove("active")});
      this.classList.add("active");
      var shown=0;
      document.querySelectorAll(".course-card").forEach(function(card){
        var show=cat==="all"||card.dataset.cat===cat;
        card.classList.toggle("hidden",!show);
        if(show)shown++;
      });
      if(countEl)countEl.textContent=shown;
    });
  });
}();
</script>
'@

# ── BUILD FORMATIONS HTML ──────────────────────────────────────────────────────
$mkt  = $catCount.marketing
$fnl  = $catCount.funnels
$biz  = $catCount.business
$cnt  = $catCount.content
$mnd  = $catCount.mindset

$FORMATIONS_BODY = @"
<div class='f-hero'>
  <div class='f-hero-bg'></div>
  <div class='f-hero-grain'></div>
  <div class='f-hero-label'>CATALOGUE COMPLET</div>
  <h1><em><span data-target='$totalCount'>0</span></em><br>FORMATIONS.</h1>
  <p class='f-hero-sub'>Tout ce dont vous avez besoin pour construire, scaler et gagner. Des programmes actionables con&#231;us par des praticiens, pas des th&#233;oriciens.</p>
  <div class='f-stats'>
    <div><span class='f-stat-n'>8 500+</span><span class='f-stat-l'>&#201;tudiants form&#233;s</span></div>
    <div><span class='f-stat-n'>47</span><span class='f-stat-l'>Pays repr&#233;sent&#233;s</span></div>
    <div><span class='f-stat-n'>4.9/5</span><span class='f-stat-l'>Note moyenne</span></div>
    <div><span class='f-stat-n'>3.2&#215;</span><span class='f-stat-l'>Hausse de revenus</span></div>
  </div>
</div>
<div class='f-filter-wrap'>
  <div class='f-filter'>
    <button class='filt-btn active' data-cat='all'>Tout <span>$totalCount</span></button>
    <button class='filt-btn' data-cat='marketing'>&#128200; Marketing <span>$mkt</span></button>
    <button class='filt-btn' data-cat='funnels'>&#128264; Sales &amp; Funnels <span>$fnl</span></button>
    <button class='filt-btn' data-cat='business'>&#128188; Business <span>$biz</span></button>
    <button class='filt-btn' data-cat='content'>&#127916; Contenu <span>$cnt</span></button>
    <button class='filt-btn' data-cat='mindset'>&#129504; Mindset <span>$mnd</span></button>
    <span class='filt-count'><span id='course-count'>$totalCount</span> programmes</span>
  </div>
</div>
<div class='f-grid-wrap'>
  <div class='f-grid'>
$cardsHtml
  </div>
</div>
<div class='f-cta'>
  <div class='f-cta-inner'>
    <div class='eyebrow'>&#128640; OFFRE PREMIUM</div>
    <h2>Vous ne pouvez pas choisir ?<br>Prenez tout.</h2>
    <p>Le bundle Premium donne acc&#232;s &#224; l&#8217;int&#233;gralit&#233; du catalogue &#8212; $totalCount formations, mises &#224; jour &#224; vie incluses.</p>
    <a href='/pricing/' class='btn-gold'>Voir le bundle Premium</a>
  </div>
</div>
"@

$formationsHtml = $FORMATIONS_CSS + $FORMATIONS_NAV + $FORMATIONS_BODY + $FORMATIONS_FOOTER_JS
Write-Host "Formations HTML: $($formationsHtml.Length) chars"

# ═══════════════════════════════════════════════════════════════
# BLOG PAGE HTML
# ═══════════════════════════════════════════════════════════════
$blogGradients = @(
    "linear-gradient(135deg,#C4963A 0%,#E8B84B 100%)",
    "linear-gradient(135deg,#1a1a2e 0%,#4A9EFF 100%)",
    "linear-gradient(135deg,#0d1f14 0%,#4AE89A 100%)",
    "linear-gradient(135deg,#1f0d1f 0%,#C44AFF 100%)",
    "linear-gradient(135deg,#1f0d00 0%,#FF9F4A 100%)",
    "linear-gradient(135deg,#1a1a1a 0%,#FF6B6B 100%)",
    "linear-gradient(135deg,#0d1a1a 0%,#4AFFED 100%)",
    "linear-gradient(135deg,#1f1a0d 0%,#E8C44B 100%)",
    "linear-gradient(135deg,#0d0d1f 0%,#9F4AFF 100%)",
    "linear-gradient(135deg,#1a0d0d 0%,#FF4A6B 100%)"
)
$blogIcons  = @("&#127942;","&#128241;","&#9889;","&#127891;","&#128202;","&#128181;","&#127968;","&#129504;","&#128176;","&#128293;")
$blogReadTime = @(7, 6, 8, 7, 5, 9, 6, 8, 10, 7)
$blogCats   = @("Branding","Social Media","Productivity","Entrepreneurship","Leadership","Finance","Real Estate","Marketing","Business","Mindset")

$blogCardsHtml = ""
for ($i = 0; $i -lt $posts.Count; $i++) {
    $p = $posts[$i]
    $title    = [System.Web.HttpUtility]::HtmlDecode($p.title.rendered)
    $excerpt  = [System.Web.HttpUtility]::HtmlDecode(($p.excerpt.rendered -replace '<[^>]+>','').Trim())
    if ($excerpt.Length -gt 130) { $excerpt = $excerpt.Substring(0,127) + "&#8230;" }
    $url      = $p.link
    $date     = [datetime]::Parse($p.date).ToString("MMM d, yyyy")
    $grad     = $blogGradients[$i % $blogGradients.Count]
    $icon     = $blogIcons[$i % $blogIcons.Count]
    $rt       = $blogReadTime[$i % $blogReadTime.Count]
    $cat      = $blogCats[$i % $blogCats.Count]
    $isFeatured = ($i -eq 0)

    if ($isFeatured) {
        $blogCardsHtml += "<a href='$url' class='blog-featured reveal'><div class='bf-visual' style='background:$grad'><span class='bf-icon'>$icon</span></div><div class='bf-body'><span class='bf-cat'>$cat</span><h2 class='bf-title'>$title</h2><p class='bf-excerpt'>$excerpt</p><div class='bf-meta'><span>$date</span><span>$rt min read</span></div></div></a>"
    } else {
        $blogCardsHtml += "<a href='$url' class='blog-card reveal'><div class='bc-visual' style='background:$grad'><span class='bc-icon'>$icon</span></div><div class='bc-body'><span class='bc-cat'>$cat</span><h3 class='bc-title'>$title</h3><div class='bc-meta'><span>$date</span><span>$rt min read</span></div></div></a>"
    }
}

$BLOG_HTML = @"
<style>
@import url('https://fonts.googleapis.com/css2?family=Sora:wght@200;300;400;600;700;800;900&family=Inter:wght@300;400;500;600&display=swap');
:root{--bg:#000;--bg2:#070707;--fg:#F2F2F2;--muted:#777;--gold:#C4963A;--gold2:#E8B84B;--glass:rgba(255,255,255,.025);--border:rgba(255,255,255,.065);--radius:16px;--H:'Sora',sans-serif;--B:'Inter',sans-serif;--max:1280px}
*{margin:0;padding:0;box-sizing:border-box}html{-webkit-font-smoothing:antialiased}
body{background:var(--bg);color:var(--fg);font-family:var(--B);overflow-x:hidden}
.elementor-section,.elementor-container,.elementor-column,.elementor-column-wrap,.elementor-widget-wrap,.elementor-widget-html{padding:0!important;margin:0!important;max-width:100%!important;width:100%!important}
.neve-main,.neve-main>.container,.neve-main .row,.nv-single-page-wrap,.nv-content-wrap.entry-content{max-width:100%!important;width:100%!important;padding:0!important;margin:0!important}
nav.mv-nav{position:fixed;top:0;width:100%;z-index:9999;padding:16px 48px;display:flex;align-items:center;justify-content:space-between;background:rgba(0,0,0,0);backdrop-filter:blur(24px);border-bottom:1px solid transparent;transition:all .4s}
nav.mv-nav.scrolled{background:rgba(0,0,0,.8);border-color:var(--border)}
.nav-logo{font-family:var(--H);font-weight:900;font-size:17px;color:#fff;text-decoration:none;letter-spacing:.02em}
.nav-logo span{color:var(--gold)}
.nav-links{display:flex;gap:36px;list-style:none}
.nav-links a{color:rgba(255,255,255,.5);font-size:13px;text-decoration:none;transition:color .2s}
.nav-links a:hover,.nav-links a.active{color:#fff}
.nav-cta{background:linear-gradient(135deg,var(--gold),var(--gold2));color:#000;font-family:var(--H);font-weight:700;font-size:12px;padding:9px 22px;border-radius:100px;text-decoration:none}
@media(max-width:900px){.nav-links{display:none}.nav-hamburger{display:flex!important}}
.nav-hamburger{display:none;flex-direction:column;gap:5px;cursor:pointer;padding:4px}
.nav-hamburger span{width:22px;height:2px;background:#fff;border-radius:2px}
.nav-mobile{position:fixed;top:57px;left:0;width:100%;background:rgba(0,0,0,.97);backdrop-filter:blur(24px);padding:28px 24px;display:none;flex-direction:column;gap:20px;z-index:9998;border-bottom:1px solid var(--border)}
.nav-mobile.open{display:flex}
.nav-mobile a{color:rgba(255,255,255,.6);font-size:15px;text-decoration:none;padding:8px 0;border-bottom:1px solid var(--border)}
/* BLOG HERO */
.b-hero{padding:140px 48px 64px;position:relative;overflow:hidden}
.b-hero-bg{position:absolute;inset:0;background:radial-gradient(ellipse 60% 50% at 20% 50%,rgba(196,150,58,.05) 0%,transparent 60%)}
.b-hero-kicker{font-size:11px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:var(--gold);margin-bottom:16px}
.b-hero h1{font-family:var(--H);font-size:clamp(52px,8vw,120px);font-weight:900;letter-spacing:-.05em;line-height:.95;position:relative;margin-bottom:24px}
.b-hero-sub{font-size:16px;color:var(--muted);max-width:480px;line-height:1.7}
@media(max-width:768px){.b-hero{padding:120px 24px 48px}}
/* BLOG FEATURED */
.blog-featured{display:grid;grid-template-columns:1.2fr 1fr;gap:0;text-decoration:none;color:inherit;background:var(--glass);border:1px solid var(--border);border-radius:20px;overflow:hidden;max-width:var(--max);margin:0 auto 24px;transition:border-color .3s}
.blog-featured:hover{border-color:rgba(196,150,58,.3)}
.bf-visual{aspect-ratio:unset;min-height:320px;display:flex;align-items:center;justify-content:center;position:relative}
.bf-icon{font-size:80px;opacity:.7}
.bf-body{padding:48px 44px;display:flex;flex-direction:column;justify-content:center}
.bf-cat{font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--gold);margin-bottom:16px;display:block}
.bf-title{font-family:var(--H);font-size:clamp(20px,2.5vw,32px);font-weight:800;line-height:1.25;letter-spacing:-.03em;margin-bottom:14px;transition:color .2s}
.blog-featured:hover .bf-title{color:var(--gold2)}
.bf-excerpt{font-size:14px;color:var(--muted);line-height:1.7;margin-bottom:20px}
.bf-meta{display:flex;gap:16px;font-size:11px;color:rgba(255,255,255,.35);letter-spacing:.04em}
@media(max-width:900px){.blog-featured{grid-template-columns:1fr}.bf-visual{min-height:200px}.bf-body{padding:28px 24px}}
/* BLOG GRID */
.blog-wrap{max-width:var(--max);margin:0 auto;padding:0 48px 100px}
@media(max-width:768px){.blog-wrap{padding:0 16px 80px}}
.blog-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
@media(max-width:1000px){.blog-grid{grid-template-columns:repeat(2,1fr)}}
@media(max-width:640px){.blog-grid{grid-template-columns:1fr}}
.blog-card{text-decoration:none;color:inherit;background:var(--glass);border:1px solid var(--border);border-radius:16px;overflow:hidden;transition:border-color .3s,transform .3s;display:flex;flex-direction:column}
.blog-card:hover{border-color:rgba(196,150,58,.3);transform:translateY(-3px)}
.bc-visual{aspect-ratio:16/9;display:flex;align-items:center;justify-content:center;position:relative}
.bc-icon{font-size:48px;opacity:.7}
.bc-body{padding:20px;flex:1;display:flex;flex-direction:column}
.bc-cat{font-size:10px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--gold);margin-bottom:10px;display:block}
.bc-title{font-family:var(--H);font-size:15px;font-weight:700;line-height:1.4;letter-spacing:-.02em;flex:1;margin-bottom:14px;transition:color .2s}
.blog-card:hover .bc-title{color:var(--gold2)}
.bc-meta{display:flex;gap:12px;font-size:11px;color:rgba(255,255,255,.3);letter-spacing:.03em;margin-top:auto}
/* CTA */
.blog-cta{padding:80px 48px;text-align:center;background:linear-gradient(135deg,rgba(196,150,58,.07) 0%,transparent 55%);border-top:1px solid var(--border)}
.blog-cta-inner{max-width:560px;margin:0 auto}
.eyebrow{display:inline-flex;align-items:center;gap:6px;background:rgba(196,150,58,.08);border:1px solid rgba(196,150,58,.2);border-radius:100px;padding:5px 14px;font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--gold);margin-bottom:20px}
.blog-cta h2{font-family:var(--H);font-size:clamp(28px,4vw,44px);font-weight:900;letter-spacing:-.04em;margin-bottom:14px;line-height:1.1}
.blog-cta p{font-size:16px;color:var(--muted);margin-bottom:28px;line-height:1.7}
.btn-gold{background:linear-gradient(135deg,var(--gold),var(--gold2));color:#000;font-family:var(--H);font-weight:800;font-size:14px;padding:14px 32px;border-radius:100px;text-decoration:none;display:inline-block;transition:opacity .2s}
.btn-gold:hover{opacity:.88}
/* FOOTER */
footer.mv-footer{border-top:1px solid var(--border);padding:56px 48px 40px;background:var(--bg)}
@media(max-width:768px){footer.mv-footer{padding:40px 24px 32px}}
.footer-inner{max-width:var(--max);margin:0 auto;display:flex;justify-content:space-between;flex-wrap:wrap;gap:32px;align-items:flex-start}
.footer-brand{font-family:var(--H);font-size:18px;font-weight:900;text-decoration:none;color:#fff}
.footer-brand span{color:var(--gold)}
.footer-tagline{font-size:11px;color:var(--muted);margin-top:8px;max-width:240px;line-height:1.5}
.footer-links{display:flex;gap:24px;flex-wrap:wrap;align-items:flex-start}
.footer-links a{font-size:12px;color:var(--muted);text-decoration:none;transition:color .2s}
.footer-links a:hover{color:#fff}
.footer-bottom{max-width:var(--max);margin:20px auto 0;padding-top:20px;border-top:1px solid var(--border);font-size:11px;color:rgba(255,255,255,.3)}
/* REVEAL */
.reveal{opacity:0;transform:translateY(16px);transition:opacity .65s ease,transform .65s ease}
.reveal.visible{opacity:1;transform:none}
</style>
<nav class="mv-nav" id="mv-nav">
  <a href="/" class="nav-logo">marcus<span>vance</span></a>
  <ul class="nav-links">
    <li><a href="/formations/">Formations</a></li>
    <li><a href="/pricing/">Pricing</a></li>
    <li><a href="/results/">Results</a></li>
    <li><a href="/blog/" class="active">Blog</a></li>
  </ul>
  <a href="/formations/" class="nav-cta">Start Free</a>
  <div class="nav-hamburger" id="mv-tog"><span></span><span></span><span></span></div>
</nav>
<div class="nav-mobile" id="mv-mob">
  <a href="/formations/">Formations</a>
  <a href="/pricing/">Pricing</a>
  <a href="/results/">Results</a>
  <a href="/blog/" style="color:#fff">Blog</a>
  <a href="/formations/" style="color:var(--gold);font-weight:700">Start Free &#x2192;</a>
</div>
<div class="b-hero">
  <div class="b-hero-bg"></div>
  <div class="b-hero-kicker">INSIGHTS &amp; FRAMEWORKS</div>
  <h1>THE<br>BLOG.</h1>
  <p class="b-hero-sub">Strat&#233;gies actionnables, analyses de march&#233; et frameworks terrain &#8212; pour les entrepreneurs qui veulent des r&#233;sultats, pas des th&#233;ories.</p>
</div>
<div class="blog-wrap">
  $blogCardsHtml
  <div class="blog-grid">
"@

# Close the blog grid and add CTA + footer + JS
$BLOG_CLOSE = @'

  </div>
</div>
<div class="blog-cta">
  <div class="blog-cta-inner">
    <div class="eyebrow">&#128640; PASSER A L&#8217;ACTION</div>
    <h2>Les articles vous inspirent ?<br>Les cours transforment.</h2>
    <p>Nos formations convertissent les insights en revenus r&#233;els. Rejoignez 8,500+ entrepreneurs qui ont fait le saut.</p>
    <a href="/formations/" class="btn-gold">D&#233;couvrir les formations</a>
  </div>
</div>
<footer class="mv-footer">
  <div class="footer-inner">
    <div>
      <a href="/" class="footer-brand">marcus<span>vance</span></a>
      <p class="footer-tagline">Practical education for the modern entrepreneur. 8,500+ students. 47 countries.</p>
    </div>
    <div class="footer-links">
      <a href="/formations/">Formations</a>
      <a href="/pricing/">Pricing</a>
      <a href="/results/">Results</a>
      <a href="/blog/">Blog</a>
      <a href="/contact/">Contact</a>
      <a href="https://marcusvance.com/privacy-policy/">Privacy</a>
      <a href="https://marcusvance.com/refund-policy/">Refund Policy</a>
    </div>
  </div>
  <div class="footer-bottom">&copy; 2026 Lucky North Star LLC &mdash; All rights reserved</div>
</footer>
<script>
!function(){
  var s=document.createElement("script");s.src="https://vymqilweddwdsqqoyqaq.supabase.co/storage/v1/object/public/public-assets/mv-premium.js?v=2";s.defer=true;document.head.appendChild(s);
  var n=document.getElementById("mv-nav");
  if(n)window.addEventListener("scroll",function(){n.classList.toggle("scrolled",window.scrollY>40)},{passive:true});
  var t=document.getElementById("mv-tog"),m=document.getElementById("mv-mob");
  if(t&&m)t.addEventListener("click",function(){m.classList.toggle("open")});
  var obs=new IntersectionObserver(function(entries){entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add("visible");obs.unobserve(e.target)}});},{threshold:.06,rootMargin:"0px 0px -40px 0px"});
  document.querySelectorAll(".reveal").forEach(function(el){obs.observe(el)});
}();
</script>
'@

# The blog featured post is the first one, rest go in grid - fix the HTML structure
# featured post is already outside the grid, grid cards start from index 1
# The BLOG_HTML string ends with "<div class='blog-grid'>" so grid cards (i>=1) go there
# We need to restructure: featured (i=0) is outside grid, then open grid for i=1..9

# Reconstruct blog html properly
$blogFeaturedHtml = ""
$blogGridHtml = ""
for ($i = 0; $i -lt $posts.Count; $i++) {
    $p = $posts[$i]
    $title    = [System.Web.HttpUtility]::HtmlDecode($p.title.rendered)
    $excerpt  = [System.Web.HttpUtility]::HtmlDecode(($p.excerpt.rendered -replace '<[^>]+>','').Trim())
    if ($excerpt.Length -gt 130) { $excerpt = $excerpt.Substring(0,127) + "&#8230;" }
    $url      = $p.link
    $date     = [datetime]::Parse($p.date).ToString("MMM d, yyyy")
    $grad     = $blogGradients[$i % $blogGradients.Count]
    $icon     = $blogIcons[$i % $blogIcons.Count]
    $rt       = $blogReadTime[$i % $blogReadTime.Count]
    $cat      = $blogCats[$i % $blogCats.Count]

    if ($i -eq 0) {
        $blogFeaturedHtml = "<a href='$url' class='blog-featured reveal'><div class='bf-visual' style='background:$grad'><span class='bf-icon'>$icon</span></div><div class='bf-body'><span class='bf-cat'>$cat</span><h2 class='bf-title'>$title</h2><p class='bf-excerpt'>$excerpt</p><div class='bf-meta'><span>$date</span><span>$rt min read</span></div></div></a>"
    } else {
        $blogGridHtml += "<a href='$url' class='blog-card reveal'><div class='bc-visual' style='background:$grad'><span class='bc-icon'>$icon</span></div><div class='bc-body'><span class='bc-cat'>$cat</span><h3 class='bc-title'>$title</h3><div class='bc-meta'><span>$date</span><span>$rt min read</span></div></div></a>"
    }
}

$BLOG_FULL = @"
<style>
@import url('https://fonts.googleapis.com/css2?family=Sora:wght@200;300;400;600;700;800;900&family=Inter:wght@300;400;500;600&display=swap');
:root{--bg:#000;--bg2:#070707;--fg:#F2F2F2;--muted:#777;--gold:#C4963A;--gold2:#E8B84B;--glass:rgba(255,255,255,.025);--border:rgba(255,255,255,.065);--radius:16px;--H:'Sora',sans-serif;--B:'Inter',sans-serif;--max:1280px}
*{margin:0;padding:0;box-sizing:border-box}html{-webkit-font-smoothing:antialiased}
body{background:var(--bg);color:var(--fg);font-family:var(--B);overflow-x:hidden}
.elementor-section,.elementor-container,.elementor-column,.elementor-column-wrap,.elementor-widget-wrap,.elementor-widget-html{padding:0!important;margin:0!important;max-width:100%!important;width:100%!important}
.neve-main,.neve-main>.container,.neve-main .row,.nv-single-page-wrap,.nv-content-wrap.entry-content{max-width:100%!important;width:100%!important;padding:0!important;margin:0!important}
nav.mv-nav{position:fixed;top:0;width:100%;z-index:9999;padding:16px 48px;display:flex;align-items:center;justify-content:space-between;background:rgba(0,0,0,0);backdrop-filter:blur(24px);border-bottom:1px solid transparent;transition:all .4s}
nav.mv-nav.scrolled{background:rgba(0,0,0,.8);border-color:var(--border)}
.nav-logo{font-family:var(--H);font-weight:900;font-size:17px;color:#fff;text-decoration:none;letter-spacing:.02em}
.nav-logo span{color:var(--gold)}
.nav-links{display:flex;gap:36px;list-style:none}
.nav-links a{color:rgba(255,255,255,.5);font-size:13px;text-decoration:none;transition:color .2s}
.nav-links a:hover,.nav-links a.active{color:#fff}
.nav-cta{background:linear-gradient(135deg,var(--gold),var(--gold2));color:#000;font-family:var(--H);font-weight:700;font-size:12px;padding:9px 22px;border-radius:100px;text-decoration:none}
@media(max-width:900px){.nav-links{display:none}.nav-hamburger{display:flex!important}}
.nav-hamburger{display:none;flex-direction:column;gap:5px;cursor:pointer;padding:4px}
.nav-hamburger span{width:22px;height:2px;background:#fff;border-radius:2px}
.nav-mobile{position:fixed;top:57px;left:0;width:100%;background:rgba(0,0,0,.97);backdrop-filter:blur(24px);padding:28px 24px;display:none;flex-direction:column;gap:20px;z-index:9998;border-bottom:1px solid var(--border)}
.nav-mobile.open{display:flex}
.nav-mobile a{color:rgba(255,255,255,.6);font-size:15px;text-decoration:none;padding:8px 0;border-bottom:1px solid var(--border)}
.b-hero{padding:140px 48px 64px;position:relative;overflow:hidden}
.b-hero-bg{position:absolute;inset:0;background:radial-gradient(ellipse 60% 50% at 20% 50%,rgba(196,150,58,.05) 0%,transparent 60%)}
.b-hero-kicker{font-size:11px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:var(--gold);margin-bottom:16px}
.b-hero h1{font-family:var(--H);font-size:clamp(52px,8vw,120px);font-weight:900;letter-spacing:-.05em;line-height:.95;position:relative;margin-bottom:24px}
.b-hero-sub{font-size:16px;color:var(--muted);max-width:480px;line-height:1.7}
@media(max-width:768px){.b-hero{padding:120px 24px 48px}}
.blog-wrap{max-width:var(--max);margin:0 auto;padding:0 48px 100px}
@media(max-width:768px){.blog-wrap{padding:0 16px 80px}}
.blog-featured{display:grid;grid-template-columns:1.2fr 1fr;gap:0;text-decoration:none;color:inherit;background:var(--glass);border:1px solid var(--border);border-radius:20px;overflow:hidden;margin-bottom:24px;transition:border-color .3s}
.blog-featured:hover{border-color:rgba(196,150,58,.3)}
.bf-visual{min-height:320px;display:flex;align-items:center;justify-content:center}
.bf-icon{font-size:80px;opacity:.7}
.bf-body{padding:48px 44px;display:flex;flex-direction:column;justify-content:center}
.bf-cat{font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--gold);margin-bottom:16px;display:block}
.bf-title{font-family:var(--H);font-size:clamp(20px,2.5vw,30px);font-weight:800;line-height:1.25;letter-spacing:-.03em;margin-bottom:14px;transition:color .2s}
.blog-featured:hover .bf-title{color:var(--gold2)}
.bf-excerpt{font-size:14px;color:var(--muted);line-height:1.7;margin-bottom:20px}
.bf-meta{display:flex;gap:16px;font-size:11px;color:rgba(255,255,255,.35);letter-spacing:.04em}
@media(max-width:900px){.blog-featured{grid-template-columns:1fr}.bf-visual{min-height:200px}.bf-body{padding:28px 24px}}
.blog-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
@media(max-width:1000px){.blog-grid{grid-template-columns:repeat(2,1fr)}}
@media(max-width:640px){.blog-grid{grid-template-columns:1fr}}
.blog-card{text-decoration:none;color:inherit;background:var(--glass);border:1px solid var(--border);border-radius:16px;overflow:hidden;transition:border-color .3s,transform .3s;display:flex;flex-direction:column}
.blog-card:hover{border-color:rgba(196,150,58,.3);transform:translateY(-3px)}
.bc-visual{aspect-ratio:16/9;display:flex;align-items:center;justify-content:center}
.bc-icon{font-size:48px;opacity:.7}
.bc-body{padding:20px;flex:1;display:flex;flex-direction:column}
.bc-cat{font-size:10px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--gold);margin-bottom:10px;display:block}
.bc-title{font-family:var(--H);font-size:14px;font-weight:700;line-height:1.4;letter-spacing:-.02em;flex:1;margin-bottom:12px;transition:color .2s}
.blog-card:hover .bc-title{color:var(--gold2)}
.bc-meta{display:flex;gap:12px;font-size:11px;color:rgba(255,255,255,.3);letter-spacing:.03em;margin-top:auto}
.blog-cta{padding:80px 48px;text-align:center;background:linear-gradient(135deg,rgba(196,150,58,.07) 0%,transparent 55%);border-top:1px solid var(--border)}
.blog-cta-inner{max-width:560px;margin:0 auto}
.eyebrow{display:inline-flex;align-items:center;gap:6px;background:rgba(196,150,58,.08);border:1px solid rgba(196,150,58,.2);border-radius:100px;padding:5px 14px;font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--gold);margin-bottom:20px}
.blog-cta h2{font-family:var(--H);font-size:clamp(28px,4vw,44px);font-weight:900;letter-spacing:-.04em;margin-bottom:14px;line-height:1.1}
.blog-cta p{font-size:16px;color:var(--muted);margin-bottom:28px;line-height:1.7}
.btn-gold{background:linear-gradient(135deg,var(--gold),var(--gold2));color:#000;font-family:var(--H);font-weight:800;font-size:14px;padding:14px 32px;border-radius:100px;text-decoration:none;display:inline-block}
.btn-gold:hover{opacity:.88}
footer.mv-footer{border-top:1px solid var(--border);padding:56px 48px 40px;background:var(--bg)}
@media(max-width:768px){footer.mv-footer{padding:40px 24px 32px}}
.footer-inner{max-width:var(--max);margin:0 auto;display:flex;justify-content:space-between;flex-wrap:wrap;gap:32px;align-items:flex-start}
.footer-brand{font-family:var(--H);font-size:18px;font-weight:900;text-decoration:none;color:#fff}
.footer-brand span{color:var(--gold)}
.footer-tagline{font-size:11px;color:var(--muted);margin-top:8px;max-width:240px;line-height:1.5}
.footer-links{display:flex;gap:24px;flex-wrap:wrap;align-items:flex-start}
.footer-links a{font-size:12px;color:var(--muted);text-decoration:none;transition:color .2s}
.footer-links a:hover{color:#fff}
.footer-bottom{max-width:var(--max);margin:20px auto 0;padding-top:20px;border-top:1px solid var(--border);font-size:11px;color:rgba(255,255,255,.3)}
.reveal{opacity:0;transform:translateY(16px);transition:opacity .65s ease,transform .65s ease}
.reveal.visible{opacity:1;transform:none}
</style>
<nav class="mv-nav" id="mv-nav">
  <a href="/" class="nav-logo">marcus<span>vance</span></a>
  <ul class="nav-links">
    <li><a href="/formations/">Formations</a></li>
    <li><a href="/pricing/">Pricing</a></li>
    <li><a href="/results/">Results</a></li>
    <li><a href="/blog/" class="active">Blog</a></li>
  </ul>
  <a href="/formations/" class="nav-cta">Start Free</a>
  <div class="nav-hamburger" id="mv-tog"><span></span><span></span><span></span></div>
</nav>
<div class="nav-mobile" id="mv-mob">
  <a href="/formations/">Formations</a>
  <a href="/pricing/">Pricing</a>
  <a href="/results/">Results</a>
  <a href="/blog/" style="color:#fff">Blog</a>
  <a href="/formations/" style="color:var(--gold);font-weight:700">Start Free &#x2192;</a>
</div>
<div class="b-hero"><div class="b-hero-bg"></div><div class="b-hero-kicker">INSIGHTS &amp; FRAMEWORKS</div><h1>THE<br>BLOG.</h1><p class="b-hero-sub">Strat&#233;gies actionnables, analyses de march&#233; et frameworks terrain &#8212; pour les entrepreneurs qui veulent des r&#233;sultats, pas des th&#233;ories.</p></div>
<div class="blog-wrap">
  $blogFeaturedHtml
  <div class="blog-grid">
    $blogGridHtml
  </div>
</div>
<div class="blog-cta"><div class="blog-cta-inner"><div class="eyebrow">&#128640; PASSER A L&#8217;ACTION</div><h2>Les articles vous inspirent ?<br>Les cours transforment.</h2><p>Nos formations convertissent les insights en revenus r&#233;els. Rejoignez 8,500+ entrepreneurs qui ont fait le saut.</p><a href="/formations/" class="btn-gold">D&#233;couvrir les formations</a></div></div>
<footer class="mv-footer"><div class="footer-inner"><div><a href="/" class="footer-brand">marcus<span>vance</span></a><p class="footer-tagline">Practical education for the modern entrepreneur. 8,500+ students. 47 countries.</p></div><div class="footer-links"><a href="/formations/">Formations</a><a href="/pricing/">Pricing</a><a href="/results/">Results</a><a href="/blog/">Blog</a><a href="/contact/">Contact</a><a href="https://marcusvance.com/privacy-policy/">Privacy</a><a href="https://marcusvance.com/refund-policy/">Refund Policy</a></div></div><div class="footer-bottom">&copy; 2026 Lucky North Star LLC &mdash; All rights reserved</div></footer>
<script>
!function(){
  var s=document.createElement("script");s.src="https://vymqilweddwdsqqoyqaq.supabase.co/storage/v1/object/public/public-assets/mv-premium.js?v=2";s.defer=true;document.head.appendChild(s);
  var n=document.getElementById("mv-nav");
  if(n)window.addEventListener("scroll",function(){n.classList.toggle("scrolled",window.scrollY>40)},{passive:true});
  var t=document.getElementById("mv-tog"),m=document.getElementById("mv-mob");
  if(t&&m)t.addEventListener("click",function(){m.classList.toggle("open")});
  var obs=new IntersectionObserver(function(entries){entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add("visible");obs.unobserve(e.target)}});},{threshold:.06,rootMargin:"0px 0px -40px 0px"});
  document.querySelectorAll(".reveal").forEach(function(el){obs.observe(el)});
}();
</script>
"@

Write-Host "Blog HTML: $($BLOG_FULL.Length) chars"

# ═══════════════════════════════════════════════════════════════
# REDIRECT /courses/ → /formations/
# ═══════════════════════════════════════════════════════════════
$REDIRECT_HTML = @'
<script>window.location.replace('/formations/');</script>
<noscript><meta http-equiv="refresh" content="0;url=/formations/"></noscript>
<style>body{background:#000;display:flex;align-items:center;justify-content:center;height:100vh;font-family:sans-serif;color:#888}</style>
<p>Redirecting to <a href="/formations/" style="color:#C4963A">/formations/</a>...</p>
'@

# ═══════════════════════════════════════════════════════════════
# DEPLOY EVERYTHING
# ═══════════════════════════════════════════════════════════════
Write-Host "`n=== DEPLOYING ===" -ForegroundColor Cyan

# 1. Create /formations/ page
Write-Host "`n[1/3] Formations page"
$formationsId = Create-WPPage "Formations" "formations"
if ($formationsId) {
    $elFormations = Build-ElPage $formationsHtml
    Write-Host "  JSON size: $($elFormations.Length) chars"
    Deploy-Page $formationsId $elFormations "Formations"
}

Start-Sleep -Seconds 2

# 2. Blog page (ID 13649)
Write-Host "`n[2/3] Blog page"
$elBlog = Build-ElPage $BLOG_FULL
Write-Host "  JSON size: $($elBlog.Length) chars"
Deploy-Page 13649 $elBlog "Blog"

Start-Sleep -Seconds 2

# 3. Redirect /courses/ (ID 8) → /formations/
Write-Host "`n[3/3] Redirect /courses/ (ID 8)"
$elRedirect = Build-ElPage $REDIRECT_HTML
Deploy-Page 8 $elRedirect "Courses Redirect"

Write-Host "`n=== ALL DONE ===" -ForegroundColor Cyan
Write-Host "Formations : https://marcusvance.com/formations/"
Write-Host "Blog       : https://marcusvance.com/blog/"
Write-Host "Courses    : https://marcusvance.com/courses/ (redirects to /formations/)"
