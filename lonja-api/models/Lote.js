import { DataTypes, Op, literal } from "sequelize";
import db from "../config/bd.js";

const Lote = db.define("Lote", {
  id_lte: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  kilos: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  numero_cajas: { type: DataTypes.SMALLINT, allowNull: false },
  precio_kilo_salida: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  fecha: { type: DataTypes.DATE, allowNull: false }
}, {
  tableName: "lote",
  timestamps: false
});

// Filtro de lotes disponibles en SQL
// NOT IN con id_cmp no nulo
Lote.addScope('disponibles', {
  where: { id_lte: { [Op.notIn]: literal('(SELECT `id_cmp` FROM `compra`)') } }
});

export default Lote;
