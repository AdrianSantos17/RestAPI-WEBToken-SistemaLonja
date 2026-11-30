import db from '../config/bd.js';
import { Compra, Comprador, Lote, Especie } from '../models/index.js';
import { ApiError, asyncHandler, fechaDiaValida } from '../helpers/api.js';
import { formatearCentavos } from '../helpers/calculos.js';

const hoyEnMexico = () => {
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Mexico_City', year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(new Date());
  const campo = (name) => partes.find((p) => p.type === name).value;
  return `${campo('year')}-${campo('month')}-${campo('day')}`;
};

// Decimales históricos de MariaDB
const aCentavos = (valor) => {
  const [entero = '0', decimales = ''] = String(valor ?? '0').split('.');
  return BigInt(entero) * 100n + BigInt(decimales.padEnd(2, '0').slice(0, 2) || '0');
};

export const reporteDiario = asyncHandler(async (req, res) => {
  const fecha = req.query.fecha || hoyEnMexico();
  if (!fechaDiaValida(fecha)) throw new ApiError(400, 'La fecha del reporte debe ser válida y usar AAAA-MM-DD.');

  const compras = await Compra.findAll({
    where: db.where(db.fn('DATE', db.col('Compra.fecha')), fecha),
    include: [
      { model: Lote, as: 'lote', attributes: ['id_lte', 'kilos', 'numero_cajas'], include: [{ model: Especie, as: 'especies', attributes: ['id_epe', 'nombre'] }] },
      { model: Comprador, as: 'comprador', attributes: ['codigo_cpr', 'nombre', 'apellido_paterno', 'apellido_materno'] }
    ], order: [['fecha', 'ASC'], ['id_cmp', 'ASC']]
  });
  const totalCentavos = compras.reduce((suma, c) => suma + aCentavos(c.precio_total), 0n);
  const totalVentas = formatearCentavos(totalCentavos);
  const totalKilos = compras.reduce((suma, c) => suma + Number(c.lote?.kilos || 0), 0);
  const compradoresUnicos = new Set(compras.map((c) => String(c.codigo_cpr))).size;
  res.json({
    fecha,
    fechaLegible: fecha.split('-').reverse().join('/'),
    compras,
    resumen: { cantidadCompras: compras.length, totalKilos: totalKilos.toFixed(2), totalVentas, compradoresUnicos }
  });
});
