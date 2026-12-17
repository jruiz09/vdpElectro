import usuariosModel  from "../models/usuariosModel.js";
import generarJwt  from "../helpers/generarJTW.js";
import generarId from "../helpers/helpers.js"
import {emailOlvidePassword} from '../helpers/email.js'

const  registrar = async (req, res)=>{

    // evita crear registros duplicados
    const {mail} = req.body
    const existeUsuario = await usuariosModel.findOne({
        where:{mail:mail}})
    
    
    if (existeUsuario){
        console.log("existe")
        const error = new Error("usuario ya registrado")
        return res.status(400).json({msg:error.message})
    }
    try {
        const usuario =  new usuariosModel(req.body)
        usuario.token = generarId()
        const usuarioAlmacenado = await usuario.save()
        res.json({usuarioAlmacenado})

    } catch (error) {
        console.log(error)
    }
    
    
   
}

const autenticar = async (req, res)=>{
    // comprobar si el usuario existe
        const {mail, password} = req.body
        console.log(req.body)
        const usuario = await usuariosModel.findOne({
            where:{mail:mail}})

        if(!usuario){
            const error = new Error("El usuario no existe")
            return res.status(404).json({
                msg: error.message
            })
        }
    // confirmar password
    if(usuario.password == password){
        res.json({
           id: usuario.id,
           nombre: usuario.nombre,
           mail:usuario.mail,
           token: generarJwt(usuario.id),
           perfil: usuario.perfil
        })
    }else{
        const error = new Error("El password es incorrecto")
        return res.status(404).json({
            msg: error.message
        })
    }
}


const confirmar = async (req,res)=>{
    const {token} = req.params
    const usuarioConfirmar = await usuariosModel.findOne({
        where:{token:token}})
    if(!usuarioConfirmar){
        const error = new Error("Token no valido")
        return res.status(404).json({
            msg: error.message
        })
    }
    try {
        usuarioConfirmar.confirmado = true
        usuarioConfirmar.token = ''
        await usuarioConfirmar.save()
        res.json({ msg: "Usuario confirmado Correctamente"})  
    
    } catch (error) {
        console.log(error)
    }
    
}

const olvidePassword = async (req,res) =>{
    const {mail} = req.body
    const usuario = await usuariosModel.findOne({
        where:{mail:mail}})

        if(!usuario){
            const error = new Error("El usuario no existe")
            return res.status(404).json({
                msg: error.message
            })
        }
        try {
            usuario.token = generarId()
            await usuario.save()
            emailOlvidePassword({
                nombre:usuario.nombre,
                apellido: usuario.apellido,
                mail: usuario.mail,
                token:usuario.token

            })
            res.json({msg: "Hemos enviado un  mail con las intrucciones para recuperar tu cuenta"})

        } catch (error) {
            console.log(error)
        }
}   


const  comprobarToken = async (req, res)=>{
    const {token} = req.params
    console.log(token)
    const tokenValido = await usuariosModel.findOne({
        where:{token:token}})
    if(tokenValido){
        res.json({msg: "Token valido y el usuario existe"})
    }else{
        const error = new Error("El token no existe")
        return res.status(404).json({
            msg: error.message
        })
    }
}
const nuevoPassword= async (req, res)=>{
    const {token} = req.params
    const {password}= req.body
    const usuario = await usuariosModel.findOne({
        where:{token:token}})
    if(usuario){
        usuario.password = password
        usuario.token = ""
        try {
            await usuario.save()
            res.json({msg: "password modificado correctamente"})
        } catch (error) {
            console.log(error)
        }
        
    }else{
        const error = new Error("El token no existe")
        return res.status(404).json({
            msg: error.message
        })
    }
}

const perfil= async (req, res)=>{
    const {usuario} = req
    res.json(usuario)
}
export {
    registrar,
    autenticar,
    confirmar,
    olvidePassword,
    comprobarToken,
    nuevoPassword,
    perfil
}