#!/usr/bin/env python3
"""Sky islands phone budget check (Tech Art). Run: python3 scripts/world_budget.py [--json] [--drawcalls BASE [--layout v2]]

Measures what can be measured without a browser:
  - download size of everything the 3D world loads (raw and gzip), against the
    first-load budget in /mnt/project-files/sky-islands/README.md
  - per-model triangles, meshes, materials, textures and their pixel sizes,
    compression extensions (Draco, meshopt, KTX2, WebP)
  - flipped faces in each GLB (winding that disagrees with the stored normals,
    which is what makes a surface look "inside out") and double-sided materials
With --drawcalls BASE (a served checkout, e.g. http://127.0.0.1:8804) it also opens the world in headless
Chrome through scripts/world_drawcalls.mjs, the same views and waits as the Evaluator's p1.mjs, and fails
when the in-page ?stats counter (what the score reads) is over the README caps: walking view 180 draw calls /
120k triangles, map view 300 / 200k. --drawcalls-json FILE reads a saved world_drawcalls.mjs result instead.
puppeteer must be installed in the current folder or in WORLD_TOOLS (default /tmp/rend).
Exit code 1 if any hard budget is broken.
"""
import gzip, io, json, re, struct, sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
WORLD = ROOT / "assets" / "world"
BUDGET = {
    "download_gzip_bytes": 3.5 * 1024 * 1024,   # models + textures, studio README
    "texture_px_max": 1024,
    "owl_tris": (4000, 6000),                    # style bible section 9
    "small_prop_tris_max": 1500,
    # README phone budget, views in sight (round 5 item 2: the check now fails over these)
    "view_caps": {"walk": {"calls": 180, "tris": 120000}, "map": {"calls": 300, "tris": 200000}},
}
# Leaf and grass cards (by name, or a double-sided alpha-cut material) are double-sided on purpose, with normals bent outward
# from the canopy, so their winding is expected to disagree; skip them.
FOLIAGE = re.compile(r"canopy|leaf|leaves|grass|card", re.I)
CTYPE = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NCOMP = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}


def gz(b: bytes) -> int:
    return len(gzip.compress(b, 9))


def read_glb(path: Path):
    data = path.read_bytes()
    if data[:4] != b"glTF":
        return json.loads(data), b""
    off, js, binc = 12, None, b""
    while off < len(data):
        ln, kind = struct.unpack_from("<II", data, off)
        chunk = data[off + 8: off + 8 + ln]
        if kind == 0x4E4F534A:
            js = json.loads(chunk)
        elif kind == 0x004E4942:
            binc = chunk
        off += 8 + ln
    return js, binc


def accessor(js, binc, i):
    a = js["accessors"][i]
    bv = js["bufferViews"][a["bufferView"]]
    n, c, dt = a["count"], NCOMP[a["type"]], CTYPE[a["componentType"]]
    start = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
    stride = bv.get("byteStride", 0) or np.dtype(dt).itemsize * c
    raw = np.frombuffer(binc, dtype=np.uint8, count=stride * (n - 1) + np.dtype(dt).itemsize * c, offset=start)
    rows = np.lib.stride_tricks.as_strided(raw, shape=(n, np.dtype(dt).itemsize * c), strides=(stride, 1))
    return np.ascontiguousarray(rows).view(dt).reshape(n, c).astype(np.float64)


def image_size(b: bytes):
    try:
        from PIL import Image
        return Image.open(io.BytesIO(b)).size
    except Exception:
        return None


def check_glb(path: Path):
    js, binc = read_glb(path)
    ext = sorted(set(js.get("extensionsUsed", [])))
    out = {"file": str(path.relative_to(ROOT)), "bytes": path.stat().st_size, "gzip": gz(path.read_bytes()),
           "extensions": ext, "meshes": [], "textures": [], "double_sided": [], "tris": 0, "flipped": 0}
    mats = js.get("materials", [])
    out["double_sided"] = [m.get("name", f"#{i}") for i, m in enumerate(mats) if m.get("doubleSided")]
    compressed = any(e in ext for e in ("KHR_draco_mesh_compression", "EXT_meshopt_compression"))
    for mesh in js.get("meshes", []):
        mt, mf = 0, 0
        for prim in mesh["primitives"]:
            if prim.get("mode", 4) != 4:
                continue
            if compressed:  # triangle count from the accessor counts (exact); faces are checked before compression
                n = js["accessors"][prim["indices"]]["count"] if "indices" in prim else js["accessors"][prim["attributes"]["POSITION"]]["count"]
                mt += n // 3
                continue
            pos = accessor(js, binc, prim["attributes"]["POSITION"])
            idx = accessor(js, binc, prim["indices"]).astype(np.int64).ravel() if "indices" in prim else np.arange(len(pos))
            tri = idx.reshape(-1, 3)
            mt += len(tri)
            if "NORMAL" in prim["attributes"]:
                nrm = accessor(js, binc, prim["attributes"]["NORMAL"])
                a, b, c = pos[tri[:, 0]], pos[tri[:, 1]], pos[tri[:, 2]]
                face = np.cross(b - a, c - a)
                ok = np.linalg.norm(face, axis=1) > 1e-10
                vn = nrm[tri[:, 0]] + nrm[tri[:, 1]] + nrm[tri[:, 2]]
                mf += int(np.sum((np.einsum("ij,ij->i", face, vn) < 0) & ok))
        cut = any(mats[q["material"]].get("alphaMode") in ("MASK", "BLEND") and mats[q["material"]].get("doubleSided")
                  for q in mesh["primitives"] if "material" in q)
        cards = bool(FOLIAGE.search(mesh.get("name", ""))) or cut
        out["meshes"].append({"name": mesh.get("name", "?"), "tris": mt, "flipped": mf, "cards": cards})
        out["tris"] += mt
        if not cards:
            out["flipped"] += mf
    for i, img in enumerate(js.get("images", [])):
        size = None
        if "bufferView" in img:
            bv = js["bufferViews"][img["bufferView"]]
            s = bv.get("byteOffset", 0)
            size = image_size(binc[s: s + bv["byteLength"]])
        out["textures"].append({"name": img.get("name", f"#{i}"), "mime": img.get("mimeType", img.get("uri", "")[-5:]), "px": size})
    return out


def arg(name):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv and sys.argv.index(name) + 1 < len(sys.argv) else None


def drawcalls(problems, report):
    """Draw calls and triangles in view (browser). Fails over the README caps on the ?stats counter."""
    import os, subprocess
    saved, base = arg("--drawcalls-json"), arg("--drawcalls")
    if not saved and not base:
        return
    if saved:
        res = json.loads(Path(saved).read_text())
    else:
        tools = os.environ.get("WORLD_TOOLS", "/tmp/rend")
        layout = arg("--layout")
        cmd = ["node", str(ROOT / "scripts" / "world_drawcalls.mjs"), base] + ([f"layout={layout}"] if layout else [])
        out = subprocess.run(cmd, cwd=tools, capture_output=True, text=True, timeout=900, env={**os.environ, "WORLD_TOOLS": tools})
        line = [l for l in out.stdout.splitlines() if l.startswith("{")]
        if out.returncode or not line:
            problems.append(f"draw-call check could not run: {(out.stderr or out.stdout).strip()[-300:]}")
            return
        res = json.loads(line[-1])
    report["views"] = res
    for v in res["views"]:
        cap = BUDGET["view_caps"][v["kind"]]
        calls = v["stats_calls"] if v["stats_calls"] is not None else v["gl_calls"]
        tris = v["stats_tris"] if v["stats_tris"] is not None else v["gl_tris"]
        v["over"] = [k for k, n in (("calls", calls), ("tris", tris)) if n > cap[k]]
        if v["over"]:
            problems.append(f"phone {v['view']}: {calls} draw calls (cap {cap['calls']}), {tris:,} triangles (cap {cap['tris']:,})")
    for e in res.get("errors", []):
        problems.append(f"page error during draw-call check: {e[:200]}")


def main():
    as_json = "--json" in sys.argv
    problems, report = [], {"models": [], "files": []}
    for f in sorted((WORLD / "models").glob("*.glb")):
        m = check_glb(f)
        report["models"].append(m)
        for x in m["meshes"]:
            if x["cards"] or not x["flipped"]:
                continue
            msg = f"{f.name} {x['name']}: {x['flipped']} of {x['tris']:,} faces wound against their normals (look inside out or dark)"
            (problems if x["flipped"] > .01 * x["tris"] else report.setdefault("notes", [])).append(msg)
        for t in m["textures"]:
            if t["px"] and max(t["px"]) > BUDGET["texture_px_max"]:
                problems.append(f"{f.name}: texture {t['name']} is {t['px'][0]}x{t['px'][1]}, over {BUDGET['texture_px_max']} px")
        if not set(m["extensions"]) & {"KHR_draco_mesh_compression", "EXT_meshopt_compression"}:
            report.setdefault("notes", []).append(f"{f.name}: meshes not compressed (meshopt or Draco would shrink it)")
        if f.stem == "owl":
            lo, hi = BUDGET["owl_tris"]
            if not lo <= m["tris"] <= hi:
                report.setdefault("notes", []).append(f"owl.glb: {m['tris']:,} triangles, bible asks {lo:,} to {hi:,}")
    loaded = [WORLD / "world.min.js", WORLD / "world.min.css", ROOT / "world.html",
              *sorted((WORLD / "models").glob("*.glb")), *sorted((WORLD / "baked").glob("*.webp"))]
    total_raw = total_gz = asset_gz = 0
    for f in loaded:
        if not f.exists():
            continue
        b = f.read_bytes()
        g = len(b) if f.suffix == ".webp" else gz(b)
        total_raw += len(b); total_gz += g
        if f.suffix in (".glb", ".webp"):
            asset_gz += g
        report["files"].append({"file": str(f.relative_to(ROOT)), "bytes": len(b), "gzip": g})
    report["models_textures_gzip"] = asset_gz
    report["first_load_gzip"] = total_gz
    if asset_gz > BUDGET["download_gzip_bytes"]:
        problems.append(f"models + textures {asset_gz/1048576:.2f} MB gzip, over the {BUDGET['download_gzip_bytes']/1048576:.1f} MB budget")
    drawcalls(problems, report)
    report["problems"] = problems
    if as_json:
        print(json.dumps(report, indent=2))
    else:
        mb = lambda n: f"{n/1048576:.2f} MB"
        print("Sky islands budget check\n")
        for m in report["models"]:
            print(f"{m['file']}: {m['tris']:,} tris, {len(m['meshes'])} meshes, {mb(m['bytes'])} raw / {mb(m['gzip'])} gzip, "
                  f"flipped faces {m['flipped']}, double-sided materials {len(m['double_sided'])}, extensions {m['extensions'] or 'none'}")
            for t in m["textures"]:
                print(f"    texture {t['name']}: {t['px']} {t['mime']}")
        print(f"\nFirst load (page, bundle, models, baked light): {mb(total_gz)} gzip; models + textures {mb(asset_gz)} of {mb(BUDGET['download_gzip_bytes'])}")
        for n in report.get("notes", []):
            print("note:", n)
        if "views" in report:
            q = report["views"].get("query")
            print(f"\nPhone views in sight (?stats, 390x844, as p1.mjs){' ?' + q if q else ''}:")
            for v in report["views"]["views"]:
                cap = BUDGET["view_caps"][v["kind"]]
                print(f"  {'FAIL' if v['over'] else 'pass'} {v['view']}: {v['stats_calls']} calls (cap {cap['calls']}), "
                      f"{v['stats_tris']:,} tris (cap {cap['tris']:,}); every GL draw in one frame {v['gl_calls']} / {v['gl_tris']:,}")
        print("\n" + ("\n".join("FAIL: " + p for p in problems) if problems else "PASS: no hard budget broken"))
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
