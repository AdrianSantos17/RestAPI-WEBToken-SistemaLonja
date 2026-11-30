import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { calcularPrecioTotal } from '../helpers/calculos.js';
import { fechaDiaValida, fechaSQL } from '../helpers/api.js';
import { firmarToken, verificarToken, generarConfirmacion, hashConfirmacion } from '../helpers/tokens.js';
import { perfilPublico } from '../helpers/comprador.js';

test('El importe de compra conserva el cálculo original', () => {
  assert.equal(calcularPrecioTotal('12.50', '19.99'), '249.88');
  assert.equal(calcularPrecioTotal('1.00', '0.01'), '0.01');
});
test('Valida fechas, incluidos los años bisiestos', () => {
  assert.equal(fechaDiaValida('2024-02-29'), true);
  assert.equal(fechaDiaValida('2026-02-29'), false);
  assert.equal(fechaSQL('2026-11-15'), '2026-11-15T00:00:00');
});
test('JWT usa comprador.codigo_cpr en lugar de usuario.id_usuario', () => {
  process.env.JWT_SECRET = 'secreto-unico-para-pruebas-locales';
  const datos = verificarToken(firmarToken({ codigo_cpr: 15, rol: 'comprador' }));
  assert.equal(datos.codigo_cpr, 15);
  assert.equal(datos.rol, 'comprador');
  assert.equal(datos.id_usuario, undefined);
  assert.ok(datos.exp > datos.iat);
});
test('La confirmación por correo usa token aleatorio y hash SHA256', () => {
  const token = generarConfirmacion();
  assert.equal(token.length, 64);
  assert.equal(hashConfirmacion(token).length, 64);
  assert.notEqual(hashConfirmacion(token), token);
});
test('El JSON público nunca envía contraseña ni token de confirmación', () => {
  const resultado = perfilPublico({ codigo_cpr: 8, nombre: 'Ana', usuario: 'ana', rol: 'comprador',
    password: 'hash-secreto', token: 'no-publicar', confirmar: true });
  assert.equal(resultado.codigo_cpr, 8);
  assert.ok(!Object.hasOwn(resultado, 'password'));
  assert.ok(!Object.hasOwn(resultado, 'token'));
});
test('La conexión utiliza bd.js y el código no migra ni sincroniza tablas', () => {
  const conexion = readFileSync(new URL('../config/bd.js', import.meta.url), 'utf8');
  const verificacion = readFileSync(new URL('../config/verificarEsquema.js', import.meta.url), 'utf8');
  assert.match(conexion, /new Sequelize\(/);
  assert.doesNotMatch(conexion, /\.sync\s*\(|CREATE TABLE|ALTER TABLE/i);
  assert.match(verificacion, /information_schema\.COLUMNS/);
  assert.doesNotMatch(verificacion, /database\//);
});
