import express from "express";
import { getModalidadesPago} from "../controllers/modalidadesPagoController.js";

const router = express.Router()

router.get("/", getModalidadesPago);


export default router