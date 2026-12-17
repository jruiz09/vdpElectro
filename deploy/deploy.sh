#!/usr/bin/env bash
# Deploy de VDP Electrodomésticos. Se instala como /opt/deploy-vdp.sh
#
#   /opt/deploy-vdp.sh --dry-run   muestra qué cambiaría en la API, sin tocar nada
#   /opt/deploy-vdp.sh             hace el deploy
#
# Variable opcional: RAMA (por defecto main). Ver deploy/README.md.
set -euo pipefail

REPO_URL="https://github.com/jruiz09/vdpElectro.git"
REPO_DIR="/opt/repo"
RAMA="${RAMA:-main}"

if [[ -z "${DEPLOY_REPO_ACTUALIZADO:-}" ]]; then
  echo "==> Bajando $RAMA de $REPO_URL"
  if [[ ! -d "$REPO_DIR/.git" ]]; then
    git clone --branch "$RAMA" "$REPO_URL" "$REPO_DIR"
  else
    git -C "$REPO_DIR" fetch --quiet origin "$RAMA"
    git -C "$REPO_DIR" checkout --quiet "$RAMA"
    git -C "$REPO_DIR" reset --quiet --hard "origin/$RAMA"
  fi
  # El pull pudo cambiar este mismo script: se relanza la versión recién bajada
  DEPLOY_REPO_ACTUALIZADO=1 exec bash "$REPO_DIR/deploy/deploy.sh" "$@"
fi
exec bash "$REPO_DIR/deploy/run.sh" "$@"
