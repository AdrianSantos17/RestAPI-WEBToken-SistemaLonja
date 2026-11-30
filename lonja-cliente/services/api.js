import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import { registrarEnvioApi, registrarRespuestaApi, registrarFalloApi } from '../helpers/registroHttp.js';

// Cliente HTTP JSON centralizado
// Carga temprana de variables de entorno
// Token de sesión solo en cliente
const API_URL = (process.env.API_URL || 'http://127.0.0.1:2900/api').replace(/\/+$/, '');
const TIMEOUT_MS = Number(process.env.API_TIMEOUT_MS || 10000);

export class ErrorAPI extends Error {
  constructor(mensaje, status = 502, errores = []) {
    super(mensaje);
    this.name = 'ErrorAPI';
    this.status = status;
    this.errores = Array.isArray(errores) ? errores : [];
  }
}

export async function api(ruta, opciones = {}, token = null) {
  if (!ruta.startsWith('/') || ruta.startsWith('//')) throw new Error('Ruta API inválida.');
  const id = randomUUID().slice(0, 8);
  const metodo = opciones.method || 'GET';
  const inicio = Date.now();
  const headers = { Accept: 'application/json', 'X-Request-ID': id, ...(opciones.headers || {}) };
  if (opciones.body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  registrarEnvioApi(id, metodo, ruta, opciones.body);
  let respuesta;
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      method: metodo,
      headers,
      ...(opciones.body === undefined ? {} : { body: JSON.stringify(opciones.body) }),
      signal: AbortSignal.timeout(TIMEOUT_MS)
    });
  } catch (error) {
    registrarFalloApi(id, metodo, ruta, Date.now() - inicio, error.name === 'TimeoutError' ? 'Tiempo agotado' : 'Error de conexión');
    throw new ErrorAPI(error.name === 'TimeoutError'
      ? 'La API REST tardó demasiado en responder.'
      : 'No se pudo establecer comunicación con Lonja API REST. Comprueba que esté encendida.', 502);
  }

  if (respuesta.status === 204) {
    registrarRespuestaApi(id, respuesta.status, metodo, ruta, Date.now() - inicio, null);
    return null;
  }
  const tipo = respuesta.headers.get('content-type') || '';
  let datos;
  try {
    datos = tipo.includes('application/json') ? await respuesta.json() : null;
  } catch (_error) {
    registrarRespuestaApi(id, respuesta.status, metodo, ruta, Date.now() - inicio, { error: 'JSON inválido' });
    throw new ErrorAPI('La API devolvió un JSON inválido.', 502);
  }
  registrarRespuestaApi(id, respuesta.status, metodo, ruta, Date.now() - inicio, datos);
  if (!respuesta.ok) {
    throw new ErrorAPI(datos?.error || `Error HTTP ${respuesta.status} al consultar la API.`,
      respuesta.status, datos?.errores);
  }
  if (datos === null) throw new ErrorAPI('La API no devolvió JSON.', 502);
  return datos;
}

export const apiConSesion = (req, ruta, opciones = {}) => api(ruta, opciones, req.cookies?._token);
