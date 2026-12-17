import db from "../database/db.js";
import {DataTypes} from 'sequelize'

const clienteModel =db.define('clientes',{
    IdCliente: {type: DataTypes.NUMBER, primaryKey: true},
    Nombre: {type: DataTypes.STRING},
    Apellido: {type: DataTypes.STRING},
    DNI: {type: DataTypes.NUMBER},
    Domicilio: {type: DataTypes.STRING},
    Telefono: {type: DataTypes.NUMBER},
    email: {type: DataTypes.STRING},
    Observaciones: {type: DataTypes.STRING},
})

export default clienteModel