/**
 * Capa de datos del dominio "documentos": descarga, parsea, normaliza,
 * filtra y ordena los documentos descargables publicados. No toca el DOM.
 */

import { parseRobustCSV, extractDriveFileId, clean } from '../core/utils.js';
import { CACHE_TTL_MS } from '../core/config.js';
import { obtenerDeCache, guardarEnCache } from '../core/state.js';
import { obtenerUrlDocumentos, COLUMNAS, CLAVE_CACHE } from './documentos-config.js';

/**
 * Resuelve el enlace de un documento (PDF, Word, etc.) de forma tolerante:
 * a diferencia de una imagen, un documento no se embebe con
 * lh3.googleusercontent.com, así que un enlace de Drive se convierte en su
 * URL de "ver documento" (abre en el visor de Drive en una pestaña nueva);
 * una URL http(s) directa a otro hosting se deja tal cual.
 * @param {string} url - Valor crudo de la celda archivo_url.
 * @returns {string|null}
 */
function resolverEnlaceDocumento(url) {
  const valor = clean(url);
  if (!valor) return null;

  if (/^https?:\/\//i.test(valor) && !valor.includes('drive.google.com') && !valor.includes('docs.google.com')) {
    return valor;
  }

  const id = extractDriveFileId(valor);
  return id ? `https://drive.google.com/file/d/${id}/view` : null;
}

/**
 * Convierte una fila cruda del CSV en un objeto "documento", o null si
 * falta el id, el título, el enlace al archivo, o no está publicada.
 * @param {string[]} fila
 * @returns {Object|null}
 */
function normalizarFila(fila) {
  const id = clean(fila[COLUMNAS.ID]);
  const titulo = clean(fila[COLUMNAS.TITULO]);
  const archivoUrl = resolverEnlaceDocumento(fila[COLUMNAS.ARCHIVO_URL]);
  const publicado = clean(fila[COLUMNAS.PUBLICADO]).toUpperCase() === 'SI';

  if (!id || !titulo || !archivoUrl || !publicado) return null;

  return {
    id,
    titulo,
    tipo: clean(fila[COLUMNAS.TIPO]),
    anio: clean(fila[COLUMNAS.ANIO]),
    descripcion: clean(fila[COLUMNAS.DESCRIPCION]),
    archivoUrl,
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
 * Descarga, parsea, normaliza, filtra y ordena los documentos publicados.
 * Cachea el resultado en sessionStorage.
 * @param {Object} [opciones]
 * @param {boolean} [opciones.forzarRecarga=false]
 * @returns {Promise<Object[]>}
 * @throws {Error} Mensaje en español con el estado HTTP si el fetch falla.
 */
export async function obtenerDocumentos({ forzarRecarga = false } = {}) {
  if (!forzarRecarga) {
    const enCache = obtenerDeCache(CLAVE_CACHE);
    if (enCache) return enCache;
  }

  const respuesta = await fetch(obtenerUrlDocumentos());
  if (!respuesta.ok) {
    throw new Error(`No se pudieron cargar los documentos (estado HTTP ${respuesta.status}).`);
  }

  const texto = await respuesta.text();
  const filas = parseRobustCSV(texto).slice(1);
  const documentos = ordenarPorOrden(filas.map(normalizarFila).filter(Boolean));

  guardarEnCache(CLAVE_CACHE, documentos, CACHE_TTL_MS);
  return documentos;
}
