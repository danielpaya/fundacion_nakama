"""Prepara las láminas de dominio público (Mutis / Merian) como recursos del sitio.
Uso: python -I laminas.py <carpeta_imagenes_fuente> <carpeta_salida>
"""
import sys, os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)


def abrir(n):
    for ext in ('webp', 'png', 'jpg'):
        p = os.path.join(src, f'{n}.{ext}')
        if os.path.exists(p):
            return Image.open(p).convert('RGB')
    raise FileNotFoundError(n)


def recorte(im, caja, nombre, umbral=28, min_frac=0.002, borrar=(), escala=1.0):
    """Quita el fondo (papel/blanco) y guarda webp con alfa."""
    im = im.crop(caja)
    if escala != 1.0:
        im = im.resize((round(im.width * escala), round(im.height * escala)), Image.LANCZOS)
    a = np.asarray(im).astype(np.int16)
    h, w, _ = a.shape
    borde = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    bg = np.median(borde, axis=0)
    # distancia al papel + saturación (el papel es poco saturado, la pintura no)
    dist = np.abs(a - bg).max(axis=2)
    sat = a.max(axis=2) - a.min(axis=2)
    bg_sat = bg.max() - bg.min()
    mask = (dist > umbral) | (sat > bg_sat + umbral)
    for (x0, y0, x1, y1) in borrar:  # zonas a excluir (p. ej. el rótulo manuscrito)
        mask[round(y0 * escala):round(y1 * escala), round(x0 * escala):round(x1 * escala)] = False
    mask = ndi.binary_closing(mask, structure=np.ones((3, 3)), iterations=2)
    # rellenar solo huecos pequeños (no los espacios de papel encerrados entre hojas)
    huecos = ndi.binary_fill_holes(mask) & ~mask
    lh, nh = ndi.label(huecos)
    if nh:
        ah = ndi.sum(huecos, lh, range(1, nh + 1))
        mask |= np.isin(lh, [i + 1 for i, s in enumerate(ah) if s < h * w * 0.0015])
    mask = ndi.binary_opening(mask, structure=np.ones((2, 2)))
    lab, n = ndi.label(mask)
    if n:
        areas = ndi.sum(mask, lab, range(1, n + 1))
        keep = np.isin(lab, [i + 1 for i, s in enumerate(areas) if s >= h * w * min_frac])
        mask = keep
    ys, xs = np.where(mask)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    alpha = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.7))
    pieza = im.convert('RGBA')
    pieza.putalpha(alpha)
    pieza = pieza.crop((x0, y0, x1, y1))
    pieza.save(os.path.join(out, nombre + '.webp'), quality=88, method=6)
    print(nombre, pieza.size)


def lamina(im, caja, nombre, escala=1.0):
    """Guarda la lámina completa, con su papel."""
    im = im.crop(caja)
    if escala != 1.0:
        im = im.resize((round(im.width * escala), round(im.height * escala)), Image.LANCZOS)
    im.save(os.path.join(out, nombre + '.webp'), quality=88, method=6)
    print(nombre, im.size)


m18 = abrir(18)
recorte(m18, (40, 36, 262, 358), 'mutis-vaccinium', umbral=22, escala=2)
recorte(m18, (619, 36, 840, 358), 'mutis-echites', umbral=22, escala=2)
lamina(m18, (356, 270, 581, 593), 'mutis-cespedesia-lamina', escala=2)
lamina(m18, (936, 270, 1161, 593), 'mutis-aristolochia-lamina', escala=2)

m19 = abrir(19)
lamina(m19, (34, 18, 606, 862), 'mutis-passiflora-lamina')
recorte(m19, (40, 52, 600, 772), 'mutis-passiflora', umbral=30, min_frac=0.0005,
        borrar=[(0, 0, 40, 60)])

m23 = abrir(23)
lamina(m23, (0, 0, 806, 1024), 'merian-tulipa-lamina')
recorte(m23, (470, 555, 655, 682), 'merian-polilla', umbral=30, borrar=[(0, 75, 45, 130)])

m24 = abrir(24)
recorte(m24, (0, 0, 1150, 1640), 'merian-iris', umbral=34, min_frac=0.001)
