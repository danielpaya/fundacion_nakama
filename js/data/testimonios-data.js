/**
 * Capa de datos del dominio "testimonios": descarga, parsea, normaliza,
 * filtra y ordena los testimonios publicados. No toca el DOM.
 */

import { parseRobustCSV, clean, resolverImagenUrl } from '../core/utils.js';
import { CACHE_TTL_MS } from '../core/config.js';
import { obtenerDeCache, guardarEnCache } from '../core/state.js';
import { obtenerUrlTestimonios, COLUMNAS, CLAVE_CACHE } from './testimonios-config.js';

/**
 * Convierte una fila cruda del CSV en un objeto "testimonio", o null si
 * falta el nombre o el texto del testimonio, o no está publicada.
 * `fotoUrl` es opcional: no todos los testimonios traen foto.
 * @param {string[]} fila
 * @returns {Object|null}
 */
function normalizarFila(fila) {
  const nombre = clean(fila[COLUMNAS.NOMBRE]);
  const testimonio = clean(fila[COLUMNAS.TESTIMONIO]);
  const publicado = clean(fila[COLUMNAS.PUBLICADO]).toUpperCase() === 'SI';

  if (!nombre || !testimonio || !publicado) return null;

  return {
    nombre,
    rol: clean(fila[COLUMNAS.ROL]),
    comunidad: clean(fila[COLUMNAS.COMUNIDAD]),
    testimonio,
    fotoUrl: resolverImagenUrl(fila[COLUMNAS.FOTO_URL]),
    orden: Number.parseInt(fila[COLUMNAS.ORDEN], 10),
  };
}

function ordenarPorOrden(items) {
  return [...items].sort((a, b) => {
    const ordenA = Number.isFinite(a.orden) ? a.orden : Number.POSITIVE_INFINITY;
    const ordenB = Number.isFinite(b.orden) ? b.orden : Number.POSITIVE_INFINITY;
    return ordenA - ordenB;
  });
}

/**
 * Descarga, parsea, normaliza, filtra y ordena los testimonios publicados.
 * Cachea el resultado en sessionStorage.
 * @param {Object} [opciones]
 * @param {boolean} [opciones.forzarRecarga=false]
 * @returns {Promise<Object[]>}
 * @throws {Error} Mensaje en español con el estado HTTP si el fetch falla.
 */
export async function obtenerTestimonios({ forzarRecarga = false } = {}) {
  if (!forzarRecarga) {
    const enCache = obtenerDeCache(CLAVE_CACHE);
    if (enCache) return enCache;
  }

  const respuesta = await fetch(obtenerUrlTestimonios());
  if (!respuesta.ok) {
    throw new Error(`No se pudieron cargar los testimonios (estado HTTP ${respuesta.status}).`);
  }

  const texto = await respuesta.text();
  const filas = parseRobustCSV(texto).slice(1);
  const testimonios = ordenarPorOrden(filas.map(normalizarFila).filter(Boolean));

  guardarEnCache(CLAVE_CACHE, testimonios, CACHE_TTL_MS);
  return testimonios;
}
