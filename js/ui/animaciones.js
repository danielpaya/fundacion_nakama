/**
 * Inicializa AOS (Animate On Scroll, cargado por CDN en el <head> de cada
 * página) para las animaciones discretas al hacer scroll pedidas en el
 * INPUT (≤600ms, fade-up, respetando prefers-reduced-motion).
 *
 * IMPORTANTE: el CSS de AOS pone opacity:0 en cualquier elemento
 * [data-aos] hasta que el JS de AOS le agregue la clase .aos-animate. Si
 * el .css de AOS carga pero su .js falla (bloqueador de anuncios,
 * extensión de privacidad, CDN caído solo para ese archivo — se
 * comprobó que pasa exactamente así, ver docs/BITACORA.txt Fase 6), TODO
 * el contenido marcado con data-aos quedaría invisible para siempre y sin
 * ningún error visible. Por eso, si `window.AOS` no existe, se quita el
 * atributo `data-aos` de todo el documento en vez de asumir que "sin
 * animación" es un resultado seguro.
 * Se autoejecuta al importarse.
 */

if (typeof window !== 'undefined' && window.AOS) {
  window.AOS.init({
    duration: 500,
    easing: 'ease-out',
    once: true,
    offset: 60,
    disable: () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  });
} else if (typeof document !== 'undefined') {
  document.querySelectorAll('[data-aos]').forEach((el) => el.removeAttribute('data-aos'));
}
