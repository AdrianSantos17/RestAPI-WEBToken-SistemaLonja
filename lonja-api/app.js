import express from 'express';
import routerAuth from './routes/auth_routers.js';
import routerComprador from './routes/comprador_routers.js';
import routerLote from './routes/lote_routers.js';
import routerEspecie from './routes/especie_routers.js';
import routerTipo from './routes/tipo_routers.js';
import routerCompra from './routes/compra_routers.js';
import routerReporte from './routes/reporte_routers.js';
import { manejadorErrores } from './helpers/api.js';
import { registrarPeticionesApi, registrarEntradaApi } from './helpers/registroHttp.js';

const app = express();
app.disable('x-powered-by');
app.use(registrarPeticionesApi);
app.use(express.json({ limit: '128kb' }));
app.use(registrarEntradaApi);

// Respuesta raíz en JSON
const informacionApi = (_req, res) => res.json({
  mensaje: 'API REST con Sequelize - Sistema Lonja',
  endpoints: {
    autenticacion: '/api/auth/login',
    compradores: '/api/comprador',
    lotes: '/api/lote',
    especies: '/api/especie',
    tipos: '/api/tipo',
    compras: '/api/compra',
    reportes: '/api/reporte?fecha=AAAA-MM-DD'
  }
});
app.get('/', informacionApi);
app.get('/api', informacionApi);

app.use('/api/auth', routerAuth);
app.use('/api/comprador', routerComprador);
app.use('/api/lote', routerLote);
app.use('/api/especie', routerEspecie);
app.use('/api/tipo', routerTipo);
app.use('/api/compra', routerCompra);
app.use('/api/reporte', routerReporte);

app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));
app.use(manejadorErrores);
export default app;
