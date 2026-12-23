#!/usr/bin/env python3
"""Play the Signal Loom through real browser controls, without changing the site.

python scripts/studio/verify_signal_loom.py --executable /path/to/chrome
Requires Playwright and a Chromium/Chrome executable (or an installed Playwright Chromium).
Use stepped simulation for repeatable timing; renderer counts, not software-render FPS,
are the performance criterion.
"""
import argparse
import functools
import http.server
import json
import pathlib
import threading

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
STOPS = ["software-factory", "learning-labs", "lighthouse", "quack-query"]


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def handle(self):
        try:
            super().handle()
        except (BrokenPipeError, ConnectionResetError):
            pass


def step(page, n):
    page.evaluate("(n) => window.__world.step(n)", n)


def relay_state(page):
    return page.evaluate("""() => {
      const W = window.__world, g = W.isles[1], m = new W.THREE.Matrix4(), v = new W.THREE.Vector3();
      const count = name => {
        const o = g.getObjectByName(name);
        let count = 0;
        if (o.visible) for (let i=0; i<o.count; i++) {
          o.getMatrixAt(i,m); v.setFromMatrixScale(m); if(v.x>0) count++;
        }
        return count;
      };
      return {
        courier: count('RelayCouriers'), docks: count('RelayReceivers'),
        caption: document.querySelector('.tw-relay__caption').textContent,
        phase: document.querySelector('.tw-relay__caption').dataset.phase,
        disabled: document.querySelector('.tw-relay__button').disabled
      };
    }""")


def play(browser, base, mobile, reduced, layout):
    width, height = (390, 844) if mobile else (1280, 800)
    context = browser.new_context(
        viewport={"width": width, "height": height}, device_scale_factor=1,
        is_mobile=mobile, has_touch=mobile,
        reduced_motion="reduce" if reduced else "no-preference",
    )
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    url = base + "/world.html?debug&stepped" + ("&layout=v2" if layout else "")
    try:
        page.goto(url, wait_until="networkidle", timeout=90000)
        page.wait_for_function("window.__world && document.querySelector('[data-baked=yes]')", timeout=45000)
        page.wait_for_function("!document.querySelector('#tw-loading') || document.querySelector('#tw-loading').classList.contains('done')", timeout=30000)
        step(page, 40)
        page.get_by_role("button", name="AI & agents", exact=True).click()
        step(page, 180)
        assert page.evaluate("window.__world.cur") == 1
        rect = page.locator(".tw-relay__button").bounding_box()
        assert rect and rect["height"] >= 44 and rect["x"] >= 0 and rect["x"] + rect["width"] <= width
        # Direct physical tap on the hanging lens is the same action as the
        # keyboard-accessible guide button; neither should open the wrong project.
        x, y = page.evaluate("""() => {
          const W=window.__world, p=new W.THREE.Vector3();
          W.isles[1].getObjectByName('LoomLens').getWorldPosition(p);p.project(W.camera);
          const r=document.querySelector('.tw canvas').getBoundingClientRect();
          return [r.left+(p.x+1)/2*r.width,r.top+(1-p.y)/2*r.height];
        }""")
        if mobile:
            page.touchscreen.tap(x, y)
        else:
            page.mouse.click(x, y)
        step(page, 1)
        assert page.evaluate("window.__worldEvents.some(e=>e.type==='toy' && e.id==='ai-swarm')")
        states = [relay_state(page)]
        if reduced:
            assert states[0]["courier"] == 0 and states[0]["docks"] == 4
            assert not states[0]["disabled"]
            page.locator(".tw-relay__button").focus()
            page.keyboard.press("Enter")
            assert relay_state(page)["docks"] == 4
        else:
            for _ in range(21):
                step(page, 10)
                states.append(relay_state(page))
            assert {x["phase"] for x in states} >= {"1", "2", "3", "4", "5"}
            assert any(x["courier"] > 0 for x in states)
            assert any(x["docks"] == 4 for x in states)
            assert states[-1]["courier"] == 0 and states[-1]["docks"] == 0
            assert not states[-1]["disabled"]
            page.locator(".tw-relay__button").focus()
            page.keyboard.press("Enter")
            assert "sending" in relay_state(page)["caption"]
        # No lost or inaccessible project rings, including the alternate layout.
        geom = page.evaluate("""() => {
          const W=window.__world, rings=W.ex.list.filter(e=>{const g=W.ground(e.world.x,e.world.z);return g&&!g.blocked;});
          const bridges=W.skyBridges.flatMap(c=>Array.from({length:10},(_,k)=>{
            const p=c.curve.getPoint(k/9),g=W.ground(p.x,p.z);return Boolean(g&&!g.blocked);
          }));
          return {rings:rings.length,total:W.ex.list.length,bridges:bridges.filter(Boolean).length,bridgeTotal:bridges.length};
        }""")
        assert geom["rings"] == geom["total"] == 23 and geom["bridges"] == geom["bridgeTotal"]
        for project in STOPS:
            page.locator(".tw-where__btn").click()
            target = page.locator(f'.tw-where__list button[data-id="{project}"]')
            expected = target.text_content()
            target.click()
            if not reduced:
                step(page, 240)
            assert page.locator("#tw-ex-title").text_content(timeout=5000) == expected
            page.keyboard.press("Escape")
        assert not errors, errors
        return {"mobile": mobile, "reduced": reduced, "layout2": layout, "geometry": geom,
                "relay_phases": sorted(set(x["phase"] for x in states)), "projects": len(STOPS), "errors": errors}
    finally:
        context.close()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--executable", default=None)
    args = parser.parse_args()
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=args.executable, headless=True,
                args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
            try:
                results = [play(browser, f"http://127.0.0.1:{server.server_address[1]}", *mode)
                           for mode in [(False,False,False),(True,False,False),(True,True,False),(True,False,True)]]
                print(json.dumps(results, indent=2))
            finally:
                browser.close()
    finally:
        server.shutdown()


if __name__ == "__main__":
    main()
