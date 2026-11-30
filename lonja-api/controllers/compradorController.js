import { Op } from 'sequelize';
import db from '../config/bd.js';
import { Comprador } from '../models/index.js';
import { ApiError, asyncHandler, camposPermitidos } from '../helpers/api.js';
import { atributosPublicos, perfilPublico } from '../helpers/comprador.js';
import { generarConfirmacion, hashConfirmacion, DURACION_CONFIRMACION } from '../helpers/tokens.js';
import { enviarCorreoConfirmacion } from '../helpers/correo.js';

const camposEditables = ['nombre', 'apellido_paterno', 'apellido_materno', 'direccion', 'correo', 'usuario', 'password'];
const limites = { nombre: 15, apellido_paterno: 15, apellido_materno: 15, direccion: 200, usuario: 50 };

const enviar = async (cuenta, token) => {
  try {
    await enviarCorreoConfirmacion({ nombre: cuenta.nombre, email: cuenta.correo, token });
    return true;
  } catch (error) {
    console.error('No se pudo enviar la confirmación:', error.message);
    return false;
  }
};

// Visibilidad de compradores por rol
export const listar = asyncHandler(async (req, res) => {
  const todos = req.query.todos === '1' && req.user.rol === 'admin';
  const where = todos ? {} : { rol: 'comprador', activo: true, confirmar: true, usuario: { [Op.ne]: null }, password: { [Op.ne]: null } };
  const cuentas = await Comprador.findAll({ where, attributes: atributosPublicos,
    order: [['apellido_paterno', 'ASC'], ['nombre', 'ASC'], ['codigo_cpr', 'ASC']] });
  res.json(cuentas);
});
export const me = asyncHandler(async (req, res) => {
  const cuenta = await Comprador.findByPk(req.user.codigo_cpr, { attributes: atributosPublicos });
  if (!cuenta) throw new ApiError(404, 'Cuenta no encontrada.');
  res.json(cuenta);
});
export const detalle = asyncHandler(async (req, res) => {
  if (req.user.rol !== 'admin' && Number(req.params.codigo) !== Number(req.user.codigo_cpr)) {
    throw new ApiError(403, 'Solo puedes consultar tu propia cuenta.');
  }
  const cuenta = await Comprador.findByPk(req.params.codigo, { attributes: atributosPublicos });
  if (!cuenta) throw new ApiError(404, 'Comprador no encontrado.');
  res.json(cuenta);
});

export const crear = asyncHandler(async (req, res) => {
  const { codigo_cpr, nombre, apellido_paterno, apellido_materno, direccion, correo, usuario, password } = req.body;
  const correoNormalizado = correo.trim().toLowerCase();
  const token = generarConfirmacion();
  const resultado = await db.transaction(async (transaction) => {
    const [usuarioDuplicado, correoDuplicado, existente] = await Promise.all([
      Comprador.findOne({ where: { usuario }, transaction }),
      Comprador.findOne({ where: { correo: correoNormalizado }, transaction }),
      Comprador.findByPk(codigo_cpr, { transaction, lock: transaction.LOCK.UPDATE })
    ]);
    if (usuarioDuplicado) throw new ApiError(409, 'Ese nombre de usuario ya existe.');
    if (correoDuplicado && Number(correoDuplicado.codigo_cpr) !== Number(codigo_cpr)) {
      throw new ApiError(409, 'El correo ya pertenece a otro comprador.');
    }
    const campos = { usuario, password, nombre, apellido_paterno, apellido_materno, direccion,
      correo: correoNormalizado, rol: 'comprador', confirmar: false, activo: true,
      token: hashConfirmacion(token), tokenExpira: new Date(Date.now() + DURACION_CONFIRMACION) };
    if (existente) {
      if (existente.usuario || existente.password) throw new ApiError(409, 'El comprador ya tiene una cuenta: edítala desde administración.');
      if (existente.correo && existente.correo.trim().toLowerCase() !== correoNormalizado) {
        throw new ApiError(409, 'El correo debe coincidir con el registro histórico del comprador.');
      }
      await existente.update(campos, { transaction });
      return existente;
    }
    return Comprador.create({ codigo_cpr, ...campos }, { transaction });
  });
  const enviado = await enviar(resultado, token);
  res.status(201).json({ mensaje: enviado
    ? 'Comprador registrado. Se envió el correo de confirmación.'
    : 'Comprador registrado pendiente. No se pudo enviar el correo; utiliza Reenviar confirmación.',
    correo_enviado: enviado, comprador: perfilPublico(resultado) });
});

export const editar = asyncHandler(async (req, res) => {
  const valores = req.body || {};
  const cambios = camposPermitidos(valores, camposEditables);
  if (!Object.keys(cambios).length) throw new ApiError(400, 'No se enviaron cambios.');
  for (const [campo, max] of Object.entries(limites)) {
    if (campo in cambios && (typeof cambios[campo] !== 'string' || !cambios[campo].trim() || cambios[campo].trim().length > max)) {
      throw new ApiError(400, `El campo ${campo} es obligatorio y admite máximo ${max} caracteres.`);
    }
    if (campo in cambios) cambios[campo] = cambios[campo].trim();
  }
  if ('password' in cambios && (typeof cambios.password !== 'string' || cambios.password.length < 8 || cambios.password.length > 72)) {
    throw new ApiError(400, 'La contraseña debe tener entre 8 y 72 caracteres.');
  }
  if ('correo' in cambios && (typeof cambios.correo !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cambios.correo) || cambios.correo.length > 120)) {
    throw new ApiError(400, 'El correo electrónico es inválido.');
  }
  let nuevoToken = null;
  const comprador = await db.transaction(async (transaction) => {
    const actual = await Comprador.findByPk(req.params.codigo, { transaction, lock: transaction.LOCK.UPDATE });
    if (!actual) throw new ApiError(404, 'Comprador no encontrado.');
    if (!actual.usuario) throw new ApiError(409, 'Primero debes registrar una cuenta para el comprador histórico.');
    if ('correo' in cambios) {
      cambios.correo = cambios.correo.trim().toLowerCase();
      if (actual.correo !== cambios.correo) {
        nuevoToken = generarConfirmacion();
        cambios.confirmar = false;
        cambios.token = hashConfirmacion(nuevoToken);
        cambios.tokenExpira = new Date(Date.now() + DURACION_CONFIRMACION);
      }
    }
    await actual.update(cambios, { transaction });
    return actual;
  });
  const enviado = nuevoToken ? await enviar(comprador, nuevoToken) : null;
  res.json({ mensaje: nuevoToken ? (enviado ? 'Comprador actualizado. Confirma el nuevo correo.' : 'Comprador actualizado, pero no se pudo enviar el correo.') : 'Comprador actualizado.',
    comprador: perfilPublico(comprador), ...(nuevoToken ? { correo_enviado: enviado } : {}) });
});

export const reenviarConfirmacion = asyncHandler(async (req, res) => {
  const comprador = await Comprador.findByPk(req.params.codigo);
  if (!comprador) throw new ApiError(404, 'Comprador no encontrado.');
  if (!comprador.activo || !comprador.usuario) throw new ApiError(409, 'Primero activa o registra la cuenta.');
  if (comprador.confirmar) throw new ApiError(409, 'La cuenta ya está confirmada.');
  if (!comprador.correo) throw new ApiError(400, 'El comprador no tiene correo.');
  const token = generarConfirmacion();
  await comprador.update({ token: hashConfirmacion(token), tokenExpira: new Date(Date.now() + DURACION_CONFIRMACION) });
  if (!(await enviar(comprador, token))) throw new ApiError(503, 'No se pudo enviar el correo de confirmación.');
  res.json({ mensaje: 'Correo de confirmación reenviado.' });
});

export const eliminar = asyncHandler(async (req, res) => {
  if (Number(req.params.codigo) === Number(req.user.codigo_cpr)) {
    throw new ApiError(403, 'No puedes desactivar tu propia cuenta.');
  }
  const comprador = await Comprador.findByPk(req.params.codigo);
  if (!comprador) throw new ApiError(404, 'Comprador no encontrado.');
  if (comprador.rol === 'admin') throw new ApiError(403, 'No se permite desactivar una cuenta administradora desde este endpoint.');
  // Baja lógica y compras históricas
  await comprador.update({ activo: false, token: null, tokenExpira: null });
  res.json({ mensaje: 'Cuenta desactivada. Su historial de compras se conserva.' });
});

export const activar = asyncHandler(async (req, res) => {
  const comprador = await Comprador.findByPk(req.params.codigo);
  if (!comprador) throw new ApiError(404, 'Comprador no encontrado.');
  if (!comprador.usuario || !comprador.password) throw new ApiError(409, 'Primero registra una cuenta con usuario y contraseña.');
  await comprador.update({ activo: true });
  res.json({ mensaje: comprador.confirmar ? 'Cuenta reactivada.' : 'Cuenta reactivada; falta confirmar el correo.', comprador: perfilPublico(comprador) });
});
