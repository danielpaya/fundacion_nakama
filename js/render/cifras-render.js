/**
 * Construcción de DOM para el dominio "cifras" (p.ej. "500+ familias
 * beneficiadas"). No hace fetch — recibe datos ya normalizados por
 * js/data/cifras-data.js.
 */

import { crearElemento } from '../core/dom.js';

/**
 * Construye una tarjeta para una cifra individual.
 * @param {Object} cifra - { metrica, valor, sufijo, icono }
 * @returns {HTMLElement}
 */
function crearTarjetaCifra(cifra) {
  const valor = crearElemento('p', {
    clase: 'tarjeta-cifra__valor',
    texto: `${cifra.valor}${cifra.sufijo || ''}`,
  });
  const metrica = crearElemento('p', { clase: 'tarjeta-cifra__metrica', texto: cifra.metrica });

  return crearElemento('article', {
    clase: 'tarjeta-cifra',
    hijos: [valor, metrica],
  });
}

/**
 * Pinta la lista de cifras dentro de un contenedor (grid).
 * @param {Object[]} cifras
 * @param {Element} contenedor
 * @returns {void}
 */
export function renderizarCifras(cifras, contenedor) {
  const tarjetas = cifras.map(crearTarjetaCifra);
  contenedor.append(...tarjetas);
}
