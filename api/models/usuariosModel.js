import db from "../database/db.js";
import {DataTypes} from 'sequelize'

const usuariosModel =db.define('usuarios',{
    id: {type: DataTypes.NUMBER, primaryKey: true},
    nombre: {type: DataTypes.STRING},
    password: {type: DataTypes.STRING},
    apellido: {type: DataTypes.STRING},
    mail: {type: DataTypes.NUMBER, primaryKey: true},
    fechaCreacion: {type: DataTypes.DATE},
    fechaModificacion: {type: DataTypes.DATE},
    perfil: {type: DataTypes.STRING},
    token: {type: DataTypes.STRING},
})

export default usuariosModel