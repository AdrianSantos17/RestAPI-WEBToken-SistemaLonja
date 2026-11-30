import { Op } from 'sequelize';
import { Comprador } from '../models/index.js';
import { ApiError, asyncHandler } from '../helpers/api.js';
import { firmarToken, hashConfirmacion } from '../helpers/tokens.js';
import { perfilPublico } from '../helpers/comprador.js';

export const login = asyncHandler(async (req, res) => {
  const { nombre, email, password } = req.body || {};
  if ((!nombre && !email) || typeof password !== 'string' || !password) {
    throw new ApiError(400, 'Envía nombre (o email) y password.');
  }
  const where = email ? { correo: String(email).trim().toLowerCase() } : { usuario: String(nombre).trim() };
  const comprador = await Comprador.findOne({ where });
  if (!comprador || !comprador.activo || !(await comprador.verificandoClave(password))) {
    throw new ApiError(401, 'Credenciales inválidas.');
  }
  if (!comprador.confirmar) throw new ApiError(403, 'La cuenta está pendiente de confirmación por correo.');
  res.json({ mensaje: 'Inicio de sesión correcto.', token: firmarToken(comprador), comprador: perfilPublico(comprador) });
});

export const confirmarCuenta = asyncHandler(async (req, res) => {
  const token = String(req.params.token || '');
  if (!/^[a-f0-9]{64}$/i.test(token)) throw new ApiError(400, 'Enlace de confirmación inválido.');
  const comprador = await Comprador.findOne({ where: { token: { [Op.in]: [hashConfirmacion(token), token] } } });
  if (!comprador || !comprador.tokenExpira || new Date(comprador.tokenExpira).getTime() <= Date.now()) {
    throw new ApiError(400, 'El enlace de confirmación no existe o ha caducado.');
  }
  await comprador.update({ confirmar: true, token: null, tokenExpira: null });
  res.json({ mensaje: 'Correo confirmado. Ya puedes iniciar sesión.', confirmado: true });
});
