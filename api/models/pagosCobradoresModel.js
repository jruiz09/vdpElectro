import db from "../database/db.js";
import { DataTypes } from "sequelize";

const PagosCobradoresModel = db.define(
  "pagos_cobradores",
  {
    idPago: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    tipo: {
      type: DataTypes.ENUM("Credito", "Venta"),
      allowNull: false,
    },

    numero: {
      type: DataTypes.INTEGER,
      allowNull: false,   // IdPrestamo o IdVenta
    },

    cuota: {
      type: DataTypes.INTEGER,
      allowNull: false,   // número de cuota
    },

    idCuota: {
      type: DataTypes.INTEGER,
      allowNull: false,   // IdPrestamoDetalle o IdVentaCuota
    },

    cliente: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },

    estadoCuota: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },

    fechaPago: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },

    importeOriginal: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },

    // NUEVOS CAMPOS
    cobrador: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },

    montoPagado: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },

    fechaRegistro: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },

    procesado: {
      type: DataTypes.TINYINT,
      defaultValue: 0,   // 0 = pendiente, 1 = procesado
    },

    observaciones: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    medioPago: {
  type: DataTypes.STRING(50),
  allowNull: true,
},
montoInteres: {
  type: DataTypes.INTEGER,
  allowNull: false,
  defaultValue: 0,
},
  },
  {
    timestamps: false, // la tabla no tiene createdAt/updatedAt
  }
);

export default PagosCobradoresModel;
