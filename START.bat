@echo off
title VDS Motion
cd /d "%~dp0"
echo ========================================
echo   VDS Motion - Starting Local Studio...
echo ========================================
echo.
where npm >nul 2>nul
if errorlevel 1 goto NO_NPM
if exist "studio\node_modules" goto RUN_APP
echo [INFO] Installing VDS Motion Studio dependencies...
call npm run studio:install
if errorlevel 1 goto INSTALL_ERR
:RUN_APP
echo [INFO] Launching VDS Motion at http://localhost:3001 ...
echo [INFO] Keep this window open while using VDS Motion. Press Ctrl+C to stop.
echo.
call npm start
goto END
:NO_NPM
echo [ERROR] Node.js / npm is not installed or not in PATH.
echo Please ask your AI Agent to read SETUP.md and install the environment first.
goto END
:INSTALL_ERR
echo [ERROR] Failed to install studio dependencies.
:END
echo.
pause
