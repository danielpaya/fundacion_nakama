/**
 * Construcción de DOM para el dominio "proyectos". No hace fetch — recibe
 * datos ya normalizados por js/data/proyectos-data.js.
 */

import { crearElemento, crearImagenOPlaceholder } from '../core/dom.js';

/**
 * Construye una insignia de área con color propio (ver css/tokens.css: las
 * 8 áreas tienen su propio color de marca). El color lo decide CSS a
 * partir de [data-area], no JS, para no duplicar la paleta aquí.
 * @param {string} area
 * @returns {HTMLElement}
 */
function crearInsigniaArea(area) {
  return crearElemento('span', {
    clase: 'insignia-area',
    texto: area,
    dataset: { area },
  });
}

/**
 * Construye una tarjeta de proyecto para un listado (proyectos.html,
 * destacados en index.html).
 * @param {Object} proyecto
 * @returns {HTMLElement}
 */
export function crearTarjetaProyecto(proyecto) {
  const imagen = crearImagenOPlaceholder(proyecto.imagenUrl, '', { clase: 'tarjeta-proyecto__imagen' });

  const enlace = crearElemento('a', {
    clase: 'tarjeta-proyecto__enlace',
    texto: 'Ver más →',
    atributos: { href: `proyecto.html?id=${encodeURIComponent(proyecto.id)}` },
  });

  const cuerpo = crearElemento('div', {
    clase: 'tarjeta-proyecto__cuerpo',
    hijos: [
      crearInsigniaArea(proyecto.area),
      crearElemento('h3', { clase: 'tarjeta-proyecto__nombre', texto: proyecto.nombre }),
      crearElemento('p', { clase: 'tarjeta-proyecto__descripcion', texto: proyecto.descripcionCorta }),
      enlace,
    ],
  });

  return crearElemento('article', {
    clase: 'tarjeta-proyecto',
    dataset: { area: proyecto.area, estado: proyecto.estado },
    hijos: [imagen, cuerpo],
  });
}

/**
 * Pinta un listado de proyectos (grid de tarjetas) dentro de un
 * contenedor.
 * @param {Object[]} proyectos
 * @param {Element} contenedor
 * @returns {void}
 */
export function renderizarListaProyectos(proyectos, contenedor) {
  contenedor.append(...proyectos.map(crearTarjetaProyecto));
}

/**
 * Pinta el detalle completo de un proyecto (proyecto.html).
 * @param {Object} proyecto
 * @param {Element} contenedor
 * @returns {void}
 */
export function renderizarDetalleProyecto(proyecto, contenedor) {
  const imagenPrincipal = crearImagenOPlaceholder(proyecto.imagenUrl, proyecto.nombre, {
    clase: 'detalle-proyecto__imagen',
  });

  const metaItems = [
    ['Estado', proyecto.estado],
    ['Ubicación', proyecto.ubicacion],
    ['Fecha', proyecto.fecha],
    ['Beneficiarios', proyecto.beneficiarios],
    ['Aliados', proyecto.aliados],
  ]
    .filter(([, valor]) => valor)
    .map(([etiqueta, valor]) =>
      crearElemento('div', {
        clase: 'detalle-proyecto__meta-item',
        hijos: [
          crearElemento('dt', { texto: etiqueta }),
          crearElemento('dd', { texto: valor }),
        ],
      })
    );

  const galeria = proyecto.galeriaUrls.length
    ? crearElemento('div', {
        clase: 'detalle-proyecto__galeria',
        hijos: proyecto.galeriaUrls.map((url, indice) =>
          crearElemento('img', {
            clase: 'detalle-proyecto__galeria-imagen',
            atributos: {
              src: url,
              alt: `Foto ${indice + 1} del proyecto ${proyecto.nombre}`,
              loading: 'lazy',
            },
          })
        ),
      })
    : null;

  contenedor.append(
    crearInsigniaArea(proyecto.area),
    crearElemento('h1', { clase: 'detalle-proyecto__titulo', texto: proyecto.nombre }),
    imagenPrincipal,
    crearElemento('dl', { clase: 'detalle-proyecto__meta', hijos: metaItems }),
    crearElemento('p', { clase: 'detalle-proyecto__descripcion', texto: proyecto.descripcionLarga || proyecto.descripcionCorta }),
    ...(galeria ? [crearElemento('h2', { texto: 'Galería del proyecto' }), galeria] : [])
  );
}
