/**
 * Filtro genérico para listados (proyectos por área, galería por
 * categoría...). No sabe nada de ningún dominio: opera sobre atributos
 * data-* que cada js/render/ ya deja puestos en las tarjetas.
 */

import { crearElemento, qsa } from '../core/dom.js';

/**
 * Crea los botones de un grupo de filtros ("Todos" + uno por cada valor
 * único recibido) y los agrega al contenedor. Útil cuando los valores
 * posibles solo se conocen después de cargar los datos (p.ej. las
 * categorías de la galería, que son texto libre en la hoja).
 * @param {string[]} valores - Valores únicos disponibles (sin "Todos").
 * @param {Element} contenedorFiltros
 * @returns {void}
 */
export function crearBotonesFiltro(valores, contenedorFiltros) {
  if (!contenedorFiltros) return;

  const botonTodos = crearElemento('button', {
    clase: 'filtro-boton',
    texto: 'Todos',
    atributos: { type: 'button', 'aria-pressed': 'true' },
    dataset: { filtro: 'todos' },
  });

  const botones = valores.map((valor) =>
    crearElemento('button', {
      clase: 'filtro-boton',
      texto: valor,
      atributos: { type: 'button', 'aria-pressed': 'false' },
      dataset: { filtro: valor },
    })
  );

  contenedorFiltros.append(botonTodos, ...botones);
}

/**
 * Activa un grupo de filtros: al hacer clic en un botón [data-filtro] de
 * `contenedorFiltros`, muestra/oculta los hijos directos de
 * `contenedorItems` según si su `dataset[atributo]` coincide (o
 * `data-filtro="todos"` para mostrarlos todos).
 * @param {Object} opciones
 * @param {Element} opciones.contenedorFiltros - Contiene los botones [data-filtro].
 * @param {Element} opciones.contenedorItems - Contiene las tarjetas a mostrar/ocultar (sus hijos directos).
 * @param {string} opciones.atributo - Nombre del data-* a comparar (p.ej. "area", "categoria").
 * @returns {void}
 */
export function inicializarFiltros({ contenedorFiltros, contenedorItems, atributo }) {
  if (!contenedorFiltros || !contenedorItems) return;

  const botones = qsa('[data-filtro]', contenedorFiltros);
  if (botones.length === 0) return;

  function aplicarFiltro(valor) {
    Array.from(contenedorItems.children).forEach((item) => {
      const coincide = valor === 'todos' || item.dataset[atributo] === valor;
      item.hidden = !coincide;
    });
    botones.forEach((boton) => {
      const activo = boton.dataset.filtro === valor;
      boton.classList.toggle('is-activo', activo);
      boton.setAttribute('aria-pressed', String(activo));
    });
  }

  botones.forEach((boton) => {
    boton.addEventListener('click', () => aplicarFiltro(boton.dataset.filtro));
  });

  aplicarFiltro('todos');
}
