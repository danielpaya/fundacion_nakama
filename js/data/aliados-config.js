/**
 * Configuración del dominio "aliados": URL del CSV publicado y mapa de
 * columnas por índice. Sin lógica.
 */

import { SHEET_ID, HOJAS } from '../core/config.js';
import { withCacheBuster } from '../core/utils.js';

/**
 * Arma la URL del endpoint CSV publicado de Google Sheets para la hoja
 * `aliados`, con un parámetro de caché única.
 * @returns {string}
 */
export function obtenerUrlAliados() {
  const base = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${HOJAS.ALIADOS}`;
  return withCacheBuster(base);
}

/**
 * Índice de cada columna dentro de una fila del CSV de `aliados`.
 * @type {Object<string, number>}
 */
export const COLUMNAS = {
  NOMBRE: 0,
  LOGO_URL: 1,
  SITIO_WEB: 2,
  ORDEN: 3,
  PUBLICADO: 4,
};

/** Clave de sessionStorage para la caché de este dominio. @type {string} */
export const CLAVE_CACHE = 'nakama_cache_aliados';
