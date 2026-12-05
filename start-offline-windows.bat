@echo off
chcp 65001 >nul
cd /d "%~dp0"
title SMART DETECTIVE - Standalone Offline Server
echo ==================================================
echo   SMART DETECTIVE - Offline Mode (Windows)
echo ==================================================
echo.

where npm >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js / npm is not installed or not in PATH.
  echo Please install Node.js LTS from https://nodejs.org/ and try again.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [1/3] Installing dependencies with npm...
  call npm install
  if errorlevel 1 (
    echo.
    echo [ERROR] npm install failed. Please check the error message above.
    pause
    exit /b 1
  )
) else (
  echo [1/3] Dependencies already installed.
)

if not exist "dist\index.html" (
  echo [2/3] Building standalone offline PWA bundle...
  call npm run build
  if errorlevel 1 (
    echo.
    echo [ERROR] Build failed. Please check the error message above.
    pause
    exit /b 1
  )
) else (
  echo [2/3] Standalone bundle already built.
)

echo [3/3] Starting local game server on http://localhost:4173
echo Keep this window open while playing or installing the PWA.
start "" http://localhost:4173
call npm run preview
if errorlevel 1 (
  echo.
  echo [ERROR] Preview server failed to start.
  pause
  exit /b 1
)
pause
