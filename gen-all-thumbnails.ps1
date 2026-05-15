# gen-all-thumbnails.ps1  — unique DALL-E 3 thumbnails for all courses + blog posts
param([switch]$CoursesOnly, [switch]$PostsOnly)

$OPENAI_KEY = "sk-proj-rreSgOEbTb3m3-TRG0_4yY9K-zYgqiOn7G6PHrn1sE_J9QKvSGTLYignIiVzr3IQdVAWQ1GV6ZT3BlbkFJXxTD5QiNnKsHcNZvoimyFwkEscqsPZhoOQXLO_Ndpuct6RqZSXDWDLNDoUZ3m8JIbLjiyL2gA"
$wpBase    = "https://orchid-cassowary-140406.hostingersite.com"
$creds     = [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes("admin@marcusvance.com:61l0 GtUA FTPj skno XtH8 qov3"))
$auth      = "Basic $creds"
$utf8      = New-Object System.Text.UTF8Encoding $false
$tmpDir    = "$env:TEMP\mv-thumbs"
if (-not (Test-Path $tmpDir)) { New-Item -ItemType Directory $tmpDir | Out-Null }

$S = "Ultra-premium editorial photography, cinematic lighting, pure black background, warm gold and amber accent lighting only, luxury minimal aesthetic, no text, no watermarks, no human faces. Subject: "

function Get-Prompt([string]$title) {
    $t = $title.ToLower()
    if ($t -match "linkedin")                        { return $S + "gold LinkedIn network card floating in darkness with glowing connection threads" }
    if ($t -match "tiktok")                          { return $S + "vertical gold smartphone with TikTok content waves in darkness, viral mastery" }
    if ($t -match "facebook ad")                     { return $S + "gold Facebook ads dashboard with glowing campaign metrics and targeting circles" }
    if ($t -match "email|inbox influence|list build") { return $S + "glowing gold email envelope with light rays in darkness, email mastery" }
    if ($t -match "marketing automat")               { return $S + "gold automation gears and workflow nodes interconnecting in darkness" }
    if ($t -match "repurpose")                       { return $S + "single gold star exploding into constellation of content types" }
    if ($t -match "high level|crm")                  { return $S + "gold CRM pipeline with customer nodes flowing through stages" }
    if ($t -match "funnel|clickfunnel|conversion")   { return $S + "elegant golden sales funnel with light particles cascading through revenue stages" }
    if ($t -match "split test|a.b test")             { return $S + "two diverging gold paths with one glowing brighter, optimization concept" }
    if ($t -match "strategic market|market.*playbook|internet market") { return $S + "gold marketing strategy board with glowing KPI data streams" }
    if ($t -match "social media")                    { return $S + "gold social media engagement burst with notification rings expanding in darkness" }
    if ($t -match "couponing|save thousand")         { return $S + "gold scissors cutting price tag in dramatic lighting, savings mastery" }
    if ($t -match "values.driven|authentic|purpose") { return $S + "gold compass pointing north in darkness, purpose and authentic success" }
    if ($t -match "make things happen|action.*driven") { return $S + "gold fist breaking through surface with impact energy, action results" }
    if ($t -match "consistency|habit|unbreakable")   { return $S + "unbreakable gold chain links in dramatic lighting, habit mastery" }
    if ($t -match "online traffic|drive.*sales")     { return $S + "gold data streams flowing into central glowing hub, traffic generation" }
    if ($t -match "product launch|launch school|go.to.market") { return $S + "gold rocket launching upward through darkness leaving golden trail" }
    if ($t -match "clipchamp")                       { return $S + "gold video editing timeline with clip waveforms glowing in darkness" }
    if ($t -match "focus|deep work|distract")        { return $S + "gold laser beam cutting through scattered light, deep focus mastery" }
    if ($t -match "zoom|meeting")                    { return $S + "gold video conference grid interface glowing in darkness" }
    if ($t -match "membership|community")            { return $S + "gold interconnected community nodes forming a glowing sphere" }
    if ($t -match "online course|from idea|launch your") { return $S + "gold online course interface with lesson modules glowing" }
    if ($t -match "ecommerce|online store|woocommerce") { return $S + "gold digital storefront with glowing product cards in darkness" }
    if ($t -match "digital product|6.figure digital") { return $S + "gold digital product icon multiplying into revenue streams" }
    if ($t -match "udemy|passive income")            { return $S + "gold laptop with course income dashboard glowing upward" }
    if ($t -match "sales growth|revenue machine")    { return $S + "gold ascending revenue engine with glowing gears, scalable system" }
    if ($t -match "words that win|persuasive|voices that") { return $S + "gold speech bubble with persuasive light waves emanating" }
    if ($t -match "social proof|turning proof")      { return $S + "gold testimonial stars and review cards glowing in darkness" }
    if ($t -match "mindstate|mental operat|mindset mech") { return $S + "gold neural network brain sphere with synaptic connections lighting up" }
    if ($t -match "calm|stress|inner peace")         { return $S + "smooth gold water surface with calm expanding ripple rings in darkness" }
    if ($t -match "podcast")                         { return $S + "professional gold microphone with expanding sound wave rings in dramatic lighting" }
    if ($t -match "creator|creative|flow")           { return $S + "gold creative energy spiral emerging from darkness, creative flow state" }
    if ($t -match "clicks to cash|monetiz|traffic.*profit") { return $S + "gold cursor transforming into flowing revenue stream, digital monetization" }
    if ($t -match "affiliate")                       { return $S + "gold affiliate network chain of revenue nodes glowing in darkness" }
    if ($t -match "blogging|blog")                   { return $S + "gold open blog interface with content publishing light beams" }
    if ($t -match "audacity|audio edit|audio produc") { return $S + "gold audio waveform in editing environment glowing in darkness" }
    if ($t -match "beat procrastinat")               { return $S + "gold timer crushing chains in darkness, productivity breakthrough" }
    if ($t -match "crush excuses|accountability")    { return $S + "gold shield crushing obstacles, accountability mastery" }
    if ($t -match "capcut|done.for.you video|video edit") { return $S + "gold video editing interface with premium clips glowing" }
    if ($t -match "amazon|fba")                      { return $S + "gold Amazon package with prime lightning bolt, FBA six-figure success" }
    if ($t -match "etsy")                            { return $S + "gold artisan product on illuminated pedestal, Etsy scaling mastery" }
    if ($t -match "systeme")                         { return $S + "gold business automation circuit with systeme nodes glowing" }
    if ($t -match "authorpreneur|author business")   { return $S + "gold open book with radiant knowledge light emanating, author mastery" }
    if ($t -match "transform.*life|personal growth|achieve.*goal") { return $S + "gold phoenix ascending from darkness with radiant wings" }
    if ($t -match "6.figure business|build.*business|systems.*sales") { return $S + "gold empire skyscraper building in darkness, six-figure achievement" }
    if ($t -match "modern podcast|audio brand")      { return $S + "gold podcast frequency waveform visualization glowing in darkness" }
    if ($t -match "words that convert|master.*market|market.*perform") { return $S + "gold performance marketing dashboard with live data glowing" }
    if ($t -match "split test|a/b")                  { return $S + "gold A/B testing variant comparison with winning path glowing" }
    if ($t -match "income|revenue|cashflow|profit")  { return $S + "gold ascending profit chart breaking ceiling in darkness" }
    if ($t -match "scale|advanced|growth")           { return $S + "gold business growth rocket with trail, scaling mastery" }
    return $S + "gold ascending achievement in dramatic cinematic darkness, mastery and success"
}

# Blog prompts (by post ID)
$blogP = @{
    13996 = $S + "polished professional silhouette emerging from darkness, dramatic gold rim halo lighting, personal brand authority"
    13995 = $S + "luminous gold social media signal nodes floating in deep black space, revenue strategy visualization"
    13994 = $S + "sleek dark executive desk with monitor emitting warm gold light upward, CEO productivity system"
    13993 = $S + "gold laptop emitting course knowledge as ascending light beam in darkness, online course income"
    13992 = $S + "single gold compass in dramatic darkness, leadership direction and decision mastery"
    13991 = $S + "stacked gold bars dramatically lit from below on pure black, financial intelligence and wealth"
    13990 = $S + "luxury skyscraper at night with windows glowing gold and amber, real estate wealth building"
    13989 = $S + "gold brain sphere with consumer psychology neural pathway network, marketing mastery"
    13988 = $S + "gold ascending helix spiral emerging from darkness, six-figure business roadmap"
    13987 = $S + "seven gold orbs in elegant arc formation each glowing distinctly, seven essential business skills"
}

# Build work list
$r1 = & curl.exe -s "$wpBase/wp-json/wp/v2/lp_course?per_page=100&_fields=id,title" -H "User-Agent: Mozilla/5.0" -H "Accept: application/json"
$courses = $r1 | ConvertFrom-Json
$r2 = & curl.exe -s "$wpBase/wp-json/wp/v2/posts?per_page=100&_fields=id,title" -H "User-Agent: Mozilla/5.0" -H "Accept: application/json"
$posts = $r2 | ConvertFrom-Json

$work = @()
if (-not $PostsOnly) {
    foreach ($c in $courses) {
        $work += [PSCustomObject]@{ wpType="lp_course"; id=$c.id; title=$c.title.rendered; prompt=(Get-Prompt $c.title.rendered) }
    }
}
if (-not $CoursesOnly) {
    foreach ($p in $posts) {
        $postId = [int]$p.id
        $pr = if ($blogP.ContainsKey($postId)) { $blogP[$postId] } else { Get-Prompt $p.title.rendered }
        $work += [PSCustomObject]@{ wpType="posts"; id=$p.id; title=$p.title.rendered; prompt=$pr }
    }
}

Write-Host "=== Generating $($work.Count) thumbnails (Courses:$($courses.Count) Posts:$($posts.Count)) ===" -ForegroundColor Cyan

$ok = 0; $ko = 0
foreach ($item in $work) {
    $label = "[$($item.wpType)/$($item.id)]"
    Write-Host "$label $($item.title.Substring(0,[Math]::Min(45,$item.title.Length)))..." -NoNewline

    # 1. DALL-E 3 generate
    $bfile = "$tmpDir\b$($item.id).json"
    $bobj = '{"model":"dall-e-3","prompt":' + ($item.prompt | ConvertTo-Json) + ',"size":"1792x1024","quality":"standard","n":1}'
    [System.IO.File]::WriteAllText($bfile, $bobj, $utf8)
    $dr = & curl.exe -s -X POST "https://api.openai.com/v1/images/generations" `
        -H "Authorization: Bearer $OPENAI_KEY" -H "Content-Type: application/json" `
        --data-binary "@$bfile" | ConvertFrom-Json
    Remove-Item $bfile -Force -ErrorAction SilentlyContinue

    if (-not $dr.data) { Write-Host " DALLE-FAIL: $($dr.error.message)" -ForegroundColor Red; $ko++; continue }

    # 2. Download
    $ipath = "$tmpDir\i$($item.id).png"
    try { Invoke-WebRequest -Uri $dr.data[0].url -OutFile $ipath -UseBasicParsing -EA Stop }
    catch { Write-Host " DL-FAIL" -ForegroundColor Red; $ko++; continue }
    Write-Host " img:$([math]::Round((Get-Item $ipath).Length/1KB))KB" -NoNewline

    # 3. Upload to WP media
    $fname = "mv-$($item.wpType -replace 'lp_course','course')-$($item.id).png"
    $mr = & curl.exe -s -X POST "$wpBase/wp-json/wp/v2/media" `
        -H "Authorization: $auth" -H "User-Agent: Mozilla/5.0" `
        -H ("Content-Disposition: attachment; filename=" + '"' + $fname + '"') `
        -H "Content-Type: image/png" `
        --data-binary "@$ipath" | ConvertFrom-Json
    Remove-Item $ipath -Force -ErrorAction SilentlyContinue

    if (-not $mr.id) { Write-Host " UPL-FAIL" -ForegroundColor Red; $ko++; continue }
    $mid = $mr.id
    Write-Host " media#$mid" -NoNewline

    # 4. Set featured_media
    $pfile = "$tmpDir\p$($item.id).json"
    [System.IO.File]::WriteAllText($pfile, "{`"featured_media`":$mid}", $utf8)
    $pr = & curl.exe -s -X POST "$wpBase/wp-json/wp/v2/$($item.wpType)/$($item.id)" `
        -H "Authorization: $auth" -H "Content-Type: application/json" -H "User-Agent: Mozilla/5.0" `
        --data-binary "@$pfile" | ConvertFrom-Json
    Remove-Item $pfile -Force -ErrorAction SilentlyContinue

    if ($pr.featured_media -eq $mid) { Write-Host " OK" -ForegroundColor Green; $ok++ }
    else { Write-Host " SET-FAIL" -ForegroundColor Yellow; $ko++ }

    Start-Sleep -Milliseconds 200
}

Write-Host "`n=== DONE: $ok success / $ko failed ===" -ForegroundColor Cyan
