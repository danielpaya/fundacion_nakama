/**
 * Utilidades compartidas del sitio de Fundación Nakama Colombia.
 *
 * Todas las capas "-data.js" de js/data/ dependen de este archivo para
 * parsear el CSV publicado por Google Sheets y normalizar sus celdas.
 * No debe importar nada de js/render/ ni tocar el DOM: es lógica pura.
 */

/**
 * Normaliza una celda cruda del CSV a un string recortado. Cualquier valor
 * que llegue como null/undefined/número se convierte a texto de forma
 * segura antes de recortarlo.
 * @param {*} value - Valor crudo de una celda.
 * @returns {string} Texto recortado, nunca null/undefined.
 */
export function clean(value) {
  if (value === null || value === undefined) return '';
  return String(value).trim();
}

/**
 * Parser de CSV robusto: respeta comillas dobles, comas y saltos de línea
 * dentro de una misma celda, y comillas escapadas como "" dentro de un
 * campo entre comillas. No usa expresiones regulares para partir filas
 * (eso rompe con saltos de línea internos); recorre el texto carácter por
 * carácter con una máquina de estados simple.
 *
 * Devuelve la cuadrícula completa, INCLUYENDO la fila de encabezado
 * (fila 0). Cada capa "-data.js" es responsable de saltarla con
 * `filas.slice(1)` y de mapear columnas por índice usando su
 * "{dominio}-config.js".
 *
 * Las líneas completamente vacías (todas sus celdas en blanco, típico al
 * final de un CSV publicado por Sheets) se descartan aquí. Las filas con
 * datos incompletos pero no vacías SÍ se devuelven: es responsabilidad de
 * la capa data validarlas y descartarlas con `.filter(Boolean)`.
 *
 * @param {string} text - Contenido crudo del CSV (respuesta de fetch().text()).
 * @returns {string[][]} Cuadrícula de filas y celdas, sin recortar (usar clean() celda a celda).
 */
export function parseRobustCSV(text) {
  if (typeof text !== 'string' || text.length === 0) return [];

  const filas = [];
  let fila = [];
  let celda = '';
  let dentroDeComillas = false;
  const total = text.length;
  let i = 0;

  while (i < total) {
    const caracter = text[i];

    if (dentroDeComillas) {
      if (caracter === '"') {
        if (text[i + 1] === '"') {
          celda += '"'; // comilla escapada ""
          i += 2;
        } else {
          dentroDeComillas = false; // cierre de comillas
          i += 1;
        }
      } else {
        celda += caracter; // incluye saltos de línea internos
        i += 1;
      }
      continue;
    }

    if (caracter === '"') {
      dentroDeComillas = true;
      i += 1;
      continue;
    }

    if (caracter === ',') {
      fila.push(celda);
      celda = '';
      i += 1;
      continue;
    }

    if (caracter === '\r' || caracter === '\n') {
      if (caracter === '\r' && text[i + 1] === '\n') i += 1; // \r\n como un solo salto
      fila.push(celda);
      filas.push(fila);
      celda = '';
      fila = [];
      i += 1;
      continue;
    }

    celda += caracter;
    i += 1;
  }

  // Última celda/fila pendiente si el archivo no termina en salto de línea.
  if (celda.length > 0 || fila.length > 0) {
    fila.push(celda);
    filas.push(fila);
  }

  return filas.filter((f) => f.some((c) => clean(c) !== ''));
}

/**
 * Extrae el ID de archivo de cualquier formato de enlace de Google Drive
 * (o del texto plano si ya es el ID). Formatos soportados:
 *  - https://drive.google.com/file/d/ID/view?usp=sharing
 *  - https://drive.google.com/open?id=ID
 *  - https://drive.google.com/uc?id=ID&export=download
 *  - https://lh3.googleusercontent.com/d/ID=w1200
 *  - El ID pegado solo, sin URL alrededor.
 * @param {string} url - Enlace de Drive o ID crudo.
 * @returns {string|null} El ID extraído, o null si no se reconoce el formato.
 */
export function extractDriveFileId(url) {
  const valor = clean(url);
  if (!valor) return null;

  let coincidencia = valor.match(/\/d\/([a-zA-Z0-9_-]{10,})/);
  if (coincidencia) return coincidencia[1];

  coincidencia = valor.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
  if (coincidencia) return coincidencia[1];

  if (/^[a-zA-Z0-9_-]{10,}$/.test(valor)) return valor;

  return null;
}

/**
 * Convierte un enlace de Google Drive a una URL de imagen directa,
 * servida desde lh3.googleusercontent.com (funciona embebida en <img>,
 * a diferencia de los enlaces de "compartir" normales de Drive).
 * @param {string} url - Enlace de Drive (cualquier formato) o ID de archivo.
 * @returns {string|null} URL directa de imagen, o null si no se pudo resolver el ID.
 */
export function driveToDirectImageUrl(url) {
  const id = extractDriveFileId(url);
  if (!id) return null;
  return `https://lh3.googleusercontent.com/d/${id}=w1200`;
}

/**
 * Resuelve de forma tolerante el valor de cualquier columna de imagen
 * (imagen_url, foto_url, logo_url...) sin importar qué haya pegado la
 * persona que llenó el formulario: enlaces de Drive en cualquier formato,
 * URLs ya directas de lh3.googleusercontent.com, URLs http(s) directas a
 * un archivo, o -como último recurso- un ID de Drive suelto.
 * @param {string} url - Valor crudo de la celda de imagen.
 * @returns {string|null} URL lista para usar en <img src>, o null si no se pudo resolver.
 */
export function resolverImagenUrl(url) {
  const valor = clean(url);
  if (!valor) return null;

  if (valor.includes('lh3.googleusercontent.com')) {
    return valor;
  }

  if (valor.includes('drive.google.com') || valor.includes('docs.google.com')) {
    const directa = driveToDirectImageUrl(valor);
    if (directa) return directa;
  }

  if (/^https?:\/\//i.test(valor)) {
    return valor;
  }

  return driveToDirectImageUrl(valor);
}

/**
 * Agrega un parámetro de caché única a una URL para evitar que el navegador
 * (o el propio Google Sheets) sirva una versión vieja del CSV publicado.
 * @param {string} url - URL del CSV a solicitar.
 * @returns {string} La misma URL con `_=` (timestamp) agregado.
 */
export function withCacheBuster(url) {
  if (!url) return url;
  const separador = url.includes('?') ? '&' : '?';
  return `${url}${separador}_=${Date.now()}`;
}

/**
 * Parsea una fecha en formato español de las hojas de cálculo:
 * DD/MM/AAAA, D/M/AA o DD-MM-AAAA (acepta mezcla de 1-2 dígitos y año de
 * 2 o 4 dígitos; los años de 2 dígitos se asumen 20XX). Valida que la
 * fecha exista realmente (rechaza p.ej. 31/02/2024).
 * @param {string} str - Fecha en texto tal como viene de la hoja.
 * @returns {number} Timestamp (ms, como Date.getTime()); 0 si no se pudo parsear.
 */
export function parseFechaES(str) {
  const valor = clean(str);
  if (!valor) return 0;

  const coincidencia = valor.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})$/);
  if (!coincidencia) return 0;

  let [, diaStr, mesStr, anioStr] = coincidencia;
  const dia = parseInt(diaStr, 10);
  const mes = parseInt(mesStr, 10);
  let anio = parseInt(anioStr, 10);
  if (anio < 100) anio += 2000;

  if (mes < 1 || mes > 12 || dia < 1 || dia > 31) return 0;

  const fecha = new Date(anio, mes - 1, dia);
  const esFechaValida =
    fecha.getFullYear() === anio &&
    fecha.getMonth() === mes - 1 &&
    fecha.getDate() === dia;

  return esFechaValida ? fecha.getTime() : 0;
}
