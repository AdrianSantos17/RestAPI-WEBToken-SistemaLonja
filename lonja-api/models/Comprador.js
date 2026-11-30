import { DataTypes } from 'sequelize';
import bcrypt from 'bcryptjs';
import db from '../config/bd.js';

// Identidad y catálogo de compradores
// Compradores históricos sin acceso
const Comprador = db.define('Comprador', {
  codigo_cpr: { type: DataTypes.SMALLINT, primaryKey: true, allowNull: false },
  nombre: { type: DataTypes.STRING(15), allowNull: false },
  apellido_paterno: { type: DataTypes.STRING(15), allowNull: false },
  apellido_materno: { type: DataTypes.STRING(15), allowNull: false },
  direccion: { type: DataTypes.STRING(200), allowNull: false },
  correo: { type: DataTypes.STRING(120), allowNull: true, unique: true, validate: { isEmail: true } },
  usuario: { type: DataTypes.STRING(50), allowNull: true, unique: true },
  password: { type: DataTypes.STRING(255), allowNull: true },
  rol: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'comprador' },
  confirmar: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  activo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  token: { type: DataTypes.STRING(128), allowNull: true },
  tokenExpira: { type: DataTypes.DATE, allowNull: true, field: 'token_expira' }
}, {
  tableName: 'comprador', timestamps: false,
  hooks: {
    beforeCreate: async (comprador) => {
      if (comprador.password) comprador.password = await bcrypt.hash(comprador.password, 10);
    },
    beforeUpdate: async (comprador) => {
      if (comprador.changed('password') && comprador.password) {
        comprador.password = await bcrypt.hash(comprador.password, 10);
      }
    }
  }
});

Comprador.prototype.verificandoClave = function (clave) {
  return this.password ? bcrypt.compare(clave, this.password) : Promise.resolve(false);
};

export default Comprador;
