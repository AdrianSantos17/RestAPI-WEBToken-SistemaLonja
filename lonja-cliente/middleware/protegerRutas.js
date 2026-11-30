import { apiConSesion, ErrorAPI } from '../services/api.js';
import { opcionesCookie } from '../helpers/web.js';

// Autenticación delegada a la API
export default async function rutaProteger(req, res, next) {
  if (!req.cookies?._token) return res.redirect('/');
  try {
    const usuario = await apiConSesion(req, '/comprador/me');
    req.usuario = usuario;
    res.locals.usuario = usuario;
    return next();
  } catch (error) {
    if (error instanceof ErrorAPI && error.status === 401) {
      res.clearCookie('_token', opcionesCookie);
      return res.redirect('/?sesion=expirada');
    }
    return next(error);
  }
}
