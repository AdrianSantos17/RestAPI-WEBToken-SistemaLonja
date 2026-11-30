import { Comprador } from '../models/index.js';
import { verificarToken } from '../helpers/tokens.js';
import { asyncHandler, ApiError } from '../helpers/api.js';

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const [esquema, token, extra] = (req.headers.authorization || '').split(' ');
  if (esquema !== 'Bearer' || !token || extra) throw new ApiError(401, 'Token requerido.');
  let payload;
  try { payload = verificarToken(token); }
  catch (error) { throw new ApiError(401, error.name === 'TokenExpiredError' ? 'Token expirado.' : 'Token inválido.'); }
  if (!Number.isInteger(payload.codigo_cpr) || payload.codigo_cpr < 1) throw new ApiError(401, 'Token de una versión anterior: vuelve a iniciar sesión.');
  // Verificación del rol actual
  const comprador = await Comprador.findByPk(payload.codigo_cpr);
  if (!comprador || !comprador.activo || !comprador.confirmar || !comprador.password || !comprador.usuario) {
    throw new ApiError(401, 'La cuenta no está activa o no está confirmada.');
  }
  req.user = { codigo_cpr: comprador.codigo_cpr, usuario: comprador.usuario, rol: comprador.rol };
  next();
});
export const soloAdmin = (req, _res, next) => {
  if (req.user?.rol !== 'admin') return next(new ApiError(403, 'Solo el administrador puede realizar esta operación.'));
  next();
};
