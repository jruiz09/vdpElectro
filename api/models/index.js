const config = require("../config/db.config.js");

const Sequelize = require("sequelize");
const sequelize = new Sequelize(
  config.DB,
  config.USER,
  config.PASSWORD,
  {
    host: config.HOST,
    dialect: config.dialect,
    operatorsAliases: false,

    pool: {
      max: config.pool.max,
      min: config.pool.min,
      acquire: config.pool.acquire,
      idle: config.pool.idle
    }
  }
);

const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;
db.sequelize = sequelize;


db.user = require("../models/user.model.js")(sequelize, Sequelize);
db.role = require("../models/role.model.js")(sequelize, Sequelize);
db.servicio = require("../models/servicio.model.js")(sequelize, Sequelize);
db.repuestoPorServicio = require("../models/repuestosPorServicios.model.js")(sequelize, Sequelize);
db.imagenesPorServicio = require("../models/imagenesPorServicios.js") (sequelize, Sequelize);
db.pagosCobradores = require("../models/pagosCobradoresModel.js")(sequelize, Sequelize);


db.servicio.hasMany(db.repuestoPorServicio, {foreignKey:'idServicio', targetKey:'id'}, { onDelete: 'cascade' })
db.servicio.hasMany(db.imagenesPorServicio, {foreignKey:'idServicio', targetKey:'id'}, { onDelete: 'cascade' })

db.prestamos.hasMany(db.prestamoDetalle, { foreignKey: "IdPrestamo" });
db.prestamoDetalle.belongsTo(db.prestamos, { foreignKey: "IdPrestamo" });

db.ventas.hasMany(db.ventaCuotas, { foreignKey: "IdVenta" });
db.ventaCuotas.belongsTo(db.ventas, { foreignKey: "IdVenta" });

db.role.belongsToMany(db.user, {
  through: "user_roles",
  foreignKey: "roleId",
  otherKey: "userId"
});

db.user.belongsToMany(db.role, {
  through: "user_roles",
  foreignKey: "userId",
  otherKey: "roleId"
});

db.ROLES = ["user", "admin"];

module.exports = db;