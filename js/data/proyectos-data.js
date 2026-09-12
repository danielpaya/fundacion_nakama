/**
 * Capa de datos del dominio "proyectos": descarga el CSV, lo parsea,
 * normaliza cada fila a un objeto de dominio, descarta filas incompletas o
 * no publicadas, ordena por `orden` y cachea el resultado. No toca el DOM
 * (eso es responsabilidad de js/render/proyectos-render.js).
 */

import { parseRobustCSV, clean, parseFechaES, resolverImagenUrl } from '../core/utils.js';
import { CACHE_TTL_MS } from '../core/config.js';
import { obtenerDeCache, guardarEnCache } from '../core/state.js';
import { obtenerUrlProyectos, COLUMNAS, CLAVE_CACHE } from './proyectos-config.js';

/**
 * Convierte una fila cruda del CSV en un objeto "proyecto", o en null si la
 * fila no tiene los datos mínimos (id, nombre) o no está publicada.
 * @param {string[]} fila - Fila cruda devuelta por parseRobustCSV.
 * @returns {Object|null}
 */
function normalizarFila(fila) {
  const id = clean(fila[COLUMNAS.ID]);
  const nombre = clean(fila[COLUMNAS.NOMBRE]);
  const publicado = clean(fila[COLUMNAS.PUBLICADO]).toUpperCase() === 'SI';

  if (!id || !nombre || !publicado) return null;

  const galeriaUrls = clean(fila[COLUMNAS.GALERIA_URLS])
    .split(',')
    .map((url) => resolverImagenUrl(url))
    .filter(Boolean);

  return {
    id,
    nombre,
    area: clean(fila[COLUMNAS.AREA]),
    estado: clean(fila[COLUMNAS.ESTADO]),
    ubicacion: clean(fila[COLUMNAS.UBICACION]),
    fecha: clean(fila[COLUMNAS.FECHA]),
    fechaTimestamp: parseFechaES(fila[COLUMNAS.FECHA]),
    descripcionCorta: clean(fila[COLUMNAS.DESCRIPCION_CORTA]),
    descripcionLarga: clean(fila[COLUMNAS.DESCRIPCION_LARGA]),
    imagenUrl: resolverImagenUrl(fila[COLUMNAS.IMAGEN_URL]),
    galeriaUrls,
    beneficiarios: clean(fila[COLUMNAS.BENEFICIARIOS]),
    aliados: clean(fila[COLUMNAS.ALIADOS]),
    destacado: clean(fila[COLUMNAS.DESTACADO]).toUpperCase() === 'SI',
    orden: Number.parseInt(fila[COLUMNAS.ORDEN], 10),
  };
}

/**
 * Ordena por `orden` ascendente; las filas sin `orden` numérico válido
 * quedan al final, en el orden en que llegaron.
 * @param {Object[]} proyectos
 * @returns {Object[]} Copia ordenada (no muta el arreglo recibido).
 */
function ordenarPorOrden(proyectos) {
  return [...proyectos].sort((a, b) => {
    const ordenA = Number.isFinite(a.orden) ? a.orden : Number.POSITIVE_INFINITY;
    const ordenB = Number.isFinite(b.orden) ? b.orden : Number.POSITIVE_INFINITY;
    return ordenA - ordenB;
  });
}

/**
 * Descarga, parsea, normaliza, filtra y ordena los proyectos publicados.
 * Usa caché en sessionStorage (ver core/config.js CACHE_TTL_MS) para no
 * repetir la descarga en cada navegación dentro de la misma sesión.
 * @param {Object} [opciones]
 * @param {boolean} [opciones.forzarRecarga=false] - Ignora la caché y vuelve a pedir el CSV.
 * @returns {Promise<Object[]>} Lista de proyectos publicados, ordenados por `orden`.
 * @throws {Error} Mensaje en español con el estado HTTP si el fetch falla.
 */
export async function obtenerProyectos({ forzarRecarga = false } = {}) {
  if (!forzarRecarga) {
    const enCache = obtenerDeCache(CLAVE_CACHE);
    if (enCache) return enCache;
  }

  const respuesta = await fetch(obtenerUrlProyectos());
  if (!respuesta.ok) {
    throw new Error(`No se pudieron cargar los proyectos (estado HTTP ${respuesta.status}).`);
  }

  const texto = await respuesta.text();
  const filas = parseRobustCSV(texto).slice(1); // fila 0 = encabezado
  const proyectos = ordenarPorOrden(filas.map(normalizarFila).filter(Boolean));

  guardarEnCache(CLAVE_CACHE, proyectos, CACHE_TTL_MS);
  return proyectos;
}

/**
 * Busca un proyecto publicado por id (reutiliza obtenerProyectos, que ya
 * está cacheado, así que no hace una segunda descarga).
 * @param {string} id - Id del proyecto (columna `id` de la hoja).
 * @returns {Promise<Object|undefined>} El proyecto, o undefined si no existe o no está publicado.
 */
export async function obtenerProyectoPorId(id) {
  const proyectos = await obtenerProyectos();
  return proyectos.find((proyecto) => proyecto.id === id);
}
