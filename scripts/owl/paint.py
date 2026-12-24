# Procedural feather painting in numpy, evaluated per texel from baked object-space
# positions/normals. Returns sRGB colour, height (for the normal map) and roughness.
import numpy as np

def hx(h):
    h = h.lstrip('#'); return np.array([int(h[i:i+2], 16) / 255 for i in (0, 2, 4)], np.float32)
C = {k: hx(v) for k, v in dict(cin='#c8733a', back='#97512a', crown='#6e381e', cream='#f6dcb4', disc='#fbe6c6', rim='#4b2818',
     chev='#9a5f38', wing='#9c5b33', spot='#f2d9b0', pdark='#6a3a22', plight='#c48d5b', tuft='#5a301c', streak='#e2c8a2').items()}

def ss(e0, e1, x): t = np.clip((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t)
def hash2(a, b): return np.mod(np.sin(a * 127.1 + b * 311.7) * 43758.5453, 1.0)
def vnoise(x, y):
    i, j = np.floor(x), np.floor(y); fx, fy = x - i, y - j; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy)
    a, b, c, d = hash2(i, j), hash2(i + 1, j), hash2(i, j + 1), hash2(i + 1, j + 1)
    return a * (1 - fx) * (1 - fy) + b * fx * (1 - fy) + c * (1 - fx) * fy + d * fx * fy
def lerp(a, b, t): return a + (b - a) * t[..., None]

def shingles(a, b, w, h, dip=.55):
    """Overlapping feathers pointing down. Returns (v: 0 at the visible feather's tip edge rising
    toward its base, occ: 1 right under the next feather's edge, cell hash, xc)."""
    r0 = np.floor(b / h)
    def edge(r):
        u = a / w + .5 * np.mod(r, 2); xc = u - np.floor(u) - .5
        return r * h - dip * h * (1 - 4 * xc * xc), xc, np.floor(u)
    e1, xc1, c1 = edge(r0 + 1)
    up = b >= e1
    r = np.where(up, r0 + 1, r0)
    e, xc, col = edge(r)
    e2, _, _ = edge(r + 1)
    v = np.clip((b - e) / h, 0, 2)
    occ = 1 - ss(0, .3 * h, e2 - b)
    return v, occ, hash2(r, col), xc

def paint_skin(P, N, PID, cover, p):
    EX, EZ, ER, FY = p['EX'], p['EZ'], p['ER'], p['FY']
    x, y, z = P[..., 0], P[..., 1], P[..., 2]
    H, W = x.shape
    col = np.zeros((H, W, 3), np.float32) + C['cin']; hgt = np.zeros((H, W), np.float32); rough = np.full((H, W), .86, np.float32)
    body = (np.abs(PID) < .5); wing = (np.abs(PID - 1) < .5) | (np.abs(PID - 2) < .5); tail = np.abs(PID - 3) < .5
    ang = np.arctan2(x, -y)                         # 0 at the face, ±pi at the back
    rad = np.clip(np.hypot(x, y), .3, .9)
    # ── body and head feathers ──
    headz = ss(1.05, 1.25, z)
    w = .085 - .025 * headz; h = .062 - .018 * headz
    v, occ, cid, xc = shingles(ang * rad, z, w, h)
    feather_h = ss(0, .12, v) * (1 - .35 * np.clip(v, 0, 1))
    back = ss(-.05, .35, y)                          # 0 front, 1 back
    base = lerp(C['cin'], C['back'], .55 * back + .25 * headz)
    base = lerp(base, C['crown'], .7 * ss(1.55, 1.95, z) * ss(-.25, .15, y))
    jit = (cid - .5) * .12
    c = base * (1 + jit[..., None])
    c = lerp(c, C['back'] * .7, .45 * occ)           # shadow under the next feather
    c = lerp(c, C['plight'], .35 * (1 - ss(0, .14, v)) * back)  # lighter tips on the back
    # crown spots (owlet speckles) on the head's top and back
    spot = (1 - ss(.006, .012, np.hypot(xc * w, (v - .5) * h))) * (cid > .45) * ss(1.5, 1.62, z) * ss(1.95, 1.8, z) * ss(-.3, .0, y)
    c = lerp(c, C['spot'], .85 * spot)
    # belly: cream, brown chevrons at the feather tips
    belly = ss(-.12, -.36, y) * ss(1.02, .84, z) * ss(.16, .32, z) * ss(.4, .26, np.abs(x))
    bc = lerp(np.broadcast_to(C['cream'], c.shape).copy(), C['chev'], .9 * (1 - ss(.0, .16, v)) * (cid > .3) * ss(.0, .2, np.abs(xc) * 0 + 1))
    bc = lerp(bc, C['cream'] * .86, .4 * occ)
    c = lerp(c, bc, belly)
    # bib under the face: plain cream
    bib = ss(-.25, -.42, y) * ss(.9, 1.0, z) * ss(1.16, 1.06, z) * ss(.34, .2, np.abs(x))
    c = lerp(c, C['cream'], .9 * bib)
    # facial disc: radial streaks around each eye, dark rim
    dl, dr = np.hypot(x + EX, (z - EZ) / 1.05), np.hypot(x - EX, (z - EZ) / 1.05)
    dmin = np.minimum(dl, dr); cx = np.where(dl < dr, -EX, EX)
    th = np.arctan2(z - EZ, x - cx)
    front = ss(FY + .34, FY + .12, y)
    disc = ss(ER * 1.78, ER * 1.56, dmin) * front
    rim = np.clip(ss(ER * 2.0, ER * 1.8, dmin) * front - disc, 0, 1)
    streak = .5 + .5 * np.sin(th * 46 + vnoise(th * 6, dmin * 20) * 3)
    dc = lerp(np.broadcast_to(C['disc'], c.shape).copy(), C['streak'], .45 * streak * ss(ER * 1.05, ER * 1.6, dmin))
    c = lerp(c, C['rim'], .92 * rim)
    c = lerp(c, dc, disc)
    feather_h = feather_h * (1 - disc) + disc * (.4 + .25 * streak) * ss(ER * 1.0, ER * 1.4, dmin)
    # tufts: dark, streaked along their length, darkest at the tips
    tuft = ss(1.8, 1.92, z) * body
    tst = .5 + .5 * np.sin((x * np.sign(x) * 3 + z) * 70)
    tc = lerp(np.broadcast_to(C['tuft'], c.shape).copy(), C['cin'], .35 * tst * (1 - ss(2.0, 2.2, z)))
    c = lerp(c, tc, tuft)
    feather_h = feather_h * (1 - tuft) + tuft * (.5 + .4 * tst)
    # feathered legs: fluffy cream
    legs = ss(.36, .22, z) * ss(-.0, -.12, y * 0 - np.abs(np.abs(x) - .2) + .0) * body
    col[:] = c; hgt[:] = feather_h
    # ── wings ──
    side = np.sign(x)
    wa = (y * 1.0) ; wb = z
    v2, occ2, cid2, xc2 = shingles(wa, wb + .4 * y, .095, .075, dip=.6)
    cov = ss(.5, .62, z + .25 * (.3 - y))            # coverts above, primaries below/behind
    wc = lerp(np.broadcast_to(C['wing'], c.shape).copy(), C['back'] * .8, .5 * occ2)
    wspot = (1 - ss(.012, .03, np.hypot(xc2 * .095, (v2 - .25) * .075))) * (cid2 > .25)
    wc = lerp(wc, C['spot'], .9 * wspot)
    bands = .5 + .5 * np.sign(np.sin((z * .8 - y * .6) * 95))
    pc = lerp(np.broadcast_to(C['pdark'], c.shape).copy(), C['plight'], .7 * bands)
    plines = .5 + .5 * np.cos((x * side * 0 + y * .6 + z * .8) * 0 + (np.arctan2(z - .3, y - .55)) * 30)
    pc = pc * (.88 + .12 * plines[..., None])
    wingc = lerp(pc, wc, cov)
    wingh = cov * (ss(0, .12, v2) * (1 - .3 * np.clip(v2, 0, 1))) + (1 - cov) * (.45 + .3 * plines + .15 * bands)
    col = np.where(wing[..., None], wingc, col); hgt = np.where(wing, wingh, hgt)
    # ── tail: banded ──
    tb = .5 + .5 * np.sign(np.sin(y * 70))
    tcol = lerp(np.broadcast_to(C['pdark'], c.shape).copy(), C['plight'], .65 * tb)
    col = np.where(tail[..., None], tcol, col); hgt = np.where(tail, .5 + .2 * tb, hgt)
    # soft ambient darkening underneath (faces pointing down)
    ao = ss(.2, -.8, N[..., 2]) * .25
    col = col * (1 - ao[..., None])
    rough = .8 + .12 * (1 - hgt)
    col = np.where(cover[..., None], col, C['cin'])
    return np.clip(col, 0, 1), np.clip(hgt, 0, 1), np.clip(rough, 0, 1)

def iris_image(n):
    yy, xx = np.mgrid[0:n, 0:n]; u = (xx + .5) / n - .5; v = .5 - (yy + .5) / n
    r = np.hypot(u, v) * 2; th = np.arctan2(v, u)   # r = 1 at the lens edge
    fib = .5 + .5 * np.sin(th * 60 + np.sin(th * 7) * 2)
    gold, amber, deep = hx('#ffe07a'), hx('#ffa526'), hx('#a8480c')
    c = lerp(np.broadcast_to(gold, (n, n, 3)).copy(), amber, ss(.5, .85, r))
    c = c * (.86 + .14 * fib[..., None])
    c = lerp(c, deep, ss(.82, .92, r))                   # limbal ring
    c = lerp(c, hx('#2a160c'), ss(.92, .97, r))
    c = lerp(c, hx('#0b0705'), 1 - ss(.5, .54, r))       # big pupil (cute)
    return c.astype(np.float32)
