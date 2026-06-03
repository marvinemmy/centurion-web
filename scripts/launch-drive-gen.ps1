# launch-drive-gen.ps1
# Lance la génération de contenu Drive-only
# Recharge la clé API depuis .env.local et redémarre si crash

$envFile = Join-Path $PSScriptRoot "..\\.env.local"
if (Test-Path $envFile) {
    Get-Content $envFile | ForEach-Object {
        if ($_ -match '^ANTHROPIC_API_KEY=(.+)$') {
            $env:ANTHROPIC_API_KEY = $matches[1].Trim()
            Write-Host "✅ ANTHROPIC_API_KEY chargée"
        }
    }
}

if (-not $env:ANTHROPIC_API_KEY) {
    Write-Host "❌ ANTHROPIC_API_KEY manquante dans .env.local"
    exit 1
}

$script = Join-Path $PSScriptRoot "generate-drive-only.mjs"
$restarts = 0

while ($true) {
    Write-Host "`n🚀 Démarrage génération Drive-only (restart #$restarts)..."
    node $script
    $exit = $LASTEXITCODE
    if ($exit -eq 0) {
        Write-Host "✅ Génération terminée!"
        break
    }
    $restarts++
    Write-Host "⚠️  Crash (code $exit) — redémarrage dans 30s..."
    Start-Sleep -Seconds 30
}
