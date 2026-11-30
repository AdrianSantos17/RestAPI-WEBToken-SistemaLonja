import { body } from 'express-validator';
import { fechaDiaValida } from './api.js';

const decimalPositivo = (campo, etiqueta, decimalesEnteros = 8) => body(campo)
  .exists({ values: 'falsy' }).withMessage(`${etiqueta} es obligatorio.`).bail()
  .matches(new RegExp(`^\\d{1,${decimalesEnteros}}(\\.\\d{1,2})?$`))
  .withMessage(`${etiqueta} debe ser un decimal positivo con hasta dos decimales.`).bail()
  .custom((valor) => Number(valor) > 0).withMessage(`${etiqueta} debe ser mayor que cero.`);

const entero = (campo, etiqueta, max) => body(campo)
  .exists({ values: 'falsy' }).withMessage(`${etiqueta} es obligatorio.`).bail()
  .isInt({ min: 1, ...(max ? { max } : {}) }).withMessage(`${etiqueta} debe ser un entero válido.`).toInt();

const fecha = () => body('fecha').custom((valor) => fechaDiaValida(valor)).withMessage('Escribe una fecha válida en formato AAAA-MM-DD.');

export const reglasTipo = [
  body('nombre').trim().notEmpty().withMessage('El nombre del tipo es obligatorio.').bail()
    .isLength({ max: 30 }).withMessage('El nombre admite máximo 30 caracteres.')
];

export const reglasLote = [
  decimalPositivo('kilos', 'Los kilos'),
  entero('numero_cajas', 'El número de cajas', 32767),
  decimalPositivo('precio_kilo_salida', 'El precio por kilo'),
  fecha()
];

export const reglasEspecie = [
  body('nombre').trim().notEmpty().withMessage('El nombre de la especie es obligatorio.').bail()
    .isLength({ max: 25 }).withMessage('El nombre admite máximo 25 caracteres.'),
  entero('id_lte', 'El lote'),
  entero('id_tpo', 'El tipo', 32767),
  body('imagen').optional({ values: 'falsy' }).trim().isLength({ max: 100 }).withMessage('La ruta de imagen admite máximo 100 caracteres.')
];

export const reglasCompraCrear = [
  entero('id_cmp', 'El lote'),
  entero('codigo_cpr', 'El comprador', 32767),
  decimalPositivo('precio_kilo_final', 'El precio por kilo final'),
  fecha()
];
export const reglasCompraEditar = reglasCompraCrear.slice(1);

export const reglasComprador = [
  body('codigo_cpr').isInt({ min: 1, max: 32767 }).withMessage('Código de comprador inválido.').toInt(),
  body('nombre').trim().notEmpty().withMessage('El nombre es obligatorio.').bail().isLength({ max: 15 }).withMessage('Nombre: máximo 15 caracteres.'),
  body('apellido_paterno').trim().notEmpty().withMessage('El apellido paterno es obligatorio.').bail().isLength({ max: 15 }).withMessage('Apellido paterno: máximo 15 caracteres.'),
  body('apellido_materno').trim().notEmpty().withMessage('El apellido materno es obligatorio.').bail().isLength({ max: 15 }).withMessage('Apellido materno: máximo 15 caracteres.'),
  body('direccion').trim().notEmpty().withMessage('La dirección es obligatoria.').bail().isLength({ max: 200 }).withMessage('Dirección: máximo 200 caracteres.'),
  body('correo').trim().isEmail().withMessage('Introduce un correo válido.').bail().isLength({ max: 120 }).withMessage('Correo: máximo 120 caracteres.').normalizeEmail(),
  body('usuario').trim().isLength({ min: 3, max: 50 }).withMessage('El usuario debe tener entre 3 y 50 caracteres.'),
  body('password').isString().withMessage('La contraseña es obligatoria.').bail().isLength({ min: 8, max: 72 }).withMessage('Contraseña: 8 a 72 caracteres.')
];
