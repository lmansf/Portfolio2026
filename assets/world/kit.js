// Shared pieces for the "tiny world" samples: the story stops, the HTML shell
// (card, stop list, Back/Next), and stylized props modeled in code.
// Every prop is built from primitives with flat shading, so the world reads
// as hand-made, needs no model files, and stays light on a phone.
import * as THREE from './vendor/three.module.min.js';
import { mergeGeometries } from './vendor/jsm/BufferGeometryUtils.js';
export { THREE };
export { buildOwl } from './owl.js';

export const reduce = matchMedia('(prefers-reduced-motion: reduce)');

// The story, in order. Paid work and personal projects are labeled as such;
// no lengths of experience are stated.
export const STOPS = [
  { id: 'home', label: 'Start', kicker: 'Hello', title: 'Logan Mansfield',
    body: 'IT analyst moving into data analytics. This little world is the path so far, from esports data to zoo tickets to pipelines. Pick a place, or press Next.',
    links: ['Résumé PDF', 'Email me', 'GitHub'] },
  { id: 'esports', label: 'Excel Esports', kicker: 'Paid work · Aug 2019 to Jul 2022', title: 'Data Analyst, Excel Esports',
    body: 'Designed a data-driven talent-scouting system in Excel and Python. The academy roster it built became the most dominant in the organization’s history by league performance.',
    tags: ['Excel', 'Python', 'SQL'], links: ['Résumé PDF'] },
  { id: 'guest', label: 'Guest engagement', kicker: 'Paid work · Nov 2022 to Nov 2024', title: 'Guest Engagement, ZooTampa',
    body: 'Started as a Guide, then Coordinator. Overhauled the department’s reporting system, saving about four coordinator hours a week, and wrote weekly operational reports for leadership.',
    tags: ['Reporting', 'Excel'], links: ['Résumé PDF'] },
  { id: 'pos', label: 'Tickets and POS', kicker: 'Paid work · Nov 2024 to now', title: 'IT Point of Sale Systems Analyst',
    body: 'Responsible for the Gateway Galaxy 8 ticketing platform and eGalaxy webstores behind ZooTampa’s admissions revenue, two POS platforms and about 90 terminals. Built nine premium animal-experience products, all still on sale.',
    tags: ['Galaxy 8', 'eGalaxy', 'PAR Pixel', 'Power BI', 'SQL'], links: ['Résumé PDF'] },
  { id: 'fraud', label: 'Fraud pipeline', kicker: 'Personal project · Oct 14 to Nov 23, 2026', title: 'Fraud Detection Pipeline',
    body: 'Scored every simulated webstore checkout as it landed in Supabase. In its first 24 hours live, the new model caught 110 of 111 fraudulent orders; the old rules caught 52. Retired, final numbers kept. Its crystal is grown from its 23 days of data.',
    tags: ['Databricks', 'Python', 'Airflow', 'SQL'], links: ['Final numbers', 'GitHub'] },
  { id: 'forecast', label: 'Forecasting', kicker: 'Personal project · 2026', title: 'Attendance Forecasting',
    body: 'Daily theme-park attendance forecast with XGBoost from weather, calendar and flight-volume features, checked with rolling-origin cross-validation and the last 30 operating days held out.',
    tags: ['Python', 'XGBoost', 'scikit-learn'], links: ['GitHub'] },
  { id: 'quack', label: 'Quack Query', kicker: 'Personal project · 2026', title: 'Quack Query',
    body: 'Ask a data file questions in plain English. An LLM writes one read-only SQL query and DuckDB runs it in your browser.',
    tags: ['DuckDB-Wasm', 'SQL', 'LLM APIs'], links: ['Open the live app', 'GitHub'] },
  { id: 'mail', label: 'Get in touch', kicker: 'Credentials and contact', title: 'Say hello',
    body: 'Microsoft Certified: Power BI Data Analyst Associate (PL-300), a LearnSQL SQL certificate, and Microsoft Fabric in a Day. I’m in Tampa, FL.',
    tags: ['PL-300', 'SQL certificate', 'Fabric in a Day'], links: ['Email me', 'LinkedIn', 'Résumé PDF'] },
];

// The fraud pipeline's 23 days with checkouts: [checkouts, fraud, caught by rules].
export const DAYS = [[732,38,17],[3217,195,104],[3050,190,98],[2941,166,95],[2860,161,80],[2899,170,88],[2755,158,79],[2911,177,96],[2687,150,77],[2650,159,86],[2780,163,83],[2577,143,70],[2410,139,73],[2498,151,81],[2302,128,64],[2380,140,72],[2156,127,61],[2240,131,69],[2091,122,62],[2019,116,57],[2120,125,66],[1890,108,55],[1641,93,47]];

// ── HTML shell ───────────────────────────────────────────────────────
export function shell(viewId, hint) {
  return `
<div class="tw" data-world="${viewId}">
  <canvas aria-hidden="true"></canvas>
  <header class="tw-top">
    <a class="tw-id" href="#${viewId}"><b>Logan Mansfield</b><span>IT analyst moving into data analytics</span></a>
    <nav><a href="#${viewId}">Résumé</a><a href="#${viewId}">GitHub</a></nav>
  </header>
  <article class="tw-card" aria-live="polite"></article>
  <nav class="tw-stops" aria-label="Places in this world">
    <button class="tw-arrow" type="button" data-step="-1" aria-label="Back">‹</button>
    <ol></ol>
    <button class="tw-arrow" type="button" data-step="1" aria-label="Next">›</button>
  </nav>
  <p class="tw-hint">${hint}</p>
  <p class="tw-toast" role="status"></p>
</div>`;
}

// Wires the card, the stop list, Back/Next and the arrow keys. go(i) is the
// world's own function that moves the camera or owl; it calls back show(i).
export function ui(root, viewId, go) {
  const card = root.querySelector('.tw-card'), list = root.querySelector('.tw-stops ol');
  STOPS.forEach((s, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<button type="button"><i>${i}</i>${s.label}</button>`;
    li.firstChild.addEventListener('click', () => go(i));
    list.append(li);
  });
  let cur = -1;
  for (const b of root.querySelectorAll('.tw-arrow')) b.addEventListener('click', () => go((cur + +b.dataset.step + STOPS.length) % STOPS.length));
  addEventListener('keydown', e => {
    if (e.target.closest('input,textarea,[contenteditable]')) return;
    if (e.key === 'n' || e.key === 'N' || e.key === ']') go((cur + 1) % STOPS.length);
    if (e.key === 'p' || e.key === 'P' || e.key === '[') go((cur - 1 + STOPS.length) % STOPS.length);
  });
  function show(i) {
    if (i === cur) return; cur = i;
    const s = STOPS[i];
    card.innerHTML = `<small>${s.kicker}</small><h2>${s.title}</h2><p>${s.body}</p>
      ${s.tags ? `<div class="tw-tags">${s.tags.map(t => `<span>${t}</span>`).join('')}</div>` : ''}
      <div class="tw-links">${s.links.map(l => `<a href="#${viewId}">${l}</a>`).join('')}</div>`;
    list.querySelectorAll('button').forEach((b, j) => b.toggleAttribute('aria-current', j === i));
    const cb = list.children[i]; if (cb) cb.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce.matches ? 'auto' : 'smooth' });
    if (window.gsap && !reduce.matches) window.gsap.fromTo(card, { y: 16, opacity: 0, scale: .98 }, { y: 0, opacity: 1, scale: 1, duration: .5, ease: 'power3.out' });
  }
  const toast = root.querySelector('.tw-toast'); let tt = 0;
  function say(msg) { toast.textContent = msg; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 4200); }
  return { show, say, get cur() { return cur; } };
}

export function renderer(canvas, { shadows = true } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 700 ? 1.5 : 1.75));
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  if (shadows) { r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; }
  return r;
}

// ── Materials ──
const cache = new Map();
export function M(color, o = {}) {
  const k = color + JSON.stringify(o);
  if (!cache.has(k)) cache.set(k, new THREE.MeshStandardMaterial({ color, roughness: .85, flatShading: true, ...o }));
  return cache.get(k);
}
export const C = { grass: '#86c06c', grass2: '#6aa95a', leaf: '#4f9a5b', leaf2: '#7cc36e', pine: '#3d7f5a', bark: '#8a5a3b', rock: '#b9b2a6', rock2: '#9d958a',
  sand: '#ecd9a8', path: '#e3cfa0', water: '#56c2d8', white: '#f7f4ec', coral: '#ff7a59', roof: '#e8604a', teal: '#1d8f86', ink: '#26303a',
  gold: '#f2b33d', pink: '#ff8fb1', lime: '#c8f169', sky: '#9fd8ea', screen: '#173042' };

function mesh(geo, mat, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; }
export { mesh };
let seed = 11; export function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }

// ── Props ────────────────────────────────────────────────────────────
export function tree(kind = 'round', s = 1) {
  const g = new THREE.Group();
  g.userData.sway = rnd() * 6; g.userData.live = true;
  const h = (.9 + rnd() * .5) * s;
  g.add(mesh(new THREE.CylinderGeometry(.07 * s, .12 * s, h, 7), M(C.bark), 0, h / 2, 0));
  if (kind === 'pine') {
    for (let i = 0; i < 3; i++) g.add(mesh(new THREE.ConeGeometry((.55 - i * .14) * s, .7 * s, 8), M(C.pine), 0, h * .7 + i * .38 * s, 0));
  } else {
    const n = 3 + (rnd() * 3 | 0);
    for (let i = 0; i < n; i++) {
      const r = (.32 + rnd() * .22) * s, b = mesh(new THREE.IcosahedronGeometry(r, 1), M(rnd() < .5 ? C.leaf : C.leaf2));
      b.position.set((rnd() - .5) * .5 * s, h + (rnd() * .4) * s, (rnd() - .5) * .5 * s); g.add(b);
    }
  }
  return g;
}
export function rock(s = 1) { const r = mesh(new THREE.DodecahedronGeometry(.22 * s, 0), M(rnd() < .5 ? C.rock : C.rock2)); r.scale.set(1 + rnd() * .5, .6 + rnd() * .3, 1 + rnd() * .3); r.rotation.y = rnd() * 6; r.position.y = .05 * s; return r; }
export function bush(s = 1) { const g = new THREE.Group(); for (let i = 0; i < 3; i++) g.add(mesh(new THREE.IcosahedronGeometry((.16 + rnd() * .08) * s, 0), M(C.leaf2), (rnd() - .5) * .3 * s, .12 * s, (rnd() - .5) * .3 * s)); return g; }
export function lamp() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(.025, .035, .9, 6), M(C.ink), 0, .45, 0));
  g.add(mesh(new THREE.SphereGeometry(.08, 10, 8), M('#fff3c4', { emissive: '#ffd27a', emissiveIntensity: .8, flatShading: false }), 0, .95, 0));
  return g;
}
export function fence(n = 5) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) g.add(mesh(new THREE.BoxGeometry(.05, .28, .05), M(C.white), i * .22, .14, 0));
  g.add(mesh(new THREE.BoxGeometry((n - 1) * .22 + .06, .04, .03), M(C.white), (n - 1) * .11, .2, 0));
  return g;
}
export function sign(text, color = C.teal) {
  const g = new THREE.Group();
  const c = document.createElement('canvas'); c.width = 256; c.height = 96;
  const x = c.getContext('2d'); x.fillStyle = color; x.fillRect(0, 0, 256, 96); x.fillStyle = '#fff';
  x.font = '600 34px "Schibsted Grotesk", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 128, 50);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  g.add(mesh(new THREE.BoxGeometry(.04, .55, .04), M(C.bark), -.28, .27, 0), mesh(new THREE.BoxGeometry(.04, .55, .04), M(C.bark), .28, .27, 0));
  const board = mesh(new THREE.BoxGeometry(.72, .27, .04), [M(color), M(color), M(color), M(color), new THREE.MeshStandardMaterial({ map: t, roughness: .7 }), M(color)], 0, .52, 0);
  g.add(board);
  return g;
}
function screenTex(bars, bg = '#132733', fg = '#7fe0c8') {
  const c = document.createElement('canvas'); c.width = 128; c.height = 80; const x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, 128, 80);
  bars.forEach((v, i) => { x.fillStyle = i === bars.length - 1 ? '#ff7a59' : fg; x.fillRect(10 + i * 16, 70 - v * 56, 10, v * 56); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function screen(w, h, bars) {
  const t = screenTex(bars);
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .7, roughness: .4 }));
}

// Excel Esports: a small stage with two monitors, chairs and a trophy.
export function arena() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(.95, 1, .12, 8), M('#3b4a6b'), 0, .06, 0));
  for (const s of [-1, 1]) {
    const desk = new THREE.Group(); desk.position.set(s * .38, .12, .05);
    desk.add(mesh(new THREE.BoxGeometry(.5, .04, .26), M(C.white), 0, .32, 0));
    desk.add(mesh(new THREE.BoxGeometry(.04, .32, .22), M(C.ink), -.22, .16, 0), mesh(new THREE.BoxGeometry(.04, .32, .22), M(C.ink), .22, .16, 0));
    desk.add(mesh(new THREE.BoxGeometry(.42, .26, .03), M(C.ink), 0, .52, -.08));
    const sc = screen(.38, .22, [.3, .5, .45, .7, .9]); sc.position.set(0, .52, -.062); desk.add(sc); g.userData.screens = (g.userData.screens || []).concat(sc);
    const chair = new THREE.Group(); chair.position.set(0, 0, .3);
    chair.add(mesh(new THREE.BoxGeometry(.22, .05, .2), M(C.coral), 0, .22, 0), mesh(new THREE.BoxGeometry(.22, .3, .05), M(C.coral), 0, .38, .09), mesh(new THREE.CylinderGeometry(.02, .02, .2, 6), M(C.ink), 0, .1, 0));
    desk.add(chair); g.add(desk);
  }
  const cupGeo = mergeGeometries([
    new THREE.CylinderGeometry(.04, .09, .05, 16).translate(0, .025, 0),
    new THREE.CylinderGeometry(.03, .04, .09, 16, 1, true).translate(0, .095, 0),
    new THREE.CylinderGeometry(.11, .03, .06, 16, 1, true).translate(0, .17, 0),
    new THREE.CylinderGeometry(.12, .11, .12, 16).translate(0, .26, 0),
  ]);
  const cup = mesh(cupGeo, M(C.gold, { metalness: .6, roughness: .3 }), 0, .12, -.55);
  g.add(cup);
  g.add(mesh(new THREE.BoxGeometry(1.7, .5, .04), M('#1e2b44'), 0, .4, -.85));
  return g;
}

// A flamingo, for the Tampa zoo years.
export function flamingo() {
  const g = new THREE.Group(), pink = M(C.pink);
  const body = mesh(new THREE.SphereGeometry(.16, 12, 10), pink, 0, .5, 0); body.scale.set(1.35, .85, .9); g.add(body);
  const neck = new THREE.CatmullRomCurve3([[.16, .52, 0], [.24, .7, 0], [.14, .82, 0], [.2, .95, 0]].map(p => new THREE.Vector3(...p)));
  g.add(mesh(new THREE.TubeGeometry(neck, 16, .025, 6), pink));
  g.add(mesh(new THREE.SphereGeometry(.05, 10, 8), pink, .22, .97, 0));
  const beak = mesh(new THREE.ConeGeometry(.025, .09, 6), M(C.ink), .27, .94, 0); beak.rotation.z = -2.2; g.add(beak);
  g.add(mesh(new THREE.CylinderGeometry(.012, .012, .42, 5), M('#e86c8d'), -.02, .21, .04));
  const up = mesh(new THREE.CylinderGeometry(.012, .012, .2, 5), M('#e86c8d'), -.06, .33, -.04); up.rotation.z = 1; g.add(up);
  return g;
}
export function pond(r = .7) {
  const g = new THREE.Group();
  const water = mesh(new THREE.CylinderGeometry(r, r, .04, 24), M(C.water, { roughness: .2, flatShading: false }), 0, .02, 0); g.add(water);
  for (let a = 0; a < 6.28; a += .55) { const k = rock(.7); k.position.set(Math.cos(a) * r, .03, Math.sin(a) * r); g.add(k); }
  g.userData.water = water; return g;
}

// ZooTampa admissions: an entry arch, a ticket booth, a POS kiosk, turnstiles.
export function gate() {
  const g = new THREE.Group();
  for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(.16, .9, .16), M(C.white), s * .55, .45, 0));
  const arch = mesh(new THREE.TorusGeometry(.55, .07, 6, 16, Math.PI), M(C.teal), 0, .9, 0); g.add(arch);
  const sg = sign('ZOO', C.coral); sg.position.set(0, .86, .02); sg.scale.setScalar(.7); sg.children[0].visible = sg.children[1].visible = false; g.add(sg);
  const booth = new THREE.Group(); booth.position.set(-.95, 0, .15);
  booth.add(mesh(new THREE.BoxGeometry(.42, .5, .36), M(C.white), 0, .25, 0));
  const roof = mesh(new THREE.ConeGeometry(.36, .22, 4), M(C.roof), 0, .61, 0); roof.rotation.y = Math.PI / 4; booth.add(roof);
  booth.add(mesh(new THREE.BoxGeometry(.3, .16, .02), M('#9fe0ef', { roughness: .2 }), 0, .32, .185));
  g.add(booth);
  const kiosk = new THREE.Group(); kiosk.position.set(.95, 0, .2);
  kiosk.add(mesh(new THREE.BoxGeometry(.1, .45, .1), M(C.ink), 0, .22, 0));
  const head = mesh(new THREE.BoxGeometry(.28, .2, .05), M(C.ink), 0, .5, 0); head.rotation.x = -.35; kiosk.add(head);
  const sc = screen(.24, .15, [.4, .6, .5, .8]); sc.position.set(0, .51, .03); sc.rotation.x = -.35; kiosk.add(sc);
  g.add(kiosk);
  const spinners = [];
  for (const x of [-.2, .2]) {
    const t = new THREE.Group(); t.position.set(x, 0, .1);
    t.add(mesh(new THREE.CylinderGeometry(.04, .05, .35, 8), M('#c9cfd6', { metalness: .5, roughness: .4 }), 0, .17, 0));
    const arms = new THREE.Group(); arms.position.y = .3;
    for (let k = 0; k < 3; k++) { const a = mesh(new THREE.CylinderGeometry(.012, .012, .22, 6), M('#c9cfd6', { metalness: .5, roughness: .4 }), 0, 0, 0); a.rotation.z = Math.PI / 2; a.position.x = .1; const p = new THREE.Group(); p.rotation.y = k * 2.09; p.add(a); arms.add(p); }
    t.add(arms); spinners.push(arms); g.add(t);
  }
  g.userData.spinners = spinners; spinners.forEach(a => { a.userData.live = true; });
  return g;
}

// The fraud pipeline's crystal, grown from its 23 real days: one prism a day
// on the golden angle; height is checkouts, girth is fraud, a lime tip means
// the rules caught more than half that day's fraud.
export function crystal() {
  const g = new THREE.Group();
  const ice = new THREE.MeshPhysicalMaterial({ color: '#e9f3ff', roughness: .06, transmission: .6, thickness: .5, ior: 1.31, clearcoat: 1, flatShading: true, attenuationColor: new THREE.Color('#8fd3e8'), attenuationDistance: 1.1 });
  const max = Math.max(...DAYS.map(d => d[0]));
  DAYS.forEach(([n, f, c], i) => {
    const h = .2 + (n / max) * .95, w = .05 + (f / 200) * .05, a = i * 2.39996, r = .04 + Math.sqrt(i / DAYS.length) * .38;
    const p = new THREE.Group(); p.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); p.rotation.set(Math.sin(a) * r * 1.1, 0, -Math.cos(a) * r * 1.1);
    const prism = mesh(new THREE.CylinderGeometry(w, w * 1.1, h, 6), ice, 0, h / 2, 0);
    const col = c / f > .5 ? C.lime : C.coral, tip = mesh(new THREE.ConeGeometry(w, w * 2.2, 6), M(col, { emissive: col, emissiveIntensity: .35 }), 0, h + w * 1.1, 0);
    p.add(prism, tip); g.add(p);
  });
  g.add(mesh(new THREE.CylinderGeometry(.5, .58, .08, 12), M(C.rock2), 0, 0, 0));
  return g;
}
// The data plant around the crystal: tanks, pipes and a conveyor of checkouts.
export function plant() {
  const g = new THREE.Group();
  const cr = crystal(); g.add(cr);
  for (const [x, z, h] of [[-.85, -.3, .6], [-.7, .35, .45]]) {
    g.add(mesh(new THREE.CylinderGeometry(.17, .17, h, 12), M(C.white), x, h / 2, z), mesh(new THREE.SphereGeometry(.17, 12, 6, 0, 6.3, 0, 1.6), M(C.white), x, h, z));
    g.add(mesh(new THREE.TorusGeometry(.175, .02, 6, 16), M(C.teal), x, h * .6, z)).children;
  }
  const pipe = new THREE.CatmullRomCurve3([[-.85, .5, -.3], [-.5, .55, -.3], [-.35, .25, -.1], [-.3, .08, .05]].map(p => new THREE.Vector3(...p)));
  g.add(mesh(new THREE.TubeGeometry(pipe, 20, .04, 6), M(C.teal)));
  const belt = mesh(new THREE.BoxGeometry(1.3, .06, .2), M(C.ink), .25, .12, .62); belt.rotation.y = -.15; g.add(belt);
  const boxes = [];
  for (let i = 0; i < 6; i++) { const b = mesh(new THREE.BoxGeometry(.08, .08, .08), M(i % 4 === 3 ? C.coral : C.white), 0, .19, .62); g.add(b); boxes.push(b); }
  g.userData.boxes = boxes; g.userData.crystal = cr; cr.userData.live = true; boxes.forEach(b => { b.userData.live = true; });
  return g;
}

// Forecasting: a weather vane, a cloud and bars with a fitted line.
export function forecast() {
  const g = new THREE.Group();
  const hs = [.35, .55, .45, .7, .85, .75, .95];
  hs.forEach((h, i) => g.add(mesh(new THREE.BoxGeometry(.11, h, .11), M(i > 4 ? C.lime : C.white), -.4 + i * .13, h / 2, 0)));
  g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hs.map((h, i) => new THREE.Vector3(-.4 + i * .13, h + .1, .0))), 30, .018, 6), M(C.coral)));
  const vane = new THREE.Group(); vane.position.set(.65, 0, .1);
  vane.add(mesh(new THREE.CylinderGeometry(.02, .025, .9, 6), M(C.ink), 0, .45, 0));
  const arrow = new THREE.Group(); arrow.position.y = .9;
  const head = mesh(new THREE.ConeGeometry(.04, .1, 4), M(C.coral), .22, 0, 0); head.rotation.z = -Math.PI / 2; arrow.add(mesh(new THREE.BoxGeometry(.4, .02, .02), M(C.ink)), head);
  vane.add(arrow); g.add(vane); g.userData.vane = arrow; arrow.userData.live = true;
  const cloud = new THREE.Group(); cloud.position.set(-.2, 1.35, -.1);
  [[0, 0, .18], [.17, -.03, .14], [-.17, -.04, .13], [.06, .1, .13]].forEach(([x, y, r]) => cloud.add(mesh(new THREE.IcosahedronGeometry(r, 1), M('#ffffff'), x, y, 0)));
  g.add(cloud); g.userData.cloud = cloud; cloud.userData.live = true;
  return g;
}

// Quack Query: a rubber duck afloat on a pond.
export function duck(s = 1) {
  const g = new THREE.Group(), y = M('#ffd23f', { roughness: .35, flatShading: false });
  const body = mesh(new THREE.SphereGeometry(.2 * s, 24, 16), y, 0, .14 * s, 0); body.scale.set(1.25, .8, 1); g.add(body);
  g.add(mesh(new THREE.SphereGeometry(.13 * s, 24, 16), y, .15 * s, .36 * s, 0));
  const beak = mesh(new THREE.SphereGeometry(.07 * s, 16, 8), M('#ff7a1c', { flatShading: false }), .28 * s, .34 * s, 0); beak.scale.set(1.1, .38, .9); g.add(beak);
  for (const z of [-1, 1]) g.add(mesh(new THREE.SphereGeometry(.018 * s, 8, 6), M(C.ink, { flatShading: false }), .24 * s, .41 * s, z * .065 * s));
  return g;
}
export function duckPond() {
  const g = pond(.75); const d = duck(1.3); d.position.set(0, .04, 0); g.add(d); g.userData.duck = d; d.userData.live = true;
  const bubble = mesh(new THREE.BoxGeometry(.5, .2, .03), M(C.white), .55, .85, -.2); g.add(bubble);
  const q = sign('SELECT', C.ink); q.scale.setScalar(.65); q.position.set(.55, .5, -.2); q.children[0].visible = q.children[1].visible = false; g.add(q);
  g.remove(bubble);
  return g;
}

// Contact: a post box with a flag.
export function postbox() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(.03, .04, .55, 6), M(C.bark), 0, .27, 0));
  const box = mesh(new THREE.CylinderGeometry(.13, .13, .32, 12, 1, false, 0, Math.PI), M(C.coral), 0, .62, 0); box.rotation.set(0, 0, Math.PI / 2); box.scale.set(1, 1, 1); g.add(box);
  g.add(mesh(new THREE.BoxGeometry(.32, .14, .26), M(C.coral), 0, .55, 0));
  const flag = new THREE.Group(); flag.position.set(.17, .55, .06);
  flag.add(mesh(new THREE.BoxGeometry(.02, .2, .02), M(C.ink), 0, .1, 0), mesh(new THREE.BoxGeometry(.02, .07, .1), M(C.gold), 0, .17, .05));
  g.add(flag); g.userData.flag = flag; flag.userData.live = true;
  return g;
}

// The owl's home tree, with a nest box (the site's Easter egg lives in one).
export function homeTree() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(.18, .3, 1.5, 9), M(C.bark), 0, .75, 0));
  for (const [x, y, z, r] of [[0, 1.75, 0, .62], [.42, 1.55, .1, .42], [-.4, 1.6, -.1, .45], [.05, 2.1, -.1, .45], [-.1, 1.5, .38, .38]]) g.add(mesh(new THREE.IcosahedronGeometry(r, 1), M(rnd() < .5 ? C.leaf : C.leaf2), x, y, z));
  g.add(mesh(new THREE.CircleGeometry(.09, 12), M('#2a1a10'), 0, .95, .2));
  const nb = new THREE.Group(); nb.position.set(.24, .65, .12); nb.rotation.y = .9;
  nb.add(mesh(new THREE.BoxGeometry(.16, .18, .14), M('#c98d5a'), 0, 0, 0));
  const r1 = mesh(new THREE.BoxGeometry(.13, .02, .18), M(C.roof), -.05, .12, 0); r1.rotation.z = .6; const r2 = mesh(new THREE.BoxGeometry(.13, .02, .18), M(C.roof), .05, .12, 0); r2.rotation.z = -.6; nb.add(r1, r2);
  nb.add(mesh(new THREE.CircleGeometry(.03, 10), M('#2a1a10'), 0, .02, .071));
  nb.userData.egg = true; g.add(nb); g.userData.nest = nb;
  return g;
}

export const BUILD = { home: homeTree, esports: arena, guest: () => { const g = pond(.6); for (let i = 0; i < 3; i++) { const f = flamingo(); f.position.set(-.3 + i * .28, .02, (i % 2) * .2 - .1); f.rotation.y = rnd() * 6; f.scale.setScalar(.85); g.add(f); } const sg = sign('Guest', C.teal); sg.position.set(.75, 0, .2); sg.scale.setScalar(.7); g.add(sg); return g; },
  pos: gate, fraud: plant, forecast, quack: duckPond, mail: postbox };

// Animate whatever moving parts a stop's prop has.
export function tick(g, t) {
  const u = g.userData;
  if (u.spinners) u.spinners.forEach((s, i) => { s.rotation.y = t * (1.2 + i * .3); });
  if (u.boxes) u.boxes.forEach((b, i) => { const k = (t * .25 + i / 6) % 1; b.position.x = -.4 + k * 1.3; b.position.y = .19 + (b.material.color.getHex() === 0xff7a59 && k > .7 ? (k - .7) * 1.2 : 0); });
  if (u.crystal) u.crystal.rotation.y = t * .15;
  if (u.vane) u.vane.rotation.y = Math.sin(t * .5) * 1.2;
  if (u.cloud) u.cloud.position.x = -.2 + Math.sin(t * .4) * .2;
  if (u.duck) { u.duck.position.y = .04 + Math.sin(t * 2) * .015; u.duck.rotation.y = Math.sin(t * .3) * .8; }
  if (u.flag) u.flag.rotation.z = Math.sin(t * 1.5) * .1;
  for (const c of g.children) if (c.userData && (c.userData.spinners || c.userData.boxes || c.userData.duck || c.userData.vane)) tick(c, t);
}
