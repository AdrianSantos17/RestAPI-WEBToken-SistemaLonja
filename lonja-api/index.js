import 'dotenv/config';
import db from './config/bd.js';
import app from './app.js';
import verificarEsquema from './config/verificarEsquema.js';
import createInitialAdmin from './config/config_adm.js';
import './models/index.js';

const PORT = Number(process.env.PORT || 2900);
const HOST = process.env.API_HOST || '127.0.0.1';
const inicio = async () => {
  if ((process.env.JWT_SECRET || process.env.SC_JWT || '').length < 32) throw new Error('Configura JWT_SECRET con al menos 32 caracteres aleatorios en .env.');
  if (!process.env.BD_NOMBRE || !process.env.BD_USUARIO || !process.env.BD_CLAVE) throw new Error('Configura BD_NOMBRE, BD_USUARIO y BD_CLAVE en .env.');
  await db.authenticate();
  console.log('Conexión a MariaDB establecida.');
  await verificarEsquema();
  await createInitialAdmin();
  app.listen(PORT, HOST, () => console.log(`Lonja API en http://${HOST}:${PORT} · registro HTTP: ${process.env.LOG_HTTP === 'false' ? 'desactivado' : 'activado'}`));
};
inicio().catch((error) => { console.error('No fue posible iniciar la API:', error.message); process.exitCode = 1; });
