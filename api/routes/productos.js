import express from "express";
import { getProductos, getProducto, addProducto, deleteProducto, UpdateProducto} from "../controllers/productos.js";

const router = express.Router()

router.get("/", getProductos);


router.get("/:IdProducto", getProducto);

router.post("/", addProducto);


router.put("/:IdProducto", UpdateProducto);


router.delete("/:IdProducto", deleteProducto);


export default router