// Phone draw calls and triangles in view, measured the way the Studio Evaluator's p1.mjs does (Tech Art & QA,
// round 5 item 2). Used by `python3 scripts/world_budget.py --drawcalls <base>`; also runs alone:
//   node scripts/world_drawcalls.mjs http://127.0.0.1:8804 [layout=v2]   (prints one JSON object)
// Needs puppeteer (or puppeteer-core + @sparticuz/chromium) installed in the current folder or WORLD_TOOLS.
// Same page, viewport, waits and views as p1.mjs: /world.html?debug&warp&stats&animlog at 390x844 (dpr 1,
// touch), wait for the bake, each content island via __world.go(i) + 9 s, map = go(0) + 8 s, M, 6 s.
// For each view it reports the in-page ?stats counter (what the score reads) and every WebGL draw in one frame.
import { createRequire } from 'module';
const req = createRequire((process.env.WORLD_TOOLS || process.cwd()).replace(/\/?$/, '/'));
const base = process.argv[2] || 'http://127.0.0.1:8804';
const extra = process.argv[3] ? '&' + process.argv[3].replace(/^[?&]/, '') : '';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const swArgs = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox', '--window-size=1280,800'];
let browser;
try { const puppeteer = req('puppeteer'); browser = await puppeteer.launch({ headless: 'new', protocolTimeout: 600000, args: swArgs }); }
catch (e) { const chromium = req('@sparticuz/chromium'); const pc = req('puppeteer-core');
  browser = await pc.launch({ args: [...chromium.args, '--use-gl=angle', ...swArgs], executablePath: await chromium.executablePath(), headless: true, protocolTimeout: 600000 }); }
const p = await browser.newPage(); const errs = [];
p.on('pageerror', e => errs.push(e.message));
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await p.evaluateOnNewDocument(() => {
  try { localStorage.clear(); } catch (e) {}
  const S = window.__dc = { on: false, calls: 0, tris: 0 };
  const tri = (mode, n) => (mode === 4 ? n / 3 : mode === 5 || mode === 6 ? Math.max(0, n - 2) : 0);
  for (const C of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) { if (!C) continue; const P = C.prototype;
    for (const [fn, ci, ii] of [['drawElements', 1, -1], ['drawArrays', 2, -1], ['drawElementsInstanced', 1, 4], ['drawArraysInstanced', 2, 3], ['drawRangeElements', 3, -1]]) {
      const o = P[fn]; if (!o) continue;
      P[fn] = function (...a) { if (S.on) { S.calls++; S.tris += tri(a[0], a[ci]) * (ii >= 0 ? a[ii] : 1); } return o.apply(this, a); }; } }
  window.__dcFrame = () => new Promise(res => requestAnimationFrame(() => { S.calls = 0; S.tris = 0; S.on = true; requestAnimationFrame(() => { S.on = false; res({ calls: S.calls, tris: Math.round(S.tris) }); }); }));
});
await p.goto(`${base}/world.html?debug&warp&stats&animlog${extra}`, { waitUntil: 'load', timeout: 180000 });
await p.waitForFunction(() => window.__world && document.querySelector('.tw canvas'), { timeout: 180000 });
await p.waitForFunction(() => { const w = document.querySelector('.tw'); return w && w.dataset.baked; }, { timeout: 120000 }).catch(() => {});
await sleep(4000);
const views = [];
const take = async (view, kind) => {
  await sleep(1500);
  const txt = await p.evaluate(() => { const s = document.querySelector('.tw-stats'); return s ? s.textContent.replace(/\s+/g, ' ').trim() : ''; });
  const raw = await p.evaluate(() => window.__dcFrame());
  const m = /calls\s+(\d+)/.exec(txt), t = /tris\s+([\d.]+)(k?)/.exec(txt);
  views.push({ view, kind, stats_calls: m ? +m[1] : null, stats_tris: t ? Math.round(+t[1] * (t[2] ? 1000 : 1)) : null, gl_calls: raw.calls, gl_tris: raw.tris, stats: txt });
};
const ids = await p.evaluate(() => __world.isles.map(g => g.userData.def.id));
for (let i = 0; i < Math.min(4, ids.length); i++) { await p.evaluate(i => __world.go(i), i); await sleep(9000); await take(`walk-${ids[i]}`, 'walk'); }
await p.evaluate(() => __world.go(0)); await sleep(8000); await p.keyboard.press('m'); await sleep(6000); await take('map', 'map');
console.log(JSON.stringify({ base, query: extra.slice(1), views, errors: errs }));
await browser.close();
