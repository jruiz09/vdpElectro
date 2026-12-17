import prestamoDetalleModel from "../models/prestamoDetalle.js";
import moment from "moment"

//** Metodos para el crud */


// Mostrar  todos los registros


export const getprestamosDetalle = async ( req, res) => {

    try {
        const prestamoDetalle = await prestamoDetalleModel.findAll()
        
        return res.status(200).json(prestamoDetalle);
    } catch (error) {
        console.log(error)
        res.json({message:error.message})
    }
 
;}


// Mostrar  todos los registros de un id

export const getprestamoDetalle = async ( req, res) => {

    try {
        const prestamoDetalle = await prestamoDetalleModel.findAll({
            where:{
                IdPrestamo: req.params.IdPrestamo
            }
        })
        return res.status(200).json(prestamoDetalle);
    } catch (error) {
        console.log(error)
        res.json({message:error.message})
    }
 
;}

//Actualizar un registro

export const updatePrestamoDetalle = async (req, res) => {
    try {
        await prestamosModel.update( req.body,{
             where:{
                IdPrestamoDetalle: req.params.IdPrestamoDetalle
             }
         })
         res.json({
             "message": " Detalle del prestamo actualizado correctamente"
         })
    } catch (error) {
     res.json({message:error.message})
    }
 };

 //Eliminar un registro
export const deletePrestamoDetalle = async (req, res) => {
    try {
        await prestamosModel.destroy({
            where:{ IdPrestamoDetalle: req.params.IdPrestamoDetalle}
        })
        res.json({
            "message": "Detalle del prestamo eliminado correctamente"
        })
    } catch (error) {
        res.json({message:error.message})
    }
}



export const updatePagoCuota = async (req, res) => {
   
        const fecha = new moment().add(-3, 'h').format();
        const id = req.params.IdPrestamoDetalle
        const prestamoDetalle = await prestamoDetalleModel.findOne({
            where:{
                IdPrestamoDetalle: id
            }
        })
        
        if(!prestamoDetalle){
            const error = new Error("El detalle del prestamo no existe")
            return res.status(404).json({
                msg: error.message
            })
        }
        try {
            prestamoDetalle.Estado = req.body.Estado
            prestamoDetalle.MontoPago = req.body.MontoPago
            prestamoDetalle.FechaRegistro = fecha
            prestamoDetalle.medioPago = req.body.medioPago
            prestamoDetalle.CoutaConInteres = req.body.CoutaConInteres
            await prestamoDetalle.save()
         res.json({
             "message": "Cuota Paga",
             prestamoDetalle
         })
    } catch (error) {
     res.json({message:error.message})
    }
 };



 
export const updateFechaPago = async (req, res) => {
 
        
        const id = req.params.IdPrestamoDetalle
        const prestamoDetalle = await prestamoDetalleModel.findOne({
            where:{
                IdPrestamoDetalle: id
            }
        })

        if(!prestamoDetalle){
            const error = new Error("El detalle del prestamo no existe")
            return res.status(404).json({
                msg: error.message
            })
        }
        try {
        prestamoDetalle.FechaVencimiento = req.body.FechaVencimiento
        prestamoDetalle.save()
         res.json({
             "message": "Fecha de Vencimiento Actualizada",
             prestamoDetalle
         })
    } catch (error) {
     res.json({message:error.message})
    }
 };
