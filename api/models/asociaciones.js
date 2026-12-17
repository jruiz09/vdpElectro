import prestamosModel from "./prestamosModel.js";
import prestamoDetalleModel from "./prestamoDetalle.js";
import ventaModel from "./ventaModel.js";
import ventaCoutasModel from "./ventaCoutasModel.js";
import ventaDetalleModel from "./ventaDetalleModel.js";
import PagosCobradoresModel from "./pagosCobradoresModel.js";

// -------- PRESTAMOS --------
prestamosModel.hasMany(prestamoDetalleModel, {
  foreignKey: 'idPrestamo',
  targetKey: 'idPrestamo'
});
prestamoDetalleModel.belongsTo(prestamosModel, {
  foreignKey: 'idPrestamo'
});

// -------- VENTAS --------
ventaModel.hasMany(ventaCoutasModel, {
  foreignKey: 'IdVenta',
  targetKey: 'IdVenta'
});

// FALTA TU belongsTo → LO AGREGO:
ventaCoutasModel.belongsTo(ventaModel, {
  foreignKey: 'IdVenta'
});

ventaModel.hasMany(ventaDetalleModel, {
  foreignKey:'IdVenta',
  targetKey:'IdVenta'
});

export {
  prestamosModel,
  prestamoDetalleModel,
  ventaModel,
  ventaCoutasModel,
  ventaDetalleModel,
  PagosCobradoresModel
};
