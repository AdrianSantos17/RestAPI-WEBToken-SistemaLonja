import { crearControladorCatalogo } from './catalogoFactory.js';
export const { listar, formularioCrear, crear, formularioEditar, actualizar, eliminar } = crearControladorCatalogo({
  singular: 'lote', plural: 'lotes', tituloLista: 'Lotes', pk: 'id_lte',
  campos: ['kilos', 'numero_cajas', 'precio_kilo_salida', 'fecha']
});
