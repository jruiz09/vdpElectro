# Deploy

El servidor baja `main` de GitHub a `/opt/repo`, compila y publica. La configuración está en `deploy/config.sh`.

Cada deploy:

1. Baja `main` a `/opt/repo` (para otra rama: `RAMA=<rama> /opt/deploy-vdp.sh`).
2. Hace backup de la API, la web, la mobile y la base en `/opt/backups/<fecha>` (se conservan los últimos 5).
3. Compila la web (CRA) y la mobile (Vite) con `npm ci` + `npm run build`.
4. Copia la API a `/opt/produccion/api_prod` y hace `npm install`.
5. Publica `web/build` y `mobile/dist` donde los sirve nginx.
6. Reinicia la API (`pm2 restart index_prod`) y chequea que responda.

Nunca se tocan el `.env` de la API, `node_modules`, los logs ni la configuración de nginx. La API se copia sin `--delete`: los archivos que se borren del repo hay que borrarlos a mano en el servidor.

```bash
ssh vdp
/opt/deploy-vdp.sh --dry-run            # archivos de la API que cambiarían
/opt/deploy-vdp.sh                      # deploy
/opt/repo/deploy/rollback.sh            # lista los backups
/opt/repo/deploy/rollback.sh <fecha>    # restaura uno (código; la base no)
```

## Instalación (una sola vez, como root)

```bash
git clone https://github.com/jruiz09/vdpElectro.git /opt/repo
chmod +x /opt/repo/deploy/*.sh
ln -s /opt/repo/deploy/deploy.sh /opt/deploy-vdp.sh
/opt/deploy-vdp.sh --dry-run
```
