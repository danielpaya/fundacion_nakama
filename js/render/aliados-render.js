/**
 * Construcción de DOM para el dominio "aliados". No hace fetch — recibe
 * datos ya normalizados por js/data/aliados-data.js.
 */

import { crearElemento } from '../core/dom.js';

/**
 * Construye el logo de un aliado, enlazado a su sitio web si lo tiene.
 * @param {Object} aliado - { nombre, logoUrl, sitioWeb }
 * @returns {HTMLElement}
 */
function crearLogoAliado(aliado) {
  const imagen = crearElemento('img', {
    clase: 'tarjeta-aliado__logo',
    atributos: { src: aliado.logoUrl, alt: aliado.nombre, loading: 'lazy' },
  });

  if (!aliado.sitioWeb) {
    return crearElemento('div', { clase: 'tarjeta-aliado', hijos: [imagen] });
  }

  const enlace = crearElemento('a', {
    clase: 'tarjeta-aliado',
    atributos: {
      href: aliado.sitioWeb,
      target: '_blank',
      rel: 'noopener noreferrer',
      'aria-label': aliado.nombre,
    },
    hijos: [imagen],
  });
  return enlace;
}

/**
 * Pinta la lista de aliados dentro de un contenedor.
 * @param {Object[]} aliados
 * @param {Element} contenedor
 * @returns {void}
 */
export function renderizarAliados(aliados, contenedor) {
  contenedor.append(...aliados.map(crearLogoAliado));
}
