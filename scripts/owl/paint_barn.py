# Barn owlet feathers: golden-buff back with grey veil and white dots, white heart face with a
# buff rim, white breast with fine dark specks, barred buff primaries, dark eyes.
import numpy as np
from paint import hx, ss, hash2, vnoise, lerp, shingles

C = {k: hx(v) for k, v in dict(gold='#d9a052', goldd='#b57c3c', grey='#a8a3a6', greyd='#7d7880', white='#fbf6ee', breast='#f7eee2',
     rim='#b4783a', rimd='#7a4a26', eyeshade='#cfae92', speck='#5a4436', bar='#8a6a4e').items()}

def sd_heart(px, py):
    # IQ's exact heart: tip at (0,0), lobes reach y ~ 1
    px = np.abs(px)
    a = np.sqrt((px - .25) ** 2 + (py - .75) ** 2) - np.sqrt(2) / 4
    m = np.maximum(px + py, 0) * .5
    b = np.sqrt(np.minimum(px ** 2 + (py - 1) ** 2, (px - m) ** 2 + (py - m) ** 2)) * np.sign(px - py)
    return np.where(py + px > 1, a, b)

def paint_skin(P, N, PID, cover, p):
    EX, EZ, ER, FY = p['EX'], p['EZ'], p['ER'], p['FY']
    x, y, z = P[..., 0], P[..., 1], P[..., 2]
    H, W = x.shape
    body = np.abs(PID) < .5; wing = (np.abs(PID - 1) < .5) | (np.abs(PID - 2) < .5); tail = np.abs(PID - 3) < .5
    ang = np.arctan2(x, -y); rad = .55  # arc length on a fixed radius (a per-texel radius stretched the back's feathers into dashes)
    headz = ss(1.05, 1.25, z)
    w = .08 - .022 * headz; h = .058 - .016 * headz
    v, occ, cid, xc = shingles(ang * rad, z, w, h)
    fh = ss(0, .12, v) * (1 - .35 * np.clip(v, 0, 1))
    back = ss(-.15, .25, y)
    # golden back with a grey veil toward the feather tips, white dots ringed dark
    c = lerp(np.broadcast_to(C['gold'], (H, W, 3)).copy(), C['goldd'], .35 * occ + .15 * (cid - .5))
    veil = (1 - ss(.0, .6, v)) * (.45 + .55 * ss(.35, .75, vnoise(ang * 5, z * 7)))
    c = lerp(c, C['grey'], .85 * veil * back)
    dd = np.hypot(xc * w, (v - .28) * h)
    dot = (1 - ss(.006, .011, dd)) * (cid > .35) * back
    ring = np.clip((1 - ss(.011, .016, dd)) * (cid > .35) * back - dot, 0, 1)
    c = lerp(c, C['speck'], .8 * ring); c = lerp(c, C['white'], .95 * dot)
    # white breast and legs, fine dark specks
    front = 1 - back
    br = lerp(np.broadcast_to(C['breast'], (H, W, 3)).copy(), C['breast'] * .9, .5 * occ)
    sp = (1 - ss(.004, .008, np.hypot(xc * w, (v - .5) * h))) * (cid > .62)
    br = lerp(br, C['speck'], .75 * sp)
    under = front * ss(1.2, 1.0, z)
    c = lerp(c, br, under)
    # heart-shaped facial disc: white with fine radial streaks, buff rim, warm shade by the eyes
    S = .8; hp = sd_heart(x / S, (z - .98) / S) * S
    fr = ss(FY + .3, FY + .08, y)
    disc = ss(.0, -.025, hp) * fr
    rim = np.clip(ss(.05, .012, hp) * fr - disc, 0, 1)
    rimdark = np.clip(ss(.02, .0, hp) * fr - disc * 1.0, 0, 1)
    dl, dr = np.hypot(x + EX, z - EZ), np.hypot(x - EX, z - EZ); de = np.minimum(dl, dr); cx = np.where(dl < dr, -EX, EX)
    th = np.arctan2(z - EZ, x - cx); streak = .5 + .5 * np.sin(th * 50 + vnoise(th * 5, de * 18) * 3)
    dc = lerp(np.broadcast_to(C['white'], (H, W, 3)).copy(), C['eyeshade'], .55 * (1 - ss(ER * 1.0, ER * 1.5, de)) * ss(ER * .9, ER * 1.05, de))
    dc = dc * (.965 + .035 * streak[..., None])
    c = lerp(c, C['rim'], .9 * rim); c = lerp(c, C['rimd'], .6 * rimdark)
    c = lerp(c, dc, disc)
    fh = fh * (1 - disc) + disc * (.42 + .2 * streak) * ss(ER * .95, ER * 1.4, de)
    col = c; hgt = fh
    # wings: golden coverts with grey veil and dots, barred buff primaries
    v2, occ2, cid2, xc2 = shingles(y, z + .4 * y, .09, .07, dip=.6)
    cov = ss(.5, .62, z + .25 * (.3 - y))
    wc = lerp(np.broadcast_to(C['gold'], (H, W, 3)).copy(), C['goldd'], .45 * occ2)
    wc = lerp(wc, C['grey'], .8 * (1 - ss(0, .45, v2)))
    wd = np.hypot(xc2 * .09, (v2 - .3) * .07); wdot = (1 - ss(.006, .011, wd)) * (cid2 > .3)
    wc = lerp(wc, C['speck'], .8 * np.clip((1 - ss(.011, .016, wd)) * (cid2 > .3) - wdot, 0, 1)); wc = lerp(wc, C['white'], .95 * wdot)
    bars = .5 + .5 * np.sign(np.sin((z * .8 - y * .6) * 70))
    pc = lerp(np.broadcast_to(C['gold'], (H, W, 3)).copy(), C['bar'], .65 * bars)
    pc = pc + (C['grey'] - pc) * .35
    wingc = lerp(pc, wc, cov)
    wingh = cov * (ss(0, .12, v2) * (1 - .3 * np.clip(v2, 0, 1))) + (1 - cov) * (.5 + .15 * bars)
    col = np.where(wing[..., None], wingc, col); hgt = np.where(wing, wingh, hgt)
    tb = .5 + .5 * np.sign(np.sin(y * 60))
    tcol = lerp(np.broadcast_to(C['gold'], (H, W, 3)).copy(), C['bar'], .6 * tb); tcol = tcol + (C['grey'] - tcol) * .3
    col = np.where(tail[..., None], tcol, col); hgt = np.where(tail, .5 + .15 * tb, hgt)
    ao = ss(.2, -.8, N[..., 2]) * .2
    col = col * (1 - ao[..., None])
    rough = .8 + .12 * (1 - hgt)
    col = np.where(cover[..., None], col, C['gold'])
    return np.clip(col, 0, 1), np.clip(hgt, 0, 1), np.clip(rough, 0, 1)

def iris_image(n):
    yy, xx = np.mgrid[0:n, 0:n]; u = (xx + .5) / n - .5; v = .5 - (yy + .5) / n
    r = np.hypot(u, v) * 2; th = np.arctan2(v, u)
    fib = .5 + .5 * np.sin(th * 50)
    c = lerp(np.broadcast_to(hx('#4a2a18'), (n, n, 3)).copy(), hx('#1c0f08'), ss(.55, .9, r))
    c = c * (.9 + .1 * fib[..., None])
    c = lerp(c, hx('#070403'), 1 - ss(.56, .62, r))   # big dark pupil: barn owls' eyes read black
    return c.astype(np.float32)
