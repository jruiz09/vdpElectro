import GastoModel  from "../models/gastoModel.js";

import sequelize from "sequelize"

import moment from "moment"

import { Op, QueryTypes, Sequelize  } from 'sequelize';
import db from '../database/db.js';


// Mostrar  todos los registros


//dashboarprestamos

export const getGastoMes = async ( req, res) => {

    try {
        const sqlquery = 'Select * from `GastosxMes`'
        const gastosXmes = await db.query( sqlquery, 
        { type: QueryTypes.SELECT });
        

        return res.status(200).json(gastosXmes);
    } catch (error) {
        console.log(error)
        res.json({message:error.message})
    }
 
;}

export const getGastos = async ( req, res) => {

    try {
        const gastos = await GastoModel.findAll()
        
        return res.status(200).json(gastos);
    } catch (error) {
        console.log(error)
        res.json({message:error.message})
    }
 
;}

// Mostrar  un registro 
export const getGasto = async ( req, res) => {

    try {
        const gasto = await GastoModel.findAll({
            where:{
                IdGasto: req.params.IdGasto
            }
        })
        return res.status(200).json(gasto);
    } catch (error) {
        console.log(error)
        res.json({message:error.message})
    }
 
;}



// crear un registro

export const addGasto = async (req, res) => {

    try {
        await GastoModel.create(req.body)
        res.json({
            "message": "Gasto Creado Correctamente"
        })
    } catch (error) {
        res.json({message:error.message})
    }
   
};


//Eliminar un registro
export const deleteGasto = async (req, res) => {
    try {
        await GastoModel.destroy({
            where:{ IdGasto: req.params.IdGasto}
        })
        res.json({
            "message": "Gasto eliminado correctamente"
        })
    } catch (error) {
        res.json({message:error.message})
    }
}

