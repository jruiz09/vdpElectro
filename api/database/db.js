import { Sequelize } from "sequelize";
import dotenv from "dotenv";

dotenv.config();

console.log(process.env.MYSQL_DB_NAME);
console.log(process.env.MYSQL_HOST);

const db = new Sequelize(
  process.env.MYSQL_DB_NAME,
  process.env.MYSQL_USER,
  process.env.MYSQL_PASSWORD,
  {
    host: process.env.MYSQL_HOST,
    dialect: "mysql",

    // 👇 CLAVE PARA ARREGLAR TU PROBLEMA
    timezone: "-03:00",
    dialectOptions: {
      useUTC: false,
    },

    define: {
      timestamps: false,
    },
  }
);

export default db;
