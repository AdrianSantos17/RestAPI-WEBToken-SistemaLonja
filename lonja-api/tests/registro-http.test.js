import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../app.js';
import { ocultarDatos, rutaSegura, mostrarJSON } from '../helpers/registroHttp.js';

test('Oculta contraseñas y datos sensibles incluso dentro de JSON anidado', () => {
  const cadena = mostrarJSON({ usuario: 'admin', password: 'clave-super-secreta',
    comprador: { correo: 'ana@empresa.com', direccion: 'Calle 123', token: 'token-secreto' }, tipo: 'Pez' });
  for (const secreto of ['clave-super-secreta', 'ana@empresa.com', 'Calle 123', 'token-secreto']) {
    assert.ok(!cadena.includes(secreto), secreto);
  }
  assert.match(cadena, /"tipo":"Pez"/);
  assert.equal(ocultarDatos({ password: 'secreto' }).password, '[OCULTO]');
});

test('No muestra el token del enlace de confirmación ni un token en query', () => {
  const r = rutaSegura('/api/auth/confirmar/token-muy-secreto?token=otro-secreto&tipo=pez');
  assert.ok(!r.includes('token-muy-secreto'));
  assert.ok(!r.includes('otro-secreto'));
  assert.match(r, /tipo=pez/);
});

test('Terminal API registra recepción y envío sin revelar credenciales', async () => {
  const servidor = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => servidor.once('listening', resolve));
  const logs = [];
  const anterior = console.log;
  const anteriorLogHttp = process.env.LOG_HTTP;
  const anteriorCuerpo = process.env.LOG_HTTP_BODY;
  try {
    console.log = (...args) => logs.push(args.join(' '));
    process.env.LOG_HTTP = 'true';
    process.env.LOG_HTTP_BODY = 'true';
    const respuesta = await fetch(`http://127.0.0.1:${servidor.address().port}/no-existe`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Request-ID': 'ab12cd34', Authorization: 'Bearer secreto-auth' },
      body: JSON.stringify({ tipo: 'Pez', password: 'mi-password-real', token: 'mi-token-real', correo: 'ana@empresa.com' })
    });
    assert.equal(respuesta.status, 404);
    assert.equal(respuesta.headers.get('x-request-id'), 'ab12cd34');
    await respuesta.arrayBuffer();
    await new Promise((res) => setImmediate(res));
    const texto = logs.join('\n');
    assert.match(texto, /\[API\]\[ab12cd34\] ⇐ RECIBIDA POST/);
    assert.match(texto, /\[API\]\[ab12cd34\] ⇒ ENVIADA 404/);
    assert.match(texto, /"tipo":"Pez"/);
    for (const secre of ['mi-password-real', 'mi-token-real', 'secreto-auth', 'ana@empresa.com']) assert.ok(!texto.includes(secre));
  } finally {
    console.log = anterior;
    if (anteriorLogHttp === undefined) delete process.env.LOG_HTTP; else process.env.LOG_HTTP = anteriorLogHttp;
    if (anteriorCuerpo === undefined) delete process.env.LOG_HTTP_BODY; else process.env.LOG_HTTP_BODY = anteriorCuerpo;
    await new Promise((res) => servidor.close(res));
  }
});
