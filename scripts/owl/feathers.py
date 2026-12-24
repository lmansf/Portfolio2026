# Feather clumps as real geometry on a heavy copy of the owl, for a high-to-low bake.
# The owl's surface is covered with overlapping feather shapes (big on the mantle and wings, medium on
# the crown, small and soft on the breast). Each vertex finds the feather on top of it (the most
# "upstream" feather whose outline covers it), is pushed out by that feather's profile (a ridge at
# the tip edge, sloping down toward the root, a faint shaft), and is coloured from that feather's
# own coordinates. The normal, ambient occlusion and colour of this heavy owl are then baked onto
# the game mesh.
import numpy as np
from scipy.spatial import cKDTree
from paint import hx, ss, hash2, vnoise

C = {k: hx(v) for k, v in dict(gold='#dcb076', goldl='#efd3a2', goldd='#b38552', grey='#bab4b6', greyd='#7c7682', cream='#fbf5ea',
     breast='#f6ede0', speck='#4a3428', bar='#86603f', rim='#b4783a', rimd='#7a4a26', eyeshade='#d2b294').items()}

def unit(v):
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)

def tangent(T, N):
    return unit(T - (T * N).sum(-1, keepdims=True) * N)

def sd_heart(px, py):
    px = np.abs(px)
    a = np.sqrt((px - .25) ** 2 + (py - .75) ** 2) - np.sqrt(2) / 4
    m = np.maximum(px + py, 0) * .5
    b = np.sqrt(np.minimum(px ** 2 + (py - 1) ** 2, (px - m) ** 2 + (py - m) ** 2)) * np.sign(px - py)
    return np.where(py + px > 1, a, b)

# region codes
CROWN, BACK, BREAST, LEG, DISC, LESSER, GREATER, FLIGHT, TAIL, SCOV, SFLY = range(11)
#            half-length a, half-width b, spacing, push (object units)
SIZE = {CROWN: (.095, .085, .08, .026), BACK: (.15, .13, .115, .04), BREAST: (.09, .08, .078, .004), LEG: (.05, .045, .045, .004),
        LESSER: (.1, .09, .085, .03), GREATER: (.15, .09, .09, .03), FLIGHT: (.3, .05, None, .018),
        SCOV: (.1, .08, .08, .016), SFLY: (.32, .056, None, .013)}

def regions(V, Nv, PID, p):
    """Region code per vertex, plus the feather flow direction (tangent) and the facial disc mask."""
    x, y, z = V[:, 0], V[:, 1], V[:, 2]
    FY, SH = p['FY'], np.array(p['SHOULDER'])
    reg = np.full(len(V), BACK)
    back = y > -.12
    reg[(~back) & (z < 1.12)] = BREAST
    reg[z < .36] = LEG
    head = z > 1.12
    reg[head] = CROWN
    S = .8; hp = sd_heart(x / S, (z - .98) / S) * S
    disc = (hp < .035) & (y < FY + .32)
    reg[disc] = DISC
    w = (np.abs(PID - 1) < .5) | (np.abs(PID - 2) < .5)
    zz = z + .2 * (.3 - y)
    reg[w & (zz > .86)] = LESSER
    reg[w & (zz <= .86) & (zz > .64)] = GREATER
    reg[w & (zz <= .64)] = FLIGHT
    reg[np.abs(PID - 3) < .5] = TAIL
    sp = (np.abs(PID - 4) < .5) | (np.abs(PID - 5) < .5)
    ly, sa = y - SH[1], -(z - SH[2])
    hand = sa > .82
    covs = (ly + .12 * ss(.5, .9, sa) < .36) & ~hand
    reg[sp & covs] = SCOV; reg[sp & ~covs] = SFLY
    # flow: the direction each feather points (root to tip)
    T = np.zeros_like(V); T[:] = (0, 0, -1)
    sx = np.sign(x) + (x == 0)
    T[reg == BACK] = np.stack([.25 * sx, .12 + 0 * x, -1 + 0 * x], -1)[reg == BACK]
    hc = np.array([0, -.3, 1.52])
    T[reg == CROWN] = (V - hc)[reg == CROWN]
    T[reg == BACK] = np.where((z > .95)[:, None] & (reg == BACK)[:, None], .5 * T + .5 * unit(V - hc), T)[reg == BACK]
    wd = np.stack([-sx * .32, .24 + 0 * x, -.8 + 0 * x], -1)
    for r in (LESSER, GREATER, FLIGHT): T[reg == r] = wd[reg == r]
    T[reg == TAIL] = (0, .55, -.84)
    T[reg == SCOV] = (0, 1, 0)
    T[reg == SFLY] = np.where(hand[:, None], np.array([0, .3, -1.0]), np.array([0, 1.0, -.15]))[reg == SFLY]
    # facial disc feathers radiate from the eyes
    EX, EZ = p['EX'], p['EZ']
    ec = np.stack([np.where(x < 0, -EX, EX), np.full_like(x, FY), np.full_like(x, EZ)], -1)
    T[reg == DISC] = (V - ec)[reg == DISC]
    return reg, tangent(T, Nv), hp, disc

def scatter(V, reg, r, sp, seed):
    """Roughly even feather roots in region r: one random vertex per cell of the region's spacing,
    then drop any closer than .7 spacing."""
    idx = np.nonzero(reg == r)[0]
    if len(idx) == 0: return idx
    rng = np.random.default_rng(seed + r)
    j = rng.uniform(0, sp, 3)
    key = np.floor((V[idx] + j) / sp).astype(np.int64)
    kk = key[:, 0] * 73856093 ^ key[:, 1] * 19349663 ^ key[:, 2] * 83492791
    o = np.lexsort((rng.random(len(idx)), kk)); kk = kk[o]
    first = np.ones(len(kk), bool); first[1:] = kk[1:] != kk[:-1]
    pick = idx[o[first]]
    t = cKDTree(V[pick]); drop = set()
    for a, b in sorted(t.query_pairs(.72 * sp)):
        if a not in drop and b not in drop: drop.add(b)
    return np.array([q for k, q in enumerate(pick) if k not in drop])

def rows(V, reg, r, PID, p, seed):
    """Long flight feathers side by side in a row across the wing, tips staggered in two rows."""
    out = []
    SH = np.array(p['SHOULDER'])
    for pv in ((1, 2) if r == FLIGHT else (4, 5)):
        m = (reg == r) & (np.abs(PID - pv) < .5); idx = np.nonzero(m)[0]
        if len(idx) == 0: continue
        x, y, z = V[idx, 0], V[idx, 1], V[idx, 2]
        if r == FLIGHT:
            u = np.arctan2(y - .33, np.abs(x) - .31) * .22; v = z
            us = np.arange(u.min() - .03, u.max() + .03, .068)
            vs = (.5, .34)
        else:
            ly, sa = y - SH[1], -(z - SH[2])
            u = sa; v = ly
            us = np.arange(u.min(), u.max() + .1, .1)
            vs = (.52, .72)
        kd = cKDTree(np.stack([u, v * .5], -1))
        for i, uu in enumerate(us):
            for k, vv in enumerate(vs):
                q = (uu + (.034 if k else 0) * (1 if r == FLIGHT else .5), vv * .5)
                d, j = kd.query(q)
                if d < .05: out.append(idx[j])
    return np.unique(np.array(out, int))

def feather_field(V, Nv, PID, p, seed=7):
    reg, T, hp, disc = regions(V, Nv, PID, p)
    feats = []
    for r, (a, b, sp, amp) in SIZE.items():
        f = rows(V, reg, r, PID, p, seed) if sp is None else scatter(V, reg, r, sp, seed)
        feats += [(i, r) for i in f]
    F = np.array([i for i, _ in feats], int); FR = np.array([r for _, r in feats], int)
    if len(F) == 0:
        n = len(V); z = np.zeros(n)
        return dict(reg=reg, T=T, hp=hp, disc=disc, h=z, tn=z, sn=z + 9, e=z + 2, fid=np.zeros(n, int), gap=np.ones(n, bool), FH=np.zeros(1), FR=FR, nfeat=0)
    FP, FN, FT = V[F], Nv[F], T[F]
    FS = unit(np.cross(FN, FT))
    FA = np.array([SIZE[r][0] for r in FR]); FB = np.array([SIZE[r][1] for r in FR]); FAMP = np.array([SIZE[r][3] for r in FR])
    FA *= 1.0 + .3 * hash2(F * .37, F * .11); FB *= 1.0 + .3 * hash2(F * .13, F * .71)
    # which feather lies on top: closer to the shoulder on a wing, higher on the body, nearer the face on the crown
    SH = np.array(p['SHOULDER']); sx = np.sign(FP[:, 0])
    rank = FP[:, 2].copy()
    cr = FR == CROWN; rank[cr] = 1.1 + .4 * FP[cr, 2] - .9 * FP[cr, 1]
    wg = np.isin(FR, (LESSER, GREATER, FLIGHT)); dsh = np.linalg.norm(FP - SH * np.stack([sx, np.ones_like(sx), np.ones_like(sx)], -1), axis=-1)
    rank[wg] = 5 - dsh[wg] + .02 * np.abs(FP[wg, 0])
    sw = np.isin(FR, (SCOV, SFLY)); rank[sw] = 5 - np.abs(FP[sw, 1] - SH[1]) - .3 * np.abs(FP[sw, 2] - SH[2])
    rank += .004 * hash2(F * .91, F * .27)
    FH = hash2(F * .53, F * .29)
    kd = cKDTree(FP); K = 18
    n = len(V); h = np.zeros(n); tn = np.zeros(n); sn = np.zeros(n); ee = np.ones(n) * 2; fid = np.zeros(n, int) - 1; vr = reg.copy(); gap = np.ones(n, bool)
    feath = ~np.isin(reg, (DISC, TAIL))
    for c0 in range(0, n, 60000):
        sl = slice(c0, min(n, c0 + 60000)); P = V[sl]
        d, J = kd.query(P, K, distance_upper_bound=.42)
        ok = np.isfinite(d); J = np.where(ok, J, 0)
        o = P[:, None, :] - FP[J]
        t = (o * FT[J]).sum(-1); s = (o * FS[J]).sum(-1); dn = (o * FN[J]).sum(-1)
        a, b = FA[J], FB[J]
        tt = t / a; bb = b * np.where(tt < 0, 1 + .35 * tt, 1)
        e = (s / bb) ** 2 + tt ** 2
        same = ok & (np.abs(dn) < .06) & (np.isin(FR[J], (LESSER, GREATER, FLIGHT)) == np.isin(reg[sl], (LESSER, GREATER, FLIGHT))[:, None]) \
            & (np.isin(FR[J], (SCOV, SFLY)) == np.isin(reg[sl], (SCOV, SFLY))[:, None]) & ((FP[J][..., 0] * P[:, None, 0]) > -.0004)
        cov = same & (e < 1)
        score = np.where(cov, rank[J], -1e9)
        best = score.argmax(1); hit = cov[np.arange(len(P)), best]
        # vertices no feather covers fall back to the nearest one (a deep gap)
        near = np.where(same, d, 1e9).argmin(1); best = np.where(hit, best, near)
        ar = np.arange(len(P))
        j = J[ar, best]; tb = tt[ar, best]; sb = (s / bb)[ar, best]; eb = e[ar, best]
        prof = (.35 + .65 * (.5 + .5 * np.clip(tb, -1, 1))) * ss(1.0, .55, eb) + .1 * np.exp(-(sb / .1) ** 2) * ss(1, .5, eb)
        hh = np.where(hit, prof, .3) * FAMP[j]
        m = feath[sl]
        h[sl] = np.where(m, hh, 0); tn[sl] = tb; sn[sl] = sb; ee[sl] = eb; fid[sl] = j; gap[sl] = ~hit
    return dict(reg=reg, T=T, hp=hp, disc=disc, h=h, tn=tn, sn=sn, e=ee, fid=fid, gap=gap, FH=FH, FR=FR, nfeat=len(F))

def feather_colour(V, Nv, f, p):
    """Vertex colour of the heavy owl, from each vertex's feather."""
    x, y, z = V[:, 0], V[:, 1], V[:, 2]
    reg, tn, sn, e, fh = f['reg'], f['tn'], f['sn'], f['e'], f['FH'][np.maximum(f['fid'], 0)]
    n = len(V); c = np.zeros((n, 3)) + C['gold']
    L = lambda a, b, t: a + (b - a) * np.clip(np.broadcast_to(t, (n,)), 0, 1)[:, None]
    tip = ss(.55, .95, tn) * ss(1, .6, e)            # the feather's own tip area
    edge = ss(.72, .95, e) * ss(.2, .8, tn)          # the pale fringe along the tip edge
    root = ss(.2, -.6, tn)
    shaft = np.exp(-(sn / .09) ** 2) * ss(-.8, .4, tn) * ss(1, .5, e)
    # golden back and crown: grey veil on the hidden upper part, warm gold toward the tip, a cream fringe,
    # and on a few feathers one small white dot with a dark speck above it (the barn owl's fine pepper)
    gb = np.isin(reg, (BACK, CROWN, LESSER, GREATER, SCOV))
    cb = L(np.broadcast_to(C['gold'], (n, 3)), C['goldd'], .35 * root + .25 * (fh - .5))
    veil = (.4 + .6 * ss(.3, .7, vnoise(x * 5 + 2, z * 6 + y * 3)))
    cb = L(cb, C['grey'], .8 * veil * ss(.5, -.4, tn))
    cb = L(cb, C['goldl'], .7 * tip)
    cb = L(cb, C['goldd'] * .85, .45 * ss(.1, -.5, tn))
    cb = L(cb, C['cream'], .75 * edge)
    cb = L(cb, C['goldd'] * .8, .35 * shaft)
    patch = ss(.42, .66, .65 * vnoise(x * 3.2 + 5, z * 3.2 + y * 2) + .35 * vnoise(x * 7 + 1, z * 7))   # big soft grey patches: the barn owl's veiled back
    cb = L(cb, C['grey'], .55 * patch * (1 - .6 * edge) * np.isin(reg, (BACK, CROWN, LESSER, GREATER)))
    dpos = np.hypot(sn * .6, (tn - .55) * 1.4); dots = (fh > .74) & np.isin(reg, (BACK, LESSER, SCOV))
    cb = L(cb, C['speck'], .9 * (1 - ss(.07, .11, np.hypot(sn * .6, (tn - .33) * 1.4))) * dots)
    cb = L(cb, C['cream'], .95 * (1 - ss(.09, .14, dpos)) * dots)
    c = np.where(gb[:, None], cb, c)
    # breast and legs: cream, soft rows, a fine dark speck on some feathers
    fr = np.isin(reg, (BREAST, LEG))
    cf = L(np.broadcast_to(C['breast'], (n, 3)), C['breast'] * .9, .5 * root)
    cf = L(cf, C['speck'], .8 * (1 - ss(.1, .17, np.hypot(sn * .7, (tn - .45) * 1.2))) * (fh > .7) * (reg == BREAST))
    c = np.where(fr[:, None], cf, c)
    bodyish = np.isin(reg, (BACK, BREAST, LEG))
    wb = ss(-.3, -.02, y + .1 * (vnoise(z * 7 + 1, x * 5) - .5) + .08 * ss(.9, 1.1, z))
    c = np.where(bodyish[:, None], L(cf, cb, wb), c)
    # flight feathers (folded and spread): buff with dark bars across, a grey bloom, cream tip, dark edge line
    fl = np.isin(reg, (FLIGHT, SFLY))
    along = tn * np.where(reg == FLIGHT, .3, .32)
    bars = ss(-.2, .2, np.sin(along * 52 + fh * 1.5))
    cl = L(np.broadcast_to(C['gold'], (n, 3)), C['bar'], .55 * bars)
    cl = L(cl, C['grey'], .25)
    cl = L(cl, C['cream'], .7 * ss(.82, .96, tn))
    cl = L(cl, C['goldd'] * .75, .45 * ss(.65, .95, np.abs(sn)))
    cl = L(cl, C['goldd'] * .7, .4 * shaft)
    c = np.where(fl[:, None], cl, c)
    # spread wings are white underneath
    sp = np.isin(reg, (SCOV, SFLY)); under = ss(.05, -.35, np.sign(x) * Nv[:, 0])
    c = np.where(sp[:, None], L(c, C['cream'] * .97, .85 * under), c)
    # tail: six buff feathers with dark bands, pale tips, a fine line between feathers
    tl = reg == TAIL
    tb = ss(-.2, .2, np.sin((y - z * .6) * 48))
    txc = np.mod(x / .03 * .5, 1) - .5
    ct = L(np.broadcast_to(C['gold'], (n, 3)), C['bar'], .6 * tb); ct = L(ct, C['grey'], .2)
    ct = L(ct, C['goldd'] * .6, .7 * (1 - ss(0, .08, .5 - np.abs(txc))))
    ct = L(ct, C['cream'], .6 * ss(.6, .66, y - z * .3))
    c = np.where(tl[:, None], ct, c)
    # facial disc: white, fine radial streaks, warm shade round the eyes, a buff rim and a dark inner rim
    EX, EZ, ER, FY = p['EX'], p['EZ'], p['ER'], p['FY']
    hp, front = f['hp'], ss(FY + .32, FY + .1, y)
    disc = ss(.0, -.02, hp) * front
    rim = np.clip(ss(.05, .012, hp) * front - disc, 0, 1)
    rimdark = np.clip(ss(.022, .0, hp) * front - disc, 0, 1)
    dl, dr = np.hypot(x + EX, z - EZ), np.hypot(x - EX, z - EZ); de = np.minimum(dl, dr); cx = np.where(dl < dr, -EX, EX)
    th = np.arctan2(z - EZ, x - cx); streak = .5 + .5 * np.sin(th * 46 + 3 * vnoise(th * 5, de * 18))
    dc = L(np.broadcast_to(C['cream'], (n, 3)), C['eyeshade'], .6 * (1 - ss(ER * 1.0, ER * 1.55, de)) * ss(ER * .85, ER * 1.02, de))
    dc = dc * (.955 + .045 * streak[:, None])
    c = L(c, C['rim'], .9 * rim); c = L(c, C['rimd'], .65 * rimdark); c = L(c, dc, disc)
    lidr = (1 - ss(.012, .03, np.abs(de - ER * 1.04))) * disc                       # a dark lid rim round each eye: the eye reads as set into the face
    c = L(c, C['rimd'] * .8, .85 * lidr)
    return np.clip(c, 0, 1), disc, rim, streak, de

def disc_height(f, disc, rim, streak, de, ER):
    """The disc's own relief: fine radiating ridges, a dip round each eye, and the raised ruff at its rim."""
    return (.004 * streak * ss(ER * .95, ER * 1.4, de) - .012 * (1 - ss(ER * .9, ER * 1.5, de))) * disc + .02 * rim
