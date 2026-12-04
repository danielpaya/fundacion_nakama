"""Recorta cada elemento (mariposa, flor, ave) de las láminas en PNG con fondo transparente.
Uso: python -I recortar.py <carpeta_originales> <carpeta_salida>
"""
import sys, os, glob
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)

# Láminas a recortar (los pósters 01-03 se dejan enteros: son referencia de composición)
DIL = {"10": 2, "13": 4, "14": 2, "15": 2, "16": 2, "17": 2}
LAMINAS = ['04', '05', '07', '08', '09', '10', '13', '14', '15', '16', '17']

for f in sorted(glob.glob(os.path.join(src, '*.webp'))):
    nombre = os.path.splitext(os.path.basename(f))[0]
    if nombre[:2] not in LAMINAS:
        continue
    im = Image.open(f).convert('RGB')
    a = np.asarray(im).astype(np.int16)
    h, w, _ = a.shape
    # color de fondo = mediana de los bordes
    borde = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    bg = np.median(borde, axis=0)
    dist = np.abs(a - bg).max(axis=2)
    mask = dist > 18
    mask = ndi.binary_closing(mask, structure=np.ones((5, 5)), iterations=1 if nombre[:2] in DIL else 2)
    mask = ndi.binary_fill_holes(mask)
    mask = ndi.binary_opening(mask, structure=np.ones((3, 3)))
    # agrupar piezas cercanas (antenas, patas) para que no queden sueltas
    grupos = ndi.binary_dilation(mask, structure=np.ones((3, 3)), iterations=DIL.get(nombre[:2], 12))
    lab, n = ndi.label(grupos)
    min_area = (h * w) * 0.004
    i = 0
    for k, sl in enumerate(ndi.find_objects(lab), start=1):
        region = (lab[sl] == k) & mask[sl]
        if region.sum() < min_area:
            continue
        i += 1
        pad = 6
        y0, y1 = max(sl[0].start - pad, 0), min(sl[0].stop + pad, h)
        x0, x1 = max(sl[1].start - pad, 0), min(sl[1].stop + pad, w)
        m = np.zeros((y1 - y0, x1 - x0), bool)
        m[sl[0].start - y0:sl[0].stop - y0, sl[1].start - x0:sl[1].stop - x0] = region
        alpha = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
        pieza = im.crop((x0, y0, x1, y1)).convert('RGBA')
        pieza.putalpha(alpha)
        pieza.save(os.path.join(out, f'{nombre}-{i:02d}.png'), optimize=True)
    print(nombre, '->', i, 'piezas')
