#!/usr/bin/env python3
"""Retalls transparents dels rams del catàleg (fotos PROVISIONALS d'Unsplash, Unsplash License).

Parteix de les mateixes fotos que scripts/process-improva.py, però a mida completa, i en treu el fons en local
amb rembg (BiRefNet lite, MIT). Genera public/cataleg/<id>.webp (alfa) i src/data/cataleg.manifest.json.
Els elements flotants (flors, fulles, pètals) els talla scripts/process-cataleg-floats.py a partir d'aquests retalls.

Quan hi hagi fotos reals: substituir public/cataleg/<id>.webp pel retall del ram real (mateix nom) o
canviar-ne la ruta a src/data/cataleg.ts. Vegeu docs/CATALEG.md.

Ús: pip install rembg onnxruntime scipy pillow numpy && python3 scripts/process-cataleg.py
"""
import io, json, os, urllib.request
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from rembg import new_session, remove

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..")
OUT = os.path.join(ROOT, "public", "cataleg")
CACHE = "/tmp/cat-src"
os.makedirs(OUT, exist_ok=True); os.makedirs(CACHE, exist_ok=True)

# id: (id Unsplash, autor, pàgina, retall (x0,y0,x1,y1) en fracció, mida màxima, fade inferior en fracció d'alçada)
SRC = {
    "roses-vermelles": ("photo-1710344062551-d62090c55bbb", "Tatiana Reusche", "https://unsplash.com/photos/0qdoRy8KwRg", (0.10, 0.0, 1.0, 1.0), 1100, 0.0),
    "lliris-blancs": ("photo-1749221479901-8c901e5150aa", "Jerry Wang", "https://unsplash.com/photos/HKaX84_IMmA", (0.15, 0.0, 0.88, 1.0), 1100, 0.0),
    "tulipes": ("photo-1742751577995-c43de6f64ba1", "Grigorii Shcheglov", "https://unsplash.com/photos/vr8kXY3KWM8", (0.0, 0.2, 0.85, 0.92), 1100, 0.0),
    "flors-de-temporada": ("photo-1531120364508-a6b656c3e78d", "Niklas Ohlrogge", "https://unsplash.com/photos/74QmIJDTD-c", (0.05, 0.0, 1.0, 1.0), 1100, 0.0),
    "peonies": ("photo-1782038522357-6d88b60428b3", "Volodymyr Lymariev", "https://unsplash.com/photos/_DqCZ23ly7s", (0.2, 0.0, 0.75, 1.0), 1100, 0.0),
    "detall-floral": ("photo-1782038522695-12ecda5b5e6d", "Volodymyr Lymariev", "https://unsplash.com/photos/cpYD2MQ1DMI", (0.30, 0.10, 0.94, 0.60), 1100, 0.0),
    "plantes-interior": ("photo-1614594975525-e45190c55d0b", "feey", "https://unsplash.com/photos/bwsTJMnhcwE", (0.05, 0.08, 0.95, 0.86), 1100, 0.0),
    "orquidies": ("photo-1543098194-82ff578d5fbd", "Pawel Czerwinski", "https://unsplash.com/photos/LLBHaRrsA2Y", (0.45, 0.22, 0.98, 1.0), 1000, 0.0),
}

# isnet va bé amb contrast alt; u2net segmenta millor les flors pàl·lides i el blanc sobre blanc.
MODELS = {"peonies": "u2net", "detall-floral": "u2net", "orquidies": "u2net", "plantes-interior": "u2net"}
SESSIONS = {}


def session_for(key):
    name = MODELS.get(key, "isnet-general-use")
    if name not in SESSIONS:
        SESSIONS[name] = new_session(name)
    return SESSIONS[name]


def fetch(key):
    path = os.path.join(CACHE, key + ".jpg")
    if not os.path.exists(path):
        url = f"https://images.unsplash.com/{SRC[key][0]}?fm=jpg&q=88&w=2000&auto=format&fit=max"
        with urllib.request.urlopen(url, timeout=90) as r:
            Image.open(io.BytesIO(r.read())).convert("RGB").save(path, quality=93)
    return Image.open(path).convert("RGB")


def clean(rgba, keep_ratio=0.02):
    """Treu taques soltes, evita halos i suavitza la vora."""
    a = np.array(rgba).astype(np.float32)
    alpha = a[..., 3] / 255.0
    lab, n = ndi.label(alpha > 0.5)
    if n:
        sizes = ndi.sum(alpha > 0.5, lab, range(1, n + 1))
        keep = [i + 1 for i, s in enumerate(sizes) if s >= sizes.max() * keep_ratio]
        alpha = alpha * np.isin(lab, keep)
    inner = ndi.binary_erosion(alpha > 0.92, iterations=1)
    if inner.any():
        idx = ndi.distance_transform_edt(~inner, return_distances=False, return_indices=True)
        a[..., :3] = a[idx[0], idx[1], :3]
    alpha = ndi.gaussian_filter(ndi.grey_erosion(alpha, size=(2, 2)), 0.8)
    a[..., 3] = np.clip(alpha, 0, 1) * 255
    return a


def fade_bottom(a, frac):
    if frac <= 0:
        return a
    h = a.shape[0]
    n = max(2, int(h * frac))
    ys = np.linspace(1.0, 0.0, n) ** 1.4
    a[h - n:, :, 3] *= ys[:, None]
    return a


def add_green(crop_rgb, alpha):
    """Les fulles verd fosc de les roses les confon el model amb ombra: les recuperem pel to verd."""
    a = np.array(crop_rgb).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx = a.max(2); mn = a.min(2)
    sat = (mx - mn) / (mx + 1e-6)
    green = (g > r + 10) & (g > b + 8) & (g > 25) & (sat > 0.22)
    green = ndi.binary_closing(green, iterations=3)
    green = ndi.binary_opening(green, iterations=2)
    lab, n = ndi.label(green)
    if n:
        sizes = ndi.sum(green, lab, range(1, n + 1))
        green = np.isin(lab, [i + 1 for i, v in enumerate(sizes) if v > green.size * 0.002])
    green = ndi.binary_fill_holes(ndi.binary_closing(green, iterations=5))
    ys = np.where(alpha > 0.5)[0]
    if len(ys):
        green[: int(ys.min() + (ys.max() - ys.min()) * 0.15)] = False  # res de verd per sobre de les roses
    return np.maximum(alpha, ndi.gaussian_filter(green.astype(float), 1.0))


def add_white_pot(crop_rgb, alpha, key):
    """El test blanc sobre fons blanc el perd el model: el reconstruïm amb els píxels reals de la foto."""
    from PIL import ImageDraw
    a = np.array(crop_rgb).astype(float)
    g = a.mean(2)
    H, W = g.shape
    if key == "plantes-interior":
        bg = np.median(np.concatenate([g[:20].ravel(), g[:, :20].ravel()]))
        m = np.zeros(g.shape, bool)
        y0, y1, x0, x1 = int(H * 0.45), H, int(W * 0.20), int(W * 0.80)
        m[y0:y1, x0:x1] = g[y0:y1, x0:x1] > bg + 3
        m = ndi.binary_closing(m, iterations=6)
        m = ndi.binary_opening(m, iterations=3)
        lab, n = ndi.label(m)
        m = lab == (1 + int(np.argmax(ndi.sum(m, lab, range(1, n + 1)))))
        m = ndi.binary_fill_holes(m)
        widths = m.sum(1)
        rows_top = np.where(widths > widths.max() * 0.40)[0]
        rows_bot = np.where(widths > widths.max() * 0.85)[0]
        top, bot = int(rows_top.min()), int(rows_bot.max()) - 10
        cols = np.where(m[(top + bot) // 2])[0]
        left, right = int(cols.min()) + 4, int(cols.max()) - 4
        mask = Image.new("L", (W, H), 0)
        ImageDraw.Draw(mask).rounded_rectangle((left, top, right, bot), radius=int((bot - top) * 0.07), fill=255)
        mk = np.array(mask).astype(float) / 255
        # fora: mans, arrel penjant i res per sota del test
        keep = np.zeros(alpha.shape, float)
        keep[:bot + 2, :] = 1.0
        keep[top:, right + 6:] = 0.0
        keep[top:, :left - 6] = 0.0
        alpha = alpha * keep
        alpha = np.maximum(alpha * (np.arange(H)[:, None] < top + 4), 0) + alpha * (np.arange(H)[:, None] >= top + 4) * mk
        alpha = np.maximum(alpha, ndi.gaussian_filter(mk, 1.3) * (np.arange(H)[:, None] >= top))
    elif key == "orquidies":
        pts = [(0.405, 0.665), (0.725, 0.665), (0.685, 0.93), (0.60, 0.955), (0.49, 0.955), (0.44, 0.93)]
        mask = Image.new("L", (W, H), 0)
        ImageDraw.Draw(mask).polygon([(x * W, y * H) for x, y in pts], fill=255)
        mk = ndi.gaussian_filter(np.array(mask).astype(float) / 255, 1.5)
        alpha = np.maximum(alpha, mk)
    return alpha


def cut_roses(crop):
    """Roses: el treu-fons per IA se les menja (hi ha una malla blanca al darrere). Se segmenten pel color:
    vermell saturat + verd de les fulles, es treu la malla per densitat de línies clares i es neteja la vora."""
    a = np.array(crop).astype(float)
    h, w = a.shape[:2]
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx = a.max(2); mn = a.min(2); sat = (mx - mn) / (mx + 1e-6)
    red = (r > g * 1.5) & (r > b * 1.5) & (sat > 0.45) & (r > 70)
    green = (g > r + 6) & (g > b + 4) & (sat > 0.25) & (mx > 25)
    dark = (mx < 90) & (g >= r) & (g >= b - 4) & (sat > 0.18)
    m = ndi.binary_opening(ndi.binary_closing(red | green | dark, iterations=4), iterations=2)
    lab, n = ndi.label(m); sz = ndi.sum(m, lab, range(1, n + 1))
    m = np.isin(lab, [i + 1 for i, v in enumerate(sz) if v > m.size * 0.0025])
    m = ndi.binary_fill_holes(ndi.binary_closing(m, iterations=6))
    m[: int(h * 0.20)] = False  # tiges d'altres plantes al fons
    core = ndi.binary_opening(m, structure=np.ones((3, 3)), iterations=9)
    m = ndi.binary_dilation(core, iterations=6) & m
    lab, n = ndi.label(m); sz = ndi.sum(m, lab, range(1, n + 1))
    m = ndi.binary_fill_holes(np.isin(lab, [i + 1 for i, v in enumerate(sz) if v > m.size * 0.01]))
    yy, xx = np.mgrid[0:h, 0:w]
    reg = (xx > 0.60 * w) & (yy > 0.60 * h)
    dens = ndi.uniform_filter(((mx > 105) & (sat < 0.30)).astype(float), 41)
    mesh = ndi.binary_dilation(ndi.binary_closing(dens > 0.14, iterations=6), iterations=10) & reg
    m &= ~mesh
    m[(xx > 0.705 * w) & (yy > 0.74 * h)] = False
    m[int(0.87 * h):] = False  # la foto talla els rams per baix: tall net (l'aparador el cobreix amb la lleixa)
    m = ndi.binary_fill_holes(m)
    # arrodoneix les cantonades convexes de la zona retallada (la malla) perquè sembli una fulla i no un tall recte
    rad = int(0.022 * w)
    disk = (np.add.outer(np.arange(-rad, rad + 1) ** 2, np.arange(-rad, rad + 1) ** 2) <= rad * rad)
    rounded = ndi.binary_opening(m, structure=disk)
    m = np.where(reg, rounded, m)
    out = np.dstack([a, ndi.gaussian_filter(m.astype(float), 1.2) * 255])
    return out


manifest = {}
for key, (pid, author, page, box, mx, fade) in SRC.items():
    im = fetch(key)
    w, h = im.size
    x0, y0, x1, y1 = box
    crop = im.crop((round(x0 * w), round(y0 * h), round(x1 * w), round(y1 * h)))
    if key == "roses-vermelles":
        a = cut_roses(crop)
    else:
        cut = remove(crop, session=session_for(key), alpha_matting=False)
        a = clean(cut)
    if key in ("plantes-interior", "orquidies"):
        rgb = np.array(crop).astype(np.float32)
        al = add_white_pot(crop, a[..., 3] / 255.0, key)
        a[..., :3] = np.where((a[..., 3:4] < 200) & (al[..., None] > 0.5), rgb, a[..., :3])
        a[..., 3] = np.clip(al, 0, 1) * 255
    a = fade_bottom(a, fade)
    out = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGBA")
    bb = out.getchannel("A").point(lambda v: 255 if v > 12 else 0).getbbox()
    out = out.crop(bb)
    s = mx / max(out.size)
    if s < 1:
        out = out.resize((round(out.width * s), round(out.height * s)), Image.LANCZOS)
    path = os.path.join(OUT, f"{key}.webp")
    out.save(path, "WEBP", quality=84, method=6)
    manifest[key] = {"src": f"/cataleg/{key}.webp", "width": out.width, "height": out.height,
                     "source": {"site": "Unsplash", "page": page, "author": author, "license": "Unsplash License", "provisional": True}}
    print(key, out.size, os.path.getsize(path) // 1024, "KB")

with open(os.path.join(ROOT, "src", "data", "cataleg.manifest.json"), "w") as f:
    json.dump(manifest, f, indent=2)
