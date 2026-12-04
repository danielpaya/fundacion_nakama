/**
 * Animaciones del tema "Expedición Nakama" (propuesta), con anime.js v4
 * cargado por CDN como módulo ES6 (sin bundler, igual que el resto del sitio).
 *
 * Reglas de seguridad (aprendidas con AOS, ver docs/BITACORA.txt Fase 6):
 * - Nada se oculta hasta que anime.js cargó de verdad: recién entonces se
 *   agrega .anim-lista a <html> (el CSS solo oculta [data-revelar] bajo esa clase).
 * - Si el usuario pide menos movimiento, no se anima nada.
 * - Red de seguridad: si algo falla a mitad de camino, a los pocos segundos
 *   se quita .anim-lista y todo vuelve a verse.
 */

const ANIME_URL = 'https://cdn.jsdelivr.net/npm/animejs@4/+esm';
const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const azar = (min, max) => min + Math.random() * (max - min);

if (!reducirMovimiento) iniciar();

async function iniciar() {
  let anime;
  try {
    anime = await import(ANIME_URL);
  } catch (error) {
    console.warn('anime.js no cargó; la página se muestra sin animaciones.', error);
    return;
  }

  const raiz = document.documentElement;
  raiz.classList.add('anim-lista');
  const redDeSeguridad = setTimeout(() => raiz.classList.remove('anim-lista'), 8000);

  try {
    animarTitulo(anime);
    revelarAlHacerScroll(anime);
    animarVuelos(anime);
    prepararTrazos(anime);
    animarCifras(anime);
    // Todo arrancó: cada elemento se revela solo al entrar en pantalla.
    clearTimeout(redDeSeguridad);
  } catch (error) {
    console.error(error);
    raiz.classList.remove('anim-lista');
  }
}

/** Titular de portada: cada línea sube desde abajo, una tras otra. */
function animarTitulo({ animate, stagger }) {
  const titulo = document.querySelector('[data-titulo-animado]');
  if (!titulo) return;
  const interiores = [...titulo.querySelectorAll('.linea')].map((linea) => {
    const interior = document.createElement('span');
    interior.style.display = 'inline-block';
    interior.append(...linea.childNodes);
    linea.append(interior);
    return interior;
  });
  animate(interiores, {
    translateY: ['110%', '0%'],
    rotate: [4, 0],
    duration: 1300,
    delay: stagger(140, { start: 150 }),
    ease: 'outExpo',
    onComplete: () => titulo.classList.add('is-revelado'),
  });
}

/** Revela [data-revelar] y los hijos de [data-grupo-revelar] al entrar en pantalla. */
function revelarAlHacerScroll({ animate, stagger }) {
  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        const el = entrada.target;
        observador.unobserve(el);
        if (el.hasAttribute('data-grupo-revelar')) {
          animate(el.children, {
            opacity: [0, 1],
            translateY: [70, 0],
            rotate: () => [azar(-6, 6), 0],
            duration: 1100,
            delay: stagger(80),
            ease: 'outExpo',
          });
        } else {
          animate(el, { opacity: [0, 1], translateY: [36, 0], duration: 1000, ease: 'outQuart' });
        }
      });
    },
    { rootMargin: '0px 0px -10% 0px' }
  );
  document.querySelectorAll('[data-revelar], [data-grupo-revelar]').forEach((el) => observador.observe(el));
}

/** Mariposas que revolotean alrededor de su sitio, sin alejarse (así no
 *  invaden el texto ni la planta). */
function animarVuelos({ animate }) {
  document.querySelectorAll('[data-vuelo]').forEach((mariposa) => {
    const volar = () =>
      animate(mariposa, {
        translateX: azar(-45, 45),
        translateY: azar(-30, 30),
        rotate: azar(-28, 28),
        duration: azar(2600, 4600),
        ease: 'inOutSine',
        onComplete: volar,
      });
    volar();
  });
}

/**
 * Líneas guía de la lámina de portada: unen cada nota (A, B, C, D) con la
 * parte de la planta que describe. Se calculan con las posiciones reales,
 * así funcionan en cualquier ancho, y se "dibujan" la primera vez.
 */
function prepararTrazos({ animate, svg, stagger }) {
  const figura = document.querySelector('.portada__figura');
  const lienzo = figura?.querySelector('.portada__trazos');
  const planta = figura?.querySelector('.portada__planta');
  if (!figura || !lienzo || !planta) return;
  const escritorio = window.matchMedia('(min-width: 1024px)');
  let dibujado = false;

  const trazar = () => {
    if (!escritorio.matches) return;
    const caja = figura.getBoundingClientRect();
    const img = planta.getBoundingClientRect();
    lienzo.setAttribute('viewBox', `0 0 ${caja.width} ${caja.height}`);
    lienzo.innerHTML = '';
    figura.querySelectorAll('.nota[data-objetivo]').forEach((nota) => {
      const [px, py] = nota.dataset.objetivo.split(',').map(Number);
      const tx = img.left - caja.left + (img.width * px) / 100;
      const ty = img.top - caja.top + (img.height * py) / 100;
      const n = nota.getBoundingClientRect();
      const aLaDerecha = n.left - caja.left > tx;
      const ax = aLaDerecha ? n.left - caja.left - 6 : n.right - caja.left + 6;
      const ay = n.top - caja.top + 9;
      const codo = aLaDerecha ? ax - 18 : ax + 18;
      const camino = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      camino.setAttribute('d', `M${ax} ${ay}H${codo}L${tx} ${ty}`);
      const punto = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      punto.setAttribute('cx', tx);
      punto.setAttribute('cy', ty);
      punto.setAttribute('r', 2.5);
      lienzo.append(camino, punto);
    });
  };

  const dibujar = () => {
    trazar();
    if (dibujado || !escritorio.matches) return;
    dibujado = true;
    animate(svg.createDrawable(lienzo.querySelectorAll('path')), {
      draw: ['0 0', '0 1'],
      duration: 1400,
      delay: stagger(220, { start: 900 }),
      ease: 'inOutQuad',
    });
    animate(figura.querySelectorAll('.nota'), {
      opacity: [0, 1],
      translateY: [8, 0],
      duration: 700,
      delay: stagger(220, { start: 1500 }),
      ease: 'outQuad',
    });
    animate(lienzo.querySelectorAll('circle'), {
      scale: [0, 1],
      duration: 500,
      delay: stagger(220, { start: 900 }),
      ease: 'outBack',
    });
  };

  if (planta.complete) dibujar();
  else planta.addEventListener('load', dibujar, { once: true });
  window.addEventListener('resize', trazar);
}

/** Cifras: el número cuenta desde 0 cuando la sección entra en pantalla. */
function animarCifras({ animate }) {
  const lista = document.getElementById('lista-cifras');
  if (!lista) return;

  const contar = () => {
    lista.querySelectorAll('.tarjeta-cifra__valor:not([data-contado])').forEach((el, i) => {
      el.dataset.contado = '';
      const original = el.textContent;
      const partes = original.match(/^([\d.,]+)(.*)$/);
      if (!partes) return;
      const meta = Number(partes[1].replace(/[.,]/g, ''));
      if (!meta) return;
      const estado = { n: 0 };
      animate(estado, {
        n: meta,
        duration: 1800,
        delay: i * 120,
        ease: 'outExpo',
        onUpdate: () => { el.textContent = Math.round(estado.n).toLocaleString('es-CO') + partes[2]; },
        onComplete: () => { el.textContent = original; },
      });
    });
  };

  const observador = new IntersectionObserver((entradas) => {
    if (entradas.some((e) => e.isIntersecting)) {
      observador.disconnect();
      contar();
      // si las cifras llegan después (CSV lento), contarlas al aparecer
      new MutationObserver(contar).observe(lista, { childList: true });
    }
  });
  observador.observe(lista);
}
