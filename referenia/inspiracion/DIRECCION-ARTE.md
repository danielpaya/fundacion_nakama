# Dirección de arte — "Expedición Nakama"

Estado (2026-12-04): **aprobada por el usuario y aplicada a todo el sitio** (las 10 páginas), en
la rama `propuesta/expedicion-nakama`. La estética anterior (manchas de acuarela, mariposas SVG
decorativas, ola divisoria, degradados, AOS) se eliminó.

Dónde vive cada cosa: papel, tinta y tipografías en `css/tokens.css` y `css/base.css`; botones,
cabecera y pie en `css/components.css`; encabezado de página (lámina con figura), fichas y
estados en `css/layout.css`; piezas de lámina (marco, rótulos, mariposas, revelado) en
`css/expedicion.css`; animaciones en `js/ui/expedicion.js`.

## Idea en una frase

El sitio es el **cuaderno de campo de la Fundación**: cada sección es una *lámina* botánica
(numerada I, II, III…), con ilustraciones de la Real Expedición Botánica de Mutis, anotaciones
tipo guía de campo y los colores de marca como bloques planos.

## Reglas (para no hacer "sopa")

| Elemento | Regla |
|---|---|
| Fondo | Papel de lámina `--color-papel` con grano sutil. Secciones oscuras en `--color-tinta`. |
| Color | Los 8 colores de marca se usan **planos y enteros** (bloques, láminas de área), nunca en degradados ni manchas desenfocadas. Un color dominante por bloque. |
| Tipografía | Fraunces (titulares grandes, cursiva para la palabra clave en verde), IBM Plex Mono (rótulos/anotaciones en mayúsculas), Mulish (texto corrido). Poppins solo en el logo. |
| Ilustración | Solo láminas de dominio público (tabla abajo): plantas de Mutis/Merian y mariposas recortadas de Merian y Cramer. |
| Detalles de lámina | Marco doble con esquinas, "Lámina N · tema", Fig. N con pie en mono, barra de escala, líneas guía punteadas que unen notas con la planta. |
| Texto | Nada tapa una palabra: las mariposas vuelan en un radio corto y por debajo del texto; las plantas van en su columna, sin montarse sobre los titulares. |
| Movimiento | anime.js v4 (CDN, módulo ES6): titular que sube línea a línea, líneas guía que se dibujan, láminas que entran en cascada, mariposas que vagan y aletean, cifras que cuentan. Respeta `prefers-reduced-motion`. |

Referencias que inspiraron cada parte (solo inspiración, no se publican): lámina de la abeja (bloque de color detrás de la ilustración),
Lily Study / Lilium Rosae / Sunflower (anotaciones y ficha de clasificación), Casa de Plantas
(láminas de color plano), Decondor y gabinete (sección oscura con filetes finos).

## Derechos de las imágenes

**Se publican (dominio público)** — en `assets/img/laminas/`:

| Archivo | Obra | Por qué es usable |
|---|---|---|
| mutis-passiflora*, mutis-vaccinium, mutis-echites, mutis-cespedesia-lamina, mutis-aristolochia-lamina | Real Expedición Botánica del Nuevo Reino de Granada (J. C. Mutis, 1783–1816). Originales en el Real Jardín Botánico–CSIC, Madrid | Obra de más de 200 años: dominio público. Las reproducciones fieles de obras en dominio público no generan derechos nuevos (art. 14, Directiva UE 2019/790). Se acredita la fuente en la página. |
| merian-iris, merian-tulipa-lamina | Maria Sibylla Merian, *Neues Blumenbuch* (1680) | Igual: dominio público. |
| mariposas/merian-morpho | Maria Sibylla Merian, *Metamorphosis insectorum Surinamensium* (1705) | Dominio público. |
| mariposas/cramer-papilio-a, -b, -d, -e | Pieter Cramer, *Papillons exotiques*, lám. CXXII (1779–1782) | Dominio público. |
| mariposas/lamina-amarilla, -naranja, -negra-cola, -negra-gris | Lámina entomológica del s. XVIII ("Fig. 1–5", pág. 93), estilo y época de Cramer/Stoll | Dominio público por antigüedad. Conviene confirmar la obra exacta para el crédito. |

**NO se publican** (derechos de terceros o dudosos — solo moodboard): 33 (marca de agua Vecteezy), 34 (fotos de banco, marca 123RF), 36/37 (ilustración digital moderna), 38 (foto de ejemplar), todas las láminas
01–17 de la primera ronda (mariposas y flores de internet, una con marca de agua "Zenmind"),
20/21/22 (pósters botánicos modernos, probablemente generados con IA, sin licencia clara),
26 (D. Walser-Kolar, artista contemporánea), 27 (Casa de Plantas), 28 (tipografía Decondor),
29 (fotografía del gabinete), y los pósters 01–03.

Pendiente para producción: descargar las láminas de Mutis en alta resolución desde el archivo
digital del Real Jardín Botánico (las actuales vienen de capturas de baja resolución) y
confirmar sus condiciones de uso/cita.

## Carpetas

- `originales/` — todo lo que entregó el usuario, con nombre descriptivo.
- `recortes/` y `seleccion/` — recortes de la primera ronda (solo moodboard, ver arriba).
- `recortar.py`, `laminas.py`, `mariposas.py` — scripts usados para recortar (Python + Pillow + SciPy).
