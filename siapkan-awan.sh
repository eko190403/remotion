#!/usr/bin/env bash
# SIAPKAN-AWAN.SH — memasang alat render di sesi Claude Code cloud (Linux). Dijalankan otomatis oleh hook SessionStart
# (.claude/settings.json) hanya bila CLAUDE_CODE_REMOTE=true. Aman dijalankan berulang.
set -u
[ "${CLAUDE_CODE_REMOTE:-}" = "true" ] || [ "${1:-}" = "--paksa" ] || exit 0
AKAR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TES="$AKAR/pustaka/tes"
log() { echo "[siapkan-awan] $*"; }

# 1) ffmpeg + font (semua skrip memanggil "ffmpeg" dari PATH)
if ! command -v ffmpeg >/dev/null 2>&1; then
  log "pasang ffmpeg + font"
  S=""; [ "$(id -u)" != "0" ] && sudo -n true 2>/dev/null && S=sudo
  $S apt-get update -qq >/dev/null 2>&1; $S apt-get install -y -qq ffmpeg fonts-liberation fonts-dejavu-core >/dev/null 2>&1 || log "apt gagal, pakai ffmpeg-static"
fi

# 2) paket node (playwright, ffmpeg-static)
if [ ! -d "$TES/node_modules/playwright" ]; then
  log "npm install"; (cd "$TES" && npm install --no-audit --no-fund --loglevel=error)
fi
if ! command -v ffmpeg >/dev/null 2>&1 && [ -x "$TES/node_modules/ffmpeg-static/ffmpeg" ]; then
  mkdir -p "$HOME/.local/bin"; ln -sf "$TES/node_modules/ffmpeg-static/ffmpeg" "$HOME/.local/bin/ffmpeg"
fi

# 3) Chromium untuk playwright (cadangan: Chromium sistem)
if ! (cd "$TES" && node -e "require('fs').accessSync(require('playwright').chromium.executablePath())" 2>/dev/null); then
  log "unduh Chromium playwright"
  (cd "$TES" && npx playwright install --with-deps chromium >/dev/null 2>&1) || (cd "$TES" && npx playwright install chromium >/dev/null 2>&1) || log "unduh Chromium gagal"
fi
CHROME_SISTEM=""
if ! (cd "$TES" && node -e "require('fs').accessSync(require('playwright').chromium.executablePath())" 2>/dev/null); then
  CHROME_SISTEM="$(command -v chromium || command -v chromium-browser || command -v google-chrome || true)"
  [ -n "$CHROME_SISTEM" ] && log "pakai Chromium sistem: $CHROME_SISTEM" || log "PERINGATAN: Chromium tidak ada, render belum bisa"
fi

# 4) variabel lingkungan untuk semua perintah Bash di sesi ini
TULIS="${CLAUDE_ENV_FILE:-$HOME/.bashrc}"
{
  echo "export NODE_OPTIONS=\"--require $TES/awan-gl.js\""
  echo "export PATH=\"\$HOME/.local/bin:\$PATH\""
  [ -n "$CHROME_SISTEM" ] && echo "export PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=\"$CHROME_SISTEM\""
} >> "$TULIS"
log "siap (ffmpeg: $(command -v ffmpeg || echo '-'), inti CPU: $(nproc))"
exit 0
