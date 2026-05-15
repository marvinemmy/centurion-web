param(
  [string]$ffmpeg  = "C:\tools\ffmpeg\ffmpeg-master-latest-win64-gpl\bin\ffmpeg.exe",
  [string]$ffprobe = "C:\tools\ffmpeg\ffmpeg-master-latest-win64-gpl\bin\ffprobe.exe",
  [string]$workDir = "C:\podcast-migration"
)

$SB_URL = "https://vymqilweddwdsqqoyqaq.supabase.co"
$SB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"
$SB_HEADERS = @{ Authorization = "Bearer $SB_KEY"; apikey = $SB_KEY }
$logFile = "$workDir\finalize.log"

function Log($msg) {
  $ts = Get-Date -Format "HH:mm:ss"
  "$ts $msg" | Tee-Object -FilePath $logFile -Append
}

function GetCategory($title) {
  if ($title -match "funnel|conversion|sales|cashflow|clicks|ab.test|selling") { return "funnels" }
  if ($title -match "marketing|seo|serp|linkedin|inbox|email|social|content|repurpose|words|ugc|voice") { return "marketing" }
  if ($title -match "mindset|mindstate|calm|burn|values|manifestation|stress|psychology|eq|procrastin|survival|dark") { return "mindset" }
  if ($title -match "podcast|creator|ai.driven|bot|digital|execution|membership|teacher") { return "content" }
  return "business"
}

function Slugify($str) {
  $s = $str -replace "&#8211;", "-" -replace "&#8216;", "" -replace "&amp;", "and"
  $s = $s -replace "[^a-zA-Z0-9 \-]", ""
  $s = $s.Trim() -replace " +", " "
  return $s.ToLower() -replace " ", "-"
}

function GetDuration($mp3Path) {
  try {
    $probe = & $ffprobe -v error -show_entries format=duration -of csv=p=0 "$mp3Path" 2>$null
    return [int][Math]::Round([double]$probe)
  } catch { return $null }
}

function SBStorageExists($path) {
  $folder = Split-Path $path -Parent
  $name   = Split-Path $path -Leaf
  try {
    $body = "{`"prefix`":`"$folder/`",`"limit`":200}"
    $list = Invoke-RestMethod -Uri "$SB_URL/storage/v1/object/list/podcasts" `
      -Method POST -Headers ($SB_HEADERS + @{ "Content-Type" = "application/json" }) -Body $body
    return ($list | Where-Object { $_.name -eq $name }) -ne $null
  } catch { return $false }
}

function UploadToStorage($localPath, $storagePath, $mimeType) {
  $bytes = [IO.File]::ReadAllBytes($localPath)
  $uploadHeaders = $SB_HEADERS + @{
    "Content-Type" = $mimeType
    "x-upsert"     = "true"
  }
  try {
    Invoke-RestMethod -Uri "$SB_URL/storage/v1/object/podcasts/$storagePath" `
      -Method POST -Headers $uploadHeaders -Body $bytes | Out-Null
    return $true
  } catch {
    Log "  ERROR upload $storagePath`: $_"
    return $false
  }
}

function DBRowExists($slug) {
  try {
    $r = Invoke-RestMethod -Uri "$SB_URL/rest/v1/podcasts?slug=eq.$([Uri]::EscapeDataString($slug))&select=slug" `
      -Headers $SB_HEADERS
    return ($r.Count -gt 0)
  } catch { return $false }
}

function InsertDB($slug, $seriesTitle, $epNum, $epTitle, $audioUrl, $artworkUrl, $durationSec, $category) {
  $row = [ordered]@{
    slug           = $slug
    series_title   = $seriesTitle
    episode_number = $epNum
    episode_title  = $epTitle
    audio_url      = $audioUrl
    artwork_url    = $artworkUrl
    duration_sec   = $durationSec
    category       = $category
  }
  $json = $row | ConvertTo-Json -Compress
  try {
    Invoke-RestMethod -Uri "$SB_URL/rest/v1/podcasts" -Method POST `
      -Headers ($SB_HEADERS + @{ "Content-Type" = "application/json"; Prefer = "return=minimal" }) `
      -Body $json | Out-Null
    return $true
  } catch {
    Log "  DB ERROR $slug`: $_"
    return $false
  }
}

Add-Type -AssemblyName System.IO.Compression.FileSystem

Log "===== PODCAST FINALIZATION ====="

# Get list of all audio already in Supabase Storage
$audioInStorage = @{}
$audioList = Invoke-RestMethod -Uri "$SB_URL/storage/v1/object/list/podcasts" `
  -Method POST -Headers ($SB_HEADERS + @{ "Content-Type" = "application/json" }) `
  -Body '{"prefix":"audio/","limit":500}'
foreach ($f in $audioList) { $audioInStorage[$f.name] = $true }
Log "Audio files already in storage: $($audioInStorage.Count)"

# Get list of artworks already in storage
$artInStorage = @{}
$artList = Invoke-RestMethod -Uri "$SB_URL/storage/v1/object/list/podcasts" `
  -Method POST -Headers ($SB_HEADERS + @{ "Content-Type" = "application/json" }) `
  -Body '{"prefix":"artwork/","limit":500}'
foreach ($f in $artList) { $artInStorage[$f.name] = $true }
Log "Artwork files already in storage: $($artInStorage.Count)"

$totalInserted = 0
$totalSkipped  = 0
$totalErrors   = 0
$seriesCount   = 0

$zips = Get-ChildItem $workDir -Filter "*.zip" | Sort-Object Name

foreach ($zipFile in $zips) {
  $seriesSlug = $zipFile.BaseName
  Log ""
  Log "=== $seriesSlug ==="

  # Open ZIP
  try {
    $zip = [IO.Compression.ZipFile]::OpenRead($zipFile.FullName)
  } catch {
    Log "  ERROR opening zip: $_"
    continue
  }

  # Find series title from folder name inside ZIP
  $folderEntry = $zip.Entries | Where-Object { $_.FullName -notlike "*MACOSX*" -and $_.FullName -match "/$" } | Select-Object -First 1
  $seriesTitle = if ($folderEntry) {
    ($folderEntry.FullName -replace "/$", "" -replace " - Podcast$", "" -replace " - Audio$", "").Trim()
  } else { $seriesSlug -replace "-", " " -replace "audio---", "" }

  # Find artwork entry
  $artEntry = $zip.Entries | Where-Object {
    ($_.Name -match "^(Artwork|Art)\.(png|jpg|jpeg)$") -and $_.FullName -notlike "*MACOSX*"
  } | Select-Object -First 1

  # Upload artwork if not already in storage
  $artworkUrl = $null
  if ($artEntry) {
    $artExt  = $artEntry.Name.Split(".")[-1].ToLower()
    $artKey  = "$seriesSlug.$artExt"
    $artMime = if ($artExt -eq "png") { "image/png" } else { "image/jpeg" }

    if (-not $artInStorage[$artKey]) {
      $artLocal = "$workDir\artwork_$seriesSlug.$artExt"
      try {
        $stream    = $artEntry.Open()
        $fileBytes = New-Object byte[] $artEntry.Length
        $stream.Read($fileBytes, 0, $fileBytes.Length) | Out-Null
        $stream.Dispose()
        [IO.File]::WriteAllBytes($artLocal, $fileBytes)

        $uploadHeaders = $SB_HEADERS + @{ "Content-Type" = $artMime; "x-upsert" = "true" }
        Invoke-RestMethod -Uri "$SB_URL/storage/v1/object/podcasts/artwork/$artKey" `
          -Method POST -Headers $uploadHeaders -Body $fileBytes | Out-Null
        $artInStorage[$artKey] = $true
        Log "  Artwork uploaded: $artKey"
        Remove-Item $artLocal -Force -ErrorAction SilentlyContinue
      } catch { Log "  ERROR artwork upload: $_" }
    } else {
      Log "  Artwork already in storage"
    }
    $artworkUrl = "$SB_URL/storage/v1/object/public/podcasts/artwork/$artKey"
  }

  # Find WAV episodes in ZIP
  $wavEntries = $zip.Entries | Where-Object {
    $_.Name -like "*.wav" -and $_.FullName -notlike "*MACOSX*"
  } | Sort-Object Name

  if ($wavEntries.Count -eq 0) {
    Log "  No WAV files - skipping audio"
    $zip.Dispose()
    continue
  }

  $category = GetCategory $seriesTitle
  $epIdx = 0

  foreach ($wavEntry in $wavEntries) {
    $epIdx++

    # Extract episode number and title from filename
    $wavName = $wavEntry.Name -replace "\.wav$", ""
    $epNum = $epIdx
    if ($wavName -match "^Ep[.\s]*(\d+)") { $epNum = [int]$matches[1] }
    $epTitle = $wavName -replace "^Ep[.\s]*\d+\s*[-:]\s*", "" -replace "  +", " "

    $epSlug  = "${seriesSlug}-ep${epNum}"
    $mp3Name = "${seriesSlug}-ep${epNum}.mp3"
    $mp3Path = "$workDir\$mp3Name"

    Log "  Ep$epNum`: $epTitle"

    # Convert WAV -> MP3 if not already done
    if (-not (Test-Path $mp3Path)) {
      Log "  Extracting WAV..."
      $safeName = $wavEntry.Name -replace "[^\w\s\-.]", "_"
      $wavPath  = "$workDir\tmp_${seriesSlug}_ep${epNum}.wav"
      try {
        $stream    = $wavEntry.Open()
        $wavBytes  = New-Object byte[] $wavEntry.Length
        $read      = 0
        $total     = $wavEntry.Length
        while ($read -lt $total) {
          $chunk  = $stream.Read($wavBytes, $read, [Math]::Min(65536, $total - $read))
          if ($chunk -le 0) { break }
          $read += $chunk
        }
        $stream.Dispose()
        [IO.File]::WriteAllBytes($wavPath, $wavBytes)

        Log "  Converting to MP3..."
        & $ffmpeg -i "$wavPath" -codec:a libmp3lame -b:a 128k -y "$mp3Path" 2>$null
        Remove-Item $wavPath -Force -ErrorAction SilentlyContinue
        $sz = [Math]::Round((Get-Item $mp3Path).Length / 1MB, 1)
        Log "  MP3 ready: $sz MB"
      } catch {
        Log "  ERROR converting: $_"
        continue
      }
    }

    # Upload MP3 if not in storage
    $audioKey = "$seriesSlug-ep${epNum}.mp3"
    if (-not $audioInStorage[$audioKey]) {
      Log "  Uploading audio..."
      $mp3Bytes = [IO.File]::ReadAllBytes($mp3Path)
      $uploadHeaders = $SB_HEADERS + @{ "Content-Type" = "audio/mpeg"; "x-upsert" = "true" }
      try {
        Invoke-RestMethod -Uri "$SB_URL/storage/v1/object/podcasts/audio/$audioKey" `
          -Method POST -Headers $uploadHeaders -Body $mp3Bytes | Out-Null
        $audioInStorage[$audioKey] = $true
        $sz = [Math]::Round($mp3Bytes.Length / 1MB, 1)
        Log "  Audio uploaded: $sz MB"
      } catch {
        Log "  ERROR audio upload: $_"
        continue
      }
    }

    # Insert DB row if not already there
    if (DBRowExists $epSlug) {
      Log "  DB row already exists - skipping"
      $totalSkipped++
      continue
    }

    $durSec  = GetDuration $mp3Path
    $audioUrl = "$SB_URL/storage/v1/object/public/podcasts/audio/$audioKey"

    $ok = InsertDB $epSlug $seriesTitle $epNum $epTitle $audioUrl $artworkUrl $durSec $category
    if ($ok) {
      Log "  DB inserted: $epSlug ($durSec sec)"
      $totalInserted++
    } else {
      $totalErrors++
    }
  }

  $zip.Dispose()
  $seriesCount++
}

Log ""
Log "===== DONE ====="
Log "Series processed: $seriesCount"
Log "Episodes inserted: $totalInserted"
Log "Episodes skipped (already exist): $totalSkipped"
Log "Errors: $totalErrors"
