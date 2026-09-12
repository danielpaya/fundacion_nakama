/**
 * Constantes globales del sitio de Fundación Nakama Colombia.
 *
 * Este archivo NO tiene lógica: solo declara valores. Las URLs finales de
 * cada CSV se arman en js/data/{dominio}-config.js combinando SHEET_ID +
 * HOJAS (Fase 4).
 */

/**
 * ID del Google Sheet publicado (el tramo largo de la URL entre /d/ y
 * /edit al abrir la hoja en el navegador).
 * TODO: pegar aquí el SHEET_ID real cuando el cliente comparta el Google
 * Sheet y quede publicado (ver docs/CONTEXTO.txt, sección PENDIENTES).
 * @type {string}
 */
export const SHEET_ID = '';

/**
 * Nombres exactos de las pestañas (hojas) dentro del Google Sheet. Deben
 * coincidir carácter por carácter con el nombre real de cada pestaña,
 * porque el endpoint de Google las busca por nombre.
 * @type {Object<string, string>}
 */
export const HOJAS = {
  CONFIG: 'config',
  PROYECTOS: 'proyectos',
  GALERIA: 'galeria',
  DOCUMENTOS: 'documentos',
  CIFRAS: 'cifras',
  ALIADOS: 'aliados',
  TESTIMONIOS: 'testimonios',
  NOTICIAS: 'noticias',
};

/**
 * Tiempo de vida de la caché en sessionStorage para los datos leídos de
 * cada hoja, en milisegundos. Pasado este tiempo, se vuelve a pedir el CSV.
 * Ver js/data/*-data.js (Fase 4).
 * @type {number}
 */
export const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutos

/**
 * Breakpoints del sitio, en píxeles. Deben coincidir siempre con los
 * valores usados en los @media de css/*.css (ver css/tokens.css, sección 9).
 * Para usarlos en JS, p.ej.: matchMedia(`(min-width: ${BREAKPOINTS.md}px)`).
 * @type {Object<string, number>}
 */
export const BREAKPOINTS = {
  sm: 480,
  md: 768,
  lg: 1024,
  xl: 1280,
};
