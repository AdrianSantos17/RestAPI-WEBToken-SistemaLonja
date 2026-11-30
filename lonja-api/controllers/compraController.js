import { Op } from 'sequelize';
import db from '../config/bd.js';
import { Compra, Comprador, Lote, Especie } from '../models/index.js';
import { ApiError, asyncHandler, fechaSQL } from '../helpers/api.js';
import { calcularPrecioTotal } from '../helpers/calculos.js';

const calcularTotalValidado = (kilos, precio) => {
  try { return calcularPrecioTotal(kilos, precio); }
  catch (_error) { throw new ApiError(400, 'El importe total excede la capacidad permitida o no es válido.'); }
};

const incluir = [
  { model: Lote, as: 'lote', attributes: ['id_lte', 'kilos', 'numero_cajas', 'fecha'], include: [{ model: Especie, as: 'especies', attributes: ['id_epe', 'nombre'] }] },
  { model: Comprador, as: 'comprador', attributes: ['codigo_cpr', 'nombre', 'apellido_paterno', 'apellido_materno'] }
];
const verificarComprador = async (codigo, opciones = {}) => {
  const comprador = await Comprador.findByPk(codigo, opciones);
  if (!comprador || comprador.rol !== 'comprador' || !comprador.activo || !comprador.confirmar || !comprador.usuario || !comprador.password) {
    throw new ApiError(400, 'Selecciona un comprador activo y con correo confirmado por el administrador.');
  }
  return comprador;
};

export const listar = asyncHandler(async (_req, res) => {
  res.json(await Compra.findAll({ include: incluir, order: [['fecha', 'DESC'], ['id_cmp', 'DESC']] }));
});
export const detalle = asyncHandler(async (req, res) => {
  const compra = await Compra.findByPk(req.params.id, { include: incluir });
  if (!compra) throw new ApiError(404, 'Compra no encontrada.');
  res.json(compra);
});

export const catalogos = asyncHandler(async (_req, res) => {
  const [compradores, lotesDisponibles] = await Promise.all([
    Comprador.findAll({
      where: { rol: 'comprador', activo: true, confirmar: true,
        usuario: { [Op.ne]: null }, password: { [Op.ne]: null } },
      attributes: ['codigo_cpr', 'nombre', 'apellido_paterno', 'apellido_materno'],
      order: [['apellido_paterno', 'ASC'], ['nombre', 'ASC']]
    }),
    Lote.scope('disponibles').findAll({
      include: [{ model: Especie, as: 'especies', attributes: ['id_epe', 'nombre'] }],
      order: [['fecha', 'DESC'], ['id_lte', 'DESC']]
    })
  ]);
  res.json({ compradores, lotesDisponibles });
});

export const crear = asyncHandler(async (req, res) => {
  const id = Number(req.body.id_cmp);
  const compra = await db.transaction(async (transaction) => {
    const lote = await Lote.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
    if (!lote) throw new ApiError(400, 'El lote seleccionado no existe.');
    await verificarComprador(Number(req.body.codigo_cpr), { transaction });
    if (await Compra.findByPk(id, { transaction })) throw new ApiError(409, 'Este lote ya tiene una compra.');
    const total = calcularTotalValidado(lote.kilos, req.body.precio_kilo_final);
    return Compra.create({
      id_cmp: id,
      codigo_cpr: req.body.codigo_cpr,
      precio_kilo_final: req.body.precio_kilo_final,
      precio_total: total,
      fecha: fechaSQL(req.body.fecha)
    }, { transaction });
  });
  res.status(201).json({ mensaje: 'Compra registrada correctamente.', compra });
});

export const actualizar = asyncHandler(async (req, res) => {
  const compra = await db.transaction(async (transaction) => {
    const actual = await Compra.findByPk(req.params.id, { transaction, lock: transaction.LOCK.UPDATE });
    if (!actual) throw new ApiError(404, 'Compra no encontrada.');
    const lote = await Lote.findByPk(actual.id_cmp, { transaction });
    if (!lote) throw new ApiError(409, 'El lote relacionado no existe.');
    await verificarComprador(Number(req.body.codigo_cpr), { transaction });
    const total = calcularTotalValidado(lote.kilos, req.body.precio_kilo_final);
    await actual.update({
      codigo_cpr: req.body.codigo_cpr,
      precio_kilo_final: req.body.precio_kilo_final,
      precio_total: total,
      fecha: fechaSQL(req.body.fecha)
    }, { transaction });
    return actual;
  });
  res.json({ mensaje: 'Compra actualizada correctamente.', compra });
});
export const eliminar = asyncHandler(async (req, res) => {
  const compra = await Compra.findByPk(req.params.id);
  if (!compra) throw new ApiError(404, 'Compra no encontrada.');
  await compra.destroy();
  res.status(204).send();
});
