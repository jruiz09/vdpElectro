import { Router } from "express";
import {
  crearPago,
  obtenerPagos,
  obtenerPagoPorId,
  actualizarPago,
  eliminarPago,
  obtenerPagosPendientes,
  marcarProcesado,
  registrarMultiplesPagos, 
  actualizarInteres
} from "../controllers/pagosCobradoresController.js";

const router = Router();

router.post("/", crearPago);
router.get("/", obtenerPagos);
router.get("/pendientes", obtenerPagosPendientes);
router.get("/:id", obtenerPagoPorId);
router.put("/:id", actualizarPago);
router.delete("/:id", eliminarPago);
router.put("/:id/procesar", marcarProcesado);
router.post("/registrar-multiples", registrarMultiplesPagos);
router.put("/interes/:id", actualizarInteres)

export default router;
