@echo off
title SMART DETECTIVE - Standalone Offline Server
echo ==================================================
echo   SMART DETECTIVE - المحقق الذكي (Offline Mode)
echo ==================================================
echo.

if not exist "node_modules" (
  echo [1/3] Installing local packages...
  call npm install
)

if not exist "dist\index.html" (
  echo [2/3] Building standalone offline bundle...
  call npm run build
)

echo [3/3] Starting local game server on http://localhost:4173
echo Keep this window open while playing or installing the PWA.
start "" http://localhost:4173
call npm run preview
pause
