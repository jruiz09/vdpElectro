import db from "../database/db.js";
import {DataTypes} from 'sequelize'

const GastoModel =db.define('gastos',{
    IdGasto: {type: DataTypes.NUMBER, primaryKey: true},
    Descripcion: {type: DataTypes.STRING},
    Monto: {type: DataTypes.NUMBER},
    FechaAlta: {type: DataTypes.DATE}
})

export default GastoModel