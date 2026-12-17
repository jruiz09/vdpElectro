import  Jwt  from "jsonwebtoken"
import Usuario from "../models/usuariosModel.js"
import dotenv from "dotenv"

dotenv.config()

const checkAuth = async (req, res, netx)=>{
    let token
    
    if( req.headers.authorization &&  req.headers.authorization.startsWith("Bearer")){
        try {
            
            token = req.headers.authorization.split(" ")[1]
            console.log(token)
            const decoded = Jwt.verify(token, process.env.JWT_SECRET)
            console.log(decoded)
            req.usuario = await Usuario.findByPk(decoded.id, {
                attributes: {
                    exclude: ['password', 'fechaCreacion', 'token', 'fechaModificacion']
                 }
            }) 
           
            return netx()
        } catch (error) {
            console.log(error)
            return res.status(404).json({msg:"hubo un error"})
            
        }
    }
    if(!token){
        const error = new Error("token no valido")
        res.status(404).json({msq:error.message})
    }
 
netx()
}

export default checkAuth