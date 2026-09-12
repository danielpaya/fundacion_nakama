/**
 * Capa de datos del dominio "galeria": descarga, parsea, normaliza, filtra
 * y ordena las fotos publicadas. No toca el DOM.
 */

import { parseRobustCSV, clean, parseFechaES, resolverImagenUrl } from '../core/utils.js';
import { CACHE_TTL_MS } from '../core/config.js';
import { obtenerDeCache, guardarEnCache } from '../core/state.js';
import { obtenerUrlGaleria, COLUMNAS, CLAVE_CACHE } from './galeria-config.js';

/**
 * Convierte una fila cruda del CSV en un objeto "foto de galería", o null
 * si falta el id, el título, la imagen, o no está publicada.
 * @param {string[]} fila
 * @returns {Object|null}
 */
function normalizarFila(fila) {
  const id = clean(fila[COLUMNAS.ID]);
  const titulo = clean(fila[COLUMNAS.TITULO]);
  const imagenUrl = resolverImagenUrl(fila[COLUMNAS.IMAGEN_URL]);
  const publicado = clean(fila[COLUMNAS.PUBLICADO]).toUpperCase() === 'SI';

  if (!id || !titulo || !imagenUrl || !publicado) return null;

  return {
    id,
    titulo,
    descripcion: clean(fila[COLUMNAS.DESCRIPCION]),
    categoria: clean(fila[COLUMNAS.CATEGORIA]),
    fecha: clean(fila[COLUMNAS.FECHA]),
    fechaTimestamp: parseFechaES(fila[COLUMNAS.FECHA]),
    imagenUrl,
    proyectoId: clean(fila[COLUMNAS.PROYECTO_ID]),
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
 * Descarga, parsea, normaliza, filtra y ordena las fotos publicadas de la
 * galería. Cachea el resultado en sessionStorage.
 * @param {Object} [opciones]
 * @param {boolean} [opciones.forzarRecarga=false]
 * @returns {Promise<Object[]>}
 * @throws {Error} Mensaje en español con el estado HTTP si el fetch falla.
 */
export async function obtenerGaleria({ forzarRecarga = false } = {}) {
  if (!forzarRecarga) {
    const enCache = obtenerDeCache(CLAVE_CACHE);
    if (enCache) return enCache;
  }

  const respuesta = await fetch(obtenerUrlGaleria());
  if (!respuesta.ok) {
    throw new Error(`No se pudo cargar la galería (estado HTTP ${respuesta.status}).`);
  }

  const texto = await respuesta.text();
  const filas = parseRobustCSV(texto).slice(1);
  const fotos = ordenarPorOrden(filas.map(normalizarFila).filter(Boolean));

  guardarEnCache(CLAVE_CACHE, fotos, CACHE_TTL_MS);
  return fotos;
}

/**
 * Filtra las fotos de galería que pertenecen a un proyecto específico
 * (para mostrar en proyecto.html). Reutiliza obtenerGaleria() cacheada.
 * @param {string} proyectoId
 * @returns {Promise<Object[]>}
 */
export async function obtenerGaleriaPorProyecto(proyectoId) {
  const fotos = await obtenerGaleria();
  return fotos.filter((foto) => foto.proyectoId === proyectoId);
}
