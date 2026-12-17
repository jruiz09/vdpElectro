import ProdcutoModel  from "../models/productoModel.js";



export const getProductos = async ( req, res) => {

    try {
        const productos = await ProdcutoModel.findAll()
        
        return res.status(200).json(productos);
    } catch (error) {
        console.log(error)
        res.json({message:error.message})
    }
 
;}

// Mostrar  un registro 
export const getProducto = async ( req, res) => {

    try {
        const Producto = await ProdcutoModel.findAll({
            where:{
                IdProducto: req.params.IdProducto
            }
        })
        return res.status(200).json(Producto);
    } catch (error) {
        console.log(error)
        res.json({message:error.message})
    }
 
;}



// crear un registro

export const addProducto = async (req, res) => {

    try {
        await ProdcutoModel.create(req.body)
        res.json({
            "message": "Producto Creado Correctamente"
        })
    } catch (error) {
        res.json({message:error.message})
    }
   
};



//Actualizar un registro

export const UpdateProducto = async (req, res) => {
    try {
        await ProdcutoModel.update( req.body,{
             where:{
                 IdProducto: req.params.IdProducto
             }
         })
         res.json({
             "message": "Producto actualizado correctamente"
         })
    } catch (error) {
     res.json({message:error.message})
    }
 };
 

//Eliminar un registro
export const deleteProducto = async (req, res) => {
    try {
        await ProdcutoModel.destroy({
            where:{ IdProducto: req.params.IdProducto}
        })
        res.json({
            "message": "Producto eliminado correctamente"
        })
    } catch (error) {
        res.json({message:error.message})
    }
}

