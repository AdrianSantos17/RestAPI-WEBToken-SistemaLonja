import { Tipo, Especie } from '../models/index.js';
import { ApiError, asyncHandler } from '../helpers/api.js';

export const listar = asyncHandler(async (_req, res) => {
  res.json(await Tipo.findAll({ include: [{ model: Especie, as: 'especies', attributes: ['id_epe'] }], order: [['nombre', 'ASC']] }));
});
export const detalle = asyncHandler(async (req, res) => {
  const tipo = await Tipo.findByPk(req.params.id);
  if (!tipo) throw new ApiError(404, 'Tipo no encontrado.');
  res.json(tipo);
});
export const crear = asyncHandler(async (req, res) => {
  const tipo = await Tipo.create({ nombre: req.body.nombre });
  res.status(201).json({ mensaje: 'Tipo registrado correctamente.', tipo });
});
export const actualizar = asyncHandler(async (req, res) => {
  const tipo = await Tipo.findByPk(req.params.id);
  if (!tipo) throw new ApiError(404, 'Tipo no encontrado.');
  await tipo.update({ nombre: req.body.nombre });
  res.json({ mensaje: 'Tipo actualizado correctamente.', tipo });
});
export const eliminar = asyncHandler(async (req, res) => {
  const tipo = await Tipo.findByPk(req.params.id);
  if (!tipo) throw new ApiError(404, 'Tipo no encontrado.');
  if (await Especie.count({ where: { id_tpo: tipo.id_tpo } })) throw new ApiError(409, 'No se puede eliminar el tipo porque tiene especies relacionadas.');
  await tipo.destroy();
  res.status(204).send();
});
