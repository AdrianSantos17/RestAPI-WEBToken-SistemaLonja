import { crearControladorCatalogo } from './catalogoFactory.js';
import { apiConSesion } from '../services/api.js';
export const { listar, formularioCrear, crear, formularioEditar, actualizar, eliminar } = crearControladorCatalogo({
  singular: 'especie', plural: 'especies', tituloLista: 'Especies', pk: 'id_epe',
  campos: ['nombre', 'id_lte', 'id_tpo', 'imagen'],
  catalogos: async (req) => {
    const [lotes, tipos] = await Promise.all([apiConSesion(req, '/lote'), apiConSesion(req, '/tipo')]);
    return { lotes, tipos };
  }
});
