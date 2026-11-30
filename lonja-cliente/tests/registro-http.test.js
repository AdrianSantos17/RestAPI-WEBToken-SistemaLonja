import test from 'node:test';
import assert from 'node:assert/strict';
import { registrarEnvioApi, registrarRespuestaApi, rutaSegura } from '../helpers/registroHttp.js';

test('Log de salida y llegada entre Cliente/API: método, ruta, estado y JSON sin secretos', () => {
  const mensajes = [];
  const salida = console.log;
  const anterior = process.env.LOG_HTTP;
  const anteriorBody = process.env.LOG_HTTP_BODY;
  try {
    console.log = (...args) => mensajes.push(args.join(' '));
    process.env.LOG_HTTP = 'true';
    process.env.LOG_HTTP_BODY = 'true';
    registrarEnvioApi('a12b34c5', 'POST', '/comprador', { usuario: 'ana', password: 'secreto-oculto', correo: 'ana@empresa.com' });
    registrarRespuestaApi('a12b34c5', 201, 'POST', '/comprador', 22, { token: 'jwt-ultra-secreto', mensaje: 'Creado' });
    const log = mensajes.join('\n');
    assert.match(log, /⇒ API POST \/comprador/);
    assert.match(log, /⇐ API 201 POST \/comprador/);
    assert.match(log, /\[OCULTO\]/);
    for (const valor of ['secreto-oculto', 'ana@empresa.com', 'jwt-ultra-secreto']) assert.ok(!log.includes(valor));
    assert.equal(rutaSegura('/compradores/confirmar/abc123'), '/compradores/confirmar/[OCULTO]');
  } finally {
    console.log = salida;
    if (anterior === undefined) delete process.env.LOG_HTTP; else process.env.LOG_HTTP = anterior;
    if (anteriorBody === undefined) delete process.env.LOG_HTTP_BODY; else process.env.LOG_HTTP_BODY = anteriorBody;
  }
});
