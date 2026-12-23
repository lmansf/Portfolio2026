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

def worley3(P, cs):
    """Jittered-grid cells on object position: F1, F2, offset to the nearest feature, its cell hash."""
    q = P / cs; base = np.floor(q); best = np.full(q.shape[:-1], 9.0); sec = best.copy(); off = np.zeros_like(q); hid = np.zeros(q.shape[:-1])
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            for k in (-1, 0, 1):
                c = base + np.array([i, j, k], np.float32)
                h1 = hash2(c[..., 0] + 31 * c[..., 2], c[..., 1]); h2 = hash2(c[..., 1] + 17 * c[..., 0], c[..., 2]); h3 = hash2(c[..., 2] + 7 * c[..., 1], c[..., 0])
                f = c + .5 + .8 * (np.stack([h1, h2, h3], -1) - .5); dv = f - q; dd = np.sqrt((dv ** 2).sum(-1))
                closer = dd < best
                sec = np.where(closer, best, np.minimum(sec, dd)); off = np.where(closer[..., None], dv, off); hid = np.where(closer, h1, hid); best = np.where(closer, dd, best)
    return best, sec, off * cs, hid

def paint_skin(P, N, PID, cover, p):
    EX, EZ, ER, FY = p['EX'], p['EZ'], p['ER'], p['FY']
    x, y, z = P[..., 0], P[..., 1], P[..., 2]
    H, W = x.shape
    body = np.abs(PID) < .5; wing = (np.abs(PID - 1) < .5) | (np.abs(PID - 2) < .5); tail = np.abs(PID - 3) < .5
    ang = np.arctan2(x, -y); rad = .55  # arc length on a fixed radius (a per-texel radius stretched the back's feathers into dashes)
    headz = ss(1.05, 1.25, z)
    w = .08 - .008 * headz; h = .058 - .006 * headz   # crown feathers stay big enough to read at game size
    v, occ, cid, xc = shingles(ang * rad, z, w, h)
    fh = ss(0, .12, v) * (1 - .35 * np.clip(v, 0, 1))
    back = ss(-.15, .25, y)
    crown = headz * back
    tipedge = 1 - ss(0, .1, v)                       # each feather's tip: a pale buff edge over a darker shadow
    shade = ss(.55, .95, v) * occ
    # golden back with a grey veil toward the feather tips, white dots ringed dark
    c = lerp(np.broadcast_to(C['gold'], (H, W, 3)).copy(), C['goldd'], .35 * occ + .15 * (cid - .5))
    veil = (1 - ss(.0, .6, v)) * (.45 + .55 * ss(.35, .75, vnoise(ang * 5, z * 7)))
    c = lerp(c, C['grey'], .85 * veil * back)
    c = lerp(c, C['greyd'], .35 * crown * veil)                     # crown feathers carry more grey: rows read at game size
    c = lerp(c, C['goldd'] * .8, (.3 + .4 * crown) * shade)
    c = lerp(c, C['gold'] * 1.08, (.35 + .35 * crown) * tipedge * back)
    streakc = ss(.13, .03, np.abs(x)) * crown * (.6 + .4 * vnoise(z * 20, x * 4))  # a soft grey streak down the back of the head, between the lobes
    c = lerp(c, C['greyd'], .6 * streakc)
    dd = np.hypot(xc * w, (v - .28) * h)
    # markings that read at play distance: big soft grey veil patches over the crown and mantle, a darker
    # nape, and fewer but larger white spots, each with a dark speck above it (as on a real barn owl)
    big = ss(.34, .62, .6 * vnoise(x * 4 + 3, z * 4 + y * 2) + .4 * vnoise(x * 9 + 7, z * 9))
    c = lerp(c, C['grey'] * .95, .75 * big * back)
    nape = ss(.25, .05, np.abs(x)) * ss(.9, 1.15, z) * (1 - ss(1.3, 1.55, z)) * back
    c = lerp(c, C['greyd'], .35 * nape)
    dth = .5 - .12 * crown
    dd = np.hypot(xc * w, (v - .3) * h)
    dot = (1 - ss(.011, .017, dd)) * (cid > dth) * back
    ring = np.clip((1 - ss(.017, .022, dd)) * (cid > dth) * back - dot, 0, 1)
    spk = (1 - ss(.006, .01, np.hypot(xc * w, (v - .55) * h))) * (cid > dth) * back
    c = lerp(c, C['speck'], .8 * ring); c = lerp(c, C['speck'] * .7, .9 * spk); c = lerp(c, C['white'], .97 * dot)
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
    fh = fh * (1 + .5 * crown)
    fh = fh * (1 - disc) + disc * (.42 + .2 * streak) * ss(ER * .95, ER * 1.4, de)
    # crown and nape: rounded feathers that point down and back, each with a white dot ringed dark and a pale tip,
    # laid out in 3D cells so they stay even over the top of the head (no pinch between the lobes)
    F1, F2, OFF, HID = worley3(P, .06)
    edgeL = 1 - ss(.0, .09, F2 - F1)                                   # the overlap line between two feathers
    lowpart = ss(-.01, .02, OFF[..., 2])                                # feature point above: we're in the feather's lower half (its tip)
    cc = lerp(np.broadcast_to(C['gold'], (H, W, 3)).copy(), C['goldd'], .3 * (HID - .5) + .2)
    cv = (.45 + .55 * ss(.35, .75, vnoise(x * 9, z * 9 + y * 5)))
    cc = lerp(cc, C['grey'], .75 * cv * (1 - lowpart))                  # grey veil on the upper part of each feather
    cc = lerp(cc, C['goldd'] * .72, .5 * edgeL)
    cc = lerp(cc, C['gold'] * 1.1, .35 * lowpart * (1 - edgeL))
    dpos = np.hypot(OFF[..., 0], OFF[..., 1] * .6 + 0 * OFF[..., 0]); dz = OFF[..., 2] + .012
    dd3 = np.sqrt(OFF[..., 0] ** 2 + OFF[..., 1] ** 2 + dz ** 2)
    hd = (1 - ss(.009, .014, dd3)) * (HID > .08); hr = np.clip((1 - ss(.014, .02, dd3)) * (HID > .08) - hd, 0, 1)
    cc = lerp(cc, C['speck'], .85 * hr); cc = lerp(cc, C['white'], .95 * hd)
    ch = .22 + .6 * ss(.0, .16, F2 - F1) * (.6 + .4 * lowpart)
    cw = crown * (1 - disc) * (1 - rim) * ss(.45, .8, N[..., 2])         # only on the top of the head, where the rows would pinch
    c = lerp(c, cc, cw); fh = fh * (1 - cw) + ch * cw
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
    # spread wings (pid 4, 5): coverts with the grey veil and dots along the leading edge, barred flight
    # feathers behind and out at the hand, white underneath (barn owls are pale below)
    sp = np.abs(PID - 4) < .5; sp2 = np.abs(PID - 5) < .5; spr = sp | sp2
    sx_ = np.where(sp2, 1.0, -1.0); ly = y - .26; lz = z - 1.04; sa = -lz
    v3, occ3, cid3, xc3 = shingles(sa, -ly, .085, .065, dip=.6)
    hand = ss(.8, 1.0, sa)
    covs = (1 - ss(.32, .48, ly + .12 * ss(.5, .9, sa))) * (1 - hand)
    sc = lerp(np.broadcast_to(C['gold'], (H, W, 3)).copy(), C['goldd'], .45 * occ3)
    sc = lerp(sc, C['grey'], .8 * (1 - ss(0, .45, v3)))
    sd3 = np.hypot(xc3 * .085, (v3 - .3) * .065); sdot = (1 - ss(.006, .011, sd3)) * (cid3 > .3)
    sc = lerp(sc, C['speck'], .8 * np.clip((1 - ss(.011, .016, sd3)) * (cid3 > .3) - sdot, 0, 1)); sc = lerp(sc, C['white'], .95 * sdot)
    barsS = .5 + .5 * np.sign(np.sin(ly * 46))                         # secondaries point back: bars across them
    barsP = .5 + .5 * np.sign(np.sin((sa * .9 + ly * .25) * 46))       # primaries point out: bars across them
    fb = barsS * (1 - hand) + barsP * hand
    fc = lerp(np.broadcast_to(C['gold'], (H, W, 3)).copy(), C['bar'], .55 * fb); fc = fc + (C['grey'] - fc) * .15
    # the feather edges of the fanned primaries and trailing scallops: a thin pale line
    spc = lerp(fc, sc, covs)
    below = ss(.05, -.35, sx_ * N[..., 0])
    spc = lerp(spc, C['white'] * .97, .85 * below)
    sph = covs * (ss(0, .12, v3) * (1 - .3 * np.clip(v3, 0, 1))) + (1 - covs) * (.5 + .15 * fb)
    col = np.where(spr[..., None], spc, col); hgt = np.where(spr, sph, hgt)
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
