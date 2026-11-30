import { Comprador } from '../models/index.js';

const createInitialAdmin = async () => {
  if (await Comprador.count({ where: { rol: 'admin', activo: true } })) {
    console.log('Administrador existente.');
    return;
  }
  // Administrador único
  if (await Comprador.count({ where: { rol: 'admin' } })) {
    throw new Error('Hay un administrador desactivado.');
  }
  const usuario = process.env.ADMIN_USER?.trim();
  const password = process.env.ADMIN_PASSWORD;
  if (!usuario || !password || password.length < 8) {
    throw new Error('Sin administrador: define ADMIN_USER y ADMIN_PASSWORD (8+ caracteres) en .env.');
  }
  const max = await Comprador.max('codigo_cpr');
  const codigo = Number(max || 0) + 1;
  if (codigo > 32767) throw new Error('No quedan códigos de comprador válidos para crear el administrador.');
  await Comprador.create({ codigo_cpr: codigo, nombre: usuario.slice(0, 15), apellido_paterno: 'Sin dato',
    apellido_materno: 'Sin dato', direccion: 'Administración', correo: null,
    usuario, password, rol: 'admin', confirmar: true, activo: true });
  console.log('Administrador inicial creado.');
};
export default createInitialAdmin;
