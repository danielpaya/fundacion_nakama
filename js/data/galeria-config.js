/**
 * Configuración del dominio "galeria": URL del CSV publicado y mapa de
 * columnas por índice. Sin lógica.
 */

import { SHEET_ID, HOJAS } from '../core/config.js';
import { withCacheBuster } from '../core/utils.js';

/**
 * Arma la URL del endpoint CSV publicado de Google Sheets para la hoja
 * `galeria`, con un parámetro de caché única.
 * @returns {string}
 */
export function obtenerUrlGaleria() {
  const base = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${HOJAS.GALERIA}`;
  return withCacheBuster(base);
}

/**
 * Índice de cada columna dentro de una fila del CSV de `galeria`.
 * @type {Object<string, number>}
 */
export const COLUMNAS = {
  ID: 0,
  TITULO: 1,
  DESCRIPCION: 2,
  CATEGORIA: 3,
  FECHA: 4,
  IMAGEN_URL: 5,
  PROYECTO_ID: 6,
  ORDEN: 7,
  PUBLICADO: 8,
};

/** Clave de sessionStorage para la caché de este dominio. @type {string} */
export const CLAVE_CACHE = 'nakama_cache_galeria';
