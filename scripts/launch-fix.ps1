# launch-fix.ps1 — Répare les leçons tronquées/vides avec l'API Anthropic

$scriptDir = "C:\Users\User\Desktop\centurion-next"
$envFile = "$scriptDir\.env.local"

Set-Location $scriptDir

# Charger ANTHROPIC_API_KEY depuis .env.local
if (Test-Path $envFile) {
    Get-Content $envFile | ForEach-Object {
        if ($_ -match '^ANTHROPIC_API_KEY=(.+)$') {
            $env:ANTHROPIC_API_KEY = $Matches[1].Trim()
            Write-Host "✅ Clé API Anthropic chargée"
        }
    }
}

$attempt = 0
while ($true) {
    $attempt++
    Write-Host ""
    Write-Host "=== LANCEMENT FIX #$attempt — $(Get-Date -Format 'HH:mm:ss') ==="
    node scripts\fix-truncated.mjs
    $exitCode = $LASTEXITCODE
    if ($exitCode -eq 0) { Write-Host "✅ FIX TERMINÉ !"; break }
    Write-Host "⚠️  Reprise dans 30s..."
    Start-Sleep -Seconds 30
}
