param(
    [int]$IntervalMinutes = 30,
    [string]$TaskName = "AviaryAutonomousLoop"
)

$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $PSScriptRoot
$BatchPath = Join-Path $RepoRoot "run_aviary.bat"

if (-not (Test-Path $BatchPath)) {
    Write-Error "Could not find run_aviary.bat at $BatchPath"
}

$Action = New-ScheduledTaskAction -Execute "cmd.exe" -Argument "/c `"$BatchPath`" run-once" -WorkingDirectory $RepoRoot
$Trigger = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) -RepetitionInterval (New-TimeSpan -Minutes $IntervalMinutes)
$Settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries

Register-ScheduledTask -TaskName $TaskName -Action $Action -Trigger $Trigger -Settings $Settings -Description "Runs Aviary autonomous queue & inbox loop every $IntervalMinutes minutes (dry-run staging only)." -Force | Out-Null

Write-Host "Registered Windows Scheduled Task '$TaskName' (every $IntervalMinutes min)." -ForegroundColor Green
Write-Host "To test now:  Start-ScheduledTask -TaskName '$TaskName'"
Write-Host "To remove:    Unregister-ScheduledTask -TaskName '$TaskName' -Confirm:`$false"
