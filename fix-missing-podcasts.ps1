
$SB_URL = "https://vymqilweddwdsqqoyqaq.supabase.co"
$SB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"
$SB_HEADERS = @{ Authorization = "Bearer $SB_KEY"; apikey = $SB_KEY }
$ffprobe = "C:\tools\ffmpeg\ffmpeg-master-latest-win64-gpl\bin\ffprobe.exe"
$workDir = "C:\podcast-migration"

function GetCategory($title) {
  if ($title -match "funnel|conversion|sales|cashflow|clicks|ab.test") { return "funnels" }
  if ($title -match "marketing|seo|serp|linkedin|inbox|email|social|content|repurpose|words|ugc") { return "marketing" }
  if ($title -match "mindset|mindstate|calm|burn|values|manifestation|stress|psychology|eq|procrastin|survival|dark") { return "mindset" }
  if ($title -match "podcast|creator|ai.driven|bot|digital|execution|membership") { return "content" }
  return "business"
}

function FixEncoding($str) {
  # Re-interpret Windows-1252 chars as UTF-8 bytes to fix macOS ZIP encoding
  try {
    $bytes = [Text.Encoding]::GetEncoding(1252).GetBytes($str)
    $fixed = [Text.Encoding]::UTF8.GetString($bytes)
    # Remove any remaining C1 control characters (U+0080-U+009F)
    $fixed = [regex]::Replace($fixed, "[\x80-\x9F]", "")
    return $fixed
  } catch {
    # Fallback: just remove non-ASCII-printable chars
    return [regex]::Replace($str, "[^\x20-\x7E -￿]", "")
  }
}

function GetDuration($mp3Path) {
  try {
    $probe = & $ffprobe -v error -show_entries format=duration -of csv=p=0 "$mp3Path" 2>$null
    return [int][Math]::Round([double]$probe)
  } catch { return $null }
}

function DBRowExists($slug) {
  try {
    $enc = [Uri]::EscapeDataString($slug)
    $r = Invoke-RestMethod -Uri "$SB_URL/rest/v1/podcasts?slug=eq.$enc&select=slug" -Headers $SB_HEADERS
    return ($r.Count -gt 0)
  } catch { return $false }
}

Add-Type -AssemblyName System.IO.Compression.FileSystem

# Missing slugs
$missing = @(
  "answer-engine-authority-ep4",
  "bot-savvy-business-ep1","bot-savvy-business-ep2",
  "burn-bright-dont-burn-out-ep1","burn-bright-dont-burn-out-ep2","burn-bright-dont-burn-out-ep3","burn-bright-dont-burn-out-ep4","burn-bright-dont-burn-out-ep5",
  "dark-psychology-decoded-ep1",
  "dark-psychology-decoded---podcast-1-ep1",
  "dark-psychology-decoded---podcast-2-ep1",
  "from-clicks-to-cashflow-ep3",
  "inbox-influence-ep2","inbox-influence-ep3",
  "linkedin-leads-lab-ep2",
  "s-flow-ep4",
  "the-ab-test-starter-ep1",
  "the-digital-fortress-ep1",
  "the-eq-growth-engine-ep3","the-eq-growth-engine-ep4",
  "the-podcasters-playbook-ep1","the-podcasters-playbook-ep2","the-podcasters-playbook-ep3","the-podcasters-playbook-ep4","the-podcasters-playbook-ep5",
  "the-survival-signal-ep1","the-survival-signal-ep2","the-survival-signal-ep4"
)

$inserted = 0
$errors   = 0

foreach ($slug in $missing) {
  Write-Host "=== $slug ==="

  if (DBRowExists $slug) {
    Write-Host "  Already exists - skipping"
    continue
  }

  # Parse slug into series slug + ep number
  if ($slug -match "^(.+)-ep(\d+)$") {
    $seriesSlug = $matches[1]
    $epNum      = [int]$matches[2]
  } else {
    Write-Host "  Cannot parse slug"
    $errors++
    continue
  }

  $zipPath = "$workDir\$seriesSlug.zip"
  $mp3Path = "$workDir\$slug.mp3"

  if (-not (Test-Path $zipPath)) {
    Write-Host "  ZIP not found: $zipPath"
    $errors++
    continue
  }
  if (-not (Test-Path $mp3Path)) {
    Write-Host "  MP3 not found: $mp3Path"
    $errors++
    continue
  }

  # Open ZIP to get title and artwork
  $zip = [IO.Compression.ZipFile]::OpenRead($zipPath)

  # Get series title from folder name
  $folderEntry = $zip.Entries | Where-Object { $_.FullName -notlike "*MACOSX*" -and $_.FullName -match "/$" } | Select-Object -First 1
  $seriesTitle = if ($folderEntry) {
    (FixEncoding ($folderEntry.FullName -replace "/$", "" -replace " - Podcast$", "" -replace " - Audio$", "")).Trim()
  } else { $seriesSlug -replace "-", " " }

  # Find WAV for this episode number
  $wavEntries = $zip.Entries | Where-Object { $_.Name -like "*.wav" -and $_.FullName -notlike "*MACOSX*" } | Sort-Object Name
  $wavEntry = $null
  $epIdx = 0
  foreach ($w in $wavEntries) {
    $epIdx++
    $wNum = $epIdx
    if ($w.Name -match "^Ep[.\s]*(\d+)") { $wNum = [int]$matches[1] }
    if ($wNum -eq $epNum) { $wavEntry = $w; break }
  }

  if (-not $wavEntry) {
    Write-Host "  WAV entry not found for ep$epNum"
    $zip.Dispose()
    $errors++
    continue
  }

  # Fix encoding of episode title
  $rawTitle = $wavEntry.Name -replace "\.wav$", "" -replace "^Ep[.\s]*\d+\s*[-:]\s*", ""
  $epTitle  = FixEncoding $rawTitle

  # Get artwork URL
  $artEntry = $zip.Entries | Where-Object { ($_.Name -match "^(Artwork|Art)\.(png|jpg)$") -and $_.FullName -notlike "*MACOSX*" } | Select-Object -First 1
  $artExt   = if ($artEntry) { $artEntry.Name.Split(".")[-1].ToLower() } else { "png" }
  $artworkUrl = "$SB_URL/storage/v1/object/public/podcasts/artwork/$seriesSlug.$artExt"

  $zip.Dispose()

  $audioUrl  = "$SB_URL/storage/v1/object/public/podcasts/audio/$slug.mp3"
  $durSec    = GetDuration $mp3Path
  $category  = GetCategory $seriesTitle

  Write-Host "  Series: $seriesTitle | Ep${epNum}: $epTitle | Duration: $durSec sec"

  # Build JSON manually to avoid encoding issues
  $titleJson    = $epTitle   -replace '\\', '\\' -replace '"', '\"'
  $seriesJson   = $seriesTitle -replace '\\', '\\' -replace '"', '\"'
  $audioJson    = $audioUrl  -replace '\\', '\\'
  $artworkJson  = $artworkUrl -replace '\\', '\\'
  $categoryJson = $category

  $json = "{`"slug`":`"$slug`",`"series_title`":`"$seriesJson`",`"episode_number`":$epNum,`"episode_title`":`"$titleJson`",`"audio_url`":`"$audioJson`",`"artwork_url`":`"$artworkJson`",`"duration_sec`":$durSec,`"category`":`"$categoryJson`"}"

  try {
    Invoke-RestMethod -Uri "$SB_URL/rest/v1/podcasts" -Method POST `
      -Headers ($SB_HEADERS + @{ "Content-Type" = "application/json"; Prefer = "return=minimal" }) `
      -Body ([Text.Encoding]::UTF8.GetBytes($json)) -ErrorAction Stop | Out-Null
    Write-Host "  INSERTED OK"
    $inserted++
  } catch {
    Write-Host "  ERROR: $_"
    $errors++
  }
}

Write-Host ""
Write-Host "Done. Inserted: $inserted | Errors: $errors"
