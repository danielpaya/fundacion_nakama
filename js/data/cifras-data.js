/**
 * Capa de datos del dominio "cifras": descarga, parsea, normaliza, filtra
 * y ordena las cifras publicadas (p.ej. "500+ familias beneficiadas"). No
 * toca el DOM.
 */

import { parseRobustCSV, clean } from '../core/utils.js';
import { CACHE_TTL_MS } from '../core/config.js';
import { obtenerDeCache, guardarEnCache } from '../core/state.js';
import { obtenerUrlCifras, COLUMNAS, CLAVE_CACHE } from './cifras-config.js';

/**
 * Convierte una fila cruda del CSV en un objeto "cifra", o null si falta
 * la métrica, el valor no es numérico, o no está publicada.
 * @param {string[]} fila
 * @returns {Object|null}
 */
function normalizarFila(fila) {
  const metrica = clean(fila[COLUMNAS.METRICA]);
  const valor = Number.parseFloat(fila[COLUMNAS.VALOR]);
  const publicado = clean(fila[COLUMNAS.PUBLICADO]).toUpperCase() === 'SI';

  if (!metrica || !Number.isFinite(valor) || !publicado) return null;

  return {
    metrica,
    valor,
    sufijo: clean(fila[COLUMNAS.SUFIJO]),
    icono: clean(fila[COLUMNAS.ICONO]),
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
 * Descarga, parsea, normaliza, filtra y ordena las cifras publicadas.
 * Cachea el resultado en sessionStorage.
 * @param {Object} [opciones]
 * @param {boolean} [opciones.forzarRecarga=false]
 * @returns {Promise<Object[]>}
 * @throws {Error} Mensaje en español con el estado HTTP si el fetch falla.
 */
export async function obtenerCifras({ forzarRecarga = false } = {}) {
  if (!forzarRecarga) {
    const enCache = obtenerDeCache(CLAVE_CACHE);
    if (enCache) return enCache;
  }

  const respuesta = await fetch(obtenerUrlCifras());
  if (!respuesta.ok) {
    throw new Error(`No se pudieron cargar las cifras (estado HTTP ${respuesta.status}).`);
  }

  const texto = await respuesta.text();
  const filas = parseRobustCSV(texto).slice(1);
  const cifras = ordenarPorOrden(filas.map(normalizarFila).filter(Boolean));

  guardarEnCache(CLAVE_CACHE, cifras, CACHE_TTL_MS);
  return cifras;
}
