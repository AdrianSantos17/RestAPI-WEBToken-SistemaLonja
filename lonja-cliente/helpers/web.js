import { ErrorAPI } from '../services/api.js';

export const opcionesCookie = {
  httpOnly: true,
  sameSite: 'strict',
  secure: process.env.NODE_ENV === 'production',
  path: '/'
};

export const ejecutar = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export const datosNotificacion = (req) => ({
  mensaje: typeof req.query.mensaje === 'string' ? req.query.mensaje.slice(0, 500) : null,
  tipoMensaje: ['success', 'warning', 'danger', 'info'].includes(req.query.tipo)
    ? req.query.tipo : 'success'
});

export const redirigirConMensaje = (res, ruta, mensaje, tipo = 'success') => {
  const parametros = new URLSearchParams({ mensaje: String(mensaje), tipo });
  return res.redirect(`${ruta}?${parametros}`);
};

export const fechaParaFormulario = (valor) => {
  if (!valor) return '';
  const texto = String(valor);
  // Fechas de MariaDB sin zona horaria
  return /^\d{4}-\d{2}-\d{2}/.test(texto) ? texto.slice(0, 10) : '';
};

export const erroresDeAPI = (error) => {
  const detalles = (error instanceof ErrorAPI ? error.errores : [])
    .map((item) => typeof item === 'string' ? item : item?.mensaje)
    .filter(Boolean);
  return detalles.length ? detalles : [error.message || 'Ocurrió un error inesperado.'];
};

export const seleccionarCampos = (objeto, permitidos) => Object.fromEntries(
  permitidos.filter((campo) => Object.hasOwn(objeto || {}, campo))
    .map((campo) => [campo, objeto[campo]])
);

export const obtenerId = (valor) => /^\d+$/.test(String(valor || '')) && Number(valor) > 0;
