/**
 * Orquestación de galeria.html: carga las fotos publicadas, las pinta y
 * arma el filtro por categoría (los valores del filtro se derivan de las
 * categorías que realmente existan en los datos, porque `categoria` es
 * texto libre en la hoja, no un catálogo fijo).
 */

import { qs } from '../core/dom.js';
import { cargarSeccion } from '../ui/skeleton.js';
import { crearBotonesFiltro, inicializarFiltros } from '../ui/filters.js';
import { obtenerGaleria } from '../data/galeria-data.js';
import { renderizarGaleria } from '../render/galeria-render.js';

cargarSeccion(qs('#lista-galeria'), {
  cargar: obtenerGaleria,
  renderizar: (fotos, contenedor) => {
    renderizarGaleria(fotos, contenedor);

    const categorias = [...new Set(fotos.map((foto) => foto.categoria).filter(Boolean))];
    const contenedorFiltros = qs('#filtros-galeria');
    crearBotonesFiltro(categorias, contenedorFiltros);
    inicializarFiltros({ contenedorFiltros, contenedorItems: contenedor, atributo: 'categoria' });
  },
  mensajeVacio: 'Muy pronto compartiremos fotos de nuestras actividades.',
});
