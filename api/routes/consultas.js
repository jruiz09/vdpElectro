import express from "express";
import { getCuotasGenerales } from "../controllers/consultas.controller.js";
const router = express.Router();

router.get("/CuotasGenerales", getCuotasGenerales);

export default router;
