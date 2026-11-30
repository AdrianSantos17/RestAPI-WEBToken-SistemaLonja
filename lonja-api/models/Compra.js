import { DataTypes } from 'sequelize';
import db from '../config/bd.js';

// id_cmp identifica un lote único
// Clave primaria lógica de Sequelize
const Compra = db.define('Compra', {
  id_cmp: { type: DataTypes.INTEGER, primaryKey: true, allowNull: false },
  codigo_cpr: { type: DataTypes.SMALLINT, allowNull: false },
  precio_kilo_final: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  precio_total: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
  fecha: { type: DataTypes.DATE, allowNull: false }
}, { tableName: 'compra', timestamps: false });

export default Compra;
