import db from "../database/db.js";
import {DataTypes} from 'sequelize'

const prestamoDetalleModel =db.define('prestamodetalles',{
    IdPrestamoDetalle: {type: DataTypes.NUMBER,  primaryKey: true},
    IdPrestamo: {type: DataTypes.NUMBER},
    Cuota: {type: DataTypes.NUMBER},
    Estado: {type: DataTypes.STRING},
    FechaCreacion: {type: DataTypes.DATE},
    FechaPago: {type: DataTypes.DATE},
    CuotaOriginal: {type: DataTypes.NUMBER},
    CoutaConInteres: {type: DataTypes.NUMBER},
    MontoPago: {type: DataTypes.NUMBER},
    FechaRegistro: {type: DataTypes.DATE},
    PorcentajeInteres:{type: DataTypes.NUMBER},
    FechaVencimiento:{type: DataTypes.DATE},
    medioPago: {type: DataTypes.STRING}
    
})

export default prestamoDetalleModel