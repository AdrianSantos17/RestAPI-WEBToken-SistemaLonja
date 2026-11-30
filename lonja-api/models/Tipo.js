import { DataTypes } from "sequelize";
import db from "../config/bd.js";

const Tipo = db.define("Tipo", {
  id_tpo: { type: DataTypes.SMALLINT, primaryKey: true, autoIncrement: true },
  nombre: { type: DataTypes.STRING(30), allowNull: false }
}, {
  tableName: "tipo",
  timestamps: false
});

export default Tipo;
