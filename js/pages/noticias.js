/**
 * Orquestación de noticias.html: carga las noticias publicadas y las
 * pinta (cada tarjeta expande su contenido completo con <details>).
 */

import { qs } from '../core/dom.js';
import { cargarSeccion } from '../ui/skeleton.js';
import { obtenerNoticias } from '../data/noticias-data.js';
import { renderizarNoticias } from '../render/noticias-render.js';

cargarSeccion(qs('#lista-noticias'), {
  cargar: obtenerNoticias,
  renderizar: renderizarNoticias,
  mensajeVacio: 'Muy pronto compartiremos noticias aquí.',
});
