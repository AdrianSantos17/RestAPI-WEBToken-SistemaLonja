import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../app.js';
import jwt from 'jsonwebtoken';
const conServidor = async (callback) => {
  const server = app.listen(0);
  await new Promise((res) => server.once('listening', res));
  const base = `http://127.0.0.1:${server.address().port}`;
  try { await callback(base); }
  finally { await new Promise((res) => server.close(res)); }
};
test('La ruta raíz responde JSON como en REST_API.pdf y no HTML', () => conServidor(async (base) => {
  const res = await fetch(base + '/');
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type') || '', /application\/json/);
  const json = await res.json();
  assert.equal(json.mensaje, 'API REST con Sequelize - Sistema Lonja');
  assert.equal(json.endpoints.compradores, '/api/comprador');
  assert.equal(json.endpoints.compras, '/api/compra');
  assert.ok(!Object.hasOwn(json.endpoints, 'usuarios'));
}));
test('La ruta /api ofrece el mismo JSON que /', () => conServidor(async (base) => {
  const [a, b] = await Promise.all([fetch(base + '/'), fetch(base + '/api')]);
  assert.deepEqual(await a.json(), await b.json());
}));
test('Se elimina la página HTML y sus recursos estáticos', () => conServidor(async (base) => {
  for (const ruta of ['/bootstrap/css/bootstrap.min.css', '/css/estilos.css']) {
    const res = await fetch(base + ruta);
    assert.equal(res.status, 404);
    assert.match(res.headers.get('content-type') || '', /application\/json/);
    assert.equal((await res.json()).error, 'Ruta no encontrada');
  }
}));
test('Las rutas CRUD requieren JWT, sin acceso a la BD en este test', () => conServidor(async (base) => {
  for (const ruta of ['/api/comprador', '/api/comprador/me', '/api/compra', '/api/lote']) {
    const res = await fetch(base + ruta);
    assert.equal(res.status, 401);
    assert.match((await res.json()).error, /Token requerido/);
  }
}));
test('Sin registro público y sin /api/usuario', () => conServidor(async (base) => {
  for (const ruta of ['/api/usuario', '/api/auth/register']) {
    const res = await fetch(base + ruta);
    assert.equal(res.status, 404);
  }
}));

test('Un JWT antiguo con id_usuario se rechaza con 401 y no provoca error SQL', () => conServidor(async (base) => {
  process.env.JWT_SECRET = 'secreto-para-pruebas-de-compatibilidad';
  const token = jwt.sign({ id_usuario: 1, rol: 'admin' }, process.env.JWT_SECRET, { expiresIn: '2h' });
  const respuesta = await fetch(base + '/api/comprador/me', { headers: { Authorization: `Bearer ${token}` } });
  assert.equal(respuesta.status, 401);
  assert.match((await respuesta.json()).error, /versión anterior/);
}));
