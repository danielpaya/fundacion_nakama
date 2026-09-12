/**
 * Capa de datos del dominio "noticias": descarga, parsea, normaliza,
 * filtra y ordena las noticias publicadas. No toca el DOM.
 */

import { parseRobustCSV, clean, parseFechaES, resolverImagenUrl } from '../core/utils.js';
import { CACHE_TTL_MS } from '../core/config.js';
import { obtenerDeCache, guardarEnCache } from '../core/state.js';
import { obtenerUrlNoticias, COLUMNAS, CLAVE_CACHE } from './noticias-config.js';

/**
 * Convierte una fila cruda del CSV en un objeto "noticia", o null si falta
 * el id, el título, o no está publicada.
 * @param {string[]} fila
 * @returns {Object|null}
 */
function normalizarFila(fila) {
  const id = clean(fila[COLUMNAS.ID]);
  const titulo = clean(fila[COLUMNAS.TITULO]);
  const publicado = clean(fila[COLUMNAS.PUBLICADO]).toUpperCase() === 'SI';

  if (!id || !titulo || !publicado) return null;

  return {
    id,
    titulo,
    fecha: clean(fila[COLUMNAS.FECHA]),
    fechaTimestamp: parseFechaES(fila[COLUMNAS.FECHA]),
    resumen: clean(fila[COLUMNAS.RESUMEN]),
    contenido: clean(fila[COLUMNAS.CONTENIDO]),
    imagenUrl: resolverImagenUrl(fila[COLUMNAS.IMAGEN_URL]),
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
 * Descarga, parsea, normaliza, filtra y ordena las noticias publicadas.
 * Cachea el resultado en sessionStorage.
 * @param {Object} [opciones]
 * @param {boolean} [opciones.forzarRecarga=false]
 * @returns {Promise<Object[]>}
 * @throws {Error} Mensaje en español con el estado HTTP si el fetch falla.
 */
export async function obtenerNoticias({ forzarRecarga = false } = {}) {
  if (!forzarRecarga) {
    const enCache = obtenerDeCache(CLAVE_CACHE);
    if (enCache) return enCache;
  }

  const respuesta = await fetch(obtenerUrlNoticias());
  if (!respuesta.ok) {
    throw new Error(`No se pudieron cargar las noticias (estado HTTP ${respuesta.status}).`);
  }

  const texto = await respuesta.text();
  const filas = parseRobustCSV(texto).slice(1);
  const noticias = ordenarPorOrden(filas.map(normalizarFila).filter(Boolean));

  guardarEnCache(CLAVE_CACHE, noticias, CACHE_TTL_MS);
  return noticias;
}

/**
 * Busca una noticia publicada por id (reutiliza obtenerNoticias, ya
 * cacheada).
 * @param {string} id
 * @returns {Promise<Object|undefined>}
 */
export async function obtenerNoticiaPorId(id) {
  const noticias = await obtenerNoticias();
  return noticias.find((noticia) => noticia.id === id);
}
