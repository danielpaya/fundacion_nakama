/**
 * Caché mínima en sessionStorage, compartida por todas las capas
 * js/data/{dominio}-data.js. No sabe nada de proyectos, galería, ni de
 * ningún otro dominio: solo guarda/lee un valor bajo una clave con un
 * tiempo de expiración (TTL).
 */

/**
 * Lee un valor de la caché si existe y todavía no expiró.
 * @param {string} clave - Clave de sessionStorage (ver CLAVE_CACHE en cada {dominio}-config.js).
 * @returns {*} El valor guardado, o null si no existe, expiró, o sessionStorage no está disponible.
 */
export function obtenerDeCache(clave) {
  try {
    const crudo = sessionStorage.getItem(clave);
    if (!crudo) return null;

    const { datos, expira } = JSON.parse(crudo);
    if (Date.now() > expira) {
      sessionStorage.removeItem(clave);
      return null;
    }
    return datos;
  } catch {
    // sessionStorage puede no estar disponible (navegación privada, cuota
    // excedida, JSON corrupto) — no es un error fatal, simplemente no hay caché.
    return null;
  }
}

/**
 * Guarda un valor en la caché con un tiempo de vida determinado.
 * @param {string} clave - Clave de sessionStorage.
 * @param {*} datos - Valor a guardar (debe ser serializable con JSON.stringify).
 * @param {number} ttlMs - Tiempo de vida en milisegundos (ver CACHE_TTL_MS en core/config.js).
 * @returns {void}
 */
export function guardarEnCache(clave, datos, ttlMs) {
  try {
    sessionStorage.setItem(clave, JSON.stringify({ datos, expira: Date.now() + ttlMs }));
  } catch {
    // Si falla (cuota excedida, modo privado), simplemente no se cachea.
  }
}
