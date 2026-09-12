/**
 * Configuración del dominio "cifras": URL del CSV publicado y mapa de
 * columnas por índice. Sin lógica.
 */

import { SHEET_ID, HOJAS } from '../core/config.js';
import { withCacheBuster } from '../core/utils.js';

/**
 * Arma la URL del endpoint CSV publicado de Google Sheets para la hoja
 * `cifras`, con un parámetro de caché única.
 * @returns {string}
 */
export function obtenerUrlCifras() {
  const base = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${HOJAS.CIFRAS}`;
  return withCacheBuster(base);
}

/**
 * Índice de cada columna dentro de una fila del CSV de `cifras`.
 * @type {Object<string, number>}
 */
export const COLUMNAS = {
  METRICA: 0,
  VALOR: 1,
  SUFIJO: 2,
  ICONO: 3,
  ORDEN: 4,
  PUBLICADO: 5,
};

/** Clave de sessionStorage para la caché de este dominio. @type {string} */
export const CLAVE_CACHE = 'nakama_cache_cifras';
