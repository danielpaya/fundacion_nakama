/**
 * Configuración del dominio "testimonios": URL del CSV publicado y mapa de
 * columnas por índice. Sin lógica.
 */

import { SHEET_ID, HOJAS } from '../core/config.js';
import { withCacheBuster } from '../core/utils.js';

/**
 * Arma la URL del endpoint CSV publicado de Google Sheets para la hoja
 * `testimonios`, con un parámetro de caché única.
 * @returns {string}
 */
export function obtenerUrlTestimonios() {
  const base = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${HOJAS.TESTIMONIOS}`;
  return withCacheBuster(base);
}

/**
 * Índice de cada columna dentro de una fila del CSV de `testimonios`.
 * @type {Object<string, number>}
 */
export const COLUMNAS = {
  NOMBRE: 0,
  ROL: 1,
  COMUNIDAD: 2,
  TESTIMONIO: 3,
  FOTO_URL: 4,
  ORDEN: 5,
  PUBLICADO: 6,
};

/** Clave de sessionStorage para la caché de este dominio. @type {string} */
export const CLAVE_CACHE = 'nakama_cache_testimonios';
