param(
  [string]$ffmpeg  = "C:\tools\ffmpeg\ffmpeg-master-latest-win64-gpl\bin\ffmpeg.exe",
  [string]$workDir = "C:\podcast-migration",
  [switch]$DryRun
)

$RBC_KEY  = "ck_56c22f8aef25bc01cb28b1dbe30b476c34aeaad4"
$RBC_SEC  = "cs_2bbee7e77ee3cc19e1e5e3f89f4b6dbfdc2a4b6c"
$rbcAuth  = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes("$RBC_KEY`:$RBC_SEC"))
$MVC_USER = "admin@marcusvance.com"
$MVC_PASS = "61l0 GtUA FTPj skno XtH8 qov3"
$mvcAuth  = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes("$MVC_USER`:$MVC_PASS"))
$MVC_URL  = "https://marcusvance.com"
$SB_URL   = "https://vymqilweddwdsqqoyqaq.supabase.co"
$SB_KEY   = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"

New-Item -ItemType Directory -Force -Path $workDir | Out-Null
$logFile = "$workDir\migration.log"

function Log($msg) {
  $ts = Get-Date -Format "HH:mm:ss"
  "$ts $msg" | Tee-Object -FilePath $logFile -Append
}

function Slugify($str) {
  $s = $str -replace "&#8211;","-" -replace "&#8216;","" -replace "&amp;","and"
  $s = $s -replace "[^a-zA-Z0-9 -]",""
  $s = $s.Trim() -replace " +"," "
  $s.ToLower() -replace " ","-"
}

function GetCategory($title) {
  if ($title -match "funnel|conversion|sales|cashflow|clicks") { return "funnels" }
  if ($title -match "marketing|seo|serp|linkedin|inbox|email|social|content|repurpose|words") { return "marketing" }
  if ($title -match "mindset|mindstate|calm|burn|values|manifestation|stress|psychology|eq|procrastin") { return "mindset" }
  if ($title -match "podcast|creator|voice|ai|bot|digital|execution|membership") { return "content" }
  return "business"
}

Log "Fetching podcast ZIPs from realbizcourses.com..."
$allZips = @()
for ($page = 1; $page -le 5; $page++) {
  $res = Invoke-RestMethod -Uri "https://realbizcourses.com/wp-json/wp/v2/media?per_page=100&mime_type=application/zip&page=$page" -Headers @{ Authorization = "Basic $rbcAuth" } -ErrorAction SilentlyContinue
  if (-not $res -or $res.Count -eq 0) { break }
  $pz = $res | Where-Object { $_.title.rendered -match "Podcast|Audio" }
  $allZips += $pz
  Log "  Page $page : $($res.Count) total, $($pz.Count) podcast/audio"
}
Log "Total podcast ZIPs: $($allZips.Count)"

$results = @()

foreach ($zip in $allZips) {
  $rawTitle    = $zip.title.rendered -replace "&#8211;","-" -replace "&#8216;","" -replace "&amp;","and"
  $rawTitle    = $rawTitle -replace " *- *Podcast *$","" -replace " *- *Audio *$",""
  $seriesTitle = $rawTitle.Trim()
  $seriesSlug  = Slugify $seriesTitle
  $zipUrl      = $zip.source_url
  $zipPath     = "$workDir\$seriesSlug.zip"
  $extractDir  = "$workDir\$seriesSlug"

  Log ""
  Log "=== $seriesTitle ==="

  if (-not (Test-Path $zipPath)) {
    Log "  Downloading..."
    try {
      Invoke-RestMethod -Uri $zipUrl -OutFile $zipPath -Headers @{ Authorization = "Basic $rbcAuth" }
      $sz = [math]::Round((Get-Item $zipPath).Length / 1MB, 1)
      Log "  Downloaded: $sz MB"
    } catch { Log "  ERROR: $_"; continue }
  } else { Log "  Already downloaded" }

  if (-not (Test-Path $extractDir)) {
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    try {
      [IO.Compression.ZipFile]::ExtractToDirectory($zipPath, $extractDir)
      Log "  Extracted"
    } catch { Log "  ERROR extracting: $_"; continue }
  }

  $wavFiles = Get-ChildItem -Path $extractDir -Filter "*.wav" -Recurse |
              Where-Object { $_.FullName -notmatch "MACOSX" } | Sort-Object Name

  $artFile = Get-ChildItem -Path $extractDir -Filter "Artwork.*" -Recurse |
             Where-Object { $_.FullName -notmatch "MACOSX" } | Select-Object -First 1

  Log "  WAVs: $($wavFiles.Count) | Artwork: $(if ($artFile) { $artFile.Name } else { 'none' })"

  if ($DryRun) {
    $wavFiles | ForEach-Object { Log "    [DRY] $($_.Name)" }
    continue
  }

  $artworkUrl = $null
  if ($artFile) {
    try {
      $artExt   = $artFile.Extension.TrimStart(".")
      $artMime  = if ($artExt -eq "png") { "image/png" } else { "image/jpeg" }
      $artBytes = [IO.File]::ReadAllBytes($artFile.FullName)
      Invoke-RestMethod -Uri "$SB_URL/storage/v1/object/podcasts/artwork/$seriesSlug.$artExt" -Method Post `
        -Headers @{ Authorization = "Bearer $SB_KEY"; "Content-Type" = $artMime } `
        -Body $artBytes | Out-Null
      $artworkUrl = "$SB_URL/storage/v1/object/public/podcasts/artwork/$seriesSlug.$artExt"
      Log "  Artwork: $artworkUrl"
    } catch { Log "  Artwork upload failed: $_" }
  }

  foreach ($wav in $wavFiles) {
    $pat = [regex]::Match($wav.Name, "Ep[.]?(\d+)\s*[--]+\s*(.+)[.]wav", "IgnoreCase")
    if (-not $pat.Success) { Log "  SKIP: $($wav.Name)"; continue }
    $epNum   = [int]$pat.Groups[1].Value
    $epTitle = $pat.Groups[2].Value.Trim()
    $epSlug  = "$seriesSlug-ep$epNum"
    Log "  Ep$epNum - $epTitle"

    $mp3Path = "$workDir\$epSlug.mp3"
    if (-not (Test-Path $mp3Path)) {
      $proc = Start-Process -FilePath $ffmpeg -ArgumentList "-i `"$($wav.FullName)`" -codec:a libmp3lame -b:a 128k -y `"$mp3Path`"" -Wait -PassThru -NoNewWindow
      if ($proc.ExitCode -ne 0) { Log "    ffmpeg error"; continue }
      Log "    Converted: $([math]::Round((Get-Item $mp3Path).Length/1MB,1)) MB"
    }

    $durationSec = 0
    $ffprobe = Join-Path (Split-Path $ffmpeg) "ffprobe.exe"
    if (Test-Path $ffprobe) {
      try { $durationSec = [int]([double](& $ffprobe -v quiet -show_entries format=duration -of "csv=p=0" "$mp3Path" 2>&1)) } catch {}
    }

    try {
      $mp3Bytes = [IO.File]::ReadAllBytes($mp3Path)
      Invoke-RestMethod -Uri "$SB_URL/storage/v1/object/podcasts/audio/$epSlug.mp3" -Method Post `
        -Headers @{ Authorization = "Bearer $SB_KEY"; "Content-Type" = "audio/mpeg" } `
        -Body $mp3Bytes | Out-Null
      $audioUrl = "$SB_URL/storage/v1/object/public/podcasts/audio/$epSlug.mp3"
      Log "    Uploaded: $audioUrl"
    } catch { Log "    Upload error: $_"; continue }

    $body = [ordered]@{
      slug = $epSlug; series_title = $seriesTitle; episode_number = $epNum
      episode_title = $epTitle; duration_sec = $durationSec
      audio_url = $audioUrl; artwork_url = $artworkUrl
      category = (GetCategory $seriesTitle)
    } | ConvertTo-Json

    try {
      Invoke-RestMethod -Uri "$SB_URL/rest/v1/podcasts" -Method Post `
        -Headers @{ apikey = $SB_KEY; Authorization = "Bearer $SB_KEY"; "Content-Type" = "application/json"; Prefer = "resolution=merge-duplicates" } `
        -Body $body | Out-Null
      Log "    Supabase OK"
      $results += [PSCustomObject]@{ Series = $seriesTitle; Ep = $epNum; Title = $epTitle }
    } catch { Log "    Supabase error: $_" }

    [GC]::Collect()
  }
}

Log ""
Log "DONE - Episodes: $($results.Count)"
$results | ForEach-Object { Log "  [$($_.Series)] Ep$($_.Ep) $($_.Title)" }


