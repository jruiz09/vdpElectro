
import express from "express";
import cors from "cors";
//import productoRouter from "./routes/productos.js"
import clienteRouter from "./routes/clientes.js"
import prestamosRouter from "./routes/prestamos.js"
import prestamoDetalleRouter from "./routes/prestamoDetalle.js"
import modalidadesPagoRouter from "./routes/modalidadesPago.js"
import usuariosRouter from "./routes/usuarios.js"
import dotenv from "dotenv"
import basicAuth from "express-basic-auth"
import gastosRouter from "./routes/gastos.js"
import productosRouter from "./routes/productos.js"
import vantasRouter from "./routes/venta.js"
import ventaDetalleRouter from "./routes/ventaDetalle.js"
import ventaCuotaRouter from "./routes/ventaCuotaDetalle.js"
import consultas from "./routes/consultas.js"
import PagosCobradores from "./routes/pagosCobradores.js"
import webpush from "web-push";
import pushRouter from "./routes/push.js";
import cron from "node-cron";

import { QueryTypes } from "sequelize";
import db from "./database/db.js";





const app = express();
const auth = basicAuth ({ usuarios : { administrador : '123' , usuario : '456' , }, });


app.use(express.json());
app.use(cors({
  origin: [
    'http://localhost:3005',
    'https://vdpelectro.com.ar',  
    'https://mobile.vdpelectro.com.ar',
    'http://localhost:5173/'
  ],
  credentials: true
}));
dotenv.config()
const puerto = process.env.PORT
webpush.setVapidDetails(
  "mailto:vdpelectrodomesticos@gmail.com", // puede ser cualquier mail válido
  process.env.VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY
);


cron.schedule("0 12,15 * * 1-5", async () => {



  console.log("⏰ Ejecutando notificación diaria");

  try {
    // 🔹 1. Contar pendientes procesado = 0
    const pendientes = await db.query(
      `SELECT COUNT(*) as total
       FROM pagos_cobradores
       WHERE procesado = 0`,
      { type: QueryTypes.SELECT }
    );

    const cantidad = pendientes[0].total;

    if (cantidad === 0) {
      console.log("No hay cuotas pendientes");
      return;
    }

    // 🔹 2. Obtener la suscripción más reciente
    const result = await db.query(
      `SELECT Subscription
       FROM PushSubscriptions
       ORDER BY Id DESC
       LIMIT 1`,
      { type: QueryTypes.SELECT }
    );

    if (result.length === 0) {
      console.log("No hay suscripción guardada");
      return;
    }

    const subscription = JSON.parse(result[0].Subscription);

    // 🔹 3. Enviar push
    await webpush.sendNotification(
      subscription,
      JSON.stringify({
        title: "Cuotas pendientes 🔔",
        body: `Tenés ${cantidad} cuotas sin procesar`,
      })
    );

    console.log("Notificación enviada correctamente");

  } catch (err) {
    console.error("Error en cron push:", err);
  }
});
// Archivado semanal (domingos 03:00): mueve a vdpelectrodomesticos_archivo los créditos y
// ventas finalizados sin movimiento en los últimos 12 meses. Ver api/sql/001_archivo.sql.
// Resumen y Análisis de clientes leen las vistas hist_*, que incluyen el archivo.
cron.schedule("0 3 * * 0", async () => {
  try {
    const [resultado] = await db.query("CALL sp_archivar(12)", { type: QueryTypes.RAW });
    console.log("🗄️ Archivado semanal:", JSON.stringify(resultado));
  } catch (err) {
    console.error("Error en archivado semanal:", err);
  }
}, { timezone: "America/Argentina/Buenos_Aires" });

//app.use("/api/productos", productoRouter)
app.use("/api/clientes", clienteRouter)
app.use("/api/prestamos", prestamosRouter)
app.use("/api/prestamodetalle", prestamoDetalleRouter)
app.use("/api/modalidades-pago", modalidadesPagoRouter)
app.use("/api/usuarios", usuariosRouter)
app.use("/api/gastos", gastosRouter)
app.use("/api/productos", productosRouter)
app.use("/api/ventas", vantasRouter)
app.use("/api/ventadetalles", ventaDetalleRouter)
app.use("/api/ventacuotasdetalles", ventaCuotaRouter)
app.use("/api/generador", consultas)
app.use("/api/pagoscobradores", PagosCobradores)
app.use("/api/push", pushRouter);



app.listen(puerto,()=> {
    console.log(`Àplicacion corriendo en puerto ${puerto}`)
}); 