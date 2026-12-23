#!/usr/bin/env python3
"""Compare fresh-visit frame pacing with real animation enabled.

Run in each checkout under the same browser/hardware conditions. Example:
    python scripts/studio/verify_cold_frame_pacing.py --executable /path/to/chrome --output report.json
For stress testing without a supported GPU, add --software. Software results
compare revisions; they are not device FPS claims. Each profile gets a fresh
browser process and context. No debug, stepped, or warp timing is used.
"""
import argparse
import functools
import http.server
import json
from pathlib import Path
import statistics
import threading
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
PROBE = """(() => {
  window.__frameProbe = {frames: [], tasks: [], marks: {}};
  let last = 0;
  requestAnimationFrame(function frame(t) {
    if (last) __frameProbe.frames.push([t, t-last]);
    last = t;
    const m = __frameProbe.marks;
    if (!m.ready && document.documentElement.classList.contains('world-ready')) m.ready = performance.now();
    if (!m.baked && document.querySelector('.tw')?.dataset.baked) m.baked = performance.now();
    if (!m.reveal && m.ready && (!document.querySelector('#tw-loading') ||
        document.querySelector('#tw-loading').classList.contains('done'))) m.reveal = performance.now();
    if (!m.removed && m.reveal && !document.querySelector('#tw-loading')) m.removed = performance.now();
    if (!m.arrived && m.fly && document.querySelector('.tw-relay__button:not(:disabled)')) m.arrived = performance.now();
    requestAnimationFrame(frame);
  });
  try {
    new PerformanceObserver(e => {
      for (const r of e.getEntries()) __frameProbe.tasks.push([r.startTime, r.duration]);
    }).observe({type:'longtask', buffered:true});
  } catch (_) {}
})()"""


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def handle(self):
        try:
            super().handle()
        except (BrokenPipeError, ConnectionResetError):
            pass


def metrics(samples):
    if not samples:
        return None
    xs = sorted(samples)
    return {
        "samples": len(xs),
        "raf_hz": round(1000 / statistics.mean(xs), 1),
        "p50_ms": round(statistics.median(xs), 1),
        "p95_ms": round(xs[int((len(xs)-1)*.95)], 1),
        "max_ms": round(max(xs), 1),
        "over_50ms": sum(x > 50 for x in xs),
        "over_100ms": sum(x > 100 for x in xs),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--executable")
    parser.add_argument("--root", type=Path, default=ROOT)
    parser.add_argument("--software", action="store_true")
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    server = http.server.ThreadingHTTPServer(
        ("127.0.0.1", 0), functools.partial(Quiet, directory=str(args.root)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_address[1]}/world.html"
    flags = ["--disable-dev-shm-usage"]
    if args.software:
        flags += ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
    result = {"software": args.software, "profiles": {}}
    try:
        with sync_playwright() as p:
            for mobile in (True, False):
                name = "phone3x" if mobile else "desktop2x"
                browser = p.chromium.launch(executable_path=args.executable, headless=True, args=flags)
                try:
                    context = browser.new_context(
                        viewport={"width": 390, "height": 844} if mobile else {"width": 1280, "height": 800},
                        device_scale_factor=3 if mobile else 2, has_touch=mobile, is_mobile=mobile)
                    context.add_init_script(PROBE)
                    page = context.new_page()
                    errors = []
                    page.on("pageerror", lambda error: errors.append(str(error)))
                    page.goto(url, wait_until="domcontentloaded", timeout=120000)
                    page.wait_for_function("window.__frameProbe?.marks.reveal", timeout=120000)
                    page.wait_for_timeout(4500)
                    page.locator(".tw-stops ol button").nth(1).click(timeout=30000)
                    page.evaluate("window.__frameProbe.marks.fly = performance.now()")
                    page.wait_for_timeout(9000)
                    data = page.evaluate("""() => ({
                        ...__frameProbe,end:performance.now(),
                        canvas:[...document.querySelectorAll('.tw canvas')].map(c=>[c.width,c.height])
                    })""")
                    marks = data["marks"]
                    reveal, fly = marks["reveal"], marks["fly"]
                    def window(lo, hi):
                        return metrics([delta for t, delta in data["frames"] if lo < t <= hi])
                    result["profiles"][name] = {
                        "marks_ms": marks, "loader": window(0, reveal),
                        "first_world": window(reveal, fly),
                        "first_4_5s_after_ai_selection": window(fly, min(fly+4500, data["end"])),
                        "remaining_after_ai_selection": window(fly+4500, data["end"]),
                        "long_tasks": metrics([duration for _, duration in data["tasks"]]),
                        "canvas": data["canvas"], "errors": errors,
                    }
                    args.output.write_text(json.dumps(result, indent=2) + "\n")
                finally:
                    browser.close()
    finally:
        server.shutdown()
    if any(profile["errors"] for profile in result["profiles"].values()):
        raise SystemExit("Page errors during cold-visit test")


if __name__ == "__main__":
    main()
