import express from "express";
import{getprestamosDetalle, getprestamoDetalle, updatePrestamoDetalle, deletePrestamoDetalle, updatePagoCuota, updateFechaPago} from '../controllers/prestamosDetalle.js'

const router = express.Router()

router.get("/", getprestamosDetalle);
router.get("/:IdPrestamo", getprestamoDetalle);
router.put("/:IdPrestamoDetalle", updatePrestamoDetalle);
router.put("/PagoCuota/:IdPrestamoDetalle", updatePagoCuota);
router.put("/FechaPago/:IdPrestamoDetalle", updateFechaPago);
router.delete("/:IdPrestamoDetalle", deletePrestamoDetalle);

export default router 