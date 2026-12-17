import express from "express";
import{getPrestamos, getPrestamo, addPrestamo,getMediosPago, updatePrestamo,getGananciaRealMesencursoVentas,  getGananciaRealVentas, getBuscarPrestamos, deletePrestamo, getPrestamosActivos, getResumenProximosVencimientos, getGananciaRealMesencurso, getProximosVencimientos, getGananciaReal, getPrestamosDiariosDetalles, getPrestamosDiarios, getPrestamosFinalizados, getDashPrestamosActivos, getPrestamosxMes} from '../controllers/prestamos.js'

const router = express.Router()

router.get("/", getPrestamos);

router.get("/BuscarPrestamos/:Estado?/:FechaDesde?/:FechaHasta?", getBuscarPrestamos)

router.get("/PrestamosActivos", getPrestamosActivos);


router.get("/PrestamosFinalizados", getPrestamosFinalizados);

router.get("/GananciaReal", getGananciaReal)

router.get("/GananciaRealVentas", getGananciaRealVentas)

router.get("/GananciaRealMes", getGananciaRealMesencurso)
router.get("/GananciaRealMesVentas", getGananciaRealMesencursoVentas)
router.get("/MediosPago", getMediosPago)

router.get("/DashPrestamos", getDashPrestamosActivos);

router.get("/PrestamosxMes", getPrestamosxMes);

router.get("/PrestamosDiarios", getPrestamosDiarios);

router.get("/PrestamosDiariosDetalles", getPrestamosDiariosDetalles);


router.get("/ProximosVencimientos", getProximosVencimientos);


router.get("/ResumenProximosVencimientos", getResumenProximosVencimientos);

router.get("/:IdPrestamo", getPrestamo);

router.post("/", addPrestamo);

router.put("/:IdPrestamo", updatePrestamo);

router.delete("/:IdPrestamo", deletePrestamo);

export default router