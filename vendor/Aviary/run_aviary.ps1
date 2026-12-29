$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $ScriptDir

$PythonExe = Join-Path $ScriptDir ".venv\Scripts\python.exe"

if (-not (Test-Path $PythonExe)) {
    Write-Host "Python virtual environment not found in .venv!" -ForegroundColor Red
    exit 1
}

& $PythonExe aviary_engine.py $args
