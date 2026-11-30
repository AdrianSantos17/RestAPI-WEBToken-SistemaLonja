import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';

let apiServer, clienteServer, url;
const recibidos = [];
const enviar = (res, status, datos) => {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(datos));
};
const comprador = { codigo_cpr: 15, nombre: 'Ana', apellido_paterno: 'López', apellido_materno: 'Díaz', direccion: 'Veracruz', correo: 'ana@ejemplo.com', usuario: 'ana', rol: 'comprador', activo: true, confirmar: true };
const admin = { codigo_cpr: 1, nombre: 'Admin', apellido_paterno: 'Sin dato', apellido_materno: 'Sin dato', direccion: 'Oficina', correo: null, usuario: 'administrador', rol: 'admin', activo: true, confirmar: true };

before(async () => {
  apiServer = http.createServer(async (req, res) => {
    let raw = ''; for await (const parte of req) raw += parte;
    const body = raw ? JSON.parse(raw) : null;
    const pathname = new URL(req.url, 'http://localhost').pathname;
    recibidos.push({ pathname, method: req.method, auth: req.headers.authorization, body });
    if (pathname === '/api/auth/login' && req.method === 'POST') {
      if (body.nombre === 'invalido') return enviar(res, 401, { error: 'Credenciales inválidas.' });
      return enviar(res, 200, { token: 'jwt-prueba', comprador: admin });
    }
    if (pathname === '/api/auth/confirmar/abc123') return enviar(res, 200, { mensaje: 'Correo confirmado.', confirmado: true });
    const autorizado = req.headers.authorization === 'Bearer jwt-prueba' || req.headers.authorization === 'Bearer jwt-comprador';
    if (!autorizado) return enviar(res, 401, { error: 'Token requerido.' });
    const esAdmin = req.headers.authorization === 'Bearer jwt-prueba';
    if (pathname === '/api/comprador/me') return enviar(res, 200, esAdmin ? admin : comprador);
    if (pathname === '/api/comprador' && req.method === 'GET') return enviar(res, 200, esAdmin ? [admin, comprador] : [comprador]);
    if (pathname === '/api/comprador' && req.method === 'POST') {
      if (!esAdmin) return enviar(res, 403, { error: 'Solo el administrador.' });
      return enviar(res, 201, { mensaje: 'Comprador registrado.', correo_enviado: true, comprador });
    }
    if (pathname === '/api/comprador/15' && req.method === 'GET') return enviar(res, 200, comprador);
    if (pathname === '/api/comprador/15' && req.method === 'PUT') return enviar(res, 200, { mensaje: 'Comprador actualizado.', comprador });
    if (pathname === '/api/comprador/15' && req.method === 'DELETE') return enviar(res, 200, { mensaje: 'Cuenta desactivada. Sus compras se conservan.' });
    if (pathname === '/api/comprador/15/reenviar' || pathname === '/api/comprador/15/activar') return enviar(res, 200, { mensaje: 'Operación correcta.' });
    if (pathname === '/api/lote' && req.method === 'GET') return enviar(res, 200, [{ id_lte: 1, kilos: '25.00', numero_cajas: 5, precio_kilo_salida: '30.00', fecha: '2026-11-15T00:00:00', especies: [] }]);
    if (pathname === '/api/lote' && req.method === 'POST') return enviar(res, 201, { mensaje: 'Lote registrado.', lote: { id_lte: 2 } });
    if (pathname === '/api/tipo') return enviar(res, 200, [{ id_tpo: 1, nombre: 'Pescado', especies: [] }]);
    if (pathname === '/api/especie') return enviar(res, 200, [{ id_epe: 1, nombre: 'Pargo', id_lte: 1, id_tpo: 1, lote: { id_lte: 1 }, tipo: { nombre: 'Pescado' } }]);
    if (pathname === '/api/compra/catalogos') return enviar(res, 200, {
      compradores: [comprador], lotesDisponibles: [{ id_lte: 1, kilos: 25, numero_cajas: 5, especies: [] }]
    });
    if (pathname === '/api/compra' && req.method === 'GET') return enviar(res, 200, []);
    if (pathname === '/api/compra' && req.method === 'POST') return enviar(res, 201, { mensaje: 'Compra registrada.', compra: { id_cmp: 1 } });
    if (pathname === '/api/reporte') return enviar(res, 200, { fecha: '2026-11-15', fechaLegible: '15/11/2026', compras: [], resumen: { cantidadCompras: 0, totalKilos: '0.00', totalVentas: '0.00', compradoresUnicos: 0 } });
    return enviar(res, 404, { error: 'No encontrado.' });
  });
  await new Promise(resolve => apiServer.listen(0, '127.0.0.1', resolve));
  process.env.API_URL = `http://127.0.0.1:${apiServer.address().port}/api`;
  process.env.NODE_ENV = 'test';
  const { default: app } = await import('../index.js');
  clienteServer = app.listen(0, '127.0.0.1');
  await new Promise(resolve => clienteServer.once('listening', resolve));
  url = `http://127.0.0.1:${clienteServer.address().port}`;
});
after(async () => {
  if (clienteServer) await new Promise(res => clienteServer.close(res));
  if (apiServer) await new Promise(res => apiServer.close(res));
});
const pedir = (ruta, opts = {}) => fetch(url + ruta, { redirect: 'manual', ...opts });
const headersAdmin = { Cookie: '_token=jwt-prueba' };
const form = (cuerpo, cookie = '_token=jwt-prueba') => ({ method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Cookie: cookie }, body: new URLSearchParams(cuerpo).toString() });

test('Login conserva interfaz Bootstrap y crea cookie httpOnly con JWT', async () => {
  const vista = await pedir('/');
  assert.equal(vista.status, 200);
  assert.match(await vista.text(), /bootstrap\/css\/bootstrap\.min\.css/);
  const login = await pedir('/credenciales', form({ nombre: 'administrador', password: 'claveSegura' }, ''));
  assert.equal(login.status, 302);
  assert.match(login.headers.get('set-cookie'), /HttpOnly/i);
  assert.ok(recibidos.some(r => r.pathname === '/api/auth/login' && r.body.nombre === 'administrador'));
});
test('Comprador y admin comparten todas las pantallas operativas', async () => {
  for (const cuenta of ['_token=jwt-prueba', '_token=jwt-comprador']) {
    for (const ruta of ['/inicio', '/compradores', '/lotes', '/lotes/nuevo', '/especies', '/especies/nuevo', '/tipos', '/tipos/nuevo', '/compras', '/compras/nuevo', '/reportes?fecha=2026-11-15']) {
      const r = await pedir(ruta, { headers: { Cookie: cuenta } });
      assert.equal(r.status, 200, `${ruta}: ${r.status}: ${await r.text()}`);
    }
  }
});
test('No existe administración independiente de usuarios; redirige a Compradores', async () => {
  const r = await pedir('/usuarios', { headers: headersAdmin });
  assert.equal(r.status, 302);
  assert.equal(r.headers.get('location'), '/compradores');
});
test('Solo admin abre el formulario de alta de compradores', async () => {
  assert.equal((await pedir('/compradores/nuevo', { headers: headersAdmin })).status, 200);
  assert.equal((await pedir('/compradores/nuevo', { headers: { Cookie: '_token=jwt-comprador' } })).status, 403);
});
test('Alta de comprador manda un único JSON a POST /api/comprador', async () => {
  const cuerpo = { codigo_cpr: '15', usuario: 'ana', nombre: 'Ana', apellido_paterno: 'López', apellido_materno: 'Díaz', direccion: 'Veracruz', correo: 'ana@ejemplo.com', password: 'claveSegura' };
  const r = await pedir('/compradores', form(cuerpo));
  assert.equal(r.status, 302);
  const req = recibidos.findLast(r => r.pathname === '/api/comprador' && r.method === 'POST');
  assert.equal(req.auth, 'Bearer jwt-prueba');
  assert.deepEqual(req.body, cuerpo);
});
test('Edición de comprador sin contraseña no envía password en JSON', async () => {
  const r = await pedir('/compradores/15/editar', form({ nombre: 'Ana', apellido_paterno: 'López', apellido_materno: 'Díaz', direccion: 'Veracruz', usuario: 'ana', correo: 'ana@ejemplo.com', password: '' }));
  assert.equal(r.status, 302);
  const req = recibidos.findLast(r => r.pathname === '/api/comprador/15' && r.method === 'PUT');
  assert.ok(!Object.hasOwn(req.body, 'password'));
});
test('Baja del comprador conserva compras y usa DELETE JSON', async () => {
  const r = await pedir('/compradores/15/desactivar', form({}));
  assert.equal(r.status, 302);
  assert.ok(recibidos.some(r => r.pathname === '/api/comprador/15' && r.method === 'DELETE'));
});
test('El registro de compras continúa usando codigo_cpr', async () => {
  const r = await pedir('/compras', form({ id_cmp: 1, codigo_cpr: 15, precio_kilo_final: '45.50', fecha: '2026-11-15' }));
  assert.equal(r.status, 302);
  const req = recibidos.findLast(r => r.pathname === '/api/compra' && r.method === 'POST');
  assert.equal(req.body.codigo_cpr, '15');
});
test('Confirmación de correo se procesa sin sesión en Cliente', async () => {
  const r = await pedir('/compradores/confirmar/abc123');
  assert.equal(r.status, 200);
  assert.match(await r.text(), /Correo confirmado/);
});
test('Sin JWT el cliente protege sus pantallas', async () => {
  const r = await pedir('/inicio');
  assert.equal(r.status, 302);
  assert.equal(r.headers.get('location'), '/');
});
