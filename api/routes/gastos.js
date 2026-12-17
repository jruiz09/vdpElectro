import express from "express";
import { getGastos,getGasto, addGasto, deleteGasto, getGastoMes } from "../controllers/gastos.js";

const router = express.Router()

router.get("/", getGastos);

router.get("/GastoMes", getGastoMes);


router.get("/:IdGasto", getGasto);

router.post("/", addGasto);


router.delete("/:IdGasto", deleteGasto);


export default router