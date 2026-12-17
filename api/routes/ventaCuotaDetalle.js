import express from "express";
import{getVentasDetalle, getVentaDetalle, updateVentaDetalle, deleteVentaDetalle,updatePagoCuota, updateFechaPago} from '../controllers/ventaCuotaController.js'
const router = express.Router()

router.get("/", getVentasDetalle);
router.get("/:IdVenta", getVentaDetalle);
router.put("/p/:IdVentaCouta", updateVentaDetalle);
router.put("/PagoCuota/:IdVentaCouta", updatePagoCuota);
router.put("/FechaPago/:IdVentaCouta", updateFechaPago);
router.delete("/:IdVentaCouta", deleteVentaDetalle);


export default router 