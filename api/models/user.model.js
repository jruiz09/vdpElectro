module.exports = (sequelize, Sequelize) => {
    const User = sequelize.define("users", {
      username: {
        type: Sequelize.STRING
      },
      email: {
        type: Sequelize.STRING
      },
      password: {
        type: Sequelize.STRING
      },
      nombreCompleto: {
        type: Sequelize.STRING
      },
      firma: {
        type: Sequelize.TEXT,
      }
    });
  
    return User;
  }; 