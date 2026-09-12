/**
 * Orquestación de proyectos.html: carga los proyectos publicados, los
 * pinta y activa el filtro por área.
 */

import { qs } from '../core/dom.js';
import { cargarSeccion } from '../ui/skeleton.js';
import { inicializarFiltros } from '../ui/filters.js';
import { obtenerProyectos } from '../data/proyectos-data.js';
import { renderizarListaProyectos } from '../render/proyectos-render.js';

cargarSeccion(qs('#lista-proyectos'), {
  cargar: obtenerProyectos,
  renderizar: (proyectos, contenedor) => {
    renderizarListaProyectos(proyectos, contenedor);
    inicializarFiltros({
      contenedorFiltros: qs('#filtros-proyectos'),
      contenedorItems: contenedor,
      atributo: 'area',
    });
  },
  mensajeVacio: 'Muy pronto compartiremos aquí nuestros proyectos.',
});
