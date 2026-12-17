# VDP Electrodomésticos. Lo leen deploy/run.sh y deploy/rollback.sh.
REPO_URL="https://github.com/jruiz09/vdpElectro.git"
REPO_DIR="/opt/repo"
API_DIR="/opt/produccion/api_prod"
WEB_BUILD="/opt/produccion/vdpelectrodomesticos_prod/build"
MOBILE_DIST="/opt/produccion/mobile/dist"
PM2_API="index_prod"
BACKUPS="/opt/backups"
DB_NAME="vdpelectrodomesticos_prod"
DB_ARCHIVO="vdpelectrodomesticos_archivo"
# Ruta protegida: sin token, la API responde {"msq":"token no valido"}
URL_CHEQUEO="https://vdpelectro.com.ar/api/api/usuarios/perfil"
TEXTO_CHEQUEO="token no valido"
# Vite 7 (mobile) pide Node >= 20.19
NODE_MINIMO=20
