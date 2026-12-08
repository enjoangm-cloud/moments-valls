#!/usr/bin/env python3
"""Baixa les fotos PROVISIONALS del catàleg (Unsplash) i les converteix a WebP 4:5 a public/improva.

Tot el que hi ha a public/improva és material de PROVA per ensenyar el catàleg al client.
Quan hi hagi fotos reals de Moments: substituir-les i esborrar tota la carpeta (vegeu docs/CATALEG.md).
Llicència: Unsplash License (ús comercial permès, sense atribució obligatòria). Es registra l'autor igualment.

Ús: python3 scripts/process-improva.py
"""
import io, json, os, urllib.request
from PIL import Image, ImageFilter

HERE = os.path.dirname(__file__)
OUT = os.path.join(HERE, "..", "public", "improva")
os.makedirs(OUT, exist_ok=True)
WIDTHS = [480, 800, 1200]

# slug: (id de foto d'Unsplash, autor, pàgina, centre x, centre y, zoom del retall 4:5)
PHOTOS = {
    "roses-vermelles": ("photo-1710344062551-d62090c55bbb", "Tatiana Reusche", "https://unsplash.com/photos/0qdoRy8KwRg", 0.38, 0.55, 1.0),
    "lliris-blancs": ("photo-1749221479901-8c901e5150aa", "Jerry Wang", "https://unsplash.com/photos/HKaX84_IMmA", 0.56, 0.5, 1.0),
    "tulipes": ("photo-1742751577995-c43de6f64ba1", "Grigorii Shcheglov", "https://unsplash.com/photos/vr8kXY3KWM8", 0.5, 0.5, 1.0),
    "flors-de-temporada": ("photo-1531120364508-a6b656c3e78d", "Niklas Ohlrogge", "https://unsplash.com/photos/74QmIJDTD-c", 0.5, 0.5, 1.0),
    "peonies": ("photo-1782038522357-6d88b60428b3", "Volodymyr Lymariev", "https://unsplash.com/photos/_DqCZ23ly7s", 0.4, 0.5, 1.0),
    "detall-floral": ("photo-1782038522695-12ecda5b5e6d", "Volodymyr Lymariev", "https://unsplash.com/photos/cpYD2MQ1DMI", 0.5, 0.36, 1.0),
    "plantes-interior": ("photo-1614594975525-e45190c55d0b", "feey", "https://unsplash.com/photos/bwsTJMnhcwE", 0.5, 0.5, 1.0),
    "orquidies": ("photo-1543098194-82ff578d5fbd", "Pawel Czerwinski", "https://unsplash.com/photos/LLBHaRrsA2Y", 0.76, 0.58, 0.85),
}

def fetch(photo_id):
    url = f"https://images.unsplash.com/{photo_id}?fm=jpg&q=85&w=1800&auto=format&fit=max"
    with urllib.request.urlopen(url, timeout=60) as r:
        return Image.open(io.BytesIO(r.read())).convert("RGB")

manifest = {}
for slug, (pid, author, page, cx, cy, zoom) in PHOTOS.items():
    im = fetch(pid)
    w, h = im.size
    ch = h if w * 5 >= h * 4 else round(w * 5 / 4)   # alçada màxima d'un retall 4:5
    ch = round(ch * zoom)
    cw = round(ch * 4 / 5)
    left = min(max(round(cx * w - cw / 2), 0), w - cw)
    top = min(max(round(cy * h - ch / 2), 0), h - ch)
    crop = im.crop((left, top, left + cw, top + ch))
    variants = []
    for tw in sorted({x for x in WIDTHS if x < cw} | {min(cw, 1200)}):
        th = round(tw * 5 / 4)
        r = crop if tw == cw else crop.resize((tw, th), Image.LANCZOS)
        if tw < cw * 0.9:
            r = r.filter(ImageFilter.UnsharpMask(radius=0.8, percent=40, threshold=2))
        name = f"{slug}-{tw}.webp"
        r.save(os.path.join(OUT, name), "WEBP", quality=82, method=6)
        variants.append({"w": tw, "src": f"/improva/{name}"})
    manifest[slug] = {
        "width": variants[-1]["w"], "height": round(variants[-1]["w"] * 5 / 4), "variants": variants,
        "source": {"site": "Unsplash", "page": page, "author": author, "license": "Unsplash License", "provisional": True},
    }
    print(slug, [v["w"] for v in variants])

with open(os.path.join(HERE, "..", "src", "data", "improva.manifest.json"), "w") as f:
    json.dump(manifest, f, ensure_ascii=False, indent=2)
