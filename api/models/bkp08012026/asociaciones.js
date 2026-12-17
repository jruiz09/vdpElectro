import prestamosModel from "./prestamosModel.js";
import prestamoDetalleModel from "./prestamoDetalle.js";
import ventaModel from "./ventaModel.js";
import ventaCoutasModel from "./ventaCoutasModel.js";
import ventaDetalleModel from "./ventaDetalleModel.js";

prestamosModel.hasMany(prestamoDetalleModel, {foreignKey:'idPrestamo', targetKey:'idPrestamo'})
prestamoDetalleModel.belongsTo(prestamosModel)

ventaModel.hasMany(ventaCoutasModel, {foreignKey:'IdVenta', targetKey:'IdVenta'})
ventaModel.hasMany(ventaDetalleModel, {foreignKey:'IdVenta', targetKey:'IdVenta'})

export { prestamosModel, prestamoDetalleModel, ventaModel, ventaCoutasModel, ventaDetalleModel }; 

