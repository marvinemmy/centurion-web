# migrate-wp-to-supabase.ps1
# Migrates all WP LearnPress courses + blog posts → Supabase native LMS
# Usage: .\migrate-wp-to-supabase.ps1 [-CoursesOnly] [-BlogOnly]
param([switch]$CoursesOnly, [switch]$BlogOnly)

$OPENAI_KEY  = (Get-Content "C:\Users\User\Desktop\Centurion\.env" | Where-Object { $_ -match "^OPENAI" } | ForEach-Object { ($_ -split "=",2)[1] })
$SB_URL      = "https://vymqilweddwdsqqoyqaq.supabase.co"
$SB_KEY      = $env:SUPABASE_SERVICE_ROLE_KEY   # set before running
$WP_BASE     = "https://orchid-cassowary-140406.hostingersite.com/wp-json"
$WP_CREDS    = [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes("admin@marcusvance.com:61l0 GtUA FTPj skno XtH8 qov3"))
$WP_AUTH     = "Basic $WP_CREDS"
$utf8        = New-Object System.Text.UTF8Encoding $false
$tmpDir      = "$env:TEMP\mv-sb-mig"
if (-not (Test-Path $tmpDir)) { New-Item -ItemType Directory $tmpDir | Out-Null }

if (-not $SB_KEY) {
    Write-Host "ERROR: Set SUPABASE_SERVICE_ROLE_KEY environment variable first." -ForegroundColor Red
    Write-Host "  `$env:SUPABASE_SERVICE_ROLE_KEY = 'your-service-role-key'"
    exit 1
}

$SB_HEADERS = @{ "apikey" = $SB_KEY; "Authorization" = "Bearer $SB_KEY"; "Content-Type" = "application/json"; "Prefer" = "return=representation" }

# ── HELPERS ────────────────────────────────────────────────────────────────────

function Strip-Html([string]$html) {
    $html -replace '<[^>]+>', '' -replace '&amp;', '&' -replace '&#8211;', '–' -replace '&#8217;', "'" -replace '&[^;]+;', ' ' -replace '\s+', ' ' -replace '^\s+|\s+$', ''
}

function Get-Category([string]$title) {
    $t = $title.ToLower()
    if ($t -match "market|ads|seo|email|brand|social") { return "marketing" }
    if ($t -match "funnel|landing|convert|sales page|opt-in|lead|click") { return "funnels" }
    if ($t -match "mindset|productiv|focus|habit|success|mental|calm|stress|beat procrastin|crush excus") { return "mindset" }
    if ($t -match "content|copy|writ|video|podcast|story|blog|capcut|clipchamp|audacity") { return "content" }
    return "business"
}

function sb-post([string]$endpoint, [object]$body) {
    $bfile = "$tmpDir\sb_$([System.IO.Path]::GetRandomFileName()).json"
    $json = $body | ConvertTo-Json -Depth 10 -Compress
    [System.IO.File]::WriteAllText($bfile, $json, $utf8)
    $r = & curl.exe -s -X POST "$SB_URL/rest/v1/$endpoint" `
        -H "apikey: $SB_KEY" -H "Authorization: Bearer $SB_KEY" `
        -H "Content-Type: application/json" -H "Prefer: return=representation" `
        --data-binary "@$bfile" | ConvertFrom-Json
    Remove-Item $bfile -Force -ErrorAction SilentlyContinue
    return $r
}

function sb-upsert([string]$endpoint, [object]$body, [string]$onConflict) {
    $bfile = "$tmpDir\sb_$([System.IO.Path]::GetRandomFileName()).json"
    $json = $body | ConvertTo-Json -Depth 10 -Compress
    [System.IO.File]::WriteAllText($bfile, $json, $utf8)
    $r = & curl.exe -s -X POST "$SB_URL/rest/v1/$endpoint" `
        -H "apikey: $SB_KEY" -H "Authorization: Bearer $SB_KEY" `
        -H "Content-Type: application/json" `
        -H "Prefer: return=representation,resolution=merge-duplicates" `
        -H "On-Conflict: $onConflict" `
        --data-binary "@$bfile" | ConvertFrom-Json
    Remove-Item $bfile -Force -ErrorAction SilentlyContinue
    return $r
}

function sb-get([string]$endpoint) {
    $r = & curl.exe -s "$SB_URL/rest/v1/$endpoint" `
        -H "apikey: $SB_KEY" -H "Authorization: Bearer $SB_KEY" `
        -H "Accept: application/json" | ConvertFrom-Json
    return $r
}

function Generate-LessonContent([string]$courseTitle, [string]$sectionTitle, [string]$lessonTitle) {
    $prompt = "You are writing a premium online course lesson for Marcus Vance's platform. Course: '$courseTitle'. Section: '$sectionTitle'. Lesson: '$lessonTitle'. Write a comprehensive, actionable lesson in HTML format using only <h2>, <h3>, <p>, <ul>, <li>, <strong>, <blockquote> tags. Include practical examples, key insights, and actionable takeaways. Minimum 400 words. No preamble, start directly with the content."
    $bfile = "$tmpDir\oai_$([System.IO.Path]::GetRandomFileName()).json"
    $body = @{ model="claude-haiku-4-5-20251001"; max_tokens=1500; messages=@(@{ role="user"; content=$prompt }) } | ConvertTo-Json -Depth 5 -Compress
    [System.IO.File]::WriteAllText($bfile, $body, $utf8)
    $r = & curl.exe -s -X POST "https://api.anthropic.com/v1/messages" `
        -H "x-api-key: $env:ANTHROPIC_API_KEY" -H "anthropic-version: 2023-06-01" `
        -H "Content-Type: application/json" --data-binary "@$bfile" | ConvertFrom-Json
    Remove-Item $bfile -Force -ErrorAction SilentlyContinue
    if ($r.content) { return $r.content[0].text }
    return "<p>Content coming soon.</p>"
}

# ── MIGRATE COURSES ────────────────────────────────────────────────────────────

if (-not $BlogOnly) {
    Write-Host "`n=== Fetching WP courses... ===" -ForegroundColor Cyan
    # Use WP native API (lp_course is a public post type)
    $wpCourses = & curl.exe -s "$WP_BASE/wp/v2/lp_course?per_page=100&status=publish&_fields=id,slug,title,excerpt,featured_media" `
        -H "Authorization: $WP_AUTH" -H "Accept: application/json" | ConvertFrom-Json

    Write-Host "Found $($wpCourses.Count) published courses" -ForegroundColor Cyan

    $courseOk = 0; $courseFail = 0

    foreach ($wpc in $wpCourses) {
        $title = Strip-Html $wpc.title.rendered
        $slug  = $wpc.slug
        $cat   = Get-Category $title
        $excerpt = Strip-Html $wpc.excerpt.rendered
        # Get image from LP detail endpoint
        $lpDetail = & curl.exe -s "$WP_BASE/learnpress/v1/courses/$($wpc.id)" -H "Accept: application/json" | ConvertFrom-Json
        $thumb = if ($lpDetail.image) { $lpDetail.image } else { $null }

        Write-Host "[$($wpc.id)] $($title.Substring(0,[Math]::Min(50,$title.Length)))..." -NoNewline

        # Upsert course
        $courseRow = @{
            slug          = $slug
            title         = $title
            excerpt       = if ($excerpt) { $excerpt } else { $null }
            content       = $null
            category      = $cat
            thumbnail_url = $thumb
            wp_id         = [int]$wpc.id
            is_published  = $true
        }
        $cr = sb-upsert "courses" $courseRow "slug"
        if (-not $cr -or ($cr | Get-Member -Name "code" -ErrorAction SilentlyContinue)) {
            Write-Host " COURSE-FAIL: $($cr.message)" -ForegroundColor Red; $courseFail++; continue
        }
        $courseId = $cr[0].id
        Write-Host " course:$courseId" -NoNewline

        # Get sections + lessons from LP API
        $detail = & curl.exe -s "$WP_BASE/learnpress/v1/courses/$($wpc.id)" -H "Accept: application/json" | ConvertFrom-Json
        if (-not $detail.sections) { Write-Host " NO-SECTIONS" -ForegroundColor Yellow; $courseOk++; continue }

        $secIdx = 0
        foreach ($sec in $detail.sections) {
            $secRow = @{
                course_id   = $courseId
                title       = $sec.title
                description = if ($sec.description) { $sec.description } else { $null }
                sort_order  = $secIdx
            }
            $sr = sb-upsert "course_sections" $secRow "course_id,sort_order"
            $sectionId = $sr[0].id
            $secIdx++

            $lesIdx = 0
            foreach ($item in $sec.items) {
                $lesType = if ($item.type -eq "lp_quiz") { "quiz" } else { "lesson" }
                $lessonRow = @{
                    section_id  = $sectionId
                    course_id   = $courseId
                    title       = $item.title
                    content     = $null
                    sort_order  = $lesIdx
                    is_preview  = if ($item.preview) { $true } else { $false }
                    lesson_type = $lesType
                    wp_id       = [int]$item.id
                }
                sb-upsert "lessons" $lessonRow "course_id,wp_id" | Out-Null
                $lesIdx++
            }
        }

        Write-Host " sections:$($detail.sections.Count)" -ForegroundColor Green
        $courseOk++
        Start-Sleep -Milliseconds 100
    }
    Write-Host "=== COURSES: $courseOk OK / $courseFail FAIL ===" -ForegroundColor Cyan
}

# ── MIGRATE BLOG POSTS ─────────────────────────────────────────────────────────

if (-not $CoursesOnly) {
    Write-Host "`n=== Fetching WP blog posts... ===" -ForegroundColor Cyan

    # Upsert default categories
    $defaultCats = @(
        @{ slug="business"; name="Business" },
        @{ slug="marketing"; name="Marketing" },
        @{ slug="mindset"; name="Mindset" },
        @{ slug="finance"; name="Finance" }
    )
    $catMap = @{}
    foreach ($dc in $defaultCats) {
        $cr = sb-upsert "blog_categories" $dc "slug"
        $catMap[$dc.slug] = $cr[0].id
    }

    $wpPosts = & curl.exe -s "$WP_BASE/wp/v2/posts?per_page=100&_embed=1" -H "Accept: application/json" | ConvertFrom-Json
    Write-Host "Found $($wpPosts.Count) blog posts" -ForegroundColor Cyan

    # Clean the WP script injection from content
    $scriptPattern = '<p><script>.*?</script></p>'
    $postOk = 0; $postFail = 0

    foreach ($wp in $wpPosts) {
        $title   = Strip-Html $wp.title.rendered
        $slug    = $wp.slug
        $content = $wp.content.rendered -replace $scriptPattern, ''
        $excerpt = Strip-Html $wp.excerpt.rendered
        $thumbArr = $wp._embedded.'wp:featuredmedia'
        $thumb = if ($thumbArr -and $thumbArr[0]) { $thumbArr[0].source_url } else { $null }
        $pubDate = $wp.date

        Write-Host "[$($wp.id)] $($title.Substring(0,[Math]::Min(50,$title.Length)))..." -NoNewline

        $postRow = @{
            slug          = $slug
            title         = $title
            excerpt       = if ($excerpt) { $excerpt.Substring(0,[Math]::Min(300,$excerpt.Length)) } else { $null }
            content       = $content
            thumbnail_url = if ($thumb) { $thumb } else { $null }
            wp_id         = [int]$wp.id
            author_name   = "Marcus Vance"
            is_published  = $true
            published_at  = $pubDate
        }
        $r = sb-upsert "blog_posts" $postRow "slug"
        if (-not $r -or ($r | Get-Member -Name "code" -ErrorAction SilentlyContinue)) {
            Write-Host " FAIL: $($r.message)" -ForegroundColor Red; $postFail++; continue
        }
        Write-Host " OK" -ForegroundColor Green
        $postOk++
    }
    Write-Host "=== BLOG: $postOk OK / $postFail FAIL ===" -ForegroundColor Cyan
}

Write-Host "`n=== MIGRATION COMPLETE ===" -ForegroundColor Green
