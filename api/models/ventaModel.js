import db from "../database/db.js";
import {DataTypes} from 'sequelize'

const VentaModel =db.define('ventas',{
    IdVenta: {type: DataTypes.NUMBER, primaryKey: true},
    Cliente: {type: DataTypes.STRING},
    Modalidad: {type: DataTypes.STRING},
    idTransaccionApi: {type: DataTypes.NUMBER},
    TasaInteres: {type: DataTypes.NUMBER},
    ImporteVenta: {type: DataTypes.NUMBER},
    CantCuotas: {type: DataTypes.NUMBER},
    ImporteCuota: {type: DataTypes.NUMBER},
    ImporteTotal: {type: DataTypes.NUMBER},
    PorcentajeInteres: {type: DataTypes.NUMBER},
    InteresPagos: {type: DataTypes.NUMBER},
    DiasdeGracia: {type: DataTypes.NUMBER},
    Estado: {type: DataTypes.STRING},
    ModalidadDescripcion: {type: DataTypes.STRING},
    FechaAlta: {type: DataTypes.DATE},
    FechaEdicion: {type: DataTypes.DATE},
    idCliente: {type: DataTypes.NUMBER},
    medioPago: {type: DataTypes.STRING},
    adelanto: {type: DataTypes.STRING}
    
})

export default VentaModel