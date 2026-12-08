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

SRC = next((a for a in sys.argv[1:] if not a.startswith("--")), "/mnt/user-data/uploads")
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "img")
WIDTHS = [480, 800, 1200, 1600]

# slug: (fitxer origen, retall (esq, dalt, dreta, baix) o None, pes de qualitat)
JOBS = {
    "facana": ("975c2742-image.png", (0, 0, 968, 1010), 86),
    "vermut-olives-terrassa": ("a1e0bd55-image.png", None, 84),
    "clavells-terrassa": ("a1e0bd55-image.png", (0, 0, 1015, 700), 84),
    "patates-braves-aperol": ("1331afc8-image.png", None, 84),
    "esmorzar-entrepans": ("96676a8b-image.png", None, 86),
    "pota-de-pop": ("a53af70c-image.png", (0, 0, 460, 758), 88),
    "roses": ("00bbdfc3-image.png", (0, 0, 761, 752), 88),
    "cafe-galeta": ("c8a906f3-image.png", None, 88),
    "taulell-narcisos": ("7394fafb-image.png", None, 88),
    "esmorzar": ("ee966152-image.png", (0, 0, 449, 758), 88),
    "plantes-entrada": ("975c2742-image.png", (0, 880, 560, 1250), 86),
    # desembre 2026 (segona tanda): fons de /floristeria i rams de la galeria
    "gerberes-fons": ("006c93b0-image.png", None, 84),
    "ram-gerberes-roses": ("4cf414f3-image.png", None, 86),
    "ram-roses-lliris": ("7b634188-image.png", None, 86),
    "ram-tulipes": ("1bda336f-image.png", None, 86),
    "ram-anthurium": ("429b9079-image.png", None, 88),
    "ram-aparador": ("002d4fc1-image.png", None, 86),
    # imatges "de ChatGPT" (retocades o generades): a la web van marcades com a mostra
    "mostra-roses-eucaliptus": ("75ea4b56-image.png", None, 84),
    "mostra-roses-lliris-gerro": ("45cde706-image.png", None, 84),
    "mostra-lliris-blancs": ("9af6b58e-image.png", None, 84),
    "mostra-ram-llarg": ("c5f57a09-image.png", None, 84),
    "mostra-roses-rosa": ("4491b0e1-image.png", None, 84),
}

MANIFEST = os.path.join(os.path.dirname(__file__), "..", "src", "data", "photos.manifest.json")
# Es parteix del manifest existent: només es processa el que falta (o --force) i el que té l'original a SRC.
manifest = json.load(open(MANIFEST)) if os.path.exists(MANIFEST) else {}
force = "--force" in sys.argv
for slug, (fname, box, q) in JOBS.items():
    if (slug in manifest and not force) or not os.path.exists(os.path.join(SRC, fname)):
        continue
    im = Image.open(os.path.join(SRC, fname)).convert("RGB")
    if box:
        im = im.crop(box)
    w, h = im.size
    variants = []
    # mai ampliem: només amplades <= nativa (+ la nativa)
    for tw in sorted({x for x in WIDTHS if x < w * 0.92} | {w}):
        th = round(h * tw / w)
        r = im if tw == w else im.resize((tw, th), Image.LANCZOS)
        if tw < w * 0.9:
            r = r.filter(ImageFilter.UnsharpMask(radius=0.8, percent=40, threshold=2))
        name = f"{slug}-{tw}.webp"
        r.save(os.path.join(OUT, name), "WEBP", quality=q, method=6)
        variants.append({"w": tw, "src": f"/img/{name}"})
    manifest[slug] = {"width": w, "height": h, "variants": variants}
    print(slug, w, h, [v["w"] for v in variants])

with open(MANIFEST, "w") as f:
    json.dump(manifest, f, ensure_ascii=False, indent=2)
