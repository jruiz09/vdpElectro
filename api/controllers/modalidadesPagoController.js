import modalidadesPagoModel from "../models/modalidadesPagoModel.js";

export const getModalidadesPago = async ( req, res) => {

    try {
        const modalidadesPago = await modalidadesPagoModel.findAll()
        
        return res.status(200).json(modalidadesPago);
    } catch (error) {
        console.log(error)
        res.json({message:error.message})
    }
 
;}