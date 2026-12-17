import express from "express";
import{getVentasDetalle, getVentaDetalle, updateVentaDetalle, deleteVentaDetalle} from '../controllers/ventaDetalleController.js'
const router = express.Router()

router.get("/", getVentasDetalle);
router.get("/:IdVenta", getVentaDetalle);
router.put("/:IdVentaDetalle", updateVentaDetalle);
router.delete("/:IdVentaDetalle", deleteVentaDetalle);

export default router 