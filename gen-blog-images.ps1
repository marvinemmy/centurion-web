# gen-blog-images.ps1
# Generate DALL-E 3 premium thumbnails for all blog posts, upload to WP, rebuild blog page

Add-Type -AssemblyName System.Web

$OPENAI_KEY = "sk-proj-rreSgOEbTb3m3-TRG0_4yY9K-zYgqiOn7G6PHrn1sE_J9QKvSGTLYignIiVzr3IQdVAWQ1GV6ZT3BlbkFJXxTD5QiNnKsHcNZvoimyFwkEscqsPZhoOQXLO_Ndpuct6RqZSXDWDLNDoUZ3m8JIbLjiyL2gA"
$creds     = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes("admin@marcusvance.com:61l0 GtUA FTPj skno XtH8 qov3"))
$auth      = "Basic $creds"
$utf8NoBom = New-Object System.Text.UTF8Encoding $false

$tmpDir = "$env:TEMP\mv-blog-imgs"
if (-not (Test-Path $tmpDir)) { New-Item -ItemType Directory -Path $tmpDir | Out-Null }

function Build-ElPage([string]$html) {
    $wid = [Guid]::NewGuid().ToString("N").Substring(0,7)
    $cid = [Guid]::NewGuid().ToString("N").Substring(0,7)
    $sid = [Guid]::NewGuid().ToString("N").Substring(0,7)
    $data = @(@{id=$sid;elType="section";settings=@{layout="full_width";column_gap="no"};elements=@(@{id=$cid;elType="column";settings=@{_column_size=100};elements=@(@{id=$wid;elType="widget";widgetType="html";settings=@{html=$html}})})})
    return (ConvertTo-Json -InputObject $data -Depth 20 -Compress)
}

# Blog posts with their DALL-E prompts
$blogData = @(
    @{ id=13996; slug="brand";        prompt="Ultra-premium editorial photography, cinematic lighting. A polished professional silhouette emerging from pure darkness, dramatic gold rim lighting from behind creating a powerful halo effect, luxury brand identity, confidence and authority. Pure black background, gold and amber accent tones, minimalist commercial photography, no text, no people faces." }
    @{ id=13995; slug="social";       prompt="Ultra-premium editorial photography, cinematic lighting. Abstract luminous gold and electric-blue data network nodes floating in deep black space, social media signal waves, digital interconnection visualization. Pure black background, glowing gold filaments, high-tech aesthetic, no text, no watermarks." }
    @{ id=13994; slug="productivity"; prompt="Ultra-premium editorial photography, cinematic lighting. A sleek dark minimal executive desk workspace, single glowing monitor emitting warm gold light upward, organized precision, dramatic overhead shadow, black marble surface. Pure black background, gold accent lighting only, luxury office aesthetic, no text." }
    @{ id=13993; slug="courses";      prompt="Ultra-premium editorial photography, cinematic lighting. An open laptop on a dark surface emitting a bright warm gold glow upward into darkness, digital knowledge transfer, online education concept. Pure black background, gold and amber light spill, minimalist luxury aesthetic, no text, no people." }
    @{ id=13992; slug="leadership";   prompt="Ultra-premium editorial photography, cinematic lighting. Two diverging roads in darkness, one illuminated with a powerful golden beam of light leading to a bright horizon, the other dark, strategic choice and leadership moment. Pure black background, dramatic gold light ray, cinematic depth, no text." }
    @{ id=13991; slug="finance";      prompt="Ultra-premium editorial photography, cinematic lighting. Stacked gold bars and scattered golden coins dramatically lit from below against pure black, wealth accumulation concept, financial mastery, luxury and abundance. Pure black background, warm gold reflections, high-end finance aesthetic, no text." }
    @{ id=13990; slug="realestate";   prompt="Ultra-premium editorial photography, cinematic lighting. Architectural photograph of a sleek modern luxury skyscraper at night, dramatic upward perspective, windows glowing gold and amber, dark sky backdrop, premium real estate and wealth. Pure black background with subtle deep blue sky gradient, gold window lights, no text." }
    @{ id=13989; slug="psychology";   prompt="Ultra-premium editorial photography, cinematic lighting. Abstract visualization of a human mind as a dark sphere with glowing gold neural pathway network inside, consumer psychology and decision-making concept, neuroscience meets marketing. Pure black background, luminous gold brain circuits, no text, no watermarks." }
    @{ id=13988; slug="business6fig"; prompt="Ultra-premium editorial photography, cinematic lighting. Abstract golden ascending spiral or helix emerging from darkness representing business growth and six-figure income, momentum and success visualization. Pure black background, warm gold and amber gradient tones, dynamic motion blur effect, no text." }
    @{ id=13987; slug="skills";       prompt="Ultra-premium editorial photography, cinematic lighting. Seven perfectly symmetrical glowing gold orbs arranged in an elegant arc formation on pure black, each sphere with a different surface texture suggesting mastery and expertise, like precious knowledge capsules. Pure black background, warm gold illumination, luxury minimalism, no text." }
)

# ═══════════════════════════════════════════════════════════════
# PHASE 1: Generate + Upload images
# ═══════════════════════════════════════════════════════════════
Write-Host "`n=== GENERATING DALL-E 3 IMAGES ===" -ForegroundColor Cyan
$imageResults = @()

foreach ($post in $blogData) {
    Write-Host "`n  Post $($post.id) ($($post.slug))..."

    # Call DALL-E 3 API
    $dalleBody = @{
        model   = "dall-e-3"
        prompt  = $post.prompt
        size    = "1792x1024"
        quality = "standard"
        n       = 1
    } | ConvertTo-Json -Compress

    $dalleBodyFile = "$tmpDir\dalle-body-$($post.id).json"
    [System.IO.File]::WriteAllText($dalleBodyFile, $dalleBody, $utf8NoBom)

    $dalleResp = curl.exe -s -X POST "https://api.openai.com/v1/images/generations" `
        -H "Authorization: Bearer $OPENAI_KEY" `
        -H "Content-Type: application/json" `
        --data-binary "@$dalleBodyFile" | ConvertFrom-Json

    if (-not $dalleResp.data) {
        Write-Host "    DALL-E error: $($dalleResp | ConvertTo-Json -Compress)" -ForegroundColor Red
        $imageResults += @{ postId=$post.id; mediaId=0; url="" }
        continue
    }

    $imgUrl = $dalleResp.data[0].url
    Write-Host "    Generated: $($imgUrl.Substring(0,60))..."

    # Download the image
    $localPath = "$tmpDir\blog-$($post.id)-$($post.slug).png"
    try {
        Invoke-WebRequest -Uri $imgUrl -OutFile $localPath -UseBasicParsing -ErrorAction Stop
        Write-Host "    Downloaded: $([math]::Round((Get-Item $localPath).Length / 1KB))KB"
    } catch {
        Write-Host "    Download failed: $_" -ForegroundColor Red
        $imageResults += @{ postId=$post.id; mediaId=0; url="" }
        continue
    }

    # Upload to WordPress media
    $uploadResp = curl.exe -s -X POST "https://marcusvance.com/wp-json/wp/v2/media" `
        -H "Authorization: $auth" `
        -H "Content-Disposition: attachment; filename=blog-$($post.id)-$($post.slug).png" `
        -H "Content-Type: image/png" `
        --data-binary "@$localPath" | ConvertFrom-Json

    if (-not $uploadResp.id) {
        Write-Host "    Upload failed: $($uploadResp | ConvertTo-Json -Compress)" -ForegroundColor Red
        $imageResults += @{ postId=$post.id; mediaId=0; url=$localPath }
        continue
    }

    $mediaId  = $uploadResp.id
    $mediaUrl = $uploadResp.source_url
    Write-Host "    Uploaded: media ID $mediaId" -ForegroundColor Green

    # Set as featured image on the post
    $featBody = "{`"featured_media`":$mediaId}"
    $setResp  = curl.exe -s -X POST "https://marcusvance.com/wp-json/wp/v2/posts/$($post.id)" `
        -H "Authorization: $auth" `
        -H "Content-Type: application/json" `
        -d $featBody | ConvertFrom-Json

    if ($setResp.id) { Write-Host "    Featured image set on post $($post.id)" -ForegroundColor Green }
    else             { Write-Host "    Set featured failed: $($setResp | ConvertTo-Json -Compress -Depth 2)" -ForegroundColor Yellow }

    $imageResults += @{ postId=$post.id; mediaId=$mediaId; url=$mediaUrl }

    # Rate limit: small pause between API calls
    Start-Sleep -Seconds 3
}

Write-Host "`n=== IMAGE GENERATION COMPLETE ===" -ForegroundColor Cyan
$imageResults | ForEach-Object { Write-Host "  Post $($_.postId): mediaId=$($_.mediaId)" }

# ═══════════════════════════════════════════════════════════════
# PHASE 2: Rebuild blog page with real images
# ═══════════════════════════════════════════════════════════════
Write-Host "`n=== REBUILDING BLOG PAGE ===" -ForegroundColor Cyan

# Rebuild imageMap by postId
$imgMap = @{}
$imageResults | ForEach-Object { if ($_.url) { $imgMap[$_.postId] = $_.url } }

# Fetch posts again for current data
$posts = curl.exe -s "https://marcusvance.com/wp-json/wp/v2/posts?per_page=10&_fields=id,title,link,excerpt,date,slug" -H "Authorization: $auth" | ConvertFrom-Json

$blogCats   = @("Branding","Social Media","Productivity","Entrepreneurship","Leadership","Finance","Real Estate","Marketing","Business","Mindset")
$blogReadTime = @(7, 6, 8, 7, 5, 9, 6, 8, 10, 7)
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

$blogFeaturedHtml = ""
$blogGridHtml = ""
for ($i = 0; $i -lt $posts.Count; $i++) {
    $p        = $posts[$i]
    $title    = [System.Web.HttpUtility]::HtmlDecode($p.title.rendered)
    $excerpt  = [System.Web.HttpUtility]::HtmlDecode(($p.excerpt.rendered -replace '<[^>]+>','').Trim())
    if ($excerpt.Length -gt 130) { $excerpt = $excerpt.Substring(0,127) + "&#8230;" }
    $url      = $p.link
    $date     = [datetime]::Parse($p.date).ToString("MMM d, yyyy")
    $rt       = $blogReadTime[$i % $blogReadTime.Count]
    $cat      = $blogCats[$i % $blogCats.Count]
    $imgUrl   = $imgMap[$p.id]
    $safeTitle = ($title -replace '"','&quot;')

    if ($imgUrl) {
        $visualFeatured = "<div class='bf-visual'><img src='$imgUrl' alt='$safeTitle' loading='lazy' style='width:100%;height:100%;object-fit:cover'></div>"
        $visualCard     = "<div class='bc-visual'><img src='$imgUrl' alt='$safeTitle' loading='lazy' style='width:100%;height:100%;object-fit:cover'></div>"
    } else {
        $grad = $blogGradients[$i % $blogGradients.Count]
        $icons = @("&#127942;","&#128241;","&#9889;","&#127891;","&#128202;","&#128181;","&#127968;","&#129504;","&#128176;","&#128293;")
        $icon = $icons[$i % $icons.Count]
        $visualFeatured = "<div class='bf-visual' style='background:$grad'><span class='bf-icon'>$icon</span></div>"
        $visualCard     = "<div class='bc-visual' style='background:$grad'><span class='bc-icon'>$icon</span></div>"
    }

    if ($i -eq 0) {
        $blogFeaturedHtml = "<a href='$url' class='blog-featured reveal'>$visualFeatured<div class='bf-body'><span class='bf-cat'>$cat</span><h2 class='bf-title'>$title</h2><p class='bf-excerpt'>$excerpt</p><div class='bf-meta'><span>$date</span><span>$rt min read</span></div></div></a>"
    } else {
        $blogGridHtml += "<a href='$url' class='blog-card reveal'>$visualCard<div class='bc-body'><span class='bc-cat'>$cat</span><h3 class='bc-title'>$title</h3><div class='bc-meta'><span>$date</span><span>$rt min read</span></div></div></a>"
    }
}

$BLOG_REBUILT = @"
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
.bf-visual{min-height:360px;display:flex;align-items:center;justify-content:center;overflow:hidden;position:relative}
.bf-visual img{width:100%;height:100%;object-fit:cover;position:absolute;inset:0;transition:transform .6s}
.blog-featured:hover .bf-visual img{transform:scale(1.04)}
.bf-icon{font-size:80px;opacity:.7;position:relative;z-index:1}
.bf-body{padding:48px 44px;display:flex;flex-direction:column;justify-content:center}
.bf-cat{font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--gold);margin-bottom:16px;display:block}
.bf-title{font-family:var(--H);font-size:clamp(20px,2.5vw,30px);font-weight:800;line-height:1.25;letter-spacing:-.03em;margin-bottom:14px;transition:color .2s}
.blog-featured:hover .bf-title{color:var(--gold2)}
.bf-excerpt{font-size:14px;color:var(--muted);line-height:1.7;margin-bottom:20px}
.bf-meta{display:flex;gap:16px;font-size:11px;color:rgba(255,255,255,.35);letter-spacing:.04em}
@media(max-width:900px){.blog-featured{grid-template-columns:1fr}.bf-visual{min-height:220px}.bf-body{padding:28px 24px}}
.blog-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
@media(max-width:1000px){.blog-grid{grid-template-columns:repeat(2,1fr)}}
@media(max-width:640px){.blog-grid{grid-template-columns:1fr}}
.blog-card{text-decoration:none;color:inherit;background:var(--glass);border:1px solid var(--border);border-radius:16px;overflow:hidden;transition:border-color .3s,transform .3s;display:flex;flex-direction:column}
.blog-card:hover{border-color:rgba(196,150,58,.3);transform:translateY(-3px)}
.bc-visual{aspect-ratio:16/9;display:flex;align-items:center;justify-content:center;overflow:hidden;position:relative}
.bc-visual img{width:100%;height:100%;object-fit:cover;position:absolute;inset:0;transition:transform .6s}
.blog-card:hover .bc-visual img{transform:scale(1.06)}
.bc-icon{font-size:48px;opacity:.7;position:relative;z-index:1}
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
.btn-gold{background:linear-gradient(135deg,var(--gold),var(--gold2));color:#000;font-family:var(--H);font-weight:800;font-size:14px;padding:14px 32px;border-radius:100px;text-decoration:none;display:inline-block;transition:opacity .2s}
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
  <div class="blog-grid">$blogGridHtml</div>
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

# Deploy updated blog page
Write-Host "`nBuilding updated blog page HTML: $($BLOG_REBUILT.Length) chars"
$elBlogNew = Build-ElPage $BLOG_REBUILT
Write-Host "JSON size: $($elBlogNew.Length) chars"

$tmp = [System.IO.Path]::GetTempFileName() + ".json"
$payload = [ordered]@{status="publish";meta=[ordered]@{_elementor_edit_mode="builder";_elementor_data=$elBlogNew;neve_meta_disable_header="on";neve_meta_disable_footer="on";neve_meta_disable_title="on"}}
[System.IO.File]::WriteAllText($tmp, ($payload | ConvertTo-Json -Depth 10 -Compress), $utf8NoBom)
Write-Host "Deploying updated blog page (ID 13649)..."
$r = curl.exe -s -X POST "https://marcusvance.com/wp-json/wp/v2/pages/13649" -H "Authorization: $auth" -H "Content-Type: application/json" --data-binary "@$tmp" | ConvertFrom-Json
Remove-Item $tmp -Force
if ($r.id) { Write-Host "  Blog page updated -> $($r.link)" -ForegroundColor Green }
else        { Write-Host "  ERROR: $($r | ConvertTo-Json -Compress -Depth 2)" -ForegroundColor Red }

Write-Host "`n=== ALL DONE ===" -ForegroundColor Green
Write-Host "Blog : https://marcusvance.com/blog/"
