import VentaDetalleModel  from "../models/ventaCoutasModel.js   ";
import moment from "moment"

// Mostrar  todos los registros


export const getVentasDetalle = async ( req, res) => {

    try {
        const ventaDetalle = await VentaDetalleModel.findAll()
        
        return res.status(200).json(ventaDetalle);
    } catch (error) {
        console.log(error)
        res.json({message:error.message})
    }
 
;}


// Mostrar  todos los registros de un id

export const getVentaDetalle = async ( req, res) => {

    try {
        const ventaDetalle = await VentaDetalleModel.findAll({
            where:{
                IdVenta: req.params.IdVenta
            }
        })
        return res.status(200).json(ventaDetalle);
    } catch (error) {
        console.log(error)
        res.json({message:error.message})
    }
 
;}

//Actualizar un registro

export const updateVentaDetalle = async (req, res) => {
    try {
        await VentaDetalleModel.update( req.body,{
             where:{
                IdVentaCuota: req.params.IdVentaCouta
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
export const deleteVentaDetalle = async (req, res) => {
    try {
        await VentaDetalleModel.destroy({
            where:{ IdVentaCuota: req.params.IdVentaCouta}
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
    const id = req.params.IdVentaCouta
    const ventaDetalle = await VentaDetalleModel.findOne({
        where:{
            IdVentaCuota: id
        }
    })
    
    if(!ventaDetalle){
        const error = new Error("El detalle de la venta no existe")
        return res.status(404).json({
            msg: error.message
        })
    }
    try {
        ventaDetalle.Estado = req.body.Estado
        ventaDetalle.MontoPago = req.body.MontoPago
        ventaDetalle.FechaRegistro = fecha
        ventaDetalle.medioPago = req.body.medioPago
        ventaDetalle.CuotaConInteres = req.body.CuotaConInteres
        await ventaDetalle.save()
     res.json({
         "message": "Cuota Paga",
         ventaDetalle
     })
} catch (error) {
 res.json({message:error.message})
}
};




export const updateFechaPago = async (req, res) => {

    
    const id = req.params.IdVentaCouta
    const ventaDetalle = await VentaDetalleModel.findOne({
        where:{
            IdVentaCuota: id
        }
    })

    if(!ventaDetalle){
        const error = new Error("El detalle de la venta no existe")
        return res.status(404).json({
            msg: error.message
        })
    }
    try {
        ventaDetalle.FechaVencimiento = req.body.FechaVencimiento
        ventaDetalle.save()
     res.json({
         "message": "Fecha de Vencimiento Actualizada",
         ventaDetalle
     })
} catch (error) {
 res.json({message:error.message})
}
};
