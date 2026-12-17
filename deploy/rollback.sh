#!/usr/bin/env bash
# Vuelve al estado de un backup hecho por run.sh.
#   /opt/repo/deploy/rollback.sh            lista los backups
#   /opt/repo/deploy/rollback.sh <fecha>    restaura ese backup (código, no la base)
set -euo pipefail

DEPLOY_DIR="$(cd "$(dirname "$0")" && pwd)"
# shellcheck source=/dev/null
source "$DEPLOY_DIR/config.sh"

if [[ -z "${1:-}" ]]; then
  echo "Backups disponibles:"; ls -1t "$BACKUPS"
  exit 0
fi

ORIGEN="$BACKUPS/$1"
[[ -d "$ORIGEN" ]] || { echo "No existe $ORIGEN"; exit 1; }

echo "Restaurando $ORIGEN"
tar -xzf "$ORIGEN/api.tgz" -C "$API_DIR"
rsync -a --delete "$ORIGEN/web-build/" "$WEB_BUILD/"
rsync -a --delete "$ORIGEN/mobile-dist/" "$MOBILE_DIST/"
cd "$API_DIR" && npm install --omit=dev --no-audit --no-fund
pm2 restart "$PM2_API" --update-env
echo "Listo. La base no se restauró; el dump está en $ORIGEN/$DB_NAME.sql.gz"
