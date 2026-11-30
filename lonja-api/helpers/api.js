import { validationResult } from 'express-validator';

export class ApiError extends Error {
  constructor(status, message, detalles) {
    super(message);
    this.status = status;
    this.detalles = detalles;
  }
}

export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export const validar = (reglas) => [
  ...reglas,
  (req, res, next) => {
    const errores = validationResult(req).array().map((e) => ({ campo: e.path, mensaje: e.msg }));
    if (errores.length) return res.status(400).json({ error: 'Revisa los datos enviados.', errores });
    next();
  }
];

export const validarId = (nombre = 'id') => (req, _res, next) => {
  const valor = String(req.params[nombre] ?? '');
  if (!/^\d+$/.test(valor) || !Number.isSafeInteger(Number(valor)) || Number(valor) < 1) {
    return next(new ApiError(400, `El identificador ${nombre} no es válido.`));
  }
  next();
};

export const camposPermitidos = (fuente, campos) => Object.fromEntries(
  campos.filter((campo) => Object.prototype.hasOwnProperty.call(fuente, campo)).map((campo) => [campo, fuente[campo]])
);

export const fechaDiaValida = (valor) => {
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const [a, m, d] = valor.split('-').map(Number);
  const fecha = new Date(Date.UTC(a, m - 1, d));
  return fecha.getUTCFullYear() === a && fecha.getUTCMonth() + 1 === m && fecha.getUTCDate() === d;
};

export const fechaSQL = (valor) => {
  if (!fechaDiaValida(valor)) throw new ApiError(400, 'La fecha debe ser válida y usar AAAA-MM-DD.');
  return `${valor}T00:00:00`;
};

export const manejadorErrores = (error, _req, res, _next) => {
  if (res.headersSent) return;
  const tipo = error?.name;
  if (tipo === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({ error: 'El registro ya existe o contiene un valor duplicado.' });
  }
  if (tipo === 'SequelizeForeignKeyConstraintError') {
    return res.status(409).json({ error: 'No se puede completar la operación por una relación de base de datos.' });
  }
  if (tipo === 'SequelizeValidationError' || (tipo === 'SequelizeDatabaseError' && /incorrect|truncated|out of range/i.test(error?.parent?.message || ''))) {
    return res.status(400).json({ error: 'Los datos no cumplen las restricciones de la base de datos.' });
  }
  if (error instanceof SyntaxError && 'body' in error) {
    return res.status(400).json({ error: 'El cuerpo JSON no es válido.' });
  }
  if (error instanceof ApiError && error.status >= 400 && error.status <= 599) {
    return res.status(error.status).json({ error: error.message, ...(error.detalles ? { errores: error.detalles } : {}) });
  }
  console.error('Error interno API:', error?.name || 'Error');
  return res.status(500).json({ error: 'Error interno del servidor.' });
};
