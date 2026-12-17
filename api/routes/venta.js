import express from "express";
import{addVenta, getventas, getVenta, deleteVenta, getVentasxMes,getBuscarVentas, getVentasActivas,  getVentasEnCurso ,getventasFinalizadas, getDashVentas,getResumenProximosVencimientos, getProximosVencimientos, getVentasDiarias, getVentasDiariasDetalle, getVentasActivasxMes} from '../controllers/ventaController.js'

const router = express.Router()

router.get("/", getventas);
router.get("/VentasFinalizadas", getventasFinalizadas);
router.get("/ProximosVencimientos", getProximosVencimientos);
router.get("/ResumenProximosVencimientos", getResumenProximosVencimientos);
router.get("/VentasxMes", getVentasxMes);
router.get("/VentasActivasxMes", getVentasActivasxMes);
router.get("/dashventas", getDashVentas);
router.get("/dashventasactivas", getVentasActivas);
router.get("/VentasDiarias", getVentasDiarias);
router.get("/VentasEnCurso", getVentasEnCurso)
router.get("/VentasDiariasDetalle", getVentasDiariasDetalle);
router.get("/:IdVenta", getVenta);
router.get("/BuscarVentas/:Estado?/:FechaDesde?/:FechaHasta?", getBuscarVentas)
router.post("/", addVenta);
router.delete("/:IdVenta", deleteVenta);

export default router