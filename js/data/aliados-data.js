/**
 * Capa de datos del dominio "aliados": descarga, parsea, normaliza, filtra
 * y ordena las organizaciones aliadas publicadas. No toca el DOM.
 */

import { parseRobustCSV, clean, resolverImagenUrl } from '../core/utils.js';
import { CACHE_TTL_MS } from '../core/config.js';
import { obtenerDeCache, guardarEnCache } from '../core/state.js';
import { obtenerUrlAliados, COLUMNAS, CLAVE_CACHE } from './aliados-config.js';

/**
 * Convierte una fila cruda del CSV en un objeto "aliado", o null si falta
 * el nombre, el logo, o no está publicada. `sitioWeb` es opcional: no
 * todos los aliados tienen página propia.
 * @param {string[]} fila
 * @returns {Object|null}
 */
function normalizarFila(fila) {
  const nombre = clean(fila[COLUMNAS.NOMBRE]);
  const logoUrl = resolverImagenUrl(fila[COLUMNAS.LOGO_URL]);
  const publicado = clean(fila[COLUMNAS.PUBLICADO]).toUpperCase() === 'SI';

  if (!nombre || !logoUrl || !publicado) return null;

  return {
    nombre,
    logoUrl,
    sitioWeb: clean(fila[COLUMNAS.SITIO_WEB]) || null,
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
 * Descarga, parsea, normaliza, filtra y ordena los aliados publicados.
 * Cachea el resultado en sessionStorage.
 * @param {Object} [opciones]
 * @param {boolean} [opciones.forzarRecarga=false]
 * @returns {Promise<Object[]>}
 * @throws {Error} Mensaje en español con el estado HTTP si el fetch falla.
 */
export async function obtenerAliados({ forzarRecarga = false } = {}) {
  if (!forzarRecarga) {
    const enCache = obtenerDeCache(CLAVE_CACHE);
    if (enCache) return enCache;
  }

  const respuesta = await fetch(obtenerUrlAliados());
  if (!respuesta.ok) {
    throw new Error(`No se pudieron cargar los aliados (estado HTTP ${respuesta.status}).`);
  }

  const texto = await respuesta.text();
  const filas = parseRobustCSV(texto).slice(1);
  const aliados = ordenarPorOrden(filas.map(normalizarFila).filter(Boolean));

  guardarEnCache(CLAVE_CACHE, aliados, CACHE_TTL_MS);
  return aliados;
}
