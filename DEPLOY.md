# VDP Electrodomésticos: cómo está desplegado

Relevado el 2026-12-17 desde el servidor de producción. Antes de este relevamiento el código no estaba en git.

## Servidor

- VPS Ubuntu 22.04 (`vps-3276077-x.dattaweb.com`).
- Acceso: alias SSH local `ssh vdp` (host, puerto, usuario y clave en `~/.ssh/config`).
- Node 22 LTS (NodeSource; actualizado desde 18.17.1 el 2026-12-17), PM2, nginx, MySQL, Postfix y certbot (Let's Encrypt).
- Repositorio: https://github.com/jruiz09/vdpElectro

## Componentes

| Carpeta local | En el servidor | Qué es | Cómo corre |
|---|---|---|---|
| `api/` | `/opt/produccion/api_prod` | API Express + Sequelize (MySQL), JWT, web-push, node-cron | PM2, proceso `index_prod` (`index_prod.js`), puerto **3001** |
| `web/` | `/opt/produccion/vdpelectrodomesticos_prod` | Frontend React (Create React App): sistema de gestión (clientes, préstamos, ventas, cuotas, gastos) | nginx sirve el directorio estático `build/` |
| `mobile/` | `/opt/produccion/mobile` | PWA "VDP Cobranzas" (Vite + React 19 + MUI) para los cobradores | nginx sirve el directorio estático `dist/` |

### Dominios (nginx: `infra/nginx-vdpelectro.conf`)

- `https://vdpelectro.com.ar`: sirve `web/build`. `/api/` hace de proxy a `localhost:3001/`.
  - Por eso los frontends llaman a `https://vdpelectro.com.ar/api/api/...` (el primer `/api` lo quita nginx y el segundo es el prefijo de las rutas de Express).
- `https://mobile.vdpelectro.com.ar`: sirve `mobile/dist`.
- Certificados de Let's Encrypt, que certbot renueva solo (`/etc/cron.d/certbot`).

### Base de datos

- MySQL local. La base de producción es **`vdpelectrodomesticos_prod`** (unos 7 MB).
- En el mismo servidor hay otras bases: `vdpelectrodomesticos_test`, `vdp_test`, `testvdp_270426` y `credielectro` (la antigua).
- Hay un dump del 2026-12-17 en `db/vdpelectrodomesticos_prod.sql.gz` (**no se versiona: contiene datos de clientes**).

### Archivo histórico

- La base **`vdpelectrodomesticos_archivo`** guarda los créditos y ventas **finalizados, con todas las cuotas pagas y sin movimiento en los últimos 12 meses**, junto con sus cuotas y detalles. En la base viva queda lo abierto y lo del último año.
- Lo mueve **`sp_archivar(12)`**, que la API ejecuta **los domingos a las 03:00** (`index_prod.js`). Cada ejecución queda registrada en `vdpelectrodomesticos_archivo.archivado_log`.
- **Resumen Cliente**, **Análisis Clientes** y el **Informe de Ventas** (totales históricos) leen las vistas `hist_prestamos`, `hist_prestamodetalles`, `hist_ventas`, `hist_ventacuotas` y `hist_ventadetalles`, que unen la base viva y el archivo. Los puntajes y atrasos se siguen calculando con todo el historial.
- El resto de las pantallas (créditos, ventas, generador, informes del año) usa solo la base viva.
- Todo está definido en [api/sql/001_archivo.sql](api/sql/001_archivo.sql), que el deploy aplica cada vez.
- **Frenos de seguridad:** el procedimiento no acepta conservar menos de 12 meses y no corre si las columnas del archivo no coinciden con las de la base viva. Si se agrega una columna a alguna de esas 5 tablas, hay que agregarla también en el archivo.
- Para ejecutarlo a mano: `ssh vdp "mysql vdpelectrodomesticos_prod -e 'call sp_archivar(12)'"`.

### Tareas programadas

- Archivado semanal: ver arriba.
- No hay crontab de sistema para la app. El cron de notificaciones está **dentro de la API** (`node-cron` en `index_prod.js`): de lunes a viernes, a las 12 y a las 15 h, envía un push con la cantidad de `pagos_cobradores` sin procesar.

### Variables de entorno (`api/.env`, no versionado)

`MYSQL_HOST`, `MYSQL_DB_NAME`, `MYSQL_USER`, `MYSQL_PASSWORD`, `JWT_SECRET`, `PORT`, `FRONTEND_URL`, `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_HOST`, `EMAIL_PORT`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`.

## Cómo desplegar

Con `/opt/deploy-vdp.sh` en el servidor: baja `main` de GitHub, hace backup, compila y publica. Ver [deploy/README.md](deploy/README.md).

## Desarrollo local

Desde la raíz del repo:

```bash
npm run setup   # la primera vez: instala las dependencias de las 3 apps
npm run dev     # levanta todo junto (Ctrl+C corta las 3)
```

| App | URL local | Qué corre |
|---|---|---|
| API | http://localhost:3001 | `nodemon index_test.js` (se reinicia sola al guardar) |
| Web | http://localhost:3005 | CRA dev server (`web/.env.development` fija el puerto) |
| Mobile | http://localhost:5180 | Vite (puerto fijo para no chocar con otros proyectos en el 5173) |

- **URL de la API:** en desarrollo, web y mobile usan la API local; `npm run build` usa la de producción. Se puede forzar otra con `REACT_APP_API_URL` en `web/.env.development.local` o con `VITE_API_URL` en `mobile/.env.development.local`.
- **Base:** `api/.env` apunta al MySQL local (root sin contraseña, base `vdpelectrodomesticos_prod`). El `.env` de producción está guardado como `api/.env.production`. Ninguno de los dos se versiona.
- **Push:** en la base local se vació `pushsubscriptions`, para que el cron de la API local no mande notificaciones a los celulares reales. Si se vuelve a restaurar la base, hay que vaciarla de nuevo.
- **CORS:** la de la API local está en `index_test.js`; la de producción, en `index_prod.js`.

Para volver a traer la base de producción:

```bash
ssh vdp "mysqldump --single-transaction vdpelectrodomesticos_prod | gzip" > db/vdpelectrodomesticos_prod.sql.gz
gunzip -c db/vdpelectrodomesticos_prod.sql.gz | "/c/Program Files/MySQL/MySQL Server 8.0/bin/mysql.exe" -u root vdpelectrodomesticos_prod
"/c/Program Files/MySQL/MySQL Server 8.0/bin/mysql.exe" -u root vdpelectrodomesticos_prod -e "delete from pushsubscriptions"
# el archivo: ssh vdp "mysqldump --single-transaction vdpelectrodomesticos_archivo | gzip" > db/vdpelectrodomesticos_archivo.sql.gz
```

- Las vistas, procedimientos y triggers de la base se crearon con el usuario MySQL `dev`, que en local existe solo para eso, con permisos sobre `vdpelectrodomesticos_prod`. Si se reinstala MySQL, hay que volver a crearlo; si no, las vistas fallan con "The user specified as a definer ('dev'@'%') does not exist".

## Hallazgos y cosas a revisar

- `prodappvdp.service` (servidor de desarrollo de CRA en el puerto 3005, que nginx no usaba): **detenido y deshabilitado el 2026-12-17**. El archivo de la unidad sigue en `/lib/systemd/system/`.
- **MySQL escucha en `0.0.0.0:3306`**, y el `.env` de la API apunta a la IP pública en lugar de a localhost. Conviene restringirlo; se deja así por ahora.
- **El usuario MySQL `dev` que usa la API tiene permisos globales** (`ALL` sobre `*.*`, incluidos `SUPER` y `FILE`), y MySQL acepta conexiones desde afuera.
- **Las contraseñas de los usuarios se guardan en texto plano**.
- **Hay fechas mal cargadas** en créditos y ventas (años 20, 22, 23, 24, 204, 224, 2014, 2054, 2062).
- **Las rutas de la API no piden token**: solo `/usuarios/perfil` usa `checkAuth`, así que `/api/api/clientes`, por ejemplo, responde a cualquiera.
- El log de PM2 `index-prod-out.log` pesa unos 500 MB y no rota: conviene instalar `pm2-logrotate`.
- La API tiene credenciales de basic auth escritas en el código (`index_prod.js`), aunque no parece que se usen.
- `api_prod/mobile/` es una copia vieja de la PWA (enero de 2026) y no se descargó. La versión vigente es `/opt/produccion/mobile`.
- `index_prod.js` e `index_test.js` son casi iguales, y también hay archivos `bkp*.js` y `.env.bak`.
- El vhost `vps-3276077-x.dattaweb.com` hace de proxy al puerto 3000, donde no hay nada escuchando.
- Carpetas antiguas en `/opt` (2023): `api`, `api_test`, `credielectro`, `reactapp`, `vdpelectrodomesticos_test`, `bkpProd20062023`, `ejemplopwa`, `testvite`. No se descargaron.
