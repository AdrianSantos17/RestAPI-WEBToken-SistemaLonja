import db from './bd.js';

const obligatorias = ['usuario', 'password', 'rol', 'confirmar', 'activo', 'token', 'token_expira'];
export default async function verificarEsquema() {
  const [columnas] = await db.query(`SELECT COLUMN_NAME AS nombre FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'comprador'`);
  const nombres = new Set(columnas.map((c) => c.nombre));
  const faltantes = obligatorias.filter((campo) => !nombres.has(campo));
  if (faltantes.length) {
    throw new Error(`La tabla comprador aún no está unificada. Faltan: ${faltantes.join(', ')}. Verifica el esquema existente de la base de datos lonja.`);
  }
}
