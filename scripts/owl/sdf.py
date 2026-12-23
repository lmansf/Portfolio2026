# Signed-distance modeling helpers (numpy) + marching cubes into Blender meshes.
import numpy as np
from skimage.measure import marching_cubes

def rotm(rx=0, ry=0, rz=0):
    cx, sx, cy, sy, cz, sz = np.cos(rx), np.sin(rx), np.cos(ry), np.sin(ry), np.cos(rz), np.sin(rz)
    Rx = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]); Ry = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]); Rz = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    return Rz @ Ry @ Rx

class Grid:
    def __init__(self, lo, hi, step):
        self.lo, self.step = np.array(lo, float), step
        n = np.ceil((np.array(hi) - self.lo) / step).astype(int) + 1
        xs = [self.lo[i] + np.arange(n[i]) * step for i in range(3)]
        self.X, self.Y, self.Z = np.meshgrid(*xs, indexing='ij')
    def p(self): return self.X, self.Y, self.Z

def ell(g, c, r, rot=None):
    X, Y, Z = g.p(); P = np.stack([X - c[0], Y - c[1], Z - c[2]], -1)
    if rot is not None: P = P @ rotm(*rot)  # inverse rotate (row vectors)
    r = np.array(r, float); k0 = np.linalg.norm(P / r, axis=-1); k1 = np.linalg.norm(P / (r * r), axis=-1)
    return k0 * (k0 - 1) / np.maximum(k1, 1e-9)

def rcone(g, a, b, r1, r2, squash=None):
    # IQ round cone between points a (radius r1) and b (radius r2); squash scales space (flatten a feather)
    X, Y, Z = g.p(); a, b = np.array(a, float), np.array(b, float)
    P = np.stack([X, Y, Z], -1) - a
    if squash is not None:
        # flatten along the axis 'squash' = (normal vector, factor)
        n, f = np.array(squash[0], float), squash[1]; n /= np.linalg.norm(n)
        d = P @ n; P = P + np.outer(d.ravel(), n).reshape(P.shape) * (1 / f - 1)
    ba = b - a; l2 = ba @ ba; rr = r1 - r2; a2 = l2 - rr * rr; il2 = 1 / l2
    y = P @ ba; x2v = P * l2 - y[..., None] * ba; x2 = np.sum(x2v * x2v, -1); y2 = y * y * l2; z = y - l2; z2 = z * z * l2
    k = np.sign(rr) * rr * rr * x2
    out = np.where(np.sign(z) * a2 * z2 > k, np.sqrt(x2 + z2) * il2 - r2,
          np.where(np.sign(y) * a2 * y2 < k, np.sqrt(x2 + y2) * il2 - r1, (np.sqrt(x2 * a2 * il2) + y * rr) * il2 - r1))
    return out

def smin(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)

def ssub(a, b, k):  # a minus b, smooth
    return -smin(-a, b, k)

def mesh_from(g, d, name):
    import bpy
    v, f, n, _ = marching_cubes(d, 0.0, spacing=(g.step,) * 3)
    v = v + g.lo
    me = bpy.data.meshes.new(name); me.from_pydata(v.tolist(), [], f[:, ::-1].tolist()); me.update()
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    return ob
