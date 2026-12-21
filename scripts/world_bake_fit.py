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
# Warm pools the bible asks for (sec. 7): a painted pool of lamp light, centred on the
# brightest spot of the point-light pass, replacing the fitted point-light term there.
# Per-island lift after the fit (Art Director review 07: the data plaza floor reads near black
# under the colour grade; bible sec. 4 keeps the darkest values for undersides and recesses).
LIFT = {"data": 3.0}
POOLS = {"workshop": dict(color=(1.0, 0.70, 0.28), gain=0.42, sigma=0.45, isle_r=2.2)}
pool = POOLS.get(gid)
if pool:
    coef[:, 2] = 0
new = sun[..., None] * coef[:, 0] + sky[..., None] * coef[:, 1] + pts * coef[:, 2]
new += np.random.default_rng(2).normal(0, 1.2 / 255, new.shape)
if pool:
    tot = pts.sum(2); cy, cx = np.unravel_index(np.argmax(tot), tot.shape)
    sig = pool["sigma"] / (2 * pool["isle_r"] * 1.03) * N
    yy, xx = np.mgrid[:N, :N]; g = np.exp(-((yy - cy) ** 2 + (xx - cx) ** 2) / (2 * sig ** 2))
    new += g[..., None] * pool["gain"] * np.array(pool["color"])
    print("warm pool at", (int(cy), int(cx)), "sigma px", round(sig, 1))
new *= LIFT.get(gid, 1.0)
k = np.clip(sky / (0.55 * np.percentile(sky[disk], 90)), 0, 1) ** 0.8
out = np.where(disk[..., None], new * k[..., None], old)
Image.fromarray((np.clip(out, 0, 1) * 255 + .5).astype(np.uint8)).save(dst, "WEBP", quality=88, method=6)
print("wrote", dst, "coefficients (sun, sky, lights) per channel:", np.round(coef, 3).tolist())
