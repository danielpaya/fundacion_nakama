/**
 * Rellena todos los elementos [data-config] / [data-config-href] del DOM
 * (contrato definido en Fase 3, usado hoy en partials/footer.html) con los
 * valores reales de la hoja `config`. Se autoejecuta al importarse, igual
 * que js/ui/header.js, del que depende (espera a que el footer ya exista).
 */

import { qsa } from '../core/dom.js';
import { listo as headerListo } from '../ui/header.js';
import { obtenerConfig } from '../data/site-config-data.js';
import { FALLBACK_CONFIG } from '../data/fallback.js';

const PREFIJOS_HREF = {
  email: 'mailto:',
  telefono: 'tel:',
};

/**
 * Escribe el textContent de cada [data-config="clave"] presente en el DOM,
 * si esa clave tiene un valor en `config`. Si no hay valor, deja el texto
 * TODO que ya trae el HTML estático (nunca lo borra).
 * @param {Object<string, string>} config
 * @returns {void}
 */
function aplicarTextos(config) {
  qsa('[data-config]').forEach((el) => {
    const valor = config[el.dataset.config];
    if (valor) el.textContent = valor;
  });
}

/**
 * Escribe el href de cada [data-config-href="clave"] presente en el DOM,
 * anteponiendo mailto:/tel: cuando la clave es email/telefono.
 * @param {Object<string, string>} config
 * @returns {void}
 */
function aplicarEnlaces(config) {
  qsa('[data-config-href]').forEach((el) => {
    const valor = config[el.dataset.configHref];
    if (!valor) return;
    const prefijo = PREFIJOS_HREF[el.dataset.configHref] || '';
    el.setAttribute('href', `${prefijo}${valor}`);
  });
}

/**
 * Espera a que header/footer existan, carga la configuración general (o
 * usa FALLBACK_CONFIG si falla) y rellena el DOM con ella.
 * @returns {Promise<Object<string, string>>} La configuración aplicada — útil para que una página (p.ej. index.js) también la use para el hero.
 */
export async function renderizarConfigGlobal() {
  await headerListo;

  let config;
  try {
    config = await obtenerConfig();
  } catch (error) {
    console.error('[site-config-render.js] No se pudo cargar la configuración general, se usa el respaldo:', error);
    config = FALLBACK_CONFIG;
  }

  aplicarTextos(config);
  aplicarEnlaces(config);
  return config;
}

/**
 * Promesa que resuelve con la configuración ya aplicada al DOM. Otras
 * páginas pueden hacer `import { listoConfig } from
 * '../render/site-config-render.js'; const config = await listoConfig;`
 * en vez de volver a pedirla (obtenerConfig() ya está cacheada, pero esto
 * evita además la duplicación de la lógica de respaldo).
 * @type {Promise<Object<string, string>>}
 */
export const listoConfig = renderizarConfigGlobal();
