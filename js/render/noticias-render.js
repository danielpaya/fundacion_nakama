/**
 * Construcción de DOM para el dominio "noticias". No hace fetch — recibe
 * datos ya normalizados por js/data/noticias-data.js. El detalle completo
 * se expande con <details>/<summary> nativo (accesible por teclado sin
 * JavaScript adicional), en vez de una página o modal aparte.
 */

import { crearElemento, crearImagenOPlaceholder } from '../core/dom.js';

/**
 * Construye una tarjeta de noticia con resumen y detalle expandible.
 * @param {Object} noticia - { titulo, fecha, resumen, contenido, imagenUrl }
 * @returns {HTMLElement}
 */
function crearTarjetaNoticia(noticia) {
  const imagen = crearImagenOPlaceholder(noticia.imagenUrl, '', { clase: 'tarjeta-noticia__imagen' });

  const resumen = crearElemento('summary', { clase: 'tarjeta-noticia__resumen-boton', texto: 'Leer más' });
  const contenido = crearElemento('p', { clase: 'tarjeta-noticia__contenido', texto: noticia.contenido });
  const detalle = crearElemento('details', {
    clase: 'tarjeta-noticia__detalle',
    hijos: [resumen, contenido],
  });

  return crearElemento('article', {
    clase: 'tarjeta-noticia',
    hijos: [
      imagen,
      crearElemento('div', {
        clase: 'tarjeta-noticia__cuerpo',
        hijos: [
          noticia.fecha ? crearElemento('p', { clase: 'tarjeta-noticia__fecha', texto: noticia.fecha }) : null,
          crearElemento('h3', { clase: 'tarjeta-noticia__titulo', texto: noticia.titulo }),
          crearElemento('p', { clase: 'tarjeta-noticia__resumen', texto: noticia.resumen }),
          detalle,
        ].filter(Boolean),
      }),
    ],
  });
}

/**
 * Pinta la lista de noticias dentro de un contenedor.
 * @param {Object[]} noticias
 * @param {Element} contenedor
 * @returns {void}
 */
export function renderizarNoticias(noticias, contenedor) {
  contenedor.append(...noticias.map(crearTarjetaNoticia));
}
