import jwt from 'jsonwebtoken';
import { randomBytes, createHash } from 'node:crypto';
const secreto = () => process.env.JWT_SECRET || process.env.SC_JWT;
export const firmarToken = (comprador) => {
  if (!secreto()) throw new Error('Configura JWT_SECRET en .env.');
  return jwt.sign({ codigo_cpr: comprador.codigo_cpr, rol: comprador.rol }, secreto(), { expiresIn: '2h' });
};
export const verificarToken = (token) => jwt.verify(token, secreto(), { algorithms: ['HS256'] });
export const generarConfirmacion = () => randomBytes(32).toString('hex');
export const hashConfirmacion = (token) => createHash('sha256').update(token).digest('hex');
export const DURACION_CONFIRMACION = 24 * 60 * 60 * 1000;
