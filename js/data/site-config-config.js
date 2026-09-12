/**
 * Configuración del dominio "config" (datos generales de contacto/redes de
 * la Fundación: email, teléfono, dirección, redes sociales, textos del
 * hero...). URL del CSV publicado y mapa de columnas por índice. Sin
 * lógica.
 *
 * A diferencia de los demás dominios, la hoja `config` no es una lista de
 * registros: es una tabla clave/valor (ver docs/ESPECIFICACIONES.txt
 * sección C), por eso su -data.js devuelve un objeto en vez de un arreglo.
 */

import { SHEET_ID, HOJAS } from '../core/config.js';
import { withCacheBuster } from '../core/utils.js';

/**
 * Arma la URL del endpoint CSV publicado de Google Sheets para la hoja
 * `config`, con un parámetro de caché única.
 * @returns {string}
 */
export function obtenerUrlConfig() {
  const base = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${HOJAS.CONFIG}`;
  return withCacheBuster(base);
}

/**
 * Índice de cada columna dentro de una fila del CSV de `config`.
 * @type {Object<string, number>}
 */
export const COLUMNAS = {
  CLAVE: 0,
  VALOR: 1,
};

/** Clave de sessionStorage para la caché de este dominio. @type {string} */
export const CLAVE_CACHE = 'nakama_cache_config';
