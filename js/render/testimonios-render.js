/**
 * Construcción de DOM para el dominio "testimonios". No hace fetch —
 * recibe datos ya normalizados por js/data/testimonios-data.js.
 */

import { crearElemento, crearImagenOPlaceholder } from '../core/dom.js';

/**
 * Construye una tarjeta de testimonio.
 * @param {Object} testimonio - { nombre, rol, comunidad, testimonio, fotoUrl }
 * @returns {HTMLElement}
 */
function crearTarjetaTestimonio(testimonio) {
  const foto = crearImagenOPlaceholder(testimonio.fotoUrl, '', { clase: 'tarjeta-testimonio__foto' });

  const rolYComunidad = [testimonio.rol, testimonio.comunidad].filter(Boolean).join(' · ');

  return crearElemento('article', {
    clase: 'tarjeta-testimonio',
    hijos: [
      foto,
      crearElemento('blockquote', {
        clase: 'tarjeta-testimonio__texto',
        texto: `“${testimonio.testimonio}”`,
      }),
      crearElemento('p', { clase: 'tarjeta-testimonio__nombre', texto: testimonio.nombre }),
      rolYComunidad
        ? crearElemento('p', { clase: 'tarjeta-testimonio__rol', texto: rolYComunidad })
        : null,
    ].filter(Boolean),
  });
}

/**
 * Pinta la lista de testimonios dentro de un contenedor.
 * @param {Object[]} testimonios
 * @param {Element} contenedor
 * @returns {void}
 */
export function renderizarTestimonios(testimonios, contenedor) {
  contenedor.append(...testimonios.map(crearTarjetaTestimonio));
}
