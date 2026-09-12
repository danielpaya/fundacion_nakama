/**
 * Orquestación de documentos.html: carga los documentos publicados y los
 * pinta como una lista descargable.
 */

import { qs } from '../core/dom.js';
import { cargarSeccion } from '../ui/skeleton.js';
import { obtenerDocumentos } from '../data/documentos-data.js';
import { renderizarDocumentos } from '../render/documentos-render.js';

cargarSeccion(qs('#lista-documentos'), {
  cargar: obtenerDocumentos,
  renderizar: renderizarDocumentos,
  mensajeVacio: 'Muy pronto publicaremos documentos aquí.',
});
