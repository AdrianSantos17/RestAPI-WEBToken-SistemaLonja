import { api } from '../services/api.js';
import { ejecutar, opcionesCookie } from '../helpers/web.js';

const cookie = { ...opcionesCookie, maxAge: 2 * 60 * 60 * 1000 };

export const login = (req, res) => {
  if (req.cookies?._token) return res.redirect('/inicio');
  return res.render('login/login', {
    mensaje: req.query.sesion ? 'Tu sesión expiró. Inicia sesión nuevamente.' : null,
    errores: []
  });
};

export const credenciales = ejecutar(async (req, res) => {
  const nombre = String(req.body?.nombre || '').trim();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!nombre || !password) {
    return res.status(400).render('login/login', {
      mensaje: 'Completa el usuario y la contraseña.', errores: []
    });
  }
  try {
    const respuesta = await api('/auth/login', { method: 'POST', body: { nombre, password } });
    if (!respuesta?.token) throw new Error('La API no devolvió un token de sesión.');
    return res.cookie('_token', respuesta.token, cookie).redirect('/inicio');
  } catch (error) {
    if ([400, 401, 403].includes(error.status)) {
      return res.status(error.status).render('login/login', { mensaje: error.message, errores: [] });
    }
    throw error;
  }
});

export const principal = (req, res) => res.render('index', { titulo: 'Sistema Lonja', usuario: req.usuario });
export const cerrarSesion = (_req, res) => res.clearCookie('_token', cookie).redirect('/');
