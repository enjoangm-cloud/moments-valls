#!/usr/bin/env python3
"""Elements flotants del catàleg (flors, fulles, pètals) tallats dels retalls de cada ram.
Cada ram només té elements que en surten: no es barregen flors d'un ram amb les d'un altre.
Es llegeix public/cataleg/<id>.webp (scripts/process-cataleg.py) i s'escriu public/cataleg/float/<id>-<nom>.webp
i src/data/cataleg-floats.manifest.json.

Formes: "ellipse" (flor/cap), "petal" (gota, per fer un pètal amb la textura real), "comp" (component connex més gran).
Ús: python3 scripts/process-cataleg-floats.py
"""
import json, os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..")
SRC = os.path.join(ROOT, "public", "cataleg")
OUT = os.path.join(SRC, "float")
os.makedirs(OUT, exist_ok=True)

# producte: [(nom, forma, (x0,y0,x1,y1) en fracció del retall, mida màxima px, angle opcional)]
SPEC = {
    "roses-vermelles": [
        ("rosa", "comp", (0.63, 0.08, 0.83, 0.80), 380, 0),
        ("fulla-b", "comp", (0.83, 0.16, 0.94, 0.55), 300, 0),
        ("petal", "petal", (0.42, 0.04, 0.62, 0.28), 300, -20),
    ],
    "lliris-blancs": [
        ("lliri-a", "ellipse", (0.66, 0.08, 1.0, 0.60), 420, 0),
        ("poncella", "comp", (0.04, 0.0, 0.30, 0.20), 360, 0),
        ("petal", "petal", (0.16, 0.28, 0.38, 0.52), 300, 25),
    ],
    "tulipes": [
        ("paper", "petal", (0.10, 0.12, 0.45, 0.42), 360, 12),
        ("cap-b", "pink", (0.78, 0.72, 0.93, 0.93), 300, 0),
        ("cap-c", "pink", (0.80, 0.46, 0.98, 0.67), 300, 0),
    ],
    "flors-de-temporada": [
        ("gira-sol", "ellipse", (0.12, 0.17, 0.38, 0.43), 360, 0),
        ("margarida", "ellipse", (0.86, 0.50, 1.0, 0.72), 300, 0),
        ("lila", "ellipse", (0.17, 0.50, 0.35, 0.72), 300, 0),
    ],
    "peonies": [
        ("peonia", "ellipse", (0.12, 0.44, 0.82, 0.78), 420, 0),
        ("clavell", "ellipse", (0.18, 0.20, 0.58, 0.39), 360, 0),
        ("rosa", "ellipse", (0.42, 0.82, 0.76, 0.98), 300, 0),
        ("petal", "petal", (0.55, 0.0, 0.95, 0.26), 340, 18),
    ],
    "detall-floral": [
        ("peonia", "ellipse", (0.25, 0.05, 0.62, 0.45), 380, 0),
        ("hortensia", "ellipse", (0.62, 0.12, 0.96, 0.58), 380, 0),
        ("petal", "petal", (0.06, 0.42, 0.32, 0.72), 320, -15),
    ],
    "plantes-interior": [
        ("fulla-a", "ellipse", (0.52, 0.0, 1.0, 0.24), 460, 0),
        ("fulla-b", "ellipse", (0.0, 0.38, 0.22, 0.64), 380, 0),
        ("fulla-c", "ellipse", (0.16, 0.0, 0.42, 0.20), 380, 0),
    ],
    "orquidies": [
        ("flor-a", "ellipse", (0.0, 0.0, 0.40, 0.20), 380, 0),
        ("flor-b", "ellipse", (0.20, 0.20, 0.46, 0.38), 320, 0),
        ("fulla", "ellipse", (0.50, 0.26, 0.76, 0.68), 420, 0),
        ("petal", "petal", (0.02, 0.0, 0.22, 0.14), 300, 30),
    ],
}


def shape_mask(kind, w, h):
    yy, xx = np.mgrid[0:h, 0:w]
    nx = (xx - w / 2) / (w / 2)
    ny = (yy - h / 2) / (h / 2)
    if kind == "ellipse":
        r = np.sqrt(nx ** 2 + ny ** 2)
        return np.clip((0.97 - r) / 0.10, 0, 1)
    if kind == "petal":
        # gota: ample a la base (baix) i punxeguda a dalt
        t = (ny + 1) / 2
        half = np.clip(np.sin(np.pi * np.clip(t, 0, 1) ** 0.62), 0, 1) * 0.98
        d = (np.abs(nx) - half) / 0.10
        m = np.clip(0.5 - d, 0, 1)
        return m * ((t > 0.02) & (t < 0.985))
    return np.ones((h, w))


manifest = {}
for pid, items in SPEC.items():
    base = Image.open(os.path.join(SRC, pid + ".webp")).convert("RGBA")
    W, H = base.size
    for name, kind, (x0, y0, x1, y1), mx, ang in items:
        c = base.crop((round(x0 * W), round(y0 * H), round(x1 * W), round(y1 * H)))
        a = np.array(c).astype(np.float32)
        al = a[..., 3] / 255.0
        if kind == "pink":
            # tulipa rosada: es descarta el kraft marró i el verd per la relació blau/verd
            ratio = (a[..., 2] + 10) / (a[..., 1] + 10)
            keep = np.clip((ratio - 0.80) / 0.14, 0, 1) * (a[..., 0] > a[..., 1] * 0.96)
            keep = ndi.gaussian_filter(ndi.binary_closing(keep > 0.5, iterations=3).astype(np.float32), 1.3)
            lab, n = ndi.label(keep > 0.3)
            if n:
                sizes = ndi.sum(keep > 0.3, lab, range(1, n + 1))
                keep = keep * ndi.binary_dilation(lab == 1 + int(np.argmax(sizes)), iterations=3)
            al = al * keep
        elif kind == "comp":
            lab, n = ndi.label(ndi.binary_dilation(al > 0.4, iterations=2))
            if n:
                sizes = ndi.sum(al > 0.4, lab, range(1, n + 1))
                al = al * (lab == 1 + int(np.argmax(sizes)))
        else:
            # la textura és de la flor, però la forma és nostra; on el retall original és buit queda buit
            al = al * shape_mask(kind, c.width, c.height)
        a[..., 3] = al * 255
        im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGBA")
        bb = im.getchannel("A").point(lambda v: 255 if v > 14 else 0).getbbox()
        if not bb:
            print("BUIT", pid, name)
            continue
        im = im.crop(bb)
        if ang:
            im = im.rotate(ang, expand=True, resample=Image.BICUBIC)
        s = mx / max(im.size)
        if s < 1:
            im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        fn = f"{pid}-{name}.webp"
        im.save(os.path.join(OUT, fn), "WEBP", quality=84, method=6)
        manifest[f"{pid}/{name}"] = {"src": f"/cataleg/float/{fn}", "width": im.width, "height": im.height}
        print(pid, name, im.size)

with open(os.path.join(ROOT, "src", "data", "cataleg-floats.manifest.json"), "w") as f:
    json.dump(manifest, f, indent=2)
