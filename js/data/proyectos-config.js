/**
 * Configuración del dominio "proyectos": URL del CSV publicado y mapa de
 * columnas por índice. Sin lógica — solo constantes. La lógica de
 * fetch/parseo/normalización vive en proyectos-data.js.
 */

import { SHEET_ID, HOJAS } from '../core/config.js';
import { withCacheBuster } from '../core/utils.js';

/**
 * Arma la URL del endpoint CSV publicado de Google Sheets para la hoja
 * `proyectos`, con un parámetro de caché única para evitar CSV obsoleto.
 * @returns {string} URL lista para pasar a fetch().
 */
export function obtenerUrlProyectos() {
  const base = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${HOJAS.PROYECTOS}`;
  return withCacheBuster(base);
}

/**
 * Índice de cada columna dentro de una fila del CSV de `proyectos`, en el
 * orden exacto definido en docs/ESPECIFICACIONES.txt sección C. Usar
 * siempre estos nombres en vez de números sueltos en proyectos-data.js.
 * @type {Object<string, number>}
 */
export const COLUMNAS = {
  ID: 0,
  NOMBRE: 1,
  AREA: 2,
  ESTADO: 3,
  UBICACION: 4,
  FECHA: 5,
  DESCRIPCION_CORTA: 6,
  DESCRIPCION_LARGA: 7,
  IMAGEN_URL: 8,
  GALERIA_URLS: 9,
  BENEFICIARIOS: 10,
  ALIADOS: 11,
  DESTACADO: 12,
  ORDEN: 13,
  PUBLICADO: 14,
};

/**
 * Clave con la que se guarda la caché de este dominio en sessionStorage.
 * @type {string}
 */
export const CLAVE_CACHE = 'nakama_cache_proyectos';
