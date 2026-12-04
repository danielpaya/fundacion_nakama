"""Recorta mariposas de láminas antiguas de dominio público (Merian 1705, Cramer 1779-82).
Uso: python -I mariposas.py <carpeta_imagenes_fuente> <carpeta_salida>
"""
import sys, os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)


def recortar(archivo, caja, nombre, oscuridad=35, saturacion=45, agrupar=6, escala=2):
    im = Image.open(os.path.join(src, archivo)).convert('RGB').crop(caja)
    im = im.resize((im.width * escala, im.height * escala), Image.LANCZOS)
    a = np.asarray(im).astype(np.int16)
    h, w, _ = a.shape
    borde = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    papel = np.median(borde, axis=0)
    lum = a.mean(axis=2)
    sat = a.max(axis=2) - a.min(axis=2)
    # pintura = más oscura que el papel, o más saturada (el halo claro de los escaneos queda fuera)
    mask = (lum < papel.mean() - oscuridad) | (sat > (papel.max() - papel.min()) + saturacion)
    mask = ndi.binary_closing(mask, structure=np.ones((3, 3)), iterations=2)
    huecos = ndi.binary_fill_holes(mask) & ~mask
    lh, nh = ndi.label(huecos)
    if nh:
        ah = ndi.sum(huecos, lh, range(1, nh + 1))
        mask |= np.isin(lh, [i + 1 for i, s in enumerate(ah) if s < h * w * 0.01])
    mask = ndi.binary_opening(mask, structure=np.ones((2, 2)))
    # quedarse con la pieza principal y lo que está pegado a ella (antenas, patas)
    grupos, n = ndi.label(ndi.binary_dilation(mask, np.ones((3, 3)), iterations=agrupar))
    areas = ndi.sum(mask, grupos, range(1, n + 1))
    mask &= grupos == (int(np.argmax(areas)) + 1)
    ys, xs = np.where(mask)
    alpha = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.0))
    pieza = im.convert('RGBA')
    pieza.putalpha(alpha)
    pieza = pieza.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    pieza.save(os.path.join(out, nombre + '.webp'), quality=90, method=6)
    print(nombre, pieza.size)


# Maria Sibylla Merian, Metamorphosis insectorum Surinamensium (1705)
recortar('31.webp', (30, 10, 378, 280), 'merian-morpho')
recortar('31.webp', (196, 192, 420, 362), 'merian-caligo')
# Pieter Cramer, Papillons exotiques, lám. CXXII (1779-1782)
recortar('32.png', (26, 45, 222, 230), 'cramer-papilio-b')
recortar('32.png', (262, 52, 454, 246), 'cramer-papilio-c')
recortar('32.png', (44, 254, 422, 492), 'cramer-papilio-a')
recortar('32.png', (16, 433, 197, 628), 'cramer-papilio-d')
recortar('32.png', (243, 438, 444, 630), 'cramer-papilio-e')
# Lámina antigua de mariposas, "Fig." 1-5 (s. XVIII)
recortar('35.png', (205, 64, 356, 162), 'lamina-amarilla', oscuridad=30)
recortar('35.png', (134, 142, 261, 215), 'lamina-naranja-blanca', oscuridad=30)
recortar('35.png', (133, 278, 261, 338), 'lamina-naranja', oscuridad=30)
recortar('35.png', (48, 202, 143, 247), 'lamina-naranja-negra', oscuridad=30)
recortar('35.png', (22, 337, 196, 458), 'lamina-negra-cola', oscuridad=30)
recortar('35.png', (198, 337, 368, 452), 'lamina-negra-gris', oscuridad=30)
