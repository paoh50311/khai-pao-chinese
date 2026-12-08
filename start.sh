#!/usr/bin/env bash
set -euo pipefail

echo "=========================================="
echo "  Khai Pao · တရုတ်စကား Launcher"
echo "=========================================="

if ! command -v node >/dev/null 2>&1; then
  echo "Error: Node.js is required (v20 or v22 recommended)."
  echo "Download from https://nodejs.org/"
  exit 1
fi

if [ ! -f .env ] && [ -f .env.example ]; then
  cp .env.example .env
  echo "Created .env from .env.example (optional: add GEMINI_API_KEY for AI Tutor & TTS)."
fi

if [ ! -d node_modules ]; then
  echo "Installing dependencies (first run only)..."
  npm install --omit=dev
fi

if [ ! -d dist ]; then
  echo "Building frontend..."
  npm run build
fi

export NODE_ENV=production
export PORT="${PORT:-3000}"

echo "Opening http://localhost:${PORT} ..."
if command -v open >/dev/null 2>&1; then
  (sleep 1 && open "http://localhost:${PORT}") &
elif command -v xdg-open >/dev/null 2>&1; then
  (sleep 1 && xdg-open "http://localhost:${PORT}") &
fi

node server.ts
