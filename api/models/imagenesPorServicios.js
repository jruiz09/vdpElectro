module.exports = (sequelize, Sequelize) => {
  const imagenesPorServicios = sequelize.define("imagenesPorServicios", {
    idServicio: {
      type: Sequelize.INTEGER,
    },
    idInterno: {
      type: Sequelize.STRING,
      allowNull: true
    },
    fieldname: {
      type: Sequelize.STRING,
    },
    originalname: {
      type: Sequelize.STRING,
    },
    encoding: {
      type: Sequelize.STRING,
    },
    mimetype: {
      type: Sequelize.STRING,
    },
    destination: {
      type: Sequelize.STRING,
    },
    filename: {
      type: Sequelize.STRING,
    },
    path: {
      type: Sequelize.STRING,
    },
    size: {
      type: Sequelize.STRING,
    },

  });

  return imagenesPorServicios;
};
