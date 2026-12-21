#!/usr/bin/env bash
set -euo pipefail
export XDG_DATA_HOME="$(mktemp -d)"
export LIBGL_ALWAYS_SOFTWARE=1 WEBKIT_DISABLE_COMPOSITING_MODE=1
# O teste roda como root em um contêiner descartável, sem iniciar serviços de rede.
export WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS=1
jesus-lyrics &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
timeout 40 xdotool search --sync --onlyvisible --name 'Jesus Lyrics'
sleep 3
kill -0 "$pid"
db="$XDG_DATA_HOME/app.jesuslyrics.desktop/library.sqlite3"
test -f "$db"
test "$(sqlite3 "$db" 'PRAGMA integrity_check')" = ok
test "$(sqlite3 "$db" 'SELECT COUNT(*) FROM _sqlx_migrations WHERE success')" -ge 3
echo "Janela aberta, banco íntegro e migrações aplicadas."
