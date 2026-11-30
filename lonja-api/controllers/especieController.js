import { Especie, Lote, Tipo } from '../models/index.js';
import { ApiError, asyncHandler } from '../helpers/api.js';

const seleccionar = (data) => ({ nombre: data.nombre, id_lte: data.id_lte, id_tpo: data.id_tpo, imagen: data.imagen || null });
const verificarReferencias = async (data) => {
  const [lote, tipo] = await Promise.all([Lote.findByPk(data.id_lte), Tipo.findByPk(data.id_tpo)]);
  if (!lote || !tipo) throw new ApiError(400, 'El lote o el tipo seleccionado no existe.');
};
export const listar = asyncHandler(async (_req, res) => {
  res.json(await Especie.findAll({
    include: [
      { model: Lote, as: 'lote', attributes: ['id_lte', 'fecha'] },
      { model: Tipo, as: 'tipo', attributes: ['id_tpo', 'nombre'] }
    ], order: [['nombre', 'ASC']]
  }));
});
export const detalle = asyncHandler(async (req, res) => {
  const especie = await Especie.findByPk(req.params.id, { include: ['lote', 'tipo'] });
  if (!especie) throw new ApiError(404, 'Especie no encontrada.');
  res.json(especie);
});
export const crear = asyncHandler(async (req, res) => {
  await verificarReferencias(req.body);
  const especie = await Especie.create(seleccionar(req.body));
  res.status(201).json({ mensaje: 'Especie registrada correctamente.', especie });
});
export const actualizar = asyncHandler(async (req, res) => {
  const especie = await Especie.findByPk(req.params.id);
  if (!especie) throw new ApiError(404, 'Especie no encontrada.');
  await verificarReferencias(req.body);
  await especie.update(seleccionar(req.body));
  res.json({ mensaje: 'Especie actualizada correctamente.', especie });
});
export const eliminar = asyncHandler(async (req, res) => {
  const especie = await Especie.findByPk(req.params.id);
  if (!especie) throw new ApiError(404, 'Especie no encontrada.');
  await especie.destroy(); res.status(204).send();
});
