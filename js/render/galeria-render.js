/**
 * Construcción de DOM para el dominio "galeria". No hace fetch — recibe
 * datos ya normalizados por js/data/galeria-data.js. Cada miniatura queda
 * marcada con [data-lightbox] para que js/ui/lightbox.js la abra ampliada
 * (por delegación de eventos, sin acoplar este módulo al lightbox).
 */

import { crearElemento } from '../core/dom.js';

/**
 * Construye la miniatura (botón) de una foto de galería.
 * @param {Object} foto - { id, titulo, descripcion, categoria, imagenUrl }
 * @returns {HTMLElement}
 */
function crearMiniaturaGaleria(foto) {
  const imagen = crearElemento('img', {
    clase: 'tarjeta-galeria__imagen',
    atributos: { src: foto.imagenUrl, alt: foto.titulo, loading: 'lazy' },
  });

  return crearElemento('button', {
    clase: 'tarjeta-galeria',
    atributos: { type: 'button' },
    dataset: {
      categoria: foto.categoria,
      lightbox: '',
      lightboxSrc: foto.imagenUrl,
      lightboxAlt: foto.titulo,
    },
    hijos: [imagen, crearElemento('span', { clase: 'tarjeta-galeria__titulo', texto: foto.titulo })],
  });
}

/**
 * Pinta la lista de fotos dentro de un contenedor (grid).
 * @param {Object[]} fotos
 * @param {Element} contenedor
 * @returns {void}
 */
export function renderizarGaleria(fotos, contenedor) {
  contenedor.append(...fotos.map(crearMiniaturaGaleria));
}
