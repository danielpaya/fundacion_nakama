/**
 * Contenido mínimo de respaldo, por dominio, para cuando el CSV de Google
 * Sheets no se pueda leer (sin SHEET_ID configurado todavía, hoja no
 * publicada, sin conexión, error 4xx/5xx, etc.).
 *
 * IMPORTANTE: nada de lo que hay aquí es contenido institucional real —
 * son textos de ejemplo marcados con "TODO:" o "Ejemplo", exactamente como
 * pide el rol de este proyecto para no inventar información de la
 * Fundación. El objetivo es que la página no se vea completamente vacía o
 * rota mientras no hay datos reales, no simular contenido verdadero.
 *
 * La forma (nombres de campo) de cada arreglo coincide exactamente con lo
 * que devuelve el {dominio}-data.js correspondiente, para que
 * js/render/{dominio}-render.js (Fase 5) pueda usar uno u otro sin
 * distinguir casos. Las páginas deciden cuándo usar este respaldo,
 * normalmente en el `catch` de la llamada a obtenerX().
 */

/** @type {Object[]} Respaldo del dominio "proyectos". */
export const FALLBACK_PROYECTOS = [
  {
    id: 'ejemplo-1',
    nombre: 'TODO: nombre del proyecto',
    area: 'Salud',
    estado: 'En curso',
    ubicacion: 'TODO: ubicación',
    fecha: '',
    fechaTimestamp: 0,
    descripcionCorta: 'Ejemplo — este contenido aparece porque todavía no se pudo leer la hoja "proyectos".',
    descripcionLarga: '',
    imagenUrl: null,
    galeriaUrls: [],
    beneficiarios: 'TODO',
    aliados: '',
    destacado: false,
    orden: 1,
  },
];

/** @type {Object[]} Respaldo del dominio "galeria". */
export const FALLBACK_GALERIA = [];

/** @type {Object[]} Respaldo del dominio "documentos". */
export const FALLBACK_DOCUMENTOS = [];

/** @type {Object[]} Respaldo del dominio "cifras". */
export const FALLBACK_CIFRAS = [
  { metrica: 'Ejemplo', valor: 0, sufijo: '', icono: '', orden: 1 },
];

/** @type {Object[]} Respaldo del dominio "aliados". */
export const FALLBACK_ALIADOS = [];

/** @type {Object[]} Respaldo del dominio "testimonios". */
export const FALLBACK_TESTIMONIOS = [];

/** @type {Object[]} Respaldo del dominio "noticias". */
export const FALLBACK_NOTICIAS = [];

/**
 * Respaldo del dominio "config" (clave/valor). Coincide con los
 * placeholders ya escritos directamente en partials/footer.html, para que
 * el mensaje sea consistente sin importar si lo llenó el HTML estático o
 * este respaldo de JS.
 * @type {Object<string, string>}
 */
export const FALLBACK_CONFIG = {
  email: 'TODO: correo@nakamacolombia.org',
  telefono: 'TODO: teléfono',
  whatsapp: 'TODO: whatsapp',
  direccion: 'TODO: dirección, ciudad',
  ciudad: 'TODO: ciudad',
  facebook: '',
  instagram: '',
  youtube: '',
  texto_hero: 'Más oportunidades para más sonrisas',
  subtexto_hero:
    'En Fundación Nakama Colombia trabajamos por el bienestar de las comunidades vulnerables, creando oportunidades y generando un impacto positivo y sostenible.',
  nit: 'TODO: NIT',
  horario_atencion: 'TODO: horario de atención',
};
