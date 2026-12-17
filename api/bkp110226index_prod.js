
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


const app = express();
const auth = basicAuth ({ usuarios : { administrador : '123' , usuario : '456' , }, });
const puerto = process.env.PORT

app.use(express.json());
app.use(cors({
  origin: [
    'http://localhost:3005',
    'https://vdpelectro.com.ar',  
    'https://mobile.vdpelectro.com.ar'
  ],
  credentials: true
}));
dotenv.config()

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



app.listen(puerto,()=> {
    console.log(`Àplicacion corriendo en puerto ${puerto}`)
}); 