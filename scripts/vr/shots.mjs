// Pictures of the VR walk from standing height, drawn by its real code without a browser.
//   VR_TOOLS=... xvfb-run -a node scripts/vr/shots.mjs OUT_DIR [project-id ...]
import fs from 'fs'; import path from 'path'; import { setup, url } from './page-env.mjs';
const { state } = setup({ url: 'https://site.test/vr', html: '<canvas id="c" width="1280" height="800"></canvas>' });
const { start } = await import(url('assets/world/vr/vr.js')); const A = await start({ canvas: document.getElementById('c') }); A.renderer.setAnimationLoop(null);
const out = process.argv[2] || '.', at = process.argv.includes('--at'), want = process.argv.slice(3).filter(a => a[0] !== '-'), gl = state.gls[0]; fs.mkdirSync(out, { recursive: true });
const snap = n => { for (let i = 0; i < 90; i++) A.step(1 / 30); A.renderer.info.reset(); A.loop(performance.now()); fs.writeFileSync(path.join(out, n + '.png'), gl.snapshot()); console.log(n, A.S.draws, 'draws', Math.round(A.S.tris), 'tris'); };
snap('start'); const names = want[0] === 'all' ? A.stops.map(s => s.id) : want.length ? want : A.list.map(d => d.projects[0].id);
for (const id of names) { const s = A.stops.find(q => q.id === id), back = 3; A.place(s.p.x + Math.sin(s.look) * back, s.p.z + Math.cos(s.look) * back, s.look); snap(id); if (at) { A.place(s.p.x, s.p.z, s.look); snap(id + '-at'); } }
process.exit(0);
