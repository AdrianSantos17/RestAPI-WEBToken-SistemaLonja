import test from 'node:test';
import assert from 'node:assert/strict';
import { Comprador, Lote } from '../models/index.js';
import { catalogos } from '../controllers/compraController.js';

test('Catálogos devuelve compradores y lotesDisponibles', async (t) => {
  const compradores = [{ codigo_cpr: 2 }];
  const lotesDisponibles = [{ id_lte: 1 }];
  t.mock.method(Comprador, 'findAll', async () => compradores);
  t.mock.method(Lote, 'scope', () => ({ findAll: async () => lotesDisponibles }));
  let salida;
  await catalogos({}, { json: (data) => { salida = data; } }, (error) => { throw error; });
  assert.deepEqual(salida, { compradores, lotesDisponibles });
});
