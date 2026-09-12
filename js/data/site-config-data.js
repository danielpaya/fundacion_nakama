/**
 * Capa de datos del dominio "config": descarga, parsea y normaliza la
 * tabla clave/valor de datos generales de la Fundación (email, teléfono,
 * whatsapp, dirección, ciudad, redes sociales, textos del hero, nit,
 * horario de atención). A diferencia de los demás dominios, NO devuelve
 * un arreglo: devuelve un objeto plano { clave: valor }, porque así es la
 * forma de esta hoja (no tiene columnas orden/publicado). No toca el DOM.
 */

import { parseRobustCSV, clean } from '../core/utils.js';
import { CACHE_TTL_MS } from '../core/config.js';
import { obtenerDeCache, guardarEnCache } from '../core/state.js';
import { obtenerUrlConfig, COLUMNAS, CLAVE_CACHE } from './site-config-config.js';

/**
 * Reduce las filas crudas del CSV a un objeto { clave: valor }. Las filas
 * sin clave se descartan; si una clave se repite, gana la última fila (la
 * hoja de cálculo manda).
 * @param {string[][]} filas - Filas sin encabezado, devueltas por parseRobustCSV.
 * @returns {Object<string, string>}
 */
function normalizarFilas(filas) {
  const config = {};
  for (const fila of filas) {
    const clave = clean(fila[COLUMNAS.CLAVE]);
    if (!clave) continue;
    config[clave] = clean(fila[COLUMNAS.VALOR]);
  }
  return config;
}

/**
 * Descarga, parsea y normaliza la hoja `config` completa. Cachea el
 * resultado en sessionStorage.
 * @param {Object} [opciones]
 * @param {boolean} [opciones.forzarRecarga=false]
 * @returns {Promise<Object<string, string>>} Objeto con todas las claves de configuración disponibles.
 * @throws {Error} Mensaje en español con el estado HTTP si el fetch falla.
 */
export async function obtenerConfig({ forzarRecarga = false } = {}) {
  if (!forzarRecarga) {
    const enCache = obtenerDeCache(CLAVE_CACHE);
    if (enCache) return enCache;
  }

  const respuesta = await fetch(obtenerUrlConfig());
  if (!respuesta.ok) {
    throw new Error(`No se pudo cargar la configuración general (estado HTTP ${respuesta.status}).`);
  }

  const texto = await respuesta.text();
  const filas = parseRobustCSV(texto).slice(1);
  const config = normalizarFilas(filas);

  guardarEnCache(CLAVE_CACHE, config, CACHE_TTL_MS);
  return config;
}

/**
 * Atajo para leer una sola clave de configuración, con valor por defecto
 * si no existe (por ejemplo, mientras la hoja `config` todavía no tiene
 * datos reales).
 * @param {string} clave
 * @param {string} [valorPorDefecto='']
 * @returns {Promise<string>}
 */
export async function obtenerValorConfig(clave, valorPorDefecto = '') {
  const config = await obtenerConfig();
  return config[clave] ?? valorPorDefecto;
}
