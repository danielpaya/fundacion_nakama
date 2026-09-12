/**
 * Lightbox propio (sin librerías) para ampliar imágenes, usado sobre todo
 * por galeria.html. Funciona por delegación de eventos sobre `document`,
 * así que cualquier elemento con [data-lightbox] + [data-lightbox-src]
 * abre el visor, sin importar si se agregó al DOM después de cargar la
 * página (como pasa con el contenido que viene de las hojas de Sheets).
 * Se autoejecuta al importarse.
 */

import { crearElemento } from '../core/dom.js';

let overlayEl = null;
let imagenEl = null;
let leyendaEl = null;
let botonCerrarEl = null;
let focoAnterior = null;

/**
 * Crea el overlay del lightbox (una sola vez) y lo agrega al final del
 * body.
 * @returns {void}
 */
function crearOverlaySiNoExiste() {
  if (overlayEl) return;

  botonCerrarEl = crearElemento('button', {
    clase: 'lightbox__cerrar',
    texto: '×',
    atributos: { type: 'button', 'aria-label': 'Cerrar imagen ampliada' },
  });
  imagenEl = crearElemento('img', { clase: 'lightbox__imagen', atributos: { alt: '' } });
  leyendaEl = crearElemento('p', { clase: 'lightbox__leyenda' });

  const contenido = crearElemento('div', {
    clase: 'lightbox__contenido',
    hijos: [botonCerrarEl, imagenEl, leyendaEl],
  });

  overlayEl = crearElemento('div', {
    clase: 'lightbox',
    atributos: {
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': 'Imagen ampliada',
    },
    hijos: [contenido],
  });
  overlayEl.hidden = true;

  document.body.appendChild(overlayEl);

  botonCerrarEl.addEventListener('click', cerrarLightbox);
  overlayEl.addEventListener('click', (evento) => {
    if (evento.target === overlayEl) cerrarLightbox();
  });
}

/**
 * Marca (o desmarca) como `inert` a todo el contenido de la página excepto
 * el propio lightbox: mientras el visor está abierto, el resto del sitio
 * queda fuera del foco de teclado y del árbol de accesibilidad, para que
 * Tab no se escape hacia contenido tapado visualmente por el overlay.
 * Como el único control dentro del lightbox es el botón de cerrar, esto
 * además actúa como un focus-trap simple (no hay a dónde más tabular).
 * @param {boolean} inerte
 * @returns {void}
 */
function alternarInerciaDelResto(inerte) {
  document.querySelectorAll('body > *').forEach((el) => {
    if (el === overlayEl) return;
    if (inerte) el.setAttribute('inert', '');
    else el.removeAttribute('inert');
  });
}

/**
 * Abre el lightbox con una imagen y una leyenda opcional. Mueve el foco al
 * botón de cerrar (accesibilidad) y recuerda qué elemento tenía el foco
 * antes de abrir, para devolvérselo al cerrar.
 * @param {string} src - URL de la imagen a mostrar.
 * @param {string} [alt] - Texto alternativo / leyenda.
 * @returns {void}
 */
export function abrirLightbox(src, alt = '') {
  if (!src) return;
  crearOverlaySiNoExiste();

  focoAnterior = document.activeElement;
  imagenEl.src = src;
  imagenEl.alt = alt;
  leyendaEl.textContent = alt;
  overlayEl.hidden = false;
  document.body.classList.add('lightbox-abierto');
  alternarInerciaDelResto(true);
  botonCerrarEl.focus();
}

/**
 * Cierra el lightbox y devuelve el foco a donde estaba antes de abrirlo.
 * @returns {void}
 */
export function cerrarLightbox() {
  if (!overlayEl || overlayEl.hidden) return;
  overlayEl.hidden = true;
  imagenEl.src = '';
  document.body.classList.remove('lightbox-abierto');
  alternarInerciaDelResto(false);
  if (focoAnterior && typeof focoAnterior.focus === 'function') focoAnterior.focus();
}

document.addEventListener('click', (evento) => {
  const disparador = evento.target.closest('[data-lightbox]');
  if (!disparador) return;
  evento.preventDefault();
  abrirLightbox(disparador.dataset.lightboxSrc, disparador.dataset.lightboxAlt || '');
});

document.addEventListener('keydown', (evento) => {
  if (evento.key === 'Escape' && overlayEl && !overlayEl.hidden) cerrarLightbox();
});
