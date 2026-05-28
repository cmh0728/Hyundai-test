#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

APP_HOST="${APP_HOST:-127.0.0.1}"
APP_PORT="${APP_PORT:-5173}"
INSTALL_DEPS="${INSTALL_DEPS:-auto}"
RUN_SCORING_TEST="${RUN_SCORING_TEST:-false}"
START_DEV_SERVER="${START_DEV_SERVER:-true}"

print_usage() {
  cat <<'USAGE'
HMAT practice app setup

Usage:
  ./setup.sh
  bash setup.sh

Optional environment variables:
  APP_HOST=127.0.0.1          Vite dev server host
  APP_PORT=5173               Vite dev server port
  INSTALL_DEPS=auto           auto | true | false
  RUN_SCORING_TEST=false      true | false
  START_DEV_SERVER=true       true | false

Examples:
  APP_PORT=3000 ./setup.sh
  RUN_SCORING_TEST=true ./setup.sh
  START_DEV_SERVER=false ./setup.sh
USAGE
}

require_command() {
  local command_name="$1"
  local install_hint="$2"

  if ! command -v "$command_name" >/dev/null 2>&1; then
    echo "Missing required command: $command_name"
    echo "$install_hint"
    exit 1
  fi
}

validate_boolean() {
  local name="$1"
  local value="$2"

  case "$value" in
    true | false) ;;
    *)
      echo "$name must be true or false. Current value: $value"
      exit 1
      ;;
  esac
}

validate_install_deps() {
  case "$INSTALL_DEPS" in
    auto | true | false) ;;
    *)
      echo "INSTALL_DEPS must be auto, true, or false. Current value: $INSTALL_DEPS"
      exit 1
      ;;
  esac
}

if [[ "${1:-}" == "-h" || "${1:-}" == "--help" ]]; then
  print_usage
  exit 0
fi

validate_install_deps
validate_boolean "RUN_SCORING_TEST" "$RUN_SCORING_TEST"
validate_boolean "START_DEV_SERVER" "$START_DEV_SERVER"

require_command "node" "Install Node.js 20.19+ or 22.12+ from https://nodejs.org/."
require_command "npm" "npm is bundled with Node.js. Reinstall Node.js if npm is missing."

if ! node -e 'const [major, minor, patch] = process.versions.node.split(".").map(Number); const ok = (major === 20 && (minor > 19 || (minor === 19 && patch >= 0))) || (major === 22 && (minor > 12 || (minor === 12 && patch >= 0))) || major > 22; process.exit(ok ? 0 : 1);'; then
  echo "Unsupported Node.js version: $(node --version)"
  echo "This project uses Vite 7, which requires Node.js 20.19+ or 22.12+."
  exit 1
fi

should_install=false
if [[ "$INSTALL_DEPS" == "true" ]]; then
  should_install=true
elif [[ "$INSTALL_DEPS" == "auto" && ! -d "node_modules" ]]; then
  should_install=true
fi

if [[ "$should_install" == "true" ]]; then
  if [[ -f "package-lock.json" ]]; then
    echo "Installing dependencies with npm ci..."
    npm ci
  else
    echo "Installing dependencies with npm install..."
    npm install
  fi
else
  echo "Skipping dependency install. Set INSTALL_DEPS=true to force reinstall."
fi

if [[ "$RUN_SCORING_TEST" == "true" ]]; then
  echo "Running scoring checks..."
  npm run test:scoring
fi

if [[ "$START_DEV_SERVER" == "false" ]]; then
  echo "Setup complete. Start later with: npm run dev -- --host $APP_HOST --port $APP_PORT --strictPort"
  exit 0
fi

echo "Starting dev server at http://$APP_HOST:$APP_PORT/"
exec npm run dev -- --host "$APP_HOST" --port "$APP_PORT" --strictPort
