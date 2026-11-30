import { apiConSesion } from '../services/api.js';
import { ejecutar, fechaParaFormulario, redirigirConMensaje, datosNotificacion, erroresDeAPI, seleccionarCampos } from '../helpers/web.js';
const ruta = '/compras';
const camposCrear = ['id_cmp', 'codigo_cpr', 'precio_kilo_final', 'fecha'];
const camposEditar = camposCrear.slice(1);

const cargarFormulario = async (req, res, modo, datos, errores = [], mensaje = null) => {
  const { compradores, lotesDisponibles } = await apiConSesion(req, '/compra/catalogos');
  let lote = null;
  if (modo === 'editar') {
    // Lote inmutable en edición
    lote = await apiConSesion(req, `/lote/${encodeURIComponent(datos.id_cmp)}`);
    // Comprador histórico desvinculado
  }
  return res.render('compras/formulario', {
    titulo: modo === 'crear' ? 'Registrar compra' : 'Editar compra', modo,
    datos: { ...datos, fecha: fechaParaFormulario(datos.fecha) },
    errores, compradores, lotesDisponibles, lote, mensaje, tipoMensaje: errores.length ? 'danger' : 'success'
  });
};

export const listar = ejecutar(async (req, res) => {
  const compras = await apiConSesion(req, '/compra');
  res.render('compras/index', { titulo: 'Compras', compras, ...datosNotificacion(req) });
});
export const formularioCrear = ejecutar((req, res) => cargarFormulario(req, res, 'crear', { fecha: '' }));
export const formularioEditar = ejecutar(async (req, res) => {
  try {
    const datos = await apiConSesion(req, `/compra/${encodeURIComponent(req.params.id)}`);
    return cargarFormulario(req, res, 'editar', datos);
  } catch (error) {
    if (error.status === 404) return redirigirConMensaje(res, ruta, 'Compra no encontrada.', 'warning');
    throw error;
  }
});
export const crear = ejecutar(async (req, res) => {
  try {
    const respuesta = await apiConSesion(req, '/compra', { method: 'POST', body: seleccionarCampos(req.body, camposCrear) });
    return redirigirConMensaje(res, ruta, respuesta.mensaje || 'Compra registrada correctamente.');
  } catch (error) {
    if ([400, 404, 409].includes(error.status)) return cargarFormulario(req, res.status(error.status), 'crear', req.body, erroresDeAPI(error), 'Revisa los datos del formulario.');
    throw error;
  }
});
export const actualizar = ejecutar(async (req, res) => {
  try {
    const respuesta = await apiConSesion(req, `/compra/${encodeURIComponent(req.params.id)}`, {
      method: 'PUT', body: seleccionarCampos(req.body, camposEditar)
    });
    return redirigirConMensaje(res, ruta, respuesta.mensaje || 'Compra actualizada correctamente.');
  } catch (error) {
    if ([400, 404, 409].includes(error.status)) return cargarFormulario(req, res.status(error.status), 'editar', { ...req.body, id_cmp: req.params.id }, erroresDeAPI(error), 'Revisa los datos del formulario.');
    throw error;
  }
});
export const eliminar = ejecutar(async (req, res) => {
  try {
    await apiConSesion(req, `/compra/${encodeURIComponent(req.params.id)}`, { method: 'DELETE' });
    return redirigirConMensaje(res, ruta, 'Compra eliminada correctamente.');
  } catch (error) {
    if ([400, 404, 409].includes(error.status)) return redirigirConMensaje(res, ruta, error.message, 'danger');
    throw error;
  }
});
