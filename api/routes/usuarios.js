import  express  from "express";
const router = express.Router();
import {registrar, autenticar, confirmar, olvidePassword, comprobarToken, nuevoPassword, perfil} from '../controllers/usuariosController.js'
import checkAuth from "../middleware/checkAuth.js";



// Creacion, autenticacion y confirmacion de usuarios

router.post("/", registrar)
router.post("/login", autenticar)
router.get("/confirmar/:token", confirmar)
router.post("/olvide-password", olvidePassword)
router.get("/olvide-password/:token", comprobarToken)
router.post("/olvide-password/:token", nuevoPassword)
router.get("/perfil", checkAuth, perfil)



export default router