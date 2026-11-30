import { api, apiConSesion } from '../services/api.js';
import { ejecutar, datosNotificacion, redirigirConMensaje, erroresDeAPI, seleccionarCampos } from '../helpers/web.js';
const ruta = '/compradores';
const campos = ['codigo_cpr', 'usuario', 'nombre', 'apellido_paterno', 'apellido_materno', 'direccion', 'correo', 'password'];

const mostrarFormulario = (res, modo, datos, errores = [], mensaje = null, estado = 200) =>
  res.status(estado).render('compradores/formulario', {
    titulo: modo === 'crear' ? 'Registrar comprador' : 'Editar comprador',
    modo, datos, errores, mensaje, tipoMensaje: mensaje ? 'danger' : 'success'
  });

const manejarErrorAccion = (error, res, estados) => {
  if (estados.includes(error.status)) return redirigirConMensaje(res, ruta, error.message, 'danger');
  throw error;
};

const ejecutarAccion = (sufijo, metodo, estados) => ejecutar(async (req, res) => {
  try {
    const respuesta = await apiConSesion(req, `/comprador/${encodeURIComponent(req.params.codigo)}${sufijo}`, { method: metodo });
    return redirigirConMensaje(res, ruta, respuesta.mensaje);
  } catch (error) {
    return manejarErrorAccion(error, res, estados);
  }
});

export const listar = ejecutar(async (req, res) => {
  const admin = req.usuario.rol === 'admin';
  const compradores = await apiConSesion(req, admin ? '/comprador?todos=1' : '/comprador');
  return res.render('compradores/index', {
    titulo: 'Compradores', compradores, admin, codigoActual: req.usuario.codigo_cpr, ...datosNotificacion(req)
  });
});
export const formularioCrear = (_req, res) => mostrarFormulario(res, 'crear', {});
export const formularioEditar = ejecutar(async (req, res) => {
  const datos = await apiConSesion(req, `/comprador/${encodeURIComponent(req.params.codigo)}`);
  return mostrarFormulario(res, 'editar', datos);
});
export const crear = ejecutar(async (req, res) => {
  try {
    const r = await apiConSesion(req, '/comprador', { method: 'POST', body: seleccionarCampos(req.body, campos) });
    return redirigirConMensaje(res, ruta, r.mensaje, r.correo_enviado ? 'success' : 'warning');
  } catch (error) {
    if ([400, 409].includes(error.status)) return mostrarFormulario(res, 'crear', req.body, erroresDeAPI(error), error.message, error.status);
    throw error;
  }
});
export const editar = ejecutar(async (req, res) => {
  const cambios = seleccionarCampos(req.body, campos.slice(1));
  if (!cambios.password) delete cambios.password;
  try {
    const respuesta = await apiConSesion(req, `/comprador/${encodeURIComponent(req.params.codigo)}`, { method: 'PUT', body: cambios });
    return redirigirConMensaje(res, ruta, respuesta.mensaje, respuesta.correo_enviado === false ? 'warning' : 'success');
  } catch (error) {
    if ([400, 409].includes(error.status)) return mostrarFormulario(res, 'editar', { ...req.body, codigo_cpr: req.params.codigo }, erroresDeAPI(error), error.message, error.status);
    throw error;
  }
});
export const reenviar = ejecutarAccion('/reenviar', 'POST', [400, 404, 409, 503]);
export const desactivar = ejecutarAccion('', 'DELETE', [400, 403, 404, 409]);
export const activar = ejecutarAccion('/activar', 'POST', [400, 403, 404, 409]);

export const confirmarCuenta = ejecutar(async (req, res) => {
  try {
    const r = await api(`/auth/confirmar/${encodeURIComponent(req.params.token)}`);
    return res.render('compradores/confirmacion', { titulo: 'Cuenta confirmada', exito: true, mensaje: r.mensaje });
  } catch (error) {
    return res.status([400, 404].includes(error.status) ? 400 : 502).render('compradores/confirmacion', {
      titulo: 'No se pudo confirmar la cuenta', exito: false, mensaje: error.message
    });
  }
});
