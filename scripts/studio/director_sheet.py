#!/usr/bin/env python3
"""
Director's Contact Sheet & Big-Picture Coherence Harness.
Renders the entire 5-island archipelago (Desktop + Phone + Map + Walk + Close-Ups + Grayscale Value Audit)
into ONE unified visual contact sheet + quantitative telemetry JSON, so every wave is judged as one coherent piece.
"""
import argparse, functools, http.server, json, os, sys, threading
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

ROOT = str(Path(__file__).resolve().parents[2])

BIBLE = np.array([
    [12, 14, 30], [20, 24, 48], [34, 40, 74], [56, 62, 102], [88, 92, 134],
    [130, 128, 166], [184, 174, 198], [236, 174, 124], [255, 198, 136],
    [242, 152, 92], [198, 104, 72], [134, 72, 68], [76, 52, 68],
    [32, 46, 58], [46, 74, 78], [66, 106, 98], [94, 142, 120],
    [72, 64, 96], [108, 102, 136], [156, 148, 176], [206, 196, 214],
    [118, 86, 68], [154, 114, 86], [82, 58, 48],
    [127, 214, 239], [164, 234, 248], [255, 179, 71], [255, 224, 138], [255, 112, 92]
], dtype=np.float32)

def rgb_to_lab(rgb):
    c = np.clip(rgb / 255.0, 0, 1)
    c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    X = c[..., 0]*0.4124564 + c[..., 1]*0.3575761 + c[..., 2]*0.1804375
    Y = c[..., 0]*0.2126729 + c[..., 1]*0.7151522 + c[..., 2]*0.0721750
    Z = c[..., 0]*0.0193339 + c[..., 1]*0.1191920 + c[..., 2]*0.9503041
    def f(t): return np.where(t > 0.008856, np.cbrt(t), 7.787*t + 16/116)
    fx, fy, fz = f(X/0.95047), f(Y/1.0), f(Z/1.08883)
    return np.stack([116*fy - 16, 500*(fx - fy), 200*(fy - fz)], axis=-1)

BIBLE_LAB = rgb_to_lab(BIBLE)

def score_img(path):
    im = Image.open(path).convert("RGB")
    arr = np.asarray(im, dtype=np.float32)
    h, w, _ = arr.shape
    roi = arr[int(h*0.32):int(h*0.92), ::2, :]
    flat = roi.reshape(-1, 3)
    lab = rgb_to_lab(flat)
    d = np.linalg.norm(lab[:, None, :] - BIBLE_LAB[None, :, :], axis=-1).min(axis=1)
    pal = float((d <= 18.0).mean() * 100.0)
    luma = 0.2126*flat[:,0] + 0.7152*flat[:,1] + 0.0722*flat[:,2]
    mx = flat.max(axis=1); mn = flat.min(axis=1); ch = mx - mn
    sat = np.where(mx > 0, ch / np.maximum(mx, 1e-5), 0)
    sh = (luma >= 12) & (luma <= 65) & (sat > 0.12)
    if sh.any():
        sf = flat[sh]; smx = mx[sh]; sch = ch[sh]
        hue = np.zeros(len(sf))
        r, g, b = sf[:,0], sf[:,1], sf[:,2]
        mr = (smx == r); mg = (smx == g) & ~mr; mb = ~mr & ~mg
        hue[mr] = (60 * ((g[mr] - b[mr]) / sch[mr])) % 360
        hue[mg] = (60 * ((b[mg] - r[mg]) / sch[mg]) + 120) % 360
        hue[mb] = (60 * ((r[mb] - g[mb]) / sch[mb]) + 240) % 360
        ang = np.deg2rad(hue)
        sh_hue = float((np.rad2deg(np.arctan2(np.sin(ang).mean(), np.cos(ang).mean())) + 360) % 360)
    else:
        sh_hue = -1.0
    pw = float(((flat[:,0] >= 250) & (flat[:,1] >= 250) & (flat[:,2] >= 250)).mean() * 100.0)
    return {"pal": round(pal, 2), "sh_hue": round(sh_hue, 1), "pw": round(pw, 2)}

def fit_cell(img, cw, ch, bg=(22, 20, 36)):
    out = Image.new("RGB", (cw, ch), bg)
    im = img.convert("RGB")
    s = min(cw / im.width, ch / im.height)
    nw, nh = max(1, int(im.width * s)), max(1, int(im.height * s))
    im = im.resize((nw, nh), Image.LANCZOS)
    out.paste(im, ((cw - nw) // 2, (ch - nh) // 2))
    return out

def make_sheet(panels, out_path, title):
    cols, rows = 4, 3
    cw, ch, bar, pad = 480, 300, 26, 8
    header = 38
    W = cols * cw + (cols + 1) * pad
    H = header + rows * (ch + bar) + (rows + 1) * pad
    sheet = Image.new("RGB", (W, H), (16, 15, 28))
    draw = ImageDraw.Draw(sheet)
    draw.rectangle([0, 0, W, header], fill=(28, 25, 46))
    draw.text((14, 11), title, fill=(255, 226, 163))
    for idx, (label, img) in enumerate(panels[:12]):
        r, c = divmod(idx, cols)
        x = pad + c * (cw + pad)
        y = header + pad + r * (ch + bar + pad)
        draw.rectangle([x, y, x + cw, y + bar], fill=(37, 35, 55))
        draw.text((x + 8, y + 6), label, fill=(201, 244, 255))
        tile = fit_cell(img, cw, ch)
        sheet.paste(tile, (x, y + bar))
    sheet.save(out_path, optimize=True)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--tag", default="baseline")
    ap.add_argument("--out", default="/tmp/studio-v3-sheet")
    args = ap.parse_args()
    os.makedirs(args.out, exist_ok=True)

    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=ROOT))
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()

    res = {"tag": args.tag, "phone": {}, "desktop": {}}
    with sync_playwright() as p:
        b = p.chromium.launch(headless=True, args=[
            "--use-gl=angle", "--use-angle=swiftshader",
            "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"
        ])

        # ── 1. PHONE (390x844) ──
        ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
        pg = ctx.new_page()
        errs_p = []
        pg.on("pageerror", lambda e: errs_p.append(str(e)))
        pg.goto(f"http://127.0.0.1:{port}/world.html?stats&fixed&debug&stepped", wait_until="networkidle", timeout=60000)
        pg.wait_for_function("() => window.__world && window.__world.isles && window.__world.isles.length === 5 && document.querySelector('[data-baked=\"yes\"]')", timeout=30000)

        # Phone Arrival (HUD on)
        pg.evaluate("() => window.__world.step(40)")
        p_data_hud = f"{args.out}/phone_data_hud.png"
        pg.screenshot(path=p_data_hud)

        # Phone Map (HUD on)
        pg.click(".tw-mapbtn")
        pg.evaluate("() => window.__world.step(60)")
        p_map_hud = f"{args.out}/phone_map_hud.png"
        pg.screenshot(path=p_map_hud)
        res["phone"]["map_fit"] = pg.evaluate("() => document.querySelector('[data-mapfit]')?.dataset.mapfit")
        pg.click(".tw-mapbtn")

        # Phone 5-island HUD-off palette & draw-call audit
        pg.evaluate("() => { document.querySelectorAll('.tw-card,.tw-coach,.tw-where,.tw-top,.tw-stops,.tw-stats').forEach(e => e.style.visibility = 'hidden'); }")
        for idx, name in enumerate(["data", "ai", "workshop", "oak", "about"]):
            pg.evaluate(f"() => {{ const w = window.__world; w.go({idx}); w.step(95); }}")
            pg.wait_for_timeout(550)
            pg.evaluate("() => window.__world.step(1)")
            st = pg.evaluate("() => document.querySelector('.tw-stats')?.textContent.replace(/\\s+/g,' ').trim()")
            shot = f"{args.out}/phone_{name}.png"
            pg.screenshot(path=shot)
            sc = score_img(shot)
            sc["stats"] = st
            res["phone"][name] = sc
        res["phone_errors"] = errs_p
        ctx.close()

        # ── 2. DESKTOP (1280x800) ──
        ctx = b.new_context(viewport={"width": 1280, "height": 800}, device_scale_factor=1)
        pg = ctx.new_page()
        errs_d = []
        pg.on("pageerror", lambda e: errs_d.append(str(e)))
        pg.goto(f"http://127.0.0.1:{port}/world.html?stats&fixed&debug&stepped", wait_until="networkidle", timeout=60000)
        pg.wait_for_function("() => window.__world && window.__world.isles && window.__world.isles.length === 5 && document.querySelector('[data-baked=\"yes\"]')", timeout=30000)

        # Hide stats overlay for clean visual inspection (still read its text)
        pg.evaluate("() => { const s = document.querySelector('.tw-stats'); if (s) s.style.opacity = '0'; }")

        # Desktop Data Arrival (HUD on)
        pg.evaluate("() => window.__world.step(50)")
        pg.wait_for_timeout(550); pg.evaluate("() => window.__world.step(1)")
        d_data = f"{args.out}/desktop_data.png"
        pg.screenshot(path=d_data)
        res["desktop"]["data_stats"] = pg.evaluate("() => document.querySelector('.tw-stats')?.textContent.replace(/\\s+/g,' ').trim()")

        # Desktop Map (HUD on)
        pg.click(".tw-mapbtn")
        pg.evaluate("() => window.__world.step(60)")
        pg.wait_for_timeout(550); pg.evaluate("() => window.__world.step(1)")
        d_map = f"{args.out}/desktop_map.png"
        pg.screenshot(path=d_map)
        res["desktop"]["map_fit"] = pg.evaluate("() => document.querySelector('[data-mapfit]')?.dataset.mapfit")
        res["desktop"]["map_stats"] = pg.evaluate("() => document.querySelector('.tw-stats')?.textContent.replace(/\\s+/g,' ').trim()")
        pg.click(".tw-mapbtn")

        # Remaining 4 islands desktop walk shots
        walk_shots = {}
        for idx, name in [(1, "ai"), (2, "workshop"), (3, "oak"), (4, "about")]:
            pg.evaluate(f"() => {{ const w = window.__world; w.go({idx}); w.step(95); }}")
            pg.wait_for_timeout(550); pg.evaluate("() => window.__world.step(1)")
            sp = f"{args.out}/desktop_{name}.png"
            pg.screenshot(path=sp)
            walk_shots[name] = sp
            res["desktop"][f"{name}_stats"] = pg.evaluate("() => document.querySelector('.tw-stats')?.textContent.replace(/\\s+/g,' ').trim()")

        # Close-up craft shots (HUD hidden for clear art critique)
        pg.evaluate("() => { document.querySelectorAll('.tw-card,.tw-coach,.tw-where,.tw-top,.tw-stops').forEach(e => e.style.visibility = 'hidden'); }")

        # Close-up 1: AI Island stations (zoomed in)
        pg.evaluate("() => { const w = window.__world; w.go(1); w.step(95); w.zoom(0.55); w.look(0.28, 0.34); w.step(10); }")
        c_ai = f"{args.out}/close_ai.png"
        pg.screenshot(path=c_ai)

        # Close-up 2: Tinkering Roku + Desk (zoomed in)
        pg.evaluate("() => { const w = window.__world; w.go(2); w.step(95); w.zoom(0.58); w.look(-0.35, 0.32); w.step(10); }")
        c_ws = f"{args.out}/close_workshop.png"
        pg.screenshot(path=c_ws)

        # Close-up 3: Hollow Oak interior cutaway (walk inside doorway)
        pg.evaluate("""() => {
          const w = window.__world; w.go(3); w.step(95); w.zoom(1.0);
          const g = w.isles[3];
          w.owl.position.set(g.position.x, g.position.y + 0.02, g.position.z - 0.15);
          w.look(0, 0.55); w.step(20);
        }""")
        c_oak = f"{args.out}/close_oak.png"
        pg.screenshot(path=c_oak)
        pg.evaluate("() => { window.__world.zoom(1.0); document.querySelectorAll('.tw-card,.tw-coach,.tw-where,.tw-top,.tw-stops').forEach(e => e.style.visibility = ''); }")

        # 23/23 exhibits + bursts check
        res["exhibits"] = pg.evaluate("""() => {
          const w = window.__world;
          const byIsle = {};
          let opened = 0, bursts = 0;
          const failed = [];
          for (const e of w.ex.list) {
            byIsle[e.isle] = (byIsle[e.isle] || 0) + 1;
            const b0 = (window.__worldEvents || []).filter(x => x.type === 'burst').length;
            w.ex.open(e); w.step(6);
            const panel = document.querySelector('.tw-ex:not([hidden])');
            const b1 = (window.__worldEvents || []).filter(x => x.type === 'burst').length;
            if (panel && panel.querySelector('h2') && panel.querySelector('h2').textContent.trim()) opened++;
            else failed.push(e.id);
            if (b1 > b0) bursts++;
            w.ex.close(); w.step(2);
          }
          return { total: w.ex.list.length, byIsle, opened, bursts, failed };
        }""")

        # Axe-core accessibility check (idle + open panel on Data, AI, Tinkering)
        axe_candidates = [os.environ.get("AXE_PATH", ""), os.path.join(ROOT, "node_modules/axe-core/axe.min.js"), "/tmp/gltf-tools/node_modules/axe-core/axe.min.js"]
        axe_js = next((p for p in axe_candidates if p and os.path.isfile(p)), None)
        if axe_js:
            pg.add_script_tag(path=axe_js)
        res["axe"] = {"skipped": "axe-core not installed; set AXE_PATH or npm i axe-core"} if not axe_js else pg.evaluate("""async () => {
          const w = window.__world;
          const out = {};
          for (const [idx, nm, exId] of [[0,'data','fraud'],[1,'ai','software-factory'],[2,'workshop','roku-takeover']]) {
            w.go(idx); w.step(15);
            out[nm + '_idle'] = (await axe.run()).violations.map(v => v.id);
            w.ex.open(w.ex.list.find(e => e.id === exId)); w.step(4);
            out[nm + '_panel'] = (await axe.run()).violations.map(v => v.id);
            w.ex.close();
          }
          return out;
        }""")
        res["desktop_errors"] = errs_d
        ctx.close()
        b.close()

    srv.shutdown()

    # Build 4-up grayscale value-hierarchy audit tile (Map, Data, AI, Tinkering)
    gw, gh = 240, 150
    gray_quad = Image.new("RGB", (gw * 2, gh * 2), (16, 15, 28))
    for i, path in enumerate([d_map, d_data, walk_shots["ai"], walk_shots["workshop"]]):
        gi = fit_cell(Image.open(path).convert("L").convert("RGB"), gw, gh)
        gray_quad.paste(gi, ((i % 2) * gw, (i // 2) * gh))

    panels = [
        ("1. Desktop Map (5 Islands)", Image.open(d_map)),
        ("2. Phone Map (390x844)", Image.open(p_map_hud)),
        ("3. Desktop Arrival (Data)", Image.open(d_data)),
        ("4. Phone Arrival (Data)", Image.open(p_data_hud)),
        ("5. AI & agents (Walk)", Image.open(walk_shots["ai"])),
        ("6. Tinkering (Walk)", Image.open(walk_shots["workshop"])),
        ("7. Games & software (Oak)", Image.open(walk_shots["oak"])),
        ("8. About & resume (Career)", Image.open(walk_shots["about"])),
        ("9. Close-Up: AI Stations", Image.open(c_ai)),
        ("10. Close-Up: Tinkering Roku+Desk", Image.open(c_ws)),
        ("11. Close-Up: Hollow Oak Interior", Image.open(c_oak)),
        ("12. Grayscale Value Check (Map/Data/AI/Tinker)", gray_quad),
    ]
    sheet_path = f"{args.out}/director_sheet_{args.tag}.png"
    make_sheet(panels, sheet_path, f"DIRECTOR'S CONTACT SHEET — {args.tag.upper()} (All 5 Islands + Close-Ups + Value Hierarchy)")
    res["sheet"] = sheet_path
    with open(f"{args.out}/report_{args.tag}.json", "w") as f:
        json.dump(res, f, indent=2)
    print(json.dumps(res, indent=2))

if __name__ == "__main__":
    main()
