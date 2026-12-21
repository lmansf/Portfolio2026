#!/usr/bin/env python3
"""Cool the shadow side of a baked light map (Tech Art & QA, round 5 items 4 and 5).

Texels below the light map's shadow level are pulled toward a cool chroma so the turf's baked shadow
renders blue-violet (style bible v1.4 grass shadow #24345c; light.py dark-pixel hue 220 to 290) instead
of teal. Brightness is kept (with an optional floor lift for near-black), only the colour turns.
Usage: python3 scripts/world_bake_tint.py about [--src FILE] [--k 0.62,0.55,1.0] [--lo 30] [--hi 70] [--mix 0.85] [--floor 0]
  k      light colour (relative r,g,b) wanted in full shadow; #24345c over the career turf albedo is about .55,.48,1
  lo/hi  luminance (0-255) where the tint is full / fades out
  mix    how far toward k at full shadow; floor: minimum luminance for shadow texels inside the island disc
"""
import argparse
from pathlib import Path
import numpy as np
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument("id"); ap.add_argument("--src"); ap.add_argument("--out")
ap.add_argument("--k", default="0.62,0.55,1.0"); ap.add_argument("--lo", type=float, default=30); ap.add_argument("--hi", type=float, default=70)
ap.add_argument("--mix", type=float, default=0.85); ap.add_argument("--floor", type=float, default=0)
a = ap.parse_args()
dst = Path(__file__).resolve().parent.parent / "assets" / "world" / "baked" / f"light-{a.id}.webp"
src = Path(a.src) if a.src else dst
im = np.asarray(Image.open(src).convert("RGB")).astype(np.float64)
N = im.shape[0]
yy, xx = np.mgrid[:N, :N]
disk = np.hypot(yy - N / 2, xx - N / 2) < 0.5 * N
L = im.mean(2)
t = np.clip((a.hi - L) / max(a.hi - a.lo, 1e-6), 0, 1)
w = (t * t * (3 - 2 * t)) * a.mix * disk
k = np.array([float(x) for x in a.k.split(",")]); k = k / k.mean()
Lf = np.where(disk & (L > 0.5), np.maximum(L, a.floor * (1 - (L / max(a.hi, 1)).clip(0, 1)) + L * (L / max(a.hi, 1)).clip(0, 1)), L)
cool = Lf[..., None] * k[None, None, :]
keep = im * (Lf / np.maximum(L, 1e-6))[..., None]
out = keep * (1 - w[..., None]) + cool * w[..., None]
Image.fromarray(np.clip(out, 0, 255).round().astype(np.uint8)).save(a.out or dst, "WEBP", quality=90, method=6)
print(f"light-{a.id}: {int((w > .01).sum())} texels cooled (max mix {w.max():.2f}), k={k.round(3).tolist()}")
