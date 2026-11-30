// Registro HTTP sin datos sensibles
import { randomUUID } from 'node:crypto';

const secreto = /password|contrase(?:ñ|n)a|clave|secret|token|authorization|cookie|jwt|api[_-]?key|correo|email|direcci[oó]n|hash|smtp/i;
const limiteTexto = 1800;

export function ocultarDatos(dato, nivel = 0) {
  if (dato == null || typeof dato === 'number' || typeof dato === 'boolean') return dato;
  if (typeof dato === 'string') return dato.length > 300 ? `${dato.slice(0, 300)}…` : dato;
  if (nivel >= 5) return '[PROFUNDIDAD LIMITADA]';
  if (Array.isArray(dato)) return dato.slice(0, 25).map((item) => ocultarDatos(item, nivel + 1))
    .concat(dato.length > 25 ? [`… ${dato.length - 25} elementos más`] : []);
  if (typeof dato === 'object') {
    const resultado = {};
    for (const [clave, valor] of Object.entries(dato).slice(0, 35)) {
      resultado[clave] = secreto.test(clave) ? '[OCULTO]' : ocultarDatos(valor, nivel + 1);
    }
    if (Object.keys(dato).length > 35) resultado._truncado = true;
    return resultado;
  }
  return String(dato);
}

export function mostrarJSON(dato) {
  if (dato === undefined || dato === null) return '-';
  try {
    const json = JSON.stringify(ocultarDatos(dato));
    return json.length > limiteTexto ? `${json.slice(0, limiteTexto)}… [TRUNCADO]` : json;
  } catch (_error) { return '[JSON NO MOSTRABLE]'; }
}

export function rutaSegura(ruta = '/') {
  const [camino, consulta] = String(ruta).split('?', 2);
  const limpio = camino
    .replace(/(\/auth\/confirmar\/)[^/]+/gi, '$1[OCULTO]')
    .replace(/(\/(?:compradores|usuarios)\/confirmar\/)[^/]+/gi, '$1[OCULTO]');
  if (!consulta) return limpio;
  const parametros = new URLSearchParams(consulta);
  for (const [clave] of parametros) if (secreto.test(clave)) parametros.set(clave, '[OCULTO]');
  return `${limpio}?${parametros.toString()}`;
}

export function registroHabilitado() {
  if (process.env.LOG_HTTP === 'false') return false;
  if (process.env.LOG_HTTP === 'true') return true;
  return process.env.NODE_ENV !== 'test' && process.env.NODE_ENV !== 'production';
}

export function registrarPeticionesApi(req, res, next) {
  if (!registroHabilitado()) return next();
  const identificadorEntrante = req.get('x-request-id') || '';
  const id = /^[a-f0-9-]{8,36}$/i.test(identificadorEntrante)
    ? identificadorEntrante.slice(0, 36) : randomUUID().slice(0, 8);
  const inicio = Date.now();
  const metodo = req.method;
  const ruta = rutaSegura(req.originalUrl || req.url);
  let respuestaJSON;
  res.setHeader('X-Request-ID', id);
  const enviarJSON = res.json.bind(res);
  res.json = (datos) => { respuestaJSON = datos; return enviarJSON(datos); };
  // Lectura del cuerpo tras Express
  let iniciada = false;
  const registrarEntrada = () => {
    if (iniciada) return;
    iniciada = true;
    const cuerpo = process.env.LOG_HTTP_BODY !== 'true' ? '-' : mostrarJSON(req.body);
    console.log(`[API][${id}] ⇐ RECIBIDA ${metodo} ${ruta} | JSON: ${cuerpo}`);
  };
  // Registro posterior del cuerpo
  req.registrarEntrada = registrarEntrada;
  res.once('finish', () => {
    registrarEntrada();
    const cuerpo = process.env.LOG_HTTP_BODY !== 'true' ? '-' : mostrarJSON(respuestaJSON);
    console.log(`[API][${id}] ⇒ ENVIADA ${res.statusCode} ${metodo} ${ruta} (${Date.now() - inicio} ms) | JSON: ${cuerpo}`);
  });
  next();
}

export function registrarEntradaApi(req, _res, next) {
  req.registrarEntrada?.();
  next();
}

export function registrarPeticionesWeb(req, res, next) {
  if (!registroHabilitado()) return next();
  if (/^\/(?:css|js|img|imagenes|images|bootstrap|fonts|favicon\.ico)(?:\/|$)/i.test(req.path)) return next();
  const inicio = Date.now();
  const ruta = rutaSegura(req.originalUrl);
  const cuerpo = process.env.LOG_HTTP_BODY !== 'true' ? '-' : mostrarJSON(req.body);
  console.log(`[CLIENTE] ⇐ NAVEGADOR ${req.method} ${ruta} | Datos: ${cuerpo}`);
  res.once('finish', () => console.log(`[CLIENTE] ⇒ NAVEGADOR ${res.statusCode} ${req.method} ${ruta} (${Date.now() - inicio} ms)`));
  next();
}

export function registrarEnvioApi(id, metodo, ruta, cuerpo) {
  if (!registroHabilitado()) return;
  const datos = process.env.LOG_HTTP_BODY !== 'true' ? '-' : mostrarJSON(cuerpo);
  console.log(`[CLIENTE][${id}] ⇒ API ${metodo} ${rutaSegura(ruta)} | JSON: ${datos}`);
}

export function registrarRespuestaApi(id, estado, metodo, ruta, ms, cuerpo) {
  if (!registroHabilitado()) return;
  const datos = process.env.LOG_HTTP_BODY !== 'true' ? '-' : mostrarJSON(cuerpo);
  console.log(`[CLIENTE][${id}] ⇐ API ${estado} ${metodo} ${rutaSegura(ruta)} (${ms} ms) | JSON: ${datos}`);
}

export function registrarFalloApi(id, metodo, ruta, ms, mensaje) {
  if (!registroHabilitado()) return;
  console.log(`[CLIENTE][${id}] ✕ API SIN RESPUESTA ${metodo} ${rutaSegura(ruta)} (${ms} ms) | ${mensaje}`);
}
