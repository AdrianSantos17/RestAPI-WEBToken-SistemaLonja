import { apiConSesion } from '../services/api.js';
import { ejecutar, datosNotificacion } from '../helpers/web.js';
const hoyLocal = () => {
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Mexico_City', year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(new Date());
  const campo = (name) => partes.find((p) => p.type === name)?.value;
  return `${campo('year')}-${campo('month')}-${campo('day')}`;
};
const fechaValida = (valor) => {
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const [a, m, d] = valor.split('-').map(Number);
  const fecha = new Date(Date.UTC(a, m - 1, d));
  return fecha.getUTCFullYear() === a && fecha.getUTCMonth() + 1 === m && fecha.getUTCDate() === d;
};
export const reporteDiario = ejecutar(async (req, res) => {
  const solicitada = typeof req.query.fecha === 'string' ? req.query.fecha : hoyLocal();
  const fechaInvalida = !fechaValida(solicitada);
  const datos = await apiConSesion(req, `/reporte?fecha=${encodeURIComponent(fechaInvalida ? hoyLocal() : solicitada)}`);
  return res.render('reportes/index', {
    titulo: 'Reportes diarios', ...datos, fechaInvalida, ...datosNotificacion(req)
  });
});
