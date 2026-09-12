/**
 * Construcción de DOM para el dominio "documentos". No hace fetch — recibe
 * datos ya normalizados por js/data/documentos-data.js.
 */

import { crearElemento } from '../core/dom.js';

/**
 * Construye una fila de la lista de documentos descargables.
 * @param {Object} documento - { titulo, tipo, anio, descripcion, archivoUrl }
 * @returns {HTMLElement}
 */
function crearFilaDocumento(documento) {
  const metaTexto = [documento.tipo, documento.anio].filter(Boolean).join(' · ');

  return crearElemento('li', {
    clase: 'fila-documento',
    hijos: [
      crearElemento('div', {
        clase: 'fila-documento__info',
        hijos: [
          crearElemento('p', { clase: 'fila-documento__titulo', texto: documento.titulo }),
          metaTexto ? crearElemento('p', { clase: 'fila-documento__meta', texto: metaTexto }) : null,
          documento.descripcion
            ? crearElemento('p', { clase: 'fila-documento__descripcion', texto: documento.descripcion })
            : null,
        ].filter(Boolean),
      }),
      crearElemento('a', {
        clase: 'boton boton--secundario',
        texto: 'Descargar',
        atributos: {
          href: documento.archivoUrl,
          target: '_blank',
          rel: 'noopener noreferrer',
        },
      }),
    ],
  });
}

/**
 * Pinta la lista de documentos dentro de un contenedor (<ul>).
 * @param {Object[]} documentos
 * @param {Element} contenedor
 * @returns {void}
 */
export function renderizarDocumentos(documentos, contenedor) {
  contenedor.append(...documentos.map(crearFilaDocumento));
}
