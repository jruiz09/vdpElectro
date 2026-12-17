import  Jwt  from "jsonwebtoken";
import dotenv from "dotenv"

dotenv.config()


const generarJWT = (id)=>{
    return Jwt.sign({id},process.env.JWT_SECRET,{
        expiresIn: "30d",
    })

}
export default generarJWT