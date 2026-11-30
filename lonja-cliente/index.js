import 'dotenv/config';
import express from 'express';
import { fileURLToPath } from 'node:url';
import cookieParser from 'cookie-parser';
import methodOverride from 'method-override';
import routerLogin from './routes/login_router.js';
import routerCompradores from './routes/comprador_router.js';
import routerLotes from './routes/lote_router.js';
import routerEspecies from './routes/especie_router.js';
import routerTipos from './routes/tipo_router.js';
import routerCompras from './routes/compra_router.js';
import routerReportes from './routes/reporte_router.js';
import { registrarPeticionesWeb } from './helpers/registroHttp.js';
import { opcionesCookie } from './helpers/web.js';

const app = express();
const port = Number(process.env.PORT || 3000);

app.disable('x-powered-by');
app.set('view engine', 'ejs');
app.set('views', fileURLToPath(new URL('./views/', import.meta.url)));
app.use(express.urlencoded({ extended: false, limit: '32kb' }));
app.use(express.json({ limit: '32kb' }));
app.use(cookieParser());
app.use(methodOverride('_method'));
app.use(registrarPeticionesWeb);
app.use(express.static(fileURLToPath(new URL('./public/', import.meta.url))));

// Control de origen en formularios
// Cookie SameSite y JSON por API
app.use((req, res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origen = req.get('origin');
  if (origen) {
    try {
      if (new URL(origen).host !== req.get('host')) return res.status(403).send('Origen de solicitud no autorizado.');
    } catch (_error) { return res.status(403).send('Origen inválido.'); }
  }
  next();
});

app.use('/', routerLogin);
app.use('/lotes', routerLotes);
app.use('/especies', routerEspecies);
app.use('/tipos', routerTipos);
app.use('/compras', routerCompras);
app.use('/reportes', routerReportes);
// Redirecciones históricas de usuarios
app.get('/usuarios', (req, res) => res.redirect('/compradores'));
app.get('/usuarios/nuevo', (req, res) => res.redirect('/compradores/nuevo'));
app.get('/usuarios/confirmar/:token', (req, res) => res.redirect(`/compradores/confirmar/${encodeURIComponent(req.params.token)}`));
app.use('/compradores', routerCompradores);

app.use((req, res) => res.status(404).render('errores/api', {
  titulo: 'Página no encontrada', mensajeError: 'La dirección solicitada no existe.'
}));
app.use((error, req, res, _next) => {
  console.error('Error en Lonja Cliente:', error.message);
  if (res.headersSent) return;
  if (error.status === 401) {
    res.clearCookie('_token', opcionesCookie);
    return res.redirect('/?sesion=expirada');
  }
  const estado = Number.isInteger(error.status) && error.status >= 400 && error.status <= 599 ? error.status : 500;
  res.status(estado).render('errores/api', {
    titulo: 'No se pudo completar la operación',
    mensajeError: estado === 500 ? 'Ocurrió un error al procesar la solicitud.' : error.message
  });
});

if (process.env.NODE_ENV !== 'test') {
  app.listen(port, process.env.CLIENTE_HOST || '127.0.0.1', () => console.log(`Lonja Cliente en http://localhost:${port} · API configurada: ${process.env.API_URL || 'http://127.0.0.1:2900/api'}`));
}
export default app;
