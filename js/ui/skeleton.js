/**
 * Los tres estados obligatorios de cualquier sección dinámica: cargando
 * (skeleton), vacía (mensaje amable) y error (con botón de reintento).
 * `cargarSeccion` orquesta el ciclo completo para que cada página (Fase 5)
 * no tenga que repetir esta lógica.
 */

import { crearElemento, limpiarContenedor } from '../core/dom.js';

/**
 * Muestra bloques "esqueleto" (placeholders animados) dentro de un
 * contenedor mientras se espera la respuesta del CSV.
 * @param {Element} contenedor
 * @param {number} [cantidad=3] - Cuántos bloques repetir.
 * @returns {void}
 */
export function mostrarCargando(contenedor, cantidad = 3) {
  if (!contenedor) return;
  limpiarContenedor(contenedor);
  contenedor.setAttribute('aria-busy', 'true');
  const bloques = Array.from({ length: cantidad }, () =>
    crearElemento('div', { clase: 'skeleton-bloque', atributos: { 'aria-hidden': 'true' } })
  );
  contenedor.append(...bloques);
}

/**
 * Muestra un mensaje amable de "todavía no hay contenido", en vez de dejar
 * la sección en blanco.
 * @param {Element} contenedor
 * @param {string} [mensaje]
 * @returns {void}
 */
export function mostrarVacio(contenedor, mensaje = 'Todavía no hay contenido para mostrar aquí.') {
  if (!contenedor) return;
  limpiarContenedor(contenedor);
  contenedor.removeAttribute('aria-busy');
  contenedor.appendChild(crearElemento('p', { clase: 'estado-vacio', texto: mensaje }));
}

/**
 * Muestra un mensaje de error con un botón para reintentar la carga.
 * @param {Element} contenedor
 * @param {Error} error - Error capturado al intentar cargar los datos.
 * @param {() => void} alReintentar - Se llama al hacer clic en "Reintentar".
 * @returns {void}
 */
export function mostrarError(contenedor, error, alReintentar) {
  if (!contenedor) return;
  limpiarContenedor(contenedor);
  contenedor.removeAttribute('aria-busy');

  const mensaje = crearElemento('p', {
    clase: 'estado-error__mensaje',
    texto: error?.message || 'Ocurrió un error al cargar el contenido.',
  });
  const boton = crearElemento('button', {
    clase: 'boton boton--secundario',
    texto: 'Reintentar',
    atributos: { type: 'button' },
  });
  boton.addEventListener('click', () => alReintentar());

  contenedor.appendChild(
    crearElemento('div', { clase: 'estado-error', hijos: [mensaje, boton] })
  );
}

/**
 * Orquesta el ciclo completo de una sección dinámica: skeleton mientras
 * carga, y según el resultado, o bien pinta el contenido, o bien muestra
 * el estado vacío, o bien el estado de error (cuyo botón "Reintentar"
 * vuelve a llamar a esta misma función con las mismas opciones).
 * @param {Element} contenedor
 * @param {Object} opciones
 * @param {() => Promise<*>} opciones.cargar - Trae los datos ya normalizados (una función obtenerX de js/data/).
 * @param {(datos: *, contenedor: Element) => void} opciones.renderizar - Pinta los datos en el contenedor.
 * @param {(datos: *) => boolean} [opciones.estaVacio] - Por defecto: true si es un arreglo sin elementos.
 * @param {string} [opciones.mensajeVacio]
 * @param {number} [opciones.cantidadSkeleton=3]
 * @returns {Promise<void>}
 */
export async function cargarSeccion(contenedor, opciones) {
  if (!contenedor) return;

  const {
    cargar,
    renderizar,
    estaVacio = (datos) => Array.isArray(datos) && datos.length === 0,
    mensajeVacio,
    cantidadSkeleton = 3,
  } = opciones;

  mostrarCargando(contenedor, cantidadSkeleton);

  try {
    const datos = await cargar();
    if (estaVacio(datos)) {
      mostrarVacio(contenedor, mensajeVacio);
      return;
    }
    limpiarContenedor(contenedor);
    contenedor.removeAttribute('aria-busy');
    renderizar(datos, contenedor);
  } catch (error) {
    console.error('[skeleton.js] Error al cargar una sección:', error);
    mostrarError(contenedor, error, () => cargarSeccion(contenedor, opciones));
  }
}
