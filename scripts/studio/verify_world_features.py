#!/usr/bin/env python3
"""Verify & photograph key interactive 3D world features: walkable sky bridges, Tinkering Shed cutaway interior, focal plinths, 23/23 standable rings."""
import argparse, http.server, json, socketserver, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=str(ROOT), **kw)
    def log_message(self, *a):
        pass

def start_server():
    httpd = socketserver.TCPServer(("127.0.0.1", 0), QuietHandler)
    port = httpd.server_address[1]
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, port

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="/tmp/studio-v3-features")
    args = ap.parse_args()
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)

    httpd, port = start_server()
    base = f"http://127.0.0.1:{port}/world.html?debug"
    errors, report = [], {}
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        page = browser.new_page(viewport={"width": 1280, "height": 800})
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(base, wait_until="networkidle", timeout=60000)
        page.wait_for_function("() => window.__world && document.querySelector('.tw')?.dataset.baked === 'yes'", timeout=30000)
        page.evaluate("() => window.__world.step(40)")

        report["bridges"] = page.evaluate("""() => {
          const W = window.__world;
          return (W.skyBridges || []).map((c, idx) => {
            let ok = 0, total = 0, ys = [];
            for (let k = 0; k <= 10; k++) {
              const pt = c.curve.getPoint(k / 10);
              const g = W.ground(pt.x, pt.z);
              total++;
              if (g && !g.blocked) { ok++; ys.push(+g.y.toFixed(2)); }
            }
            return { idx, ia: c.ia, ib: c.ib, ok, total, minY: Math.min(...ys), maxY: Math.max(...ys) };
          });
        }""")

        page.evaluate("""() => {
          const W = window.__world;
          if (!W.skyBridges || !W.skyBridges.length) return;
          const pt = W.skyBridges[0].curve.getPoint(0.5);
          W.owl.position.set(pt.x, pt.y + 0.03, pt.z);
          W.look(0.75, 0.36); W.zoom(0.68); W.step(20);
        }""")
        page.screenshot(path=str(out / "sky_bridge_closeup.png"))

        report["shed"] = page.evaluate("""() => {
          const W = window.__world;
          W.go(2); W.step(100);
          const s = W.shed;
          if (!s) return { error: 'no shed' };
          s.updateMatrixWorld(true);
          const insidePt = s.localToWorld(new W.THREE.Vector3(-0.08, 0.03, 0.08));
          W.owl.position.set(insidePt.x, insidePt.y, insidePt.z);
          W.zoom(1.0); W.step(45);
          const visOuter = [];
          s.traverse(m => { if (m.isMesh && !/^(ShedInterior|ShedScopeScreen)/.test(m.name)) visOuter.push({ name: m.name, visible: m.visible }); });
          return { inside: W.insideShed(), stateInShed: W.state.inShed, visOuter };
        }""")
        page.screenshot(path=str(out / "shed_interior_closeup.png"))

        report["rings"] = page.evaluate("""() => {
          const W = window.__world;
          let standable = 0; const bad = [];
          for (const e of W.ex.list) {
            const g = W.ground(e.world.x, e.world.z);
            if (g && !g.blocked) standable++; else bad.push(e.id);
          }
          const aiG = W.isles[1].position;
          const aiCenter = W.ground(aiG.x, aiG.z), aiEdge = W.ground(aiG.x + 1.3, aiG.z);
          return { standable, total: W.ex.list.length, bad, aiPlinthDelta: +(aiCenter.y - aiEdge.y).toFixed(3) };
        }""")
        report["page_errors"] = errors
        browser.close()
    httpd.shutdown()
    print(json.dumps(report, indent=2))
    (out / "report.json").write_text(json.dumps(report, indent=2))

if __name__ == "__main__":
    main()
