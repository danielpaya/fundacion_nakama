/**
 * Helpers genéricos de selección y creación de elementos del DOM.
 *
 * Este archivo no sabe nada de proyectos, galería, ni de ningún otro
 * dominio de datos: solo envuelve la API estándar del DOM para escribir
 * menos código repetido en js/render/ y js/ui/.
 */

/**
 * Atajo de querySelector.
 * @param {string} selector - Selector CSS.
 * @param {ParentNode} [contexto] - Elemento donde buscar (por defecto, document).
 * @returns {Element|null} El primer elemento que coincide, o null.
 */
export function qs(selector, contexto = document) {
  return contexto.querySelector(selector);
}

/**
 * Atajo de querySelectorAll que devuelve un array real (no un NodeList),
 * para poder usar .map/.filter/.forEach directamente.
 * @param {string} selector - Selector CSS.
 * @param {ParentNode} [contexto] - Elemento donde buscar (por defecto, document).
 * @returns {Element[]} Arreglo de elementos que coinciden (vacío si no hay ninguno).
 */
export function qsa(selector, contexto = document) {
  return Array.from(contexto.querySelectorAll(selector));
}

/**
 * Crea un elemento del DOM con clase, texto, atributos, data-attributes e
 * hijos en un solo paso. El texto siempre se asigna vía `textContent`
 * (nunca `innerHTML`) para no exponer el sitio a HTML/scripts inyectados
 * a través del contenido cargado desde las hojas de Google Sheets.
 * @param {string} tag - Nombre de la etiqueta HTML (ej. 'div', 'a', 'img').
 * @param {Object} [opciones] - Configuración del elemento.
 * @param {string} [opciones.clase] - Uno o más nombres de clase separados por espacio.
 * @param {string} [opciones.texto] - Contenido de texto (vía textContent).
 * @param {Object<string, string>} [opciones.atributos] - Pares atributo/valor (ej. { href, target }).
 * @param {Object<string, string>} [opciones.dataset] - Pares data-* (ej. { id: '123' }).
 * @param {(Node|Node[])} [opciones.hijos] - Nodo o arreglo de nodos hijos a anexar.
 * @returns {HTMLElement} El elemento creado.
 */
export function crearElemento(tag, opciones = {}) {
  const el = document.createElement(tag);
  const { clase, texto, atributos, dataset, hijos } = opciones;

  if (clase) el.className = clase;
  if (texto !== undefined && texto !== null) el.textContent = texto;

  if (atributos) {
    for (const [nombre, valor] of Object.entries(atributos)) {
      if (valor !== null && valor !== undefined) el.setAttribute(nombre, valor);
    }
  }

  if (dataset) {
    for (const [nombre, valor] of Object.entries(dataset)) {
      el.dataset[nombre] = valor;
    }
  }

  if (hijos) {
    const listaHijos = Array.isArray(hijos) ? hijos : [hijos];
    for (const hijo of listaHijos) {
      if (hijo) el.appendChild(hijo);
    }
  }

  return el;
}

/**
 * Vacía un contenedor del DOM antes de volver a renderizar su contenido
 * (por ejemplo, al pasar del estado "cargando" al estado "con datos").
 * @param {Element|null} el - Contenedor a vaciar.
 * @returns {void}
 */
export function limpiarContenedor(el) {
  if (!el) return;
  el.replaceChildren();
}

/**
 * Crea una <img> si hay URL, o un <div> placeholder decorativo si no (por
 * ejemplo, mientras una fila de la hoja todavía no tiene imagen_url). El
 * placeholder ocupa el mismo espacio que ocuparía la imagen real, así que
 * el layout no salta cuando la imagen sí exista. Usado por varias capas de
 * js/render/ (proyectos, galería, noticias, testimonios, aliados), por eso
 * vive aquí y no repetido en cada una.
 * @param {string|null} url - URL de la imagen, o null/'' si no hay.
 * @param {string} alt - Texto alternativo (usar '' si la imagen es decorativa).
 * @param {Object} [opciones]
 * @param {string} [opciones.clase] - Clase aplicada tanto a la <img> como al placeholder.
 * @returns {HTMLElement}
 */
export function crearImagenOPlaceholder(url, alt, opciones = {}) {
  const { clase } = opciones;

  if (url) {
    return crearElemento('img', {
      clase,
      atributos: { src: url, alt, loading: 'lazy' },
    });
  }

  const clases = [clase, 'imagen-placeholder'].filter(Boolean).join(' ');
  return crearElemento('div', {
    clase: clases,
    atributos: { 'aria-hidden': 'true' },
  });
}
