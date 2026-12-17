import db from "../database/db.js";
import {DataTypes} from 'sequelize'

const VentaDetalleModel =db.define('ventadetalles',{
    IdVentaDetalle: {type: DataTypes.NUMBER, primaryKey: true},
    IdVenta: {type: DataTypes.NUMBER},
    IdProducto: {type: DataTypes.NUMBER},
    Linea: {type: DataTypes.NUMBER},
    PrecioCosto: {type: DataTypes.NUMBER},
    PrecioVenta: {type: DataTypes.NUMBER},
    Producto: {type: DataTypes.STRING},
    Cantidad: {type: DataTypes.NUMBER},
    FechaCreacion: {type: DataTypes.DATE},
 
 
})
 
export default VentaDetalleModel