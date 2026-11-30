import { Lote, Especie, Compra } from '../models/index.js';
import { ApiError, asyncHandler, fechaSQL } from '../helpers/api.js';

const seleccionar = (data) => ({
  kilos: data.kilos, numero_cajas: data.numero_cajas,
  precio_kilo_salida: data.precio_kilo_salida, fecha: fechaSQL(data.fecha)
});

export const listar = asyncHandler(async (_req, res) => {
  res.json(await Lote.findAll({ include: [{ model: Especie, as: 'especies', attributes: ['id_epe', 'nombre'] }], order: [['fecha', 'DESC'], ['id_lte', 'DESC']] }));
});
export const detalle = asyncHandler(async (req, res) => {
  const lote = await Lote.findByPk(req.params.id, { include: [{ model: Especie, as: 'especies' }] });
  if (!lote) throw new ApiError(404, 'Lote no encontrado.');
  res.json(lote);
});
export const disponibles = asyncHandler(async (_req, res) => {
  res.json(await Lote.scope('disponibles').findAll({
    include: [{ model: Especie, as: 'especies', attributes: ['id_epe', 'nombre'] }],
    order: [['fecha', 'DESC'], ['id_lte', 'DESC']]
  }));
});
export const crear = asyncHandler(async (req, res) => {
  const lote = await Lote.create(seleccionar(req.body));
  res.status(201).json({ mensaje: 'Lote registrado correctamente.', lote });
});
export const actualizar = asyncHandler(async (req, res) => {
  const lote = await Lote.findByPk(req.params.id);
  if (!lote) throw new ApiError(404, 'Lote no encontrado.');
  await lote.update(seleccionar(req.body));
  res.json({ mensaje: 'Lote actualizado correctamente.', lote });
});
export const eliminar = asyncHandler(async (req, res) => {
  const lote = await Lote.findByPk(req.params.id);
  if (!lote) throw new ApiError(404, 'Lote no encontrado.');
  if (await Especie.count({ where: { id_lte: lote.id_lte } }) || await Compra.count({ where: { id_cmp: lote.id_lte } })) {
    throw new ApiError(409, 'No se puede eliminar un lote con especies o compras relacionadas.');
  }
  await lote.destroy(); res.status(204).send();
});
