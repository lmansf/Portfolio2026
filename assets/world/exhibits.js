// Project doorways (Animation & Gameplay team). Every project on the site has a
// place in the world you can walk up to: a glowing ring on the ground with a
// soft beam of light and a floating orb above it, plus a name tag. Walk into
// the ring and a prompt appears ("Open Owl Park", E or tap); open it and a
// panel shows what the project is, with its links. Tap a ring or its name tag
// from anywhere on the island and the owl walks there and opens it.
//
// Where each project sits is data (EXHIBITS below, island-local x/z), so the
// Level & Experience Designer can move them in one place. Copy follows the
// site's rules and the projects page; keep it in step with projects.html.
import * as THREE from './vendor/three.module.min.js';
import { mountNightLedger } from './night-ledger.js';

export const EXHIBITS = [
  // Data work (hub): the featured three at Characters & Props' CITY_META spots in
  // front of their towers, Member Segmentation at the kiosk ('more'), the rest
  // along the plaza's open south side (agreed on needs.md, QA-24).
  { id: 'fraud', isle: 'data', at: [.35, -.25], title: 'Fraud Detection Pipeline', tag: 'Retired',
    text: 'Ran Oct 14 to Nov 23, 2026, now retired. Its real-time model scored every simulated webstore checkout as it landed in Supabase and caught 110 of 111 fraudulent orders in its first 24 hours live, Nov 14 to 15. The big screen on the tower plays its data.',
    links: [['Final numbers', '/live'], ['Project details', '/projects#fraud'], ['GitHub', 'https://github.com/lmansf/fraud-detection-pipeline']] },
  { id: 'attendance', isle: 'data', at: [1.45, -.05], title: 'Attendance Forecasting', tag: '2026',
    text: 'Daily theme-park attendance forecast with XGBoost from weather, calendar, and flight-volume features, validated with rolling-origin cross-validation and the last 30 operating days held out.',
    links: [['GitHub', 'https://github.com/lmansf/Attendance-Projections'], ['Project details', '/projects#attendance']] },
  { id: 'rfm', isle: 'data', at: [-.95, 1.7], title: 'Member Segmentation (RFM)', tag: '',
    text: 'Recency, frequency, and monetary segmentation of membership data, modeled in SQL and reported in Power BI, to turn one big member list into groups a marketing team can act on differently.',
    links: [['Open the dashboard', 'https://member-segmentation-analysis.vercel.app'], ['GitHub', 'https://github.com/lmansf/Member-Segmentation-Analysis']] },
  { id: 'usl', isle: 'data', at: [1.95, 1.4], title: 'USL Attendance Forecasting', tag: '',
    text: 'An XGBoost demand model on nine seasons of USL Championship matches, on a staged DuckDB warehouse (raw, staging, marts).',
    links: [['GitHub', 'https://github.com/lmansf/USL-ticketing-and-stadium-revenue-forecasting'], ['Project details', '/projects#usl']] },
  { id: 'nowcast', isle: 'data', at: [-2.3, -.45], title: 'Attendance Nowcast', tag: '',
    text: 'A Kalman-filter nowcast of daily theme-park attendance: predict from yesterday’s state, then correct with today’s partial signals, weighting each by its uncertainty.',
    links: [['GitHub', 'https://github.com/lmansf/Attendance-Nowcast'], ['Project details', '/projects#nowcast']] },
  { id: 'roll-call', isle: 'data', at: [1.35, -1.75], title: 'Roll Call', tag: '',
    text: 'A daily manatee-count pipeline for Blue Spring State Park, built around its data-quality layer: freshness, volume, distribution, and cross-source checks that quarantine suspect observations.',
    links: [['GitHub', 'https://github.com/lmansf/Manatee-Role-Call'], ['Project details', '/projects#roll-call']] },
  { id: 'owl-park-pipeline', isle: 'data', at: [-1.0, -2.05], title: 'Owl Park Data Architecture', tag: 'Archived',
    text: 'The first Owl Park: a simulated ticket-sales ecosystem where agents role-played customers, Supabase stored the orders, Microsoft Fabric modeled them medallion-style, and Power BI turned them into dashboards.',
    links: [['Architecture diagram', '/owl-park'], ['Project details', '/projects#owl-park-pipeline']] },
  // AI & agents: multi-agent developer harnesses, hands-on learning repos, and local AI tools.
  { id: 'software-factory', isle: 'ai', at: [-.85, -.62], title: 'Software Factory', tag: 'Agents',
    text: 'Multi-agent harnesses and spec-driven tooling for shipping software with AI crews: agent-first CLIs, parallel strike cells, and rubric-gated studios like the one that built these islands.',
    links: [['Firstmate', 'https://github.com/lmansf/firstmate'], ['OpenSpec', 'https://github.com/lmansf/OpenSpec'], ['gh-axi', 'https://github.com/lmansf/gh-axi'], ['Multi-Agent Playground', 'https://github.com/lmansf/multi-agent-playground']] },
  { id: 'learning-labs', isle: 'ai', at: [.85, -.62], title: 'Educational Material', tag: 'Learning-X',
    text: 'Hands-on learning repositories built to explore and teach engineering fundamentals: Reinforcement Learning, PyTorch, Dagster, dbt, Docker with Kafka, Assembly optimization, Git, Excel, and realtime chat.',
    links: [['All learning-* repos', 'https://github.com/lmansf?tab=repositories&q=learning'], ['Reinforcement Learning', 'https://github.com/lmansf/Learning-ReinforcementLearning'], ['PyTorch', 'https://github.com/lmansf/Learning-Pytorch'], ['Dagster', 'https://github.com/lmansf/learning-dagster'], ['Docker + Kafka', 'https://github.com/lmansf/learning-docker'], ['Assembly Lab', 'https://github.com/lmansf/learning-assembly']] },
  { id: 'quack-query', isle: 'ai', at: [-.92, .62], title: 'Quack Query', tag: 'Live',
    text: 'Ask a data file questions in plain English: an LLM writes one read-only SQL query and DuckDB runs it in your browser.',
    links: [['Open the app', 'https://quack-query.vercel.app'], ['GitHub', 'https://github.com/lmansf/Quack-Query']] },
  { id: 'lighthouse', isle: 'ai', at: [.92, .62], title: 'Lighthouse', tag: 'v0.15',
    text: 'A local-first desktop app that answers questions about a small group of files, with citations back to the passages it read.',
    links: [['lhvault.app', 'https://lhvault.app'], ['GitHub', 'https://github.com/lmansf/lighthouse']] },
  // Games & software: inside the hollow oak, one per alcove (Characters & Props'
  // OAK_META spots, moved by the oak's -.2 offset on the island). eFrog is retired
  // (Nov 2): no doorway, just its GitHub link in the Classic view.
  { id: 'owl-park', isle: 'oak', at: [-.562, -.344], title: 'Owl Park', tag: 'Live',
    text: 'A live multiplayer owl park with Shopify tickets; every visit and sale lands in Supabase for analysis.',
    links: [['Visit the park', 'https://exploreowlpark.com'], ['Project details', '/projects#owl-park']] },
  { id: 'patch-board', isle: 'oak', at: [.247, -.725], title: 'Patch Board', tag: 'Live',
    text: 'Pick the software you run and see which recent CVEs may need a patch, known-exploited ones first, from NIST and CISA data and vendor advisories.',
    links: [['Open the app', 'https://software-cve-detection.vercel.app'], ['Project details', '/projects#patch-board']] },
  { id: 'crow-game', isle: 'oak', at: [-.247, -.725], title: 'Crow Game', tag: 'In progress',
    text: 'An endless runner in the making: an Everglades crow lost in Miami’s sewers, chased by a cat.', links: [] },
  // Hardware tinkering.
  { id: 'roku-takeover', isle: 'workshop', at: [-1.18, .22], title: 'Roku Remote Takeover', tag: 'Tinkering',
    text: 'Taking over a Roku on the local network from code — sending keypresses, launching apps, and automating playback over Roku’s External Control Protocol.', links: [] },
  { id: 'owl-os', isle: 'workshop', at: [-.2, .95], title: 'Owl OS', tag: 'Tinkering',
    text: 'A custom look for BlackArch Linux. Bring the ring to this computer and see what happens.', links: [] },
  { id: 'ring-unlock', isle: 'workshop', at: [1.05, .85], title: 'Crow / Black Bird Oura Ring Unlock', tag: 'Tinkering',
    text: 'An Oura Ring as a Bluetooth proximity key for a Linux security tablet. Pick up the ring at the Key Guild and bring it to Owl OS to wake the crow.',
    links: [['Presence demo on GitHub', 'https://github.com/lmansf/ring-vault-demo']] },
  { id: 'cat-finder', isle: 'workshop', at: [1.25, -.2], title: 'Wi-Fi Cat Finder', tag: 'In progress',
    text: 'Finding the cat through walls from Wi-Fi signals.', links: [] },
  // Career: a clock face round the home tree as seen from the arrival camera (looking along (-.25, -.97))
  // (Art Director review 22): esports at 8 o'clock, zoo gate 10:30, IT/POS about 1,
  // credentials about 2:40, postbox about 4 by the arrival. Rings 1.42 to 1.7 from
  // the tree (-.5, -.5), about 1.25 or more apart (C&P c113570), postbox .94 from
  // the arrival so nothing prompts on landing; stations stand inside, toward the tree.
  // Characters & Props' stations stand about .5 behind
  // each ring and Environments' worn paths link them, both reading these spots.
  // Career (review 25): an arc of radius about 1.4 round the point midway between the island centre and the landing,
  // facing the landing, left to right from it: esports, ZooTampa, IT and POS, Résumé, contact. The middle ring is pulled
  // in to about .45 (C&P's tested spot) so its station (behind it, toward the moved home tree) stays clear of the trunk (centre (-1.36, -1.36), r .52).
  { id: 'esports', isle: 'about', at: [-.78, 1.2], title: 'Excel Esports', tag: '2019 to 2022',
    text: 'Data Analyst. Built a talent-scouting system in Excel and Python.', links: [['Résumé', '/resume']] },
  { id: 'zootampa', isle: 'about', at: [-1.22, .2], title: 'ZooTampa', tag: '2022 to 2024',
    text: 'Guest Engagement Guide, then Guest Engagement Coordinator: overhauled the department’s reporting, saving about four coordinator hours a week.',
    links: [['Résumé', '/resume']] },
  { id: 'itpos', isle: 'about', at: [-.15, -.15], title: 'IT and POS systems', tag: '2024 to now',
    text: 'IT Point of Sale Systems Analyst at ZooTampa: responsible for the Galaxy 8 ticketing platform and eGalaxy webstores; administers two POS platforms and about 90 terminals.',
    links: [['Résumé', '/resume']] },
  { id: 'resume', isle: 'about', at: [.2, -1.22], title: 'Résumé', tag: 'PDF',
    text: 'PL-300 (Power BI Data Analyst Associate), a LearnSQL SQL certificate and Fabric in a Day. Based in Tampa, FL.',
    links: [['Open the résumé', '/resume']] },
  { id: 'contact', isle: 'about', at: [1.2, -.78], title: 'Get in touch', tag: '',
    text: 'The postbox reaches Logan directly.',
    links: [['Email me', 'mailto:lmansf96@gmail.com'], ['LinkedIn', 'https://www.linkedin.com/in/lmansf96'], ['GitHub', 'https://github.com/lmansf']] },
];

const SPIRIT = new THREE.Color('#9fe6f7'), CORE = new THREE.Color('#e9fbff');
// Marker light follows each island's lead accent (style bible G3/G7): spirit cyan
// on the data city and AI island, lantern amber on the tinkering, oak and career islands.
const TINT = { data: new THREE.Color('#7fd6ef'), ai: new THREE.Color('#7fd6ef'), workshop: new THREE.Color('#ffb347'), oak: new THREE.Color('#ffb347'), about: new THREE.Color('#ffc58a') };
// One short beam per island, on its hero project; every other doorway glows at
// the object (disc, ring, orb) only (Art Director r1 review 03).
const HERO = new Set(['fraud', 'software-factory', 'owl-park', 'owl-os', 'resume']);
// Projects whose own object already glows (a screen, a door, the arcade, the
// kiosk, a station) get no orb; the rest get a wisp (Art Director review 20).
const WISP = new Set(['resume', 'contact']);
const REACH = .62;      // how close the owl must be for the prompt
let frameN = 0, barTop = 56, barBot = 1e4;
const TAG_RANGE = 5.5;  // name tags show within this distance of the owl
const TAG_FULL = 2.6;   // closer than this the tag shows its name; farther, just a dot

function radialTex(inner = 'rgba(255,255,255,1)', mid = 'rgba(200,245,255,.35)') {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, inner); g.addColorStop(.35, mid); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// Builds the markers (five instanced draws for all of them) and the panel.
// opts: { scene, isles (groups with userData.def.id), wrap, camera, reduce,
//         onWalkTo(worldPos, exhibit), onOpen(exhibit), say(msg) }
export function createExhibits(opts) {
  const { scene, isles, wrap, camera, reduce } = opts;
  const list = EXHIBITS.map(e => ({ ...e, group: isles.find(g => g.userData.def.id === e.isle) })).filter(e => e.group);
  const N = list.length;
  list.forEach((e, i) => { e.i = i; e.local = new THREE.Vector3(e.at[0], 0, e.at[1]); e.world = new THREE.Vector3(); e.near = 0; e.seen = false; });

  // ── Markers ──
  const discMat = new THREE.MeshBasicMaterial({ map: radialTex('rgba(255,255,255,.48)', 'rgba(255,255,255,.14)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const disc = new THREE.InstancedMesh(new THREE.CircleGeometry(.42, 32).rotateX(-Math.PI / 2), discMat, N); disc.name = 'ExhibitRingDisc';
  const ring = new THREE.InstancedMesh(new THREE.TorusGeometry(.3, .012, 6, 32).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ toneMapped: false }), N); ring.name = 'ExhibitRing'; ring.material.userData.unlit = true;
  const beamMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { t: { value: 0 }, c: { value: SPIRIT.clone() } },
    vertexShader: 'varying vec2 vU; varying vec3 vC; void main(){ vU = uv; vC = instanceColor; vec4 p = instanceMatrix*vec4(position,1.); gl_Position = projectionMatrix*modelViewMatrix*p; }',
    fragmentShader: 'uniform float t; uniform vec3 c; varying vec2 vU; varying vec3 vC; void main(){ float a = pow(1.-vU.y, 2.)*.11; a *= .8 + .2*sin(t*2.2 + vU.y*8.); a *= smoothstep(0.,.25,vU.x)*smoothstep(1.,.75,vU.x)*1.6; gl_FragColor = vec4(vC, a); }' });
  const beam = new THREE.InstancedMesh(new THREE.CylinderGeometry(.11, .17, .95, 20, 1, true).translate(0, .55, 0), beamMat, N); beam.name = 'ExhibitBeamGlow';
  const orb = new THREE.InstancedMesh(new THREE.SphereGeometry(.07, 12, 8), new THREE.MeshBasicMaterial({ toneMapped: false }), N); orb.name = 'ExhibitOrbGlow'; orb.material.userData.unlit = true; // segments cut (C&P 19:25, workshop walk tris)
  const haloGeo = new THREE.BufferGeometry(); haloGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  const halo = new THREE.Points(haloGeo, new THREE.PointsMaterial({ map: radialTex(), vertexColors: true, size: .4, opacity: .7, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  // Invisible, generous hit shapes so a tap anywhere near the marker counts.
  const hit = new THREE.InstancedMesh(new THREE.CylinderGeometry(.38, .38, 1.1, 10).translate(0, .55, 0), new THREE.MeshBasicMaterial({ visible: false }), N); hit.name = 'ExhibitHit';
  for (const m of [disc, ring, beam, orb, hit]) { m.frustumCulled = false; m.castShadow = m.receiveShadow = false; scene.add(m); }
  halo.frustumCulled = false; scene.add(halo);
  // Wisp hook for Tech Art & QA: pass opts.makeWisp(scene, color) returning
  // { update(pos, dt, t, near) }. Until it exists, wisp projects keep the orb.
  if (opts.makeWisp) for (const e of list) if (WISP.has(e.id)) e.wisp = opts.makeWisp(scene, (TINT[e.isle] || SPIRIT).clone());
  // Per-island colour on every marker part.
  const haloCol = new Float32Array(N * 3), cc = new THREE.Color();
  for (const e of list) {
    const tc = TINT[e.isle] || SPIRIT; e.tint = tc;
    disc.setColorAt(e.i, cc.copy(tc).multiplyScalar(.6)); ring.setColorAt(e.i, cc.copy(tc).multiplyScalar(.82)); beam.setColorAt(e.i, tc);
    orb.setColorAt(e.i, cc.copy(CORE).lerp(tc, .55).multiplyScalar(HERO.has(e.id) ? .95 : .85)); cc.copy(tc).toArray(haloCol, e.i * 3);
  }
  haloGeo.setAttribute('color', new THREE.BufferAttribute(haloCol, 3));
  disc.renderOrder = 3; beam.renderOrder = 4; halo.renderOrder = 5;

  // ── Name tags (DOM, tappable) ──
  const tagBox = document.createElement('div'); tagBox.className = 'tw-extags'; wrap.querySelector('.tw-labels').after(tagBox);
  list.forEach(e => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'tw-extag'; b.tabIndex = -1;
    b.innerHTML = `<span></span>`; b.firstChild.textContent = e.title;
    b.addEventListener('click', ev => { ev.stopPropagation(); opts.onWalkTo(e.world, e); });
    tagBox.append(b); e.tagEl = b;
  });

  // ── Prompt and panel ──
  const prompt = document.createElement('button'); prompt.type = 'button'; prompt.className = 'tw-prompt';
  prompt.innerHTML = '<span class="tw-prompt__orb" aria-hidden="true"></span><span class="tw-prompt__txt">Open <b></b></span><kbd aria-hidden="true">E</kbd>';
  wrap.append(prompt);
  const panel = document.createElement('section'); panel.className = 'tw-ex'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-labelledby', 'tw-ex-title'); panel.hidden = true;
  wrap.append(panel);
  let compact = false; // inside the hollow oak the camera is close: smaller orbs and halos
  let nearest = null, openEx = null, lastFocus = null, closeTimer = 0; const openAt = new THREE.Vector3(); let openOwl = null;
  let chromeRects = [], lastUiSig = '';
  prompt.addEventListener('click', () => { if (nearest) open(nearest); });

  const FOCUS_SEL = 'a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])';
  function panelFocusables() {
    return [...panel.querySelectorAll(FOCUS_SEL)].filter(el => !el.hidden && el.offsetParent !== null);
  }
  function isUsableFocus(el) {
    if (!el || typeof el.focus !== 'function' || !document.contains(el)) return false;
    if (el === document.body || el === document.documentElement || el.tagName === 'CANVAS') return false;
    if (panel.contains(el) || el.hidden || el.disabled) return false;
    if (el.closest('[hidden],[aria-hidden="true"]')) return false;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < .2) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }
  function restoreFocus(closedEx) {
    if (isUsableFocus(lastFocus)) { lastFocus.focus({ preventScroll: true }); return; }
    if (prompt.classList.contains('on') && !prompt.hidden) { prompt.focus({ preventScroll: true }); return; }
    if (closedEx && closedEx.tagEl && isUsableFocus(closedEx.tagEl)) { closedEx.tagEl.focus({ preventScroll: true }); return; }
    const visTag = list.find(x => x.tagEl && isUsableFocus(x.tagEl));
    if (visTag) { visTag.tagEl.focus({ preventScroll: true }); return; }
    const fallback = wrap.querySelector('.tw-where.on .tw-where__btn')
      || wrap.querySelector('.tw-stops button[aria-current]')
      || wrap.querySelector('.tw-stops button')
      || wrap.querySelector('.tw-mapbtn');
    if (fallback && typeof fallback.focus === 'function') fallback.focus({ preventScroll: true });
  }

  // A project the owl couldn't walk all the way to (stuck behind a prop) still
  // counts as within reach from where the owl stopped, so E reopens it there
  // (QA-31). Cleared once the owl moves more than .3 away from that spot.
  let sticky = null; const stickyAt = new THREE.Vector3();
  function open(e, o = {}) { if (o.stuck) { sticky = e; stickyAt.copy(o.from); }
    clearTimeout(closeTimer);
    if (!openEx) lastFocus = document.activeElement;
    openEx = e; openOwl = null; e.seen = true;
    const isleLabel = e.group.userData.def.label;
    panel.classList.remove('tw-night-ledger');
    if(e.id==='fraud') mountNightLedger(panel,e);
    else {
    panel.innerHTML = `<button class="tw-ex__close" type="button" aria-label="Close">×</button><small></small><h2 id="tw-ex-title"></h2><p></p><div class="tw-ex__links"></div>`;
    panel.querySelector('small').textContent = e.tag ? `${isleLabel} · ${e.tag}` : isleLabel;
    panel.querySelector('h2').textContent = e.title;
    panel.querySelector('p').textContent = e.text;
    const box = panel.querySelector('.tw-ex__links');
    if (!e.links.length) { const n = document.createElement('span'); n.className = 'tw-ex__none'; n.textContent = 'No page for this one yet.'; box.append(n); }
    for (const [label, href] of e.links) {
      const a = document.createElement('a'); a.href = href; a.textContent = label;
      if (/^https?:/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; a.textContent += ' ↗'; }
      box.append(a);
    }
    }
    panel.scrollTop=0;
    panel.querySelector('.tw-ex__close').addEventListener('click', close);
    panel.hidden = false; wrap.classList.add('ex-open');
    requestAnimationFrame(() => { if (openEx === e) panel.classList.add('on'); });
    const first = e.id==='fraud' ? panel.querySelector('.tw-ex__close') : (panel.querySelector('.tw-ex__links a') || panel.querySelector('.tw-ex__close'));
    if (first) first.focus({ preventScroll: true });
    burst(e.world);
    opts.onOpen && opts.onOpen(e);
  }
  function close() {
    if (!openEx) return;
    const closedEx = openEx; openEx = null; openOwl = null;
    panel.classList.remove('on'); wrap.classList.remove('ex-open');
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => { if (!openEx) {panel.hidden = true;panel.classList.remove('tw-night-ledger');} }, reduce && reduce.matches ? 0 : 220);
    restoreFocus(closedEx);
    lastFocus = null;
  }
  addEventListener('keydown', ev => {
    if (!openEx) return;
    if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); close(); return; }
    // Keep Tab strictly inside the open panel.
    if (ev.key === 'Tab') {
      const f = panelFocusables();
      if (!f.length) return;
      const i = f.indexOf(document.activeElement);
      if (ev.shiftKey) {
        if (i <= 0) { ev.preventDefault(); f[f.length - 1].focus({ preventScroll: true }); }
      } else if (i === f.length - 1 || i < 0) {
        ev.preventDefault(); f[0].focus({ preventScroll: true });
      }
    }
  }, true);
  document.addEventListener('focusin', ev => {
    if (!openEx || panel.contains(ev.target)) return;
    const f = panelFocusables();
    if (f.length) f[0].focus({ preventScroll: true });
  });

  // ── A little burst of light when something opens or is picked up ──
  const SPARKS = 28, sparkGeo = new THREE.BufferGeometry(), sparkPos = new Float32Array(SPARKS * 3), sparkVel = new Float32Array(SPARKS * 3);
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  const sparkMat = new THREE.PointsMaterial({ map: radialTex(), color: '#ffe2a3', size: .16, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const sparks = new THREE.Points(sparkGeo, sparkMat); sparks.frustumCulled = false; sparks.renderOrder = 6; scene.add(sparks);
  const shock = new THREE.Mesh(new THREE.TorusGeometry(.3, .02, 8, 48).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffe2a3', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); shock.name = 'ExhibitRingPulse'; shock.material.userData.unlit = true;
  shock.renderOrder = 6; scene.add(shock);
  let sparkT = -1;
  function burst(at, color = '#ffe2a3') {
    const detail = { type: 'burst', t: +(performance.now() / 1000).toFixed(2), color, at: [+at.x.toFixed(2), +at.y.toFixed(2), +at.z.toFixed(2)] };
    if (Array.isArray(window.__worldEvents)) { window.__worldEvents.push(detail); if (window.__worldEvents.length > 200) window.__worldEvents.shift(); }
    wrap.dispatchEvent(new CustomEvent('world:event', { bubbles: true, detail }));
    if (reduce && reduce.matches) return;
    sparkMat.color.set(color); shock.material.color.set(color);
    for (let i = 0; i < SPARKS; i++) {
      sparkPos.set([at.x, at.y + .35, at.z], i * 3);
      const a = Math.random() * 6.28, up = .8 + Math.random() * 1.6, out = .6 + Math.random() * 1.1;
      sparkVel.set([Math.cos(a) * out, up, Math.sin(a) * out], i * 3);
    }
    sparkGeo.attributes.position.needsUpdate = true; shock.position.set(at.x, at.y + .05, at.z); sparkT = 0;
  }

  // ── Per frame ──
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p = new THREE.Vector3(), v = new THREE.Vector3();
  // Occlusion for name tags: a ray from the camera to the ring's marker, against this island's solid,
  // visible meshes (fireflies, lines, fading cutaway walls and the ring meshes themselves don't count).
  // Re-checked every sixth frame per ring.
  const occRay = new THREE.Raycaster(), occDir = new THREE.Vector3(), occP = new THREE.Vector3();
  function occluded(e, n) {
    if (e._occN !== undefined && n - e._occN < 6) return e._occ;
    e._occN = n; occP.copy(e.world); occP.y += .45; occDir.copy(occP).sub(camera.position); const L = occDir.length(); occDir.divideScalar(L);
    occRay.set(camera.position, occDir); occRay.camera = camera; occRay.far = L - .25; // camera set: island sprites (halos) need it to raycast
    const hit = occRay.intersectObject(e.group, true).find(h => h.object.isMesh && !h.object.isInstancedMesh && h.object.visible && !(h.object.userData && h.object.userData.cutFading) && !h.object.material.transparent);
    return (e._occ = !!hit);
  }
  let cueEx = null, cueUntil = -1, lastT = 0;
  function update(dt, t, owlPos, cur, canPrompt) {
    lastT = t;
    // Place markers on their (bobbing) islands.
    let best = null, bestD = 1e9;
    for (const e of list) {
      e.group.localToWorld(e.world.copy(e.local)); e.world.y += .03;
      const d = Math.hypot(e.world.x - owlPos.x, e.world.z - owlPos.z), dy = Math.abs(e.world.y - owlPos.y);
      const inReach = (d < REACH || (e === sticky && Math.hypot(owlPos.x - stickyAt.x, owlPos.z - stickyAt.z) < .3)) && dy < .6 && canPrompt;
      if (inReach && d < bestD) { best = e; bestD = d; }
      e.near += ((inReach ? 1 : 0) - e.near) * Math.min(1, dt * 10);
      const pulse = reduce && reduce.matches ? 1 : 1 + Math.sin(t * 2.4 + e.i) * .06;
      const s = pulse * (1 + e.near * .25);
      // A doorway becomes the focal light in reach, rather than every marker shouting at once.
      // Idle rings sit back; the one in reach is the focal light. Rings on other islands are quieter still
      // (Cell B, Dec 22, Wren's brief: subordinate idle rings). In reach: 1.15 and 1.10, as before.
      const away = cur >= 0 && e.group.userData.i !== cur;
      disc.setColorAt(e.i, cc.copy(e.tint).multiplyScalar((away ? .3 : .42) + e.near * .73));
      ring.setColorAt(e.i, cc.copy(e.tint).multiplyScalar((away ? .45 : .6) + e.near * .5));
      m4.compose(e.world, q.identity(), sc.setScalar(s)); disc.setMatrixAt(e.i, m4); ring.setMatrixAt(e.i, m4); hit.setMatrixAt(e.i, m4);
      m4.compose(e.world, q.identity(), HERO.has(e.id) ? sc.set(1, (away ? .55 : 1) + e.near * .2, 1) : sc.setScalar(0)); beam.setMatrixAt(e.i, m4);
      const bob = reduce && reduce.matches ? 0 : Math.sin(t * 1.8 + e.i * 1.7) * .06;
      p.set(e.world.x, e.world.y + .62 + bob + e.near * .12, e.world.z);
      const wispy = WISP.has(e.id);
      if (wispy && e.wisp) { e.wisp.update(p, dt, t, e.near); m4.makeScale(0, 0, 0); orb.setMatrixAt(e.i, m4); haloGeo.attributes.position.setXYZ(e.i, 0, -999, 0); }
      else { m4.compose(p, q.identity(), sc.setScalar(wispy ? (1 + e.near * .5) * (compact && e.isle === 'oak' ? .5 : 1) : 0)); orb.setMatrixAt(e.i, m4);
        if (wispy) haloGeo.attributes.position.setXYZ(e.i, p.x, p.y, p.z); else haloGeo.attributes.position.setXYZ(e.i, 0, -999, 0); }
    }
    for (const m of [disc, ring, beam, orb, hit]) m.instanceMatrix.needsUpdate = true;
    disc.instanceColor.needsUpdate = ring.instanceColor.needsUpdate = true;
    haloGeo.attributes.position.needsUpdate = true;
    beamMat.uniforms.t.value = t;

    // Prompt for the nearest one in reach.
    if (best !== nearest) {
      nearest = best;
      if (best) { prompt.querySelector('b').textContent = best.title; prompt.classList.add('on'); }
      else prompt.classList.remove('on');
    }
    // Walking away closes it: more than 1.2 from where the owl stood when it opened.
    if (openEx) { if (!openOwl) openOwl = openAt.copy(owlPos); else if (Math.hypot(openAt.x - owlPos.x, openAt.z - owlPos.z) > 1.2) close(); }

    // Name tags: on the island you're on, within range, facing the camera.
    // Closest first; only the three nearest tags on this island show, and one
    // that would sit on top of a closer tag stays hidden (Art Director
    // reviews 05 and 09: no stacked labels, no stray dots).
    const w = wrap.clientWidth, h = wrap.clientHeight, placed = [];
    // Which tags: the one in reach first, then the ones nearest the middle of
    // the screen (so turning the camera toward a far ring brings its tag up,
    // which matters on a narrow phone screen), then the owl's distance.
    // Keep tags out from under the page's own bars (top title and "You're on",
    // bottom card and island buttons): a tag that would sit under the top bar
    // drops just below it, and one colliding with any visible HUD chrome stays
    // hidden. On a phone the top bar covers the far side of the island (Evaluator r2).
    const cardEl = wrap.querySelector('.tw-card'), whereListEl = wrap.querySelector('.tw-where__list');
    const uiSig = `${w}x${h}|${wrap.className}|${cardEl ? cardEl.className : ''}|${whereListEl ? whereListEl.hidden : ''}`;
    if (uiSig !== lastUiSig || !(frameN++ % 6)) {
      lastUiSig = uiSig;
      const wr = wrap.getBoundingClientRect();
      barTop = 56; barBot = h - 40; chromeRects = [];
      for (const el of wrap.querySelectorAll('.tw-top .tw-id, .tw-top nav, .tw-where.on .tw-where__btn, .tw-where__list:not([hidden]), .tw-card, .tw-stops ol, .tw-stops .tw-arrow, .tw-coach:not(.gone), .tw-prompt.on, .tw-ringhud.on, .tw-toast.on')) {
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < .1) continue;
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        const rl = r.left - wr.left, rt = r.top - wr.top, rr = r.right - wr.left, rb = r.bottom - wr.top;
        chromeRects.push([rl, rt, rr, rb]);
        if (el.matches('.tw-top .tw-id, .tw-top nav, .tw-where.on .tw-where__btn') && rb < h * .3) barTop = Math.max(barTop, rb + 4);
        if (el.matches('.tw-stops ol, .tw-stops .tw-arrow') && rt > h * .5) barBot = Math.min(barBot, rt - 4);
        if (el.matches('.tw-card') && (rr - rl) > w * .6) barBot = Math.min(barBot, rt - 4);
      }
    }
    const cxView = w >= 760 ? w * .62 : w * .5;
    for (const e of list) {
      e.d = e.world.distanceTo(owlPos);
      v.set(e.world.x, e.world.y + (e.isle==='ai'?.76:e.isle==='oak'&&!/[?&]oak=classic\b/.test(location.search)?.48:1.02), e.world.z).project(camera);
      e._sx = (v.x + 1) / 2 * w; e._sy = (1 - v.y) / 2 * h; e._sz = v.z;
      const th = e.tagEl.offsetHeight || 34;
      v.set(e.world.x, e.world.y + .3, e.world.z).project(camera); const ry = (1 - v.y) / 2 * h; // the ring itself
      if (e._sy - th < barTop && ry > barTop + 8) e._sy = Math.min(barTop + th, ry);
      e._on = e._sz < 1 && e._sx > 24 && e._sx < w - 24 && e._sy - th >= barTop - 1 && e._sy < barBot;
      v.set(e.world.x, e.world.y + .04, e.world.z).project(camera); e._gx = (v.x + 1) / 2 * w; e._gy = (1 - v.y) / 2 * h; e._gz = v.z;
      e._k = e === nearest ? -1e9 : (e._on ? 0 : 1e6) + Math.hypot((e._sx - cxView) / w, (e._sy - h * .45) / h) * 4 + e.d * .25;
    }
    for (const e of [...list].sort((a, b) => a._k - b._k)) {
      const tw = e.tagEl.offsetWidth || 120, th = e.tagEl.offsetHeight || 34, hw0 = tw / 2 + 6;
      const onIsle = cur >= 0 && e.group.userData.i === cur, d = e.d;
      const x = Math.min(w - hw0, Math.max(hw0, e._sx)), y = e._sy; // kept whole on screen (QA-37)
      const lx = x - tw / 2, rx = x + tw / 2, ty = y - th, by = y;
      const cued = cueEx === e && cueUntil > t;
      const relayCue = e.isle==='ai' && cueEx?.isle==='ai' && cueUntil>t;
      let show = onIsle && e._sz < 1 && (e._on || e === nearest || cued) && (d < TAG_RANGE || cued) && e !== openEx && (e === nearest || cued || placed.length < (e.isle==='ai' ? (w<760?1:2) : 3));
      if(relayCue && !cued && e!==nearest)show=false;
      // A ring hidden behind a building or tree on this island keeps its tag hidden too, so names don't
      // float through the scene (Cell B, Dec 22, Wren's brief). The one in reach is never hidden.
      if (show && e !== nearest && (e.isle !== 'oak' || !/[?&]oak=classic\b/.test(location.search)) && occluded(e, frameN)) show = false; // the oak's rings sit inside the hollow tree: its tags name what's inside
      // Never overlap visible HUD chrome (.tw-top, .tw-where, .tw-card, .tw-stops).
      if (show && chromeRects.some(([cl, ct, cr, cb]) => lx - 4 < cr && cl < rx + 4 && ty - 4 < cb && ct < by + 4)) show = false;
      // Never overlap another placed tag (measured bounding box + 6px breathing room).
      if (show && e !== nearest && placed.some(([pl, pt, pr, pb]) => lx - 6 < pr && pl < rx + 6 && ty - 6 < pb && pt < by + 6)) show = false;
      // A tag never sits over another ring of this island: a tap there is
      // meant for that ring (QA-36: the Fraud tag covered Nowcast's ring).
      if (show && e !== nearest) { const hw = tw / 2 + 8; if (list.some(o => o !== e && o.group.userData.i === cur && o._gz < 1 && Math.abs(o._gx - x) < hw && o._gy > ty - 8 && o._gy < by + 8)) show = false; }
      if (show) placed.push([lx, ty, rx, by]);
      const op = show ? Math.max(.75, Math.min(1, (TAG_RANGE - d) / 1.5)) : 0, far = false;
      e.tagEl.style.opacity = op.toFixed(2); e.tagEl.style.pointerEvents = op > .3 ? 'auto' : 'none';
      e.tagEl.classList.toggle('near', e === nearest); e.tagEl.classList.toggle('cue', show && cued); e.tagEl.classList.toggle('far', far); e.tagEl.classList.toggle('seen', e.seen);
      if (op > 0) e.tagEl.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`;
    }

    // Sparks.
    if (sparkT >= 0) {
      sparkT += dt; const k = sparkT / .9;
      for (let i = 0; i < SPARKS; i++) { sparkVel[i * 3 + 1] -= 3.2 * dt; for (let c = 0; c < 3; c++) sparkPos[i * 3 + c] += sparkVel[i * 3 + c] * dt * .5; }
      sparkGeo.attributes.position.needsUpdate = true; sparkMat.opacity = Math.max(0, 1 - k);
      shock.scale.setScalar(1 + k * 3); shock.material.opacity = Math.max(0, .9 - k * 1.2);
      if (k >= 1) { sparkT = -1; sparkMat.opacity = 0; shock.material.opacity = 0; }
    }
  }

  return {
    list, update, open, close, burst,
    cue(e, secs = 6) { cueEx = e; cueUntil = lastT + secs; },
    setCompact(on) { if (on === compact) return; compact = on; halo.material.size = on ? .2 : .4; },
    get nearest() { return nearest; }, get openEx() { return openEx; },
    hitMesh: hit,
    byInstance: i => list[i],
    countOn: id => list.filter(e => e.isle === id).length,
    // Spots to keep clear of trees and rocks, island-local, for scatter().
    clearings: id => list.filter(e => e.isle === id).map(e => [e.at[0], e.at[1], .55]),
  };
}
