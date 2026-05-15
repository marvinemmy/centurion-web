$token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o"
$url = "https://vymqilweddwdsqqoyqaq.supabase.co/functions/v1/migrate-rbc-course"
$headers = @{ "Authorization" = "Bearer $token"; "Content-Type" = "application/json" }

$page = 1
$totalDone = 0
$emptyStreak = 0
$call = 0
$logFile = "C:\Users\User\Desktop\Centurion\migration_run.log"

Add-Content $logFile "=== MIGRATION START $(Get-Date) ==="

while ($emptyStreak -lt 20 -and $totalDone -lt 982) {
    $call++
    $body = "{`"page`":$page,`"batch_size`":5}"
    try {
        $r = Invoke-RestMethod -Uri $url -Method POST -Headers $headers -Body $body -TimeoutSec 120
        $migrated = [int]($r.migrated)
        $totalDone += $migrated
        $line = "$(Get-Date -Format HH:mm:ss) [Call $call] Page=$page migrated=$migrated total=$totalDone/982"
        Write-Host $line
        Add-Content $logFile $line
        if ($migrated -eq 0) {
            $emptyStreak++
            $page++
        } else {
            $emptyStreak = 0
        }
    } catch {
        $err = "$(Get-Date -Format HH:mm:ss) [Call $call] ERROR: $_"
        Write-Host $err
        Add-Content $logFile $err
        Start-Sleep -Seconds 10
    }
    Start-Sleep -Seconds 5
}

$final = "=== MIGRATION DONE $(Get-Date) — Total: $totalDone courses created ==="
Write-Host $final
Add-Content $logFile $final
