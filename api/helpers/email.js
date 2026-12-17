import nodemailer from'nodemailer'
import { generarCuerpoMail } from './generacionCuerpoMail.js'
import dotenv from "dotenv"

dotenv.config()

export const emailPrestamoCreado=async(datosEmail)=>{
    const {email, subject} = datosEmail
    try {
        const transport = nodemailer.createTransport({
            host: process.env.EMAIL_HOST,
            port: process.env.EMAIL_PORT,
            secure:true,
            auth:{
                user: process.env.EMAIL_USER,
                pass:process.env.EMAIL_PASS
            }
        })
        //informacion del email
        const info = await transport.sendMail({
            from: "VDPELECTRODOMESTICOS@gmail.com",
            to: email,
            subject: subject,
            text: "Plaintext version of the message",
            html: generarCuerpoMail(datosEmail)
                  
        })
    } catch (error) {
        console.log(error)
    }
    
}

export const emailOlvidePassword=async(datosEmail)=>{
    const {nombre, apellido, mail, token} = datosEmail
    console.log(`${process.env.FRONTEND_URL}/olvide-password/${token}`)
   
    try {
        const transport = nodemailer.createTransport({
            host: process.env.EMAIL_HOST,
            port: process.env.EMAIL_PORT,
            secure:true,
            auth:{
                user: process.env.EMAIL_USER,
                pass:process.env.EMAIL_PASS
            }
        })
        //informacion del email
        const info = await transport.sendMail({
            from: "VDPELECTRODOMESTICOS@gmail.com",
            to: mail,
            subject: "VDPELECTRODOMESTICOS - Restablecer contraseña",
            text: "Restablece tu password",
            html: `<p>hola: ${nombre} ${apellido} has solicitado restrablecer tu contraseña</p>
                    <p>sigue el siguiente enlace para generar un nuevo password:</p>
                    <a href= "${process.env.FRONTEND_URL}/${token}">restrablecer tu contraseña</a>
                    <p>Si tu no solicitaste restablecer la contraseña puedes ignorar el mensaje</p>
                    `
                  
        })
    } catch (error) {
        console.log(error)
    }
    
}