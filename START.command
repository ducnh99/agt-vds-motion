#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"

echo "========================================"
echo "  VDS Motion - Starting Local Studio..."
echo "========================================"
echo ""

if ! command -v npm >/dev/null 2>&1; then
  echo "[ERROR] Node.js / npm is not installed or not in PATH."
  echo "Please ask your AI Agent to read SETUP.md and install the environment first."
  read -r -p "Press Enter to close..."
  exit 1
fi

if [ ! -d "studio/node_modules" ]; then
  echo "[INFO] Installing VDS Motion Studio dependencies (first-time setup)..."
  npm run studio:install
fi

echo "[INFO] Launching VDS Motion at http://localhost:3001 ..."
echo "[INFO] Keep this window open while using VDS Motion. Press Ctrl+C to stop."
echo ""
npm start
