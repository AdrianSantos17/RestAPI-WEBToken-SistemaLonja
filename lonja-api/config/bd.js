import { Sequelize } from "sequelize";
import dotenv from "dotenv";

dotenv.config();

// Conexión al esquema existente
const db = new Sequelize(
  process.env.BD_NOMBRE || "lonja",
  process.env.BD_USUARIO || "lonja",
  process.env.BD_CLAVE,
  {
    host: process.env.BD_HOST || "127.0.0.1",
    port: Number(process.env.BD_PORT || 3306),
    dialect: process.env.BD_DIALECT || "mariadb",
    logging: false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

export default db;
