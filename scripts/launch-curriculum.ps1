# launch-curriculum.ps1
# Lance build-full-curriculum.mjs et le relance automatiquement si crash.
# Le checkpoint garantit la reprise exacte au point d'arrêt.

$scriptDir = "C:\Users\User\Desktop\centurion-next"
$envFile = "$scriptDir\.env.local"

Set-Location $scriptDir

# Charger ANTHROPIC_API_KEY depuis .env.local
if (Test-Path $envFile) {
    Get-Content $envFile | ForEach-Object {
        if ($_ -match '^ANTHROPIC_API_KEY=(.+)$') {
            $env:ANTHROPIC_API_KEY = $Matches[1].Trim()
            Write-Host "✅ Clé API Anthropic chargée depuis .env.local"
        }
    }
}

if (-not $env:ANTHROPIC_API_KEY) {
    Write-Host "⚠️  ANTHROPIC_API_KEY non trouvée — utilisation du token OAuth Claude Code"
}

$scriptPath = "scripts\build-full-curriculum.mjs"
$attempt = 0
$maxAttempts = 999

while ($attempt -lt $maxAttempts) {
    $attempt++
    Write-Host ""
    Write-Host "========================================"
    Write-Host " LANCEMENT #$attempt — $(Get-Date -Format 'HH:mm:ss')"
    Write-Host "========================================"

    node $scriptPath

    $exitCode = $LASTEXITCODE

    if ($exitCode -eq 0) {
        Write-Host ""
        Write-Host "✅ BUILD CURRICULUM TERMINÉ avec succès !"
        break
    }

    Write-Host ""
    Write-Host "⚠️  Arrêt inattendu (exit $exitCode). Reprise dans 30 secondes..."
    Write-Host "   Le checkpoint sauvegarde la progression — rien n'est perdu."
    Start-Sleep -Seconds 30
}
