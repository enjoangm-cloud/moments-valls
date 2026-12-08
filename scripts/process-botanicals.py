#!/usr/bin/env python3
"""Genera els elements botànics DECORATIUS (fons transparent) de public/botanica.

1. Baixa fotos d'Unsplash (Unsplash License: ús comercial permès, sense atribució obligatòria).
2. Treu el fons en local amb rembg (model isnet-general-use, MIT/Apache). Cap servei extern.
3. Neteja ombres/vores, retalla, escala i desa WebP amb alfa a public/botanica.
4. Escriu src/data/botanica.manifest.json (mides reals) i docs/BOTANICA.md (fonts i llicències).

Ús: pip install rembg onnxruntime scipy pillow  &&  python3 scripts/process-botanicals.py
Els originals es guarden a /tmp/botanica-src (no es versionen).
Aquestes fotos són decoració: mai es presenten com a productes reals del catàleg.
"""
import io, json, os, urllib.request
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from rembg import new_session, remove

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..")
OUT = os.path.join(ROOT, "public", "botanica")
CACHE = "/tmp/botanica-src"
os.makedirs(OUT, exist_ok=True)
os.makedirs(CACHE, exist_ok=True)

# clau: (id CDN d'Unsplash, autor, pàgina de la foto)
SOURCES = {
    "tulipes": ("photo-1742751577995-c43de6f64ba1", "Grigorii Shcheglov", "https://unsplash.com/photos/vr8kXY3KWM8"),
    "temporada": ("photo-1531120364508-a6b656c3e78d", "Niklas Ohlrogge", "https://unsplash.com/photos/74QmIJDTD-c"),
    "lliris": ("photo-1749221479901-8c901e5150aa", "Jerry Wang", "https://unsplash.com/photos/HKaX84_IMmA"),
    "roses": ("photo-1710344062551-d62090c55bbb", "Tatiana Reusche", "https://unsplash.com/photos/0qdoRy8KwRg"),
    "camamilla-a": ("photo-1627283391728-701007067e7e", "hanna plants", "https://unsplash.com/photos/tSJx1gsFY6c"),
    "camamilla-b": ("photo-1566088927743-500e25ca3ddb", "Peter Yang", "https://unsplash.com/photos/JoS7hCn6jow"),
    "eucaliptus": ("photo-1512386233331-f023884a92e8", "Annie Spratt", "https://unsplash.com/photos/OTy0mkqc2Yk"),
    "cafe": ("photo-1613179848952-27cb5aac1e6e", "Nicolas Solerieu", "https://unsplash.com/photos/GSnb5l2yc2M"),
}

# nom: dict(src, max (px, costat llarg), crop=(x0,y0,x1,y1) en fraccions del retall, fade (fracció inferior), part (índex de component), sat, beans)
ASSETS = {
    "ram-tulipes": dict(src="tulipes", max=1000),
    "ram-camp": dict(src="temporada", max=1000),
    "lliris": dict(src="lliris", max=1000, crop=(0, 0, 1, 0.84), fade=0.14),
    "roses-grup": dict(src="roses", max=800, part=0, hue=-13),
    "rosa-sola": dict(src="roses", max=560, part=1, hue=-13),
    "camamilla-flor": dict(src="camamilla-a", max=520),
    "camamilla-tija": dict(src="camamilla-b", max=620),
    "eucaliptus": dict(src="eucaliptus", max=900, sat=1.35),
    "cafe-grans": dict(src="cafe", max=700, beans=True),
    "cafe-sols": dict(src="cafe", max=520, beans=True, keep_below=0.64),
}

session = new_session("isnet-general-use")


def fetch(key):
    path = os.path.join(CACHE, key + ".jpg")
    if not os.path.exists(path):
        pid = SOURCES[key][0]
        url = f"https://images.unsplash.com/{pid}?fm=jpg&q=88&w=2000&auto=format&fit=max"
        with urllib.request.urlopen(url, timeout=90) as r:
            Image.open(io.BytesIO(r.read())).convert("RGB").save(path, quality=93)
    return Image.open(path).convert("RGB")


def bleed_and_feather(rgba):
    """Evita halos: el color de les vores es copia de l'interior i l'alfa es suavitza."""
    a = np.array(rgba).astype(np.float32)
    alpha = a[..., 3] / 255.0
    inner = alpha > 0.92
    inner = ndi.binary_erosion(inner, iterations=1)
    if inner.any():
        idx = ndi.distance_transform_edt(~inner, return_distances=False, return_indices=True)
        a[..., :3] = a[idx[0], idx[1], :3]
    alpha = ndi.gaussian_filter(ndi.grey_erosion(alpha, size=(2, 2)), 0.7)
    a[..., 3] = np.clip(alpha, 0, 1) * 255
    return Image.fromarray(a.astype(np.uint8), "RGBA")


def bean_mask(img_rgb, alpha):
    """Només grans: descarta les ombres (grisoses) que rembg deixa a prop de la foto."""
    rgb = np.asarray(img_rgb).astype(np.float32) / 255
    mx, mn = rgb.max(-1), rgb.min(-1)
    sat = (mx - mn) / (mx + 1e-6)
    m = (alpha > 0.3) & ((sat > 0.28) | (mx < 0.33))
    m = ndi.binary_closing(m, iterations=3)
    holes = ndi.binary_fill_holes(m) & ~m
    lab, n = ndi.label(holes)
    if n:
        sizes = ndi.sum(holes, lab, range(1, n + 1))
        for i, s in enumerate(sizes, 1):
            if s < 500:  # només tanca forats petits (reflexos), no els buits entre grans
                m |= lab == i
    return ndi.binary_opening(m, iterations=2)


def trim(img):
    bb = img.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
    return img.crop(bb) if bb else img


def pick_component(img, part):
    """Parteix la imatge pel buit vertical més ample i torna la meitat demanada (0 = esquerra)."""
    cols = (np.array(img.getchannel("A")) > 40).sum(0) > 0
    best, start, run = (0, 0), None, 0
    for x, filled in enumerate(cols):
        if not filled:
            start = x if start is None else start
        elif start is not None:
            if x - start > best[0] and start > 0:
                best = (x - start, start)
            start = None
    cut_at = best[1] + best[0] // 2
    box = (0, 0, cut_at, img.height) if part == 0 else (cut_at, 0, img.width, img.height)
    return img.crop(box)


manifest = {}
for name, spec in ASSETS.items():
    src = fetch(spec["src"])
    cut = remove(src, session=session, post_process_mask=True)
    if spec.get("beans"):
        alpha = np.array(cut.getchannel("A")).astype(np.float32) / 255
        m = bean_mask(src, alpha)
        arr = np.dstack([np.asarray(src), (m * 255).astype(np.uint8)])
        cut = Image.fromarray(arr, "RGBA")
    cut = trim(cut)
    if "part" in spec:
        cut = trim(pick_component(cut, spec["part"]))
    if "keep_below" in spec:
        al = np.array(cut.getchannel("A"))
        lab, n = ndi.label(al > 40)
        objs = ndi.find_objects(lab)
        for i, sl in enumerate(objs, 1):
            if sl[0].start < spec["keep_below"] * cut.height:
                al[lab == i] = 0
        cut.putalpha(Image.fromarray(al))
        cut = trim(cut)
    if "crop" in spec:
        w, h = cut.size
        x0, y0, x1, y1 = spec["crop"]
        cut = trim(cut.crop((round(x0 * w), round(y0 * h), round(x1 * w), round(y1 * h))))
    if spec.get("hue"):
        hsv = np.array(cut.convert("RGB").convert("HSV")).astype(np.int16)
        hsv[..., 0] = (hsv[..., 0] + round(spec["hue"] * 255 / 360)) % 256
        rgb = Image.fromarray(hsv.astype(np.uint8), "HSV").convert("RGB")
        cut = Image.merge("RGBA", (*rgb.split(), cut.getchannel("A")))
    if spec.get("sat"):
        from PIL import ImageEnhance
        rgb = ImageEnhance.Color(cut.convert("RGB")).enhance(spec["sat"])
        cut = Image.merge("RGBA", (*rgb.split(), cut.getchannel("A")))
    scale = spec["max"] / max(cut.size)
    if scale < 1:
        cut = cut.resize((round(cut.width * scale), round(cut.height * scale)), Image.LANCZOS)
    cut = bleed_and_feather(cut)
    if spec.get("fade"):
        a = np.array(cut.getchannel("A")).astype(np.float32)
        h = a.shape[0]
        n = max(2, round(h * spec["fade"]))
        a[-n:] *= np.linspace(1, 0, n)[:, None] ** 1.4
        cut.putalpha(Image.fromarray(a.astype(np.uint8)))
    path = os.path.join(OUT, f"{name}.webp")
    cut.save(path, "WEBP", quality=84, method=6, alpha_quality=92)
    manifest[name] = {"w": cut.width, "h": cut.height, "kb": round(os.path.getsize(path) / 1024)}
    print(name, cut.size, manifest[name]["kb"], "KB")

with open(os.path.join(ROOT, "src", "data", "botanica.manifest.json"), "w") as f:
    json.dump(manifest, f, indent=2, ensure_ascii=False)

used = sorted({s["src"] for s in ASSETS.values()})
lines = [
    "# Elements botànics decoratius (parallax)",
    "",
    "Fotos d'**Unsplash** (Unsplash License: ús comercial permès, sense atribució obligatòria; es registra l'autor igualment).",
    "El fons s'ha tret en local amb **rembg** (model isnet-general-use) i s'han netejat vores i ombres. Cap eina de pagament, cap marca d'aigua.",
    "Són imatges **decoratives**: no representen productes reals del catàleg ni de la botiga.",
    "Regenerar: `python3 scripts/process-botanicals.py`. Si hi ha fotos pròpies de Moments, substituir les fonts de `SOURCES`.",
    "",
    "| Fitxer(s) | Autor | Foto original |",
    "| --- | --- | --- |",
]
for key in used:
    pid, author, page = SOURCES[key]
    files = ", ".join(f"`{n}.webp`" for n, s in ASSETS.items() if s["src"] == key)
    lines.append(f"| {files} | {author} | {page} |")
lines += [
    "",
    "## Pendent",
    "- Herbes aromàtiques i fulles de te: no s'ha trobat cap foto lliure amb prou qualitat; es poden afegir amb fotos pròpies de Moments o d'una font lliure revisada.",
    "- Les fotos del catàleg de mostra (`public/improva`) i aquestes d'ambient provenen de la mateixa font; totes s'han de substituir per fotos reals quan n'hi hagi.",
]
with open(os.path.join(ROOT, "docs", "BOTANICA.md"), "w") as f:
    f.write("\n".join(lines) + "\n")
