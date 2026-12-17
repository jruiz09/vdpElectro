import VentaDetalleModel  from "../models/ventaDetalleModel.js";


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
                IdVentaDetalle: req.params.IdVentaDetalle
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
            where:{ IdVentaDetalle: req.params.IdVentaDetalle}
        })
        res.json({
            "message": "Detalle del prestamo eliminado correctamente"
        })
    } catch (error) {
        res.json({message:error.message})
    }
}

