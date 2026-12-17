module.exports = (sequelize, Sequelize) => {
    const repuestosPorServicios = sequelize.define("repuestosPorServicios", {
        
        idServicio: 
            {
                type: Sequelize.INTEGER
            },
        
        cantidad: 
            {
                type: Sequelize.INTEGER
            },
        codigo: 
            {
                type: Sequelize.STRING
            },
        descripcion: 
            {
                type: Sequelize.STRING
            },
        precioUnitario: 
            {
                type: Sequelize.INTEGER
            },


    });
  
    return repuestosPorServicios;
  };