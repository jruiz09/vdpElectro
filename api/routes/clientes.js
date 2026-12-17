import express from "express";
import { getClientes,getCliente, addCliente, updateCliente, deleteCliente, getResumenCliente, getClientesAnalytics } from "../controllers/clientes.js";

const router = express.Router()

router.get("/", getClientes);
router.get("/analytics", getClientesAnalytics);

router.get("/resumen", getResumenCliente);

router.get("/:IdCliente", getCliente);

router.post("/", addCliente);

router.put("/:IdCliente", updateCliente);

router.delete("/:IdCliente", deleteCliente);



export default router