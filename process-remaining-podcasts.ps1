param(
    [string]$ffmpeg  = "C:\tools\ffmpeg\ffmpeg-master-latest-win64-gpl\bin\ffmpeg.exe",
    [string]$zipDir  = "C:\podcast-migration",
    [string]$workDir = "C:\podcast-migration\remaining-work"
)

$SB_URL  = "https://vymqilweddwdsqqoyqaq.supabase.co"
$SB_KEY  = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"
$SB_HDR  = @{ Authorization = "Bearer $SB_KEY"; apikey = $SB_KEY }

Add-Type -AssemblyName System.IO.Compression.FileSystem
Add-Type -AssemblyName System.Drawing

New-Item -ItemType Directory -Force $workDir | Out-Null

function Log($m) { Write-Host "$(Get-Date -f 'HH:mm:ss') $m" }

function FixEnc($s) {
    try { $b=[Text.Encoding]::GetEncoding(1252).GetBytes($s); return [Text.Encoding]::UTF8.GetString($b) } catch { return $s }
}

function SlugFrom($t) {
    $s = $t.ToLower() -replace "[^a-z0-9\s-]","" -replace "\s+","-" -replace "-+","-"
    return $s.Trim("-")
}

function CleanTitle($filename) {
    $t = [IO.Path]::GetFileNameWithoutExtension($filename)
    # Remove "Video_N_-_" prefix (MP3 series)
    $t = $t -replace "^Video_\d+_-_",""
    # Remove "Ep.N - " prefix (M4A series)
    $t = $t -replace "^Ep\.\d+\s*-\s*",""
    # Replace underscores with spaces, clean up
    $t = $t -replace "_"," " -replace "\s+"," "
    return $t.Trim()
}

function GetCategory($title) {
    $t = $title.ToLower()
    if ($t -match "funnel|conversion|sales|cashflow|clicks|ab.test|selling") { return "funnels" }
    if ($t -match "marketing|seo|serp|linkedin|inbox|email|social|content|repurpose|words|ugc|voice") { return "marketing" }
    if ($t -match "mindset|mindstate|calm|burn|values|manifestation|stress|psychology|eq|procrastin|survival|dark") { return "mindset" }
    return "business"
}

function MakeCover($title, $slug) {
    $sz = 600
    $bmp = New-Object System.Drawing.Bitmap($sz,$sz)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = "AntiAlias"
    $g.TextRenderingHint = "AntiAliasGridFit"

    $bg = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        [System.Drawing.Point]::new(0,0), [System.Drawing.Point]::new($sz,$sz),
        [System.Drawing.Color]::FromArgb(255,8,10,15), [System.Drawing.Color]::FromArgb(255,20,24,36))
    $g.FillRectangle($bg, 0, 0, $sz, $sz)

    $gold = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255,196,150,58))
    $g.FillRectangle($gold, 40, 40, 80, 3)

    $cirPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(40,196,150,58), 1)
    $g.DrawEllipse($cirPen, $sz-180, $sz-180, 200, 200)
    $g.DrawEllipse($cirPen, $sz-140, $sz-140, 120, 120)

    $mono = New-Object System.Drawing.Font("Courier New", 11)
    $g.DrawString("MARCUS VANCE", $mono, $gold, 40, 70)

    # Word-wrap title at ~16 chars per line
    $words = $title -split "\s+"
    $lines = @(); $cur = ""
    foreach ($w in $words) {
        if (($cur + " " + $w).Trim().Length -gt 16) { $lines += $cur.Trim(); $cur = $w }
        else { $cur = ($cur + " " + $w).Trim() }
    }
    if ($cur) { $lines += $cur }

    $titleFont = New-Object System.Drawing.Font("Arial", 54, [System.Drawing.FontStyle]::Bold)
    $white = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255,240,240,240))
    $y = 200
    foreach ($line in $lines[0..2]) {
        $g.DrawString($line, $titleFont, $white, 40, $y)
        $y += 68
    }

    $muted = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(160,180,180,180))
    $g.DrawString("EXCLUSIVE PODCAST SERIES", $mono, $muted, 40, $y + 20)

    $bPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(60,196,150,58), 1)
    $g.DrawLine($bPen, 40, $sz-50, $sz-40, $sz-50)
    $g.Dispose()

    $tmpPath = "$workDir\cover-$slug.png"
    $bmp.Save($tmpPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
    return $tmpPath
}

function UploadBytes($localBytes, $storagePath, $ct) {
    $url = "$SB_URL/storage/v1/object/podcasts/$storagePath"
    $uh = @{ Authorization="Bearer $SB_KEY"; "x-upsert"="true"; "Content-Type"=$ct }
    Invoke-RestMethod -Uri $url -Method POST -Headers $uh -Body $localBytes | Out-Null
    return "$SB_URL/storage/v1/object/public/podcasts/$storagePath"
}

function UploadFile($localPath, $storagePath, $ct) {
    return UploadBytes ([IO.File]::ReadAllBytes($localPath)) $storagePath $ct
}

function InsertEpisode($slug, $seriesTitle, $epNum, $epTitle, $durationSec, $audioUrl, $artworkUrl, $category) {
    $artJson = if ($artworkUrl) { '"' + $artworkUrl + '"' } else { "null" }
    $epTitleEsc = $epTitle -replace '"','\"'
    $json = '{"slug":"' + $slug + '","series_title":"' + $seriesTitle + '","episode_number":' + $epNum + ',"episode_title":"' + $epTitleEsc + '","description":null,"duration_sec":' + $durationSec + ',"audio_url":"' + $audioUrl + '","artwork_url":' + $artJson + ',"category":"' + $category + '"}'
    $body = [Text.Encoding]::UTF8.GetBytes($json)
    try {
        Invoke-RestMethod "$SB_URL/rest/v1/podcasts" `
            -Headers ($SB_HDR + @{'Content-Type'='application/json'; Prefer='return=minimal'}) `
            -Method POST -Body $body | Out-Null
        return $true
    } catch { Log "  DB insert failed for $slug`: $_"; return $false }
}

function GetDuration($mp3Path) {
    if (-not (Test-Path "$($ffmpeg -replace 'ffmpeg.exe','ffprobe.exe')")) { return 0 }
    $ffprobe = $ffmpeg -replace "ffmpeg.exe","ffprobe.exe"
    $out = & $ffprobe -v error -show_entries format=duration -of csv=p=0 $mp3Path 2>&1
    $d = [double]0
    if ([double]::TryParse(($out | Select-Object -Last 1), [ref]$d)) { return [int]$d }
    return 0
}

# ─── SERIES DEFINITIONS ───────────────────────────────────────────
$SERIES = @(
    @{
        zip="audio---beat-procrastination"; slug="beat-procrastination"; title="Beat Procrastination"
        category="mindset"; hasArt=$false
        episodes=@(
            @{file="Video_1_-_Introduction.mp3"; ep=1},@{file="Video_2_-_The_Science_Behind_Procrastination.mp3"; ep=2},
            @{file="Video_3_-_How_Procrastination_Can_Destroy_Your_Life.mp3"; ep=3},@{file="Video_4_-_Manage_Your_Time_Manage_Your_Life.mp3"; ep=4},
            @{file="Video_5_-_How_Highly_Successful_Individuals_Overcome_Procrastination.mp3"; ep=5},
            @{file="Video_6_-_Good_VS_Bad_Procrastination.mp3"; ep=6},
            @{file="Video_7_-_Dont_Be_Afraid_To_Say_No!.mp3"; ep=7},@{file="Video_8_-_Conclusion.mp3"; ep=8}
        )
    },
    @{
        zip="audio---internet-marketing-for-busy-people"; slug="internet-marketing-for-busy-people"; title="Internet Marketing for Busy People"
        category="marketing"; hasArt=$false
        episodes=@(
            @{file="1._Introduction.mp3"; ep=1},
            @{file="2._What_Makes_the_Internet_Go_Around.mp3"; ep=2},
            @{file="3._Start_Earning_Money_Almost_Immediately_With_This_Incredible_Simple_Business_Model-_PLR_Products.mp3"; ep=3},
            @{file="4._Affiliate_Marketing_and_Other_Super_Fast_Business_Models_You_Can_Create_in_Your_Spare_Time.mp3"; ep=4},
            @{file="5._How_to_Choose_Things_That_Will_Sell_and_Make_Money_Quickly_(Finding_a_Route_to_Market).mp3"; ep=5},
            @{file="6._How_to_Use_Facebook_Ads_and_Google_AdSense_for_Quick_Profit.mp3"; ep=6},
            @{file="7._How_to_Quickly_Profit_From_a_Big_Blog_Using_the_Best_Growth_Hacks__Part_1.mp3"; ep=7},
            @{file="8_._How_to_Quickly_Profit_From_a_Big_Blog_Using_the_Best_Growth_Hacks__Part_2.mp3"; ep=8},
            @{file="9._Productivity_Tips_to_Help_You_Do_More_Work_in_Less_Time.mp3"; ep=9},
            @{file="10._Conclusion.mp3"; ep=10}
        )
    },
    @{
        zip="audio---masterclass-on-couponing"; slug="masterclass-on-couponing"; title="Masterclass on Couponing"
        category="business"; hasArt=$false
        episodes=@(@{file="Audio - Masterclass On Couponing.mp3"; ep=1})
    },
    @{
        zip="break-free-from-stress"; slug="break-free-from-stress"; title="Break Free From Stress"
        category="mindset"; hasArt=$true
        episodes=@(
            @{file="Ep.1 - What Chronic Stress Really Does to Your Body.m4a"; ep=1},
            @{file="Ep.2 - Why Hidden Habits Could Be Wrecking Your Hormones.m4a"; ep=2},
            @{file="Ep.3 - How to Eat for Hormone Harmony (Without a Complicated Diet).m4a"; ep=3}
        )
    },
    @{
        zip="conversion-architecture-lab"; slug="conversion-architecture-lab"; title="Conversion Architecture Lab"
        category="funnels"; hasArt=$true
        episodes=@(
            @{file="Ep.1 - What Makes a Landing Page Convert Consistently.m4a"; ep=1},
            @{file="Ep.2 - Struggling With Weak Headlines? Fix Them With This Formula.m4a"; ep=2},
            @{file="Ep.3 - How to Layer Trust Elements for Maximum Conversions.m4a"; ep=3},
            @{file="Ep.4 - Hidden Emotional Triggers That Make Buyers Say Yes.m4a"; ep=4}
        )
    },
    @{
        zip="manifestation-made-clear"; slug="manifestation-made-clear"; title="Manifestation Made Clear"
        category="mindset"; hasArt=$true
        episodes=@(
            @{file="Ep.1 - Why Mindfulness Is the Missing Link in Manifestation.m4a"; ep=1},
            @{file="Ep.2 - How to Work With Resistance Instead of Fighting It.m4a"; ep=2},
            @{file="Ep.3 - Finding Peace While Chasing Your Goals.m4a"; ep=3},
            @{file="Ep.4 - What Mindful Action Really Looks Like in Daily Life.m4a"; ep=4}
        )
    },
    @{
        zip="the-execution-edge"; slug="the-execution-edge"; title="The Execution Edge"
        category="business"; hasArt=$true
        episodes=@(
            @{file="Ep.1 - What It Really Takes to Turn Daily Actions Into Massive Wins.m4a"; ep=1},
            @{file="Ep.2 - The Tiny Task Sequence That Will 10x Your Productivity.m4a"; ep=2},
            @{file="Ep.3 - How to Make Massive Projects Feel Effortless.m4a"; ep=3},
            @{file="Ep.4 - Why Breaking Down Ideas Is More Important Than Motivation.m4a"; ep=4}
        )
    },
    @{
        zip="turning-proof-into-profit"; slug="turning-proof-into-profit"; title="Turning Proof Into Profit"
        category="business"; hasArt=$true
        episodes=@(
            @{file="Ep.1 - Why Case Studies Close Deals Faster Than Sales Reps.m4a"; ep=1},
            @{file="Ep.2 - How to Pick the Right Customer Stories to Close More Sales.m4a"; ep=2},
            @{file="Ep.3 - The Frustration of Case Studies That No One Sees (and the Fix).m4a"; ep=3},
            @{file="Ep.4 - Behind the Framework That Filters Out Weak Case Studies.m4a"; ep=4},
            @{file="Ep.5 - Tired of Wasted Content? Fix It With Smart Case Study Design.m4a"; ep=5}
        )
    }
)

# ─── PROCESS EACH SERIES ──────────────────────────────────────────
$totalInserted = 0

foreach ($s in $SERIES) {
    Log "=== Processing: $($s.title) ==="
    $zipPath = Join-Path $zipDir "$($s.zip).zip"
    if (-not (Test-Path $zipPath)) { Log "ZIP not found: $zipPath"; continue }

    $zip = [IO.Compression.ZipFile]::OpenRead($zipPath)

    # 1. Upload artwork
    $artworkUrl = $null
    if ($s.hasArt) {
        $artEntry = $null
        foreach ($e in $zip.Entries) {
            $n = FixEnc($e.Name)
            if ($n -match "^(Artwork|Art)\.(png|jpg|jpeg)$") { $artEntry = $e; break }
        }
        if ($artEntry) {
            $artName = FixEnc($artEntry.Name)
            $ext2 = [IO.Path]::GetExtension($artName).ToLower().TrimStart(".")
            $artStream = $artEntry.Open()
            $artMs = New-Object System.IO.MemoryStream; $artStream.CopyTo($artMs)
            $artBytes = $artMs.ToArray(); $artMs.Dispose(); $artStream.Dispose()
            $ct2 = if ($ext2 -match "jpg|jpeg") {"image/jpeg"} else {"image/png"}
            $artworkUrl = UploadBytes $artBytes "artwork/$($s.slug).$ext2" $ct2
            Log "  Art uploaded → $artworkUrl"
        }
    } else {
        # Generate cover for series without artwork
        Log "  Generating cover..."
        $coverPath = MakeCover $s.title $s.slug
        $artworkUrl = UploadFile $coverPath "artwork/$($s.slug).png" "image/png"
        Remove-Item $coverPath -Force
        Log "  Cover generated → $artworkUrl"
    }

    # 2. Process each episode
    foreach ($ep in $s.episodes) {
        $epSlug = "$($s.slug)-ep$($ep.ep)"
        $epTitle = CleanTitle($ep.file)
        Log "  Ep$($ep.ep): $epTitle"

        # Find entry in ZIP
        $audioEntry = $null
        foreach ($e in $zip.Entries) {
            $n = FixEnc($e.Name)
            # Match by episode number pattern or exact filename
            if ($n -eq $ep.file -or $n -match "Ep\.$($ep.ep)\s*-") { $audioEntry = $e; break }
        }
        if (-not $audioEntry) {
            # Fallback: match by file number prefix
            foreach ($e in $zip.Entries) {
                $n = FixEnc($e.Name)
                if ($n -match "^$($ep.ep)[_\.]") { $audioEntry = $e; break }
            }
        }
        if (-not $audioEntry) { Log "  SKIP: entry not found for $($ep.file)"; continue }

        # Extract audio to temp
        $entryName = FixEnc($audioEntry.Name)
        $ext = [IO.Path]::GetExtension($entryName).ToLower().TrimStart(".")
        $tmpIn  = "$workDir\$epSlug.$ext"
        $tmpMp3 = "$workDir\$epSlug.mp3"

        $aStream = $audioEntry.Open()
        $aMs = New-Object System.IO.MemoryStream; $aStream.CopyTo($aMs)
        [IO.File]::WriteAllBytes($tmpIn, $aMs.ToArray())
        $aMs.Dispose(); $aStream.Dispose()

        # Convert M4A to MP3 if needed
        $finalPath = $tmpIn
        if ($ext -eq "m4a") {
            & $ffmpeg -y -i $tmpIn -codec:a libmp3lame -b:a 128k -ar 44100 $tmpMp3 2>&1 | Out-Null
            if (Test-Path $tmpMp3) { Remove-Item $tmpIn -Force; $finalPath = $tmpMp3 }
            else { Log "  ffmpeg failed for $epSlug"; continue }
        }

        $dur = GetDuration $finalPath
        $audioUrl = UploadFile $finalPath "audio/$epSlug.mp3" "audio/mpeg"
        Remove-Item $finalPath -Force -ErrorAction SilentlyContinue

        $ok = InsertEpisode $epSlug $s.title $ep.ep $epTitle $dur $audioUrl $artworkUrl $s.category
        if ($ok) { $totalInserted++; Log "  OK inserted: $epSlug (${dur}s)" }
    }

    $zip.Dispose()
    Log "=== Done: $($s.title) ==="
}

Log "TOTAL INSERTED: $totalInserted"
