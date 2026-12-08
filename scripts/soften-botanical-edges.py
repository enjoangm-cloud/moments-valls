"""Suavitza els talls durs dels retalls botànics (alpha en rampa cap a la vora tallada).
S'executa després de process-botanicals.py. Idempotent: només fa baixar l'alfa a la vora."""
from pathlib import Path
import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parent.parent / "public" / "botanica"
# nom -> (costat, amplada de la rampa en px)
EDGES = {"eucaliptus": ("left", 110), "ram-tulipes": ("right", 90)}

for name, (side, w) in EDGES.items():
    p = OUT / f"{name}.webp"
    im = Image.open(p).convert("RGBA")
    a = np.array(im).astype(np.float32)
    ramp = np.linspace(0.0, 1.0, w) ** 1.6
    if side == "left":
        a[:, :w, 3] *= ramp[None, :]
    else:
        a[:, -w:, 3] *= ramp[::-1][None, :]
    Image.fromarray(a.astype(np.uint8), "RGBA").save(p, "WEBP", quality=84, method=6)
    print(name, side, w)
