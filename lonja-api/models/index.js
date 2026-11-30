import Lote from './Lote.js';
import Compra from './Compra.js';
import Comprador from './Comprador.js';
import Especie from './Especie.js';
import Tipo from './Tipo.js';

// Identificador histórico codigo_cpr
Lote.hasOne(Compra, { foreignKey: 'id_cmp', sourceKey: 'id_lte', as: 'compra', onUpdate: 'CASCADE', onDelete: 'RESTRICT' });
Compra.belongsTo(Lote, { foreignKey: 'id_cmp', targetKey: 'id_lte', as: 'lote', onUpdate: 'CASCADE', onDelete: 'RESTRICT' });
Comprador.hasMany(Compra, { foreignKey: 'codigo_cpr', sourceKey: 'codigo_cpr', as: 'compras', onUpdate: 'CASCADE', onDelete: 'RESTRICT' });
Compra.belongsTo(Comprador, { foreignKey: 'codigo_cpr', targetKey: 'codigo_cpr', as: 'comprador', onUpdate: 'CASCADE', onDelete: 'RESTRICT' });
Lote.hasMany(Especie, { foreignKey: 'id_lte', as: 'especies', onUpdate: 'CASCADE', onDelete: 'RESTRICT' });
Especie.belongsTo(Lote, { foreignKey: 'id_lte', as: 'lote', onUpdate: 'CASCADE', onDelete: 'RESTRICT' });
Tipo.hasMany(Especie, { foreignKey: 'id_tpo', as: 'especies', onUpdate: 'CASCADE', onDelete: 'RESTRICT' });
Especie.belongsTo(Tipo, { foreignKey: 'id_tpo', as: 'tipo', onUpdate: 'CASCADE', onDelete: 'RESTRICT' });
export { Lote, Compra, Comprador, Especie, Tipo };
