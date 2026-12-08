@echo off
chcp 65001 >nul
echo ==========================================
echo   Khai Pao - Chinese App Launcher
echo ==========================================

where node >nul 2>nul
if %errorlevel% neq 0 (
  echo Node.js is not installed. Please install Node.js v22 from https://nodejs.org/
  pause
  exit /b 1
)

if not exist ".env" (
  if exist ".env.example" (
    copy ".env.example" ".env" >nul
    echo Created .env from .env.example. Optional: add your GEMINI_API_KEY inside .env.
  )
)

if not exist "node_modules" (
  echo Installing dependencies - first run only...
  call npm install --omit=dev
)

if not exist "dist" (
  echo Building app...
  call npm run build
)

set NODE_ENV=production
if "%PORT%"=="" set PORT=3000

echo Starting server at http://localhost:%PORT% ...
start "" "http://localhost:%PORT%"
node server.ts
pause
