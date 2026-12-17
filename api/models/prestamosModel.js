import db from "../database/db.js";
import {DataTypes} from 'sequelize'

const prestamosModel =db.define('prestamos',{
    IdPrestamo: {type: DataTypes.NUMBER,  primaryKey: true},
    Cliente: {type: DataTypes.STRING},
    Modalidad: {type: DataTypes.STRING},
    TasaInteres: {type: DataTypes.NUMBER},
    ImporteCredito: {type: DataTypes.NUMBER},
    CantCuotas: {type: DataTypes.NUMBER},
    CoutasPagas: {type: DataTypes.NUMBER},
    ImporteCuota: {type: DataTypes.NUMBER},
    importeTotal: {type: DataTypes.NUMBER},
    PorcentajeInteres: {type: DataTypes.NUMBER},
    InteresPagos: {type: DataTypes.NUMBER},
    DiasdeGracia: {type: DataTypes.NUMBER},
    Estado: {type: DataTypes.STRING},
    FechaAlta: {type: DataTypes.DATE},
    FechaEdicion: {type: DataTypes.DATE},
    IdCliente: {type: DataTypes.NUMBER},
    idTransaccionApi: {type: DataTypes.STRING},
    medioPago: {type: DataTypes.STRING},
})
export default prestamosModel
