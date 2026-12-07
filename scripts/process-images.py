#!/usr/bin/env python3
"""Genera les imatges optimitzades (WebP, responsive) a public/img des dels originals.

Els originals NO van al repositori (vegeu README). Aquest script documenta els retalls
aplicats: es descarten marques de Windows, el text deformat per la IA a la pissarra
de la facana i qualsevol zona que no sigui de Moments.

Ús: python3 scripts/process-images.py <carpeta-originals>
Les claus de FILES són els noms originals dels fitxers adjuntats.
"""
import json, os, sys
from PIL import Image, ImageFilter

SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/user-data/uploads"
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "img")
WIDTHS = [480, 800, 1200, 1600]

# slug: (fitxer origen, retall (esq, dalt, dreta, baix) o None, pes de qualitat)
JOBS = {
    "facana": ("975c2742-image.png", (0, 0, 968, 1010), 86),
    "cava-torradetes": ("7c5ecdc1-image.png", None, 84),
    "anxoves-vermut": ("3838d44b-image.png", None, 84),
    "vermut-olives-terrassa": ("a1e0bd55-image.png", None, 84),
    "clavells-terrassa": ("a1e0bd55-image.png", (0, 0, 1015, 700), 84),
    "patates-braves-aperol": ("1331afc8-image.png", None, 84),
    "taronja-fruits-secs": ("515045cc-image.png", None, 84),
    "escalivada-anxoves": ("3945f019-image.png", None, 84),
    "pota-de-pop": ("a53af70c-image.png", (0, 0, 460, 758), 88),
    "roses": ("00bbdfc3-image.png", (0, 0, 761, 752), 88),
    "cafe-galeta": ("c8a906f3-image.png", None, 88),
    "taulell-narcisos": ("7394fafb-image.png", None, 88),
    "esmorzar": ("ee966152-image.png", (0, 0, 449, 758), 88),
    "plantes-entrada": ("975c2742-image.png", (0, 880, 560, 1250), 86),
}

manifest = {}
for slug, (fname, box, q) in JOBS.items():
    im = Image.open(os.path.join(SRC, fname)).convert("RGB")
    if box:
        im = im.crop(box)
    w, h = im.size
    variants = []
    # mai ampliem: només amplades <= nativa (+ la nativa)
    for tw in sorted({x for x in WIDTHS if x < w} | {w}):
        th = round(h * tw / w)
        r = im if tw == w else im.resize((tw, th), Image.LANCZOS)
        if tw < w * 0.9:
            r = r.filter(ImageFilter.UnsharpMask(radius=0.8, percent=40, threshold=2))
        name = f"{slug}-{tw}.webp"
        r.save(os.path.join(OUT, name), "WEBP", quality=q, method=6)
        variants.append({"w": tw, "src": f"/img/{name}"})
    manifest[slug] = {"width": w, "height": h, "variants": variants}
    print(slug, w, h, [v["w"] for v in variants])

with open(os.path.join(os.path.dirname(__file__), "..", "src", "data", "photos.manifest.json"), "w") as f:
    json.dump(manifest, f, ensure_ascii=False, indent=2)
