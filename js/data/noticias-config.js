/**
 * Configuración del dominio "noticias": URL del CSV publicado y mapa de
 * columnas por índice. Sin lógica.
 */

import { SHEET_ID, HOJAS } from '../core/config.js';
import { withCacheBuster } from '../core/utils.js';

/**
 * Arma la URL del endpoint CSV publicado de Google Sheets para la hoja
 * `noticias`, con un parámetro de caché única.
 * @returns {string}
 */
export function obtenerUrlNoticias() {
  const base = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${HOJAS.NOTICIAS}`;
  return withCacheBuster(base);
}

/**
 * Índice de cada columna dentro de una fila del CSV de `noticias`.
 * @type {Object<string, number>}
 */
export const COLUMNAS = {
  ID: 0,
  TITULO: 1,
  FECHA: 2,
  RESUMEN: 3,
  CONTENIDO: 4,
  IMAGEN_URL: 5,
  ORDEN: 6,
  PUBLICADO: 7,
};

/** Clave de sessionStorage para la caché de este dominio. @type {string} */
export const CLAVE_CACHE = 'nakama_cache_noticias';
