@echo off
setlocal enabledelayedexpansion
title Stop VDS Motion
echo ========================================
echo   VDS Motion - Stopping Local Servers...
echo ========================================
echo.
set FOUND=0
for %%P in (3001 3002 3000) do (
  for /f "tokens=5" %%A in ('netstat -ano ^| findstr /R /C:":%%P .*LISTENING"') do (
    if not "%%A"=="0" (
      echo [STOP] Killing PID %%A on port %%P...
      taskkill /F /T /PID %%A >nul 2>nul
      set FOUND=1
    )
  )
)
if "!FOUND!"=="0" echo [INFO] No VDS Motion server was running on ports 3001, 3002, or 3000.
if "!FOUND!"=="1" echo [OK] VDS Motion stopped cleanly.
echo.
pause
