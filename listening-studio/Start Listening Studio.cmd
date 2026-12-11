@echo off
setlocal
cd /d "%~dp0"
powershell.exe -NoProfile -Command "try { $response = Invoke-WebRequest -UseBasicParsing -TimeoutSec 2 'http://127.0.0.1:5173/'; if ($response.Content -match '<title>Listening Studio') { exit 0 } } catch {}; exit 1"
if not errorlevel 1 (
    start "" "http://127.0.0.1:5173/"
    exit /b 0
)
if not exist "node_modules\.bin\vite.cmd" (
    call npm.cmd ci
    if errorlevel 1 (
        pause
        exit /b 1
    )
)
call npm.cmd run dev -- --open --strictPort
if errorlevel 1 (
    pause
)
