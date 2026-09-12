/**
 * Orquestación de la página de inicio (index.html): conecta cada sección
 * dinámica (cifras, proyectos destacados, testimonios, aliados) con su
 * capa de datos y de render, a través de cargarSeccion() (que ya maneja
 * los 3 estados: cargando/vacío/error con reintento).
 */

import { qs } from '../core/dom.js';
import { cargarSeccion } from '../ui/skeleton.js';

import { obtenerCifras } from '../data/cifras-data.js';
import { renderizarCifras } from '../render/cifras-render.js';

import { obtenerProyectos } from '../data/proyectos-data.js';
import { renderizarListaProyectos } from '../render/proyectos-render.js';

import { obtenerTestimonios } from '../data/testimonios-data.js';
import { renderizarTestimonios } from '../render/testimonios-render.js';

import { obtenerAliados } from '../data/aliados-data.js';
import { renderizarAliados } from '../render/aliados-render.js';

cargarSeccion(qs('#lista-cifras'), {
  cargar: obtenerCifras,
  renderizar: renderizarCifras,
  mensajeVacio: 'Muy pronto compartiremos las cifras de nuestro impacto.',
});

cargarSeccion(qs('#lista-proyectos-destacados'), {
  cargar: async () => {
    const proyectos = await obtenerProyectos();
    const destacados = proyectos.filter((proyecto) => proyecto.destacado);
    return destacados.length ? destacados : proyectos.slice(0, 3);
  },
  renderizar: renderizarListaProyectos,
  mensajeVacio: 'Muy pronto compartiremos aquí nuestros proyectos.',
});

cargarSeccion(qs('#lista-testimonios'), {
  cargar: obtenerTestimonios,
  renderizar: renderizarTestimonios,
  mensajeVacio: 'Muy pronto compartiremos testimonios de nuestras comunidades.',
});

cargarSeccion(qs('#lista-aliados'), {
  cargar: obtenerAliados,
  renderizar: renderizarAliados,
  mensajeVacio: 'Muy pronto compartiremos nuestras alianzas.',
});
