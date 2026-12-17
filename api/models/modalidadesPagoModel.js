import db from "../database/db.js";
import {DataTypes} from 'sequelize'

const modalidadesPagoModel =db.define('modalidadespago',{
    Id: {type: DataTypes.NUMBER, primaryKey: true},
    Descripcion: {type: DataTypes.STRING},
    Dias: {type: DataTypes.NUMBER},
    FechaCreacion: {type: DataTypes.DATE},
   
}, {
    tableName: 'modalidadespago'
})
export default modalidadesPagoModel