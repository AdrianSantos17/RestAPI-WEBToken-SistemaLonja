import { apiConSesion } from '../services/api.js';
import { datosNotificacion, redirigirConMensaje, fechaParaFormulario, erroresDeAPI, seleccionarCampos, ejecutar } from '../helpers/web.js';

// Formularios web y SQL en API
export const crearControladorCatalogo = ({ singular, plural, tituloLista, pk, campos, catalogos }) => {
  const ruta = `/${plural}`;
  const endpoint = `/${singular}`;
  const vistaFormulario = `${plural}/formulario`;
  const cargarCatalogos = catalogos || (async () => ({}));
  const datosFecha = (registro) => registro && campos.includes('fecha')
    ? { ...registro, fecha: fechaParaFormulario(registro.fecha) } : registro;
  const titulo = (modo) => `${modo === 'crear' ? 'Registrar' : 'Editar'} ${singular}`;
  const render = async (req, res, modo, datos, errores = [], mensaje = null, tipoMensaje = 'danger') => {
    const extra = await cargarCatalogos(req);
    return res.render(vistaFormulario, { titulo: titulo(modo), modo, datos: datosFecha(datos), errores, ...extra,
      mensaje, tipoMensaje });
  };

  const listar = ejecutar(async (req, res) => {
    const datos = await apiConSesion(req, endpoint);
    res.render(`${plural}/index`, { titulo: tituloLista, [plural]: datos, ...datosNotificacion(req) });
  });
  const formularioCrear = ejecutar(async (req, res) => {
    const { mensaje, tipoMensaje } = datosNotificacion(req);
    return render(req, res, 'crear', {}, [], mensaje, tipoMensaje);
  });
  const crear = ejecutar(async (req, res) => {
    try {
      const respuesta = await apiConSesion(req, endpoint, {
        method: 'POST', body: seleccionarCampos(req.body, campos)
      });
      return redirigirConMensaje(res, ruta, respuesta.mensaje || `${singular} registrado correctamente.`);
    } catch (error) {
      if (error.status >= 400 && error.status < 500 && error.status !== 401 && error.status !== 403) {
        return render(req, res.status(error.status), 'crear', req.body, erroresDeAPI(error), 'Revisa los datos del formulario.');
      }
      throw error;
    }
  });
  const formularioEditar = ejecutar(async (req, res) => {
    try {
      const registro = await apiConSesion(req, `${endpoint}/${encodeURIComponent(req.params.id)}`);
      const notificacion = datosNotificacion(req);
      return render(req, res, 'editar', registro, [], notificacion.mensaje, notificacion.tipoMensaje);
    } catch (error) {
      if (error.status === 404) return redirigirConMensaje(res, ruta, 'El registro no existe.', 'warning');
      throw error;
    }
  });
  const actualizar = ejecutar(async (req, res) => {
    const datos = { ...req.body, [pk]: req.params.id };
    try {
      const respuesta = await apiConSesion(req, `${endpoint}/${encodeURIComponent(req.params.id)}`, {
        method: 'PUT', body: seleccionarCampos(req.body, campos)
      });
      return redirigirConMensaje(res, ruta, respuesta.mensaje || 'Registro actualizado correctamente.');
    } catch (error) {
      if (error.status >= 400 && error.status < 500 && error.status !== 401 && error.status !== 403) {
        return render(req, res.status(error.status), 'editar', datos, erroresDeAPI(error), 'Revisa los datos del formulario.');
      }
      throw error;
    }
  });
  const eliminar = ejecutar(async (req, res) => {
    try {
      await apiConSesion(req, `${endpoint}/${encodeURIComponent(req.params.id)}`, { method: 'DELETE' });
      return redirigirConMensaje(res, ruta, 'Registro eliminado correctamente.');
    } catch (error) {
      if (error.status === 400 || error.status === 404 || error.status === 409) {
        return redirigirConMensaje(res, ruta, error.message, 'danger');
      }
      throw error;
    }
  });
  return { listar, formularioCrear, crear, formularioEditar, actualizar, eliminar };
};
