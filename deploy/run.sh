#!/usr/bin/env bash
# Deploy desde el repo ya actualizado en el servidor.
# No se llama directo: lo lanza /opt/deploy-vdp.sh (deploy/deploy.sh), que primero baja la rama.
#
#   run.sh [--dry-run]
set -euo pipefail

DEPLOY_DIR="$(cd "$(dirname "$0")" && pwd)"
# shellcheck source=/dev/null
source "$DEPLOY_DIR/config.sh"
REPO_DIR="$(cd "$DEPLOY_DIR/.." && pwd)"

DRY_RUN=0
[[ "${1:-}" == "--dry-run" ]] && DRY_RUN=1

paso() { echo; echo "==> $*"; }

for comando in git rsync npm node pm2 curl mysqldump; do
  command -v "$comando" >/dev/null || { echo "Falta '$comando' en el servidor"; exit 1; }
done
NODE_MAYOR="$(node -p 'process.versions.node.split(".")[0]')"
(( NODE_MAYOR >= NODE_MINIMO )) || { echo "Node $(node -v) es viejo: hace falta >= $NODE_MINIMO"; exit 1; }
for dir in "$API_DIR" "$WEB_BUILD" "$MOBILE_DIST"; do
  [[ -d "$dir" ]] || { echo "No existe $dir (revisá deploy/config.sh)"; exit 1; }
done
[[ -f "$API_DIR/.env" ]] || { echo "No existe $API_DIR/.env"; exit 1; }

git -C "$REPO_DIR" log --oneline -1

# Nunca se tocan: configuración, dependencias, logs ni la copia vieja de mobile dentro de la API
RSYNC_API=(rsync -a --itemize-changes
  --exclude=.git --exclude=node_modules --exclude='.env*'
  --exclude=/mobile --exclude='*.log')

if [[ "$DRY_RUN" == 1 ]]; then
  paso "Archivos de la API que cambiarían (no se aplica nada)"
  "${RSYNC_API[@]}" --dry-run "$REPO_DIR/api/" "$API_DIR/"
  paso "Migraciones SQL que se aplicarían (no se aplica nada)"
  ls -1 "$REPO_DIR"/api/sql/*.sql 2>/dev/null || echo "(ninguna)"
  echo
  echo "Si aparece algo que se cambió a mano en el servidor y no está en GitHub, subilo antes: se pisa."
  echo "Dry-run terminado. Para deployar: /opt/deploy-vdp.sh"
  exit 0
fi

FECHA="$(date +%Y%m%d-%H%M%S)"
paso "Backup en $BACKUPS/$FECHA"
mkdir -p "$BACKUPS/$FECHA"
tar -czf "$BACKUPS/$FECHA/api.tgz" -C "$API_DIR" --exclude=node_modules --exclude=mobile .
cp -a "$WEB_BUILD" "$BACKUPS/$FECHA/web-build"
cp -a "$MOBILE_DIST" "$BACKUPS/$FECHA/mobile-dist"
mysqldump --single-transaction --routines --triggers "$DB_NAME" | gzip > "$BACKUPS/$FECHA/$DB_NAME.sql.gz"
if mysql -N -e "SHOW DATABASES LIKE '$DB_ARCHIVO'" | grep -q .; then
  mysqldump --single-transaction "$DB_ARCHIVO" | gzip > "$BACKUPS/$FECHA/$DB_ARCHIVO.sql.gz"
fi
# Se conservan los últimos 5 backups
ls -1dt "$BACKUPS"/*/ | tail -n +6 | xargs -r rm -rf

# Las migraciones de api/sql/ se pueden correr varias veces (ver cada archivo)
paso "Migraciones SQL"
for sql in "$REPO_DIR"/api/sql/*.sql; do
  [[ -e "$sql" ]] || continue
  echo "$(basename "$sql")"
  mysql "$DB_NAME" < "$sql"
done

paso "Compilando web"
cd "$REPO_DIR/web"
npm ci --no-audit --no-fund
npm run build

paso "Compilando mobile"
cd "$REPO_DIR/mobile"
npm ci --no-audit --no-fund
npm run build

paso "Actualizando API"
"${RSYNC_API[@]}" "$REPO_DIR/api/" "$API_DIR/"
cd "$API_DIR"
npm install --omit=dev --no-audit --no-fund

paso "Publicando web y mobile"
rsync -a --delete "$REPO_DIR/web/build/" "$WEB_BUILD/"
rsync -a --delete "$REPO_DIR/mobile/dist/" "$MOBILE_DIST/"

paso "Reiniciando API (pm2: $PM2_API)"
pm2 restart "$PM2_API" --update-env
sleep 5

paso "Chequeo"
RESPUESTA="$(curl -s "$URL_CHEQUEO" || true)"
if [[ "$RESPUESTA" == *"$TEXTO_CHEQUEO"* ]]; then
  echo "OK: la API responde ($URL_CHEQUEO sin token -> \"$TEXTO_CHEQUEO\")"
else
  echo "ATENCIÓN: $URL_CHEQUEO respondió: $RESPUESTA"
  echo "Revisá: pm2 logs $PM2_API --lines 50"
  echo "Para volver atrás: $REPO_DIR/deploy/rollback.sh $FECHA"
  exit 1
fi

echo; echo "Deploy terminado ($(git -C "$REPO_DIR" log --oneline -1)). Backup: $BACKUPS/$FECHA"
