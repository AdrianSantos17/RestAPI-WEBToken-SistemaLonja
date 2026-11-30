import { crearControladorCatalogo } from './catalogoFactory.js';
export const { listar, formularioCrear, crear, formularioEditar, actualizar, eliminar } = crearControladorCatalogo({
  singular: 'tipo', plural: 'tipos', tituloLista: 'Tipos de especie', pk: 'id_tpo', campos: ['nombre']
});
