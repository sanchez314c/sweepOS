#!/bin/bash
set -e
cd "$(dirname "$0")"

if ! command -v node &>/dev/null; then
  echo "Error: Node.js not found. Install Node.js 22+ first."
  exit 1
fi

if [ ! -d "node_modules" ]; then
  echo "Installing dependencies..."
  npm ci
fi

exec npx electron-vite dev
