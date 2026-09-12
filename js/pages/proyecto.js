/**
 * Orquestación de proyecto.html: lee el id de la URL (?id=), carga ese
 * proyecto y pinta su detalle. Si falta el id o el proyecto no existe/no
 * está publicado, se muestra como error (con reintento) en vez de dejar
 * la página en blanco.
 */

import { qs } from '../core/dom.js';
import { cargarSeccion } from '../ui/skeleton.js';
import { obtenerProyectoPorId } from '../data/proyectos-data.js';
import { renderizarDetalleProyecto } from '../render/proyectos-render.js';

const id = new URLSearchParams(location.search).get('id');

cargarSeccion(qs('#detalle-proyecto'), {
  cargar: async () => {
    if (!id) throw new Error('Falta el identificador del proyecto en el enlace.');
    const proyecto = await obtenerProyectoPorId(id);
    if (!proyecto) {
      throw new Error('No encontramos este proyecto. Es posible que ya no esté publicado o que el enlace esté mal escrito.');
    }
    return proyecto;
  },
  renderizar: renderizarDetalleProyecto,
});
