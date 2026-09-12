/**
 * Inyecta partials/header.html y partials/footer.html en la página, y
 * activa su comportamiento: menú hamburguesa accesible, estado "activo"
 * del enlace de navegación actual y año vigente en el pie de página.
 *
 * Se auto-ejecuta al importarse. Cada página HTML solo necesita:
 *   <div data-partial="header"></div>  ... <div data-partial="footer"></div>
 *   <script type="module" src="js/ui/header.js"></script>
 */

import { qs, qsa } from '../core/dom.js';

const RUTA_HEADER = 'partials/header.html';
const RUTA_FOOTER = 'partials/footer.html';

/**
 * Descarga un partial HTML y reemplaza en el DOM al elemento marcador
 * `[data-partial="nombre"]` por su contenido. Si la descarga falla (por
 * ejemplo, el sitio se abrió como file:// en vez de servirse por HTTP), se
 * deja constancia en consola y el resto de la página sigue funcionando.
 * @param {string} nombre - Valor de data-partial a buscar ("header"/"footer").
 * @param {string} ruta - Ruta del archivo .html a insertar.
 * @returns {Promise<void>}
 */
export async function inyectarPartial(nombre, ruta) {
  const marcador = qs(`[data-partial="${nombre}"]`);
  if (!marcador) return;

  try {
    const respuesta = await fetch(ruta);
    if (!respuesta.ok) {
      throw new Error(`No se pudo cargar ${ruta} (estado HTTP ${respuesta.status})`);
    }
    const html = await respuesta.text();
    marcador.outerHTML = html;
  } catch (error) {
    console.error(`[header.js] Error al inyectar el partial "${nombre}":`, error);
  }
}

/**
 * Marca como activo (clase visual + aria-current="page") el enlace de
 * navegación cuyo atributo data-nav coincide con el archivo HTML actual.
 * Debe llamarse DESPUÉS de que el header ya esté inyectado en el DOM.
 * @returns {void}
 */
export function marcarEnlaceActivo() {
  const cabecera = qs('[data-header]');
  if (!cabecera) return;

  const archivo = location.pathname.split('/').pop() || 'index.html';
  const pagina = archivo.replace(/\.html?$/i, '') || 'index';

  qsa('[data-nav]', cabecera).forEach((enlace) => {
    const esActivo = enlace.dataset.nav === pagina;
    enlace.classList.toggle('is-activo', esActivo);
    if (esActivo) {
      enlace.setAttribute('aria-current', 'page');
    } else {
      enlace.removeAttribute('aria-current');
    }
  });
}

/**
 * Activa el botón de menú hamburguesa: alterna su estado (aria-expanded +
 * clase que muestra/oculta el <nav>), cierra el menú al elegir un enlace y
 * al presionar Escape (devolviendo el foco al botón). Debe llamarse
 * DESPUÉS de que el header ya esté inyectado en el DOM.
 * @returns {void}
 */
export function activarHamburguesa() {
  const boton = qs('[data-menu-boton]');
  const menu = qs('[data-menu]');
  if (!boton || !menu) return;

  const cerrarMenu = () => {
    boton.setAttribute('aria-expanded', 'false');
    menu.classList.remove('cabecera__nav--abierto');
  };

  boton.addEventListener('click', () => {
    const expandido = boton.getAttribute('aria-expanded') === 'true';
    boton.setAttribute('aria-expanded', String(!expandido));
    menu.classList.toggle('cabecera__nav--abierto', !expandido);
  });

  qsa('a', menu).forEach((enlace) => enlace.addEventListener('click', cerrarMenu));

  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && boton.getAttribute('aria-expanded') === 'true') {
      cerrarMenu();
      boton.focus();
    }
  });
}

/**
 * Escribe el año actual en el pie de página (elemento [data-anio-actual]),
 * para no tener que actualizarlo a mano cada enero. Debe llamarse DESPUÉS
 * de que el footer ya esté inyectado en el DOM.
 * @returns {void}
 */
export function actualizarAnioPie() {
  const span = qs('[data-anio-actual]');
  if (span) span.textContent = String(new Date().getFullYear());
}

/**
 * Orquesta la inicialización completa del header y el footer compartidos:
 * los inyecta y luego activa su comportamiento.
 * @returns {Promise<void>}
 */
export async function iniciarEncabezadoYPie() {
  await Promise.all([
    inyectarPartial('header', RUTA_HEADER),
    inyectarPartial('footer', RUTA_FOOTER),
  ]);
  marcarEnlaceActivo();
  activarHamburguesa();
  actualizarAnioPie();
}

/**
 * Promesa que se resuelve cuando el header y el footer ya están inyectados
 * y activados en el DOM. Se dispara sola al importar este módulo (por eso
 * cada página solo necesita el <script type="module"> una vez). Otros
 * módulos que necesiten esperar a que el footer exista antes de tocarlo
 * (por ejemplo, el render de la hoja `config` en Fase 4/5, que llena los
 * data-config del footer) pueden hacer `import { listo } from
 * './ui/header.js'; await listo;` en vez de adivinar un tiempo de espera.
 * @type {Promise<void>}
 */
export const listo = iniciarEncabezadoYPie();
