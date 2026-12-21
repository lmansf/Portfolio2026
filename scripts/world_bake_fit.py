#!/usr/bin/env python3
"""Turn the passes from world_bake.mjs into baked/light-<id>.webp.

The sun, sky and point-light passes are mixed per colour channel by a least-squares fit
against the island's previous light map on open ground, so a re-bake keeps
the same brightness and tint as the Blender bake; contact shadow comes from
the sky pass. Outside the island disk the old map is kept.
Usage: python3 scripts/world_bake_fit.py data  (reads /tmp/bake, writes assets/world/baked/)
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

gid = sys.argv[1] if len(sys.argv) > 1 else "data"
B = Path("/tmp/bake")
dst = Path(__file__).resolve().parent.parent / "assets" / "world" / "baked" / f"light-{gid}.webp"
old = np.asarray(Image.open(dst).convert("RGB")).astype(np.float64) / 255
N = old.shape[0]
sun = np.fromfile(B / f"{gid}-sun.f32", np.float32).reshape(N, N)
sky = np.fromfile(B / f"{gid}-sky.f32", np.float32).reshape(N, N)
pts = np.fromfile(B / f"{gid}-pts.f32", np.float32).reshape(N, N, 3)
disk = sky > 0.02
open_ = disk & (sky > np.percentile(sky[disk], 60)) & (old.mean(2) > 0.08)
coef = []
for c in range(3):
    X = np.stack([sun[open_], sky[open_], pts[..., c][open_]], 1)
    y = old[..., c][open_]; keep = np.ones(len(y), bool)
    for _ in range(4):
        a = np.linalg.lstsq(X[keep], y[keep], rcond=None)[0]; r = y - X @ a; keep = np.abs(r) < 2 * np.std(r[keep])
    coef.append(np.maximum(a, 0))
coef = np.array(coef)
new = sun[..., None] * coef[:, 0] + sky[..., None] * coef[:, 1] + pts * coef[:, 2]
new += np.random.default_rng(2).normal(0, 1.2 / 255, new.shape)
k = np.clip(sky / (0.55 * np.percentile(sky[disk], 90)), 0, 1) ** 0.8
out = np.where(disk[..., None], new * k[..., None], old)
Image.fromarray((np.clip(out, 0, 1) * 255 + .5).astype(np.uint8)).save(dst, "WEBP", quality=88, method=6)
print("wrote", dst, "coefficients (sun, sky, lights) per channel:", np.round(coef, 3).tolist())
