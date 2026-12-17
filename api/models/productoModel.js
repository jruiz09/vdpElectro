import db from "../database/db.js";
import {DataTypes} from 'sequelize'

const ProductoModel =db.define('productos',{
    IdProducto: {type: DataTypes.NUMBER, primaryKey: true},
    Descripcion: {type: DataTypes.STRING}
})

export default ProductoModel