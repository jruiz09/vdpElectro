module.exports = (sequelize, Sequelize) => {
    const Servicio = sequelize.define("servicios", {
      cliente:
        {
          type: Sequelize.STRING
        },
      fecha:
        {
          type: Sequelize.DATE
        },
      contacto:
        {
          type: Sequelize.STRING
        },
      direccion:
        {
          type: Sequelize.STRING
        },
      localidad:
        {
          type: Sequelize.STRING
        },
      modelo:
        {
          type: Sequelize.STRING
        },
      chasis:
        {
          type: Sequelize.STRING
        },
      motor:
        {
          type: Sequelize.STRING
        },
      tipoServicioReparacion:
        {
          type: Sequelize.STRING
        },
        tipoServicioServicio:
        {
          type: Sequelize.STRING
        },
        tipoServicioGarantia:
        {
          type: Sequelize.STRING
        },
        tipoServicioOtros:
        {
          type: Sequelize.STRING
        },
      descripcionFalla:
        {
          type: Sequelize.STRING
        },
      servicio:
        {
          type: Sequelize.STRING
        },
      kmRecorridos:
        {
          type: Sequelize.STRING
        },
      horaInicio:
        {type: Sequelize.DATE},
      horaFin:
        {
          type: Sequelize.STRING
        },
      tecnico:
        {
          type: Sequelize.STRING
        },
      firmaTecnico:
        {
          type: Sequelize.TEXT,
          allowNull: true
        },
      firmaCliente:
        {
          type: Sequelize.TEXT,
          allowNull: true
        },
      aclaracionCliente:
        {
          type: Sequelize.STRING
        },
        horometro:
        {
          type: Sequelize.STRING
        },
        hodometro:
        {
          type: Sequelize.STRING
        },
        flagCrm:
        {
          type: Sequelize.STRING
        },
        idInterno:
        {
          type: Sequelize.STRING
        },
        provincia:
        {
          type: Sequelize.STRING
        },
        dni:
        {
          type: Sequelize.STRING
        },
        telefono:
        {
          type: Sequelize.STRING,
          allowNull: true
        },
        mail:
        {
          type: Sequelize.STRING,
          allowNull: true
        },
    });
  
    return Servicio;
  };