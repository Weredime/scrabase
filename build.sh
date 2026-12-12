#!/usr/bin/env bash
# Reproducible static build of the Scrabase web app for https://scrabase.weredime.dev
# Output: ./dist (index.html SPA shell + _app/ hashed assets + static files)
#
# SvelteKit 2 / Vite 8 need Node ^20.19 or >=22.12. If the `node` on PATH is
# older (or missing), a pinned LTS binary is downloaded into ./.node (or
# $NODE_DIR) and used for this build only. Set FORCE_PINNED_NODE=1 to always
# use the pinned binary.
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$HERE"

NODE_VERSION="${NODE_VERSION:-26.13.1}"
NODE_DIR="${NODE_DIR:-$HERE/.node}"

node_ok() {
  command -v node >/dev/null 2>&1 || return 1
  node -e '
    const [a, b] = process.versions.node.split(".").map(Number);
    process.exit((a === 20 && b >= 19) || (a === 22 && b >= 12) || a >= 23 ? 0 : 1);
  '
}

if [ "${FORCE_PINNED_NODE:-0}" = 1 ] || ! node_ok; then
  case "$(uname -s)" in
    Darwin) os=darwin ;;
    Linux) os=linux ;;
    *) echo "unsupported OS: $(uname -s)" >&2; exit 1 ;;
  esac
  case "$(uname -m)" in
    x86_64|amd64) arch=x64 ;;
    arm64|aarch64) arch=arm64 ;;
    *) echo "unsupported arch: $(uname -m)" >&2; exit 1 ;;
  esac
  dist="node-v${NODE_VERSION}-${os}-${arch}"
  if [ ! -x "$NODE_DIR/$dist/bin/node" ]; then
    echo "==> downloading Node ${NODE_VERSION} (${os}-${arch}) into $NODE_DIR"
    mkdir -p "$NODE_DIR"
    curl -fsSL "https://nodejs.org/dist/v${NODE_VERSION}/${dist}.tar.gz" | tar xz -C "$NODE_DIR"
  fi
  export PATH="$NODE_DIR/$dist/bin:$PATH"
fi

echo "==> using node $(node -v), npm $(npm -v)"

# Reinstall only when needed: npm ci deletes node_modules, which breaks a dev
# server running from it (and replaces a pnpm install).
if [ ! -d node_modules/@sveltejs/kit ] || [ package-lock.json -nt node_modules ]; then
  echo "==> npm ci (versions pinned by package-lock.json)"
  npm ci --no-audit --no-fund
else
  echo "==> node_modules is up to date; skipping npm ci"
fi

echo "==> svelte-check"
npm run check

echo "==> vite build"
rm -rf dist .svelte-kit/output
npm run build

# ---- sanity checks --------------------------------------------------------
fail() { echo "build check failed: $*" >&2; exit 1; }

[ -f dist/index.html ] || fail "dist/index.html missing"
[ -d dist/_app/immutable ] || fail "dist/_app/immutable missing"
ls dist/_app/immutable/entry/*.js >/dev/null 2>&1 || fail "no entry chunks in dist/_app/immutable/entry"
# The app is served at the root: the shell must load its code from /_app/,
# never from the old /app/ prefix.
grep -q '"/_app/immutable/' dist/index.html || fail "index.html doesn't load /_app/immutable/"
if grep -rqE "[\"'(]/app/" dist/index.html dist/_app; then fail "build still references the old /app/ prefix"; fi
grep -rq '"/v1' dist/_app || grep -rq '`/v1' dist/_app || fail "/v1 API base not found in the bundle"
if grep -rqE 'https?://(localhost|127\.0\.0\.1)' dist; then fail "dist references localhost"; fi

echo "==> done: $(find dist -type f | wc -l | tr -d ' ') files in $HERE/dist"
