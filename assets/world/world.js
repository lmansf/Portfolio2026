import {surveyExpanseRoutes} from './spacious-survey.js';
import {spacingMode as aiVillageSpacing} from './signal-village-spacing.js';
import {EXPANSE_ON,EXPANSE_ISLETS,EXPANSE_BOUNDS,EXPANSE_SKY_RADIUS,EXPANSE_TINKER,expanseMapFov,expanseMapPitch,normalPlayFov,expanseProfileCount} from './spacious-world.js';
import {createHandheldControls} from './handheld-controls.js';
import {workshopRockHit} from './workshop-geode.js';
import {createAfterStormScene} from './after-storm-scene.js';
import {createListeningIsle,listeningGround,LISTENING_ISLE} from './listening-isle.js';
import {installKeeperSpatialDraw,keeperSpatialEnabled} from './keeper-spatial-draw.js';
// Sky islands: the site as a small archipelago floating in the sky, a chain
// that runs off one way as a volcano would leave it, joined in order by rope
// bridges. The big data island is the hub: you land there, and data streams
// run from its tower to every other island (hardware and AI, a great oak for
// games and software, then about and résumé), so each is one hop away. Tap an
// island, press the arrow keys, or pick it from the list; the owl flies there
// and the camera follows. Drag to look around. Nothing scrolls.
// Everything is modeled in code from primitives with flat shading, so there
// are no model files to download.
import { THREE, buildOwl, reduce, M, C, mesh, rnd, tree, rock, bush, lamp, fence, sign, homeTree, gate, flamingo, pond, arena, plant, forecast, duckPond, postbox, tick } from './kit.js';
import { mergeGeometries } from './vendor/jsm/BufferGeometryUtils.js';
import { model } from './models.js';
import { makeBloom, burst } from './fx.js';
import * as FX from './fx.js'; // FX.wisp (Tech Art & QA) fills the exhibit wisp hook when it lands
import { createOwlAnim, turnstiles, turnstileAngle } from './anim.js';
import { heroPose } from './owl.js'; // hero pose at the data arrival spot (C&P 09:45)
import { createExhibits, EXHIBITS } from './exhibits.js';
import { createBlackbirdQuest } from './blackbird-quest.js';
import { createBlackbirdScene } from './blackbird-scene.js';
import { createLighthouseQuest } from './lighthouse-quest.js';
import { blocksSweep, recoverSolid } from './solid-collision.js';
import { RELAY_STEP, RELAY_LEAD, RELAY_DURATION } from './ai-arrival.js';
import { dressProps, tickProps, crow as cpCrow, goose as cpGoose, streamReceiver, setScreen, CITY_META, triggerAiSwarm, wakeSignalLoom, cycleRokuChannel } from './props.js';
import { oakScreens } from './oakscreens.js';
import { TW, PM, SM, add as tadd, lathe, soft, grassField, sway, owlPush, catPush, twTree, twBush, twRock, twLantern, lanternString, fireflies, tickFlies, screen as twScreen, undersideDetail, osTex, crow as twCrow, goose as twGoose, islandBase, linkPaths, twCloud, twShed, cityTree, cityLanes, buildSkyBridges, buildSunShafts, buildShedInterior, buildFocalPlinths, featherShadowTex } from './twilight.js';
import { createAudio } from './audio.js';
import { createLevelFlight } from './level-flight.js';
import { createSafariTruck } from './safari-truck.js';
import { expeditionOn,fieldCoreState,collectHomeCore } from './home-safari-expedition.js';
import { createAerialCourse } from './aerial-course.js';
import { createRouteInvitations } from './route-invitations.js';
import { RING_KICK_DURATION, ringKickSpeed } from './ring-kick.js';
import { withTwilightSeed } from './twilight.js';
import { DATA_SLICE } from './data-slice.js';
import {dataEstuary} from './data-estuary-plan.js';
import {dataHeadwaterArt} from './data-art-mode.js';
import { DATA_CITY_ROOTS } from './data-layout.js';
import { createAttendancePark } from './attendance-park.js';
import { AI_SLICE } from './ai-slice.js';
import {finishCoastCampus} from './coast-campus.js';
import {coastArt,coastHarbor} from './coast-greybox.js';
import { createQuackSluice } from './quack-sluice.js';
import { createRobotYard, YARD_CENTER } from './robot-yard.js';
import { HOME_RESERVE, HOME_EDGE_POCKETS } from './home-headland.js';
import { WORKSHOP_SLICE } from './workshop-slice.js';
import {spaceOffset,WS_SPACE} from './workshop-spacious.js';
import { WS_FORM, WS_OUTLOOK } from './workshop-switchback.js';
import { createAtlasBench, ATLAS_CENTER } from './atlas-experience.js';
import { createTicketStory } from './it-ticket-story.js';
import { ABOUT_SLICE } from './about-slice.js';
import { createChickenCampfire } from './chicken-campfire.js';
import { createHomeTortoise } from './home-tortoise.js';
import { makeTrailPlanner } from './archipelago-route.js';
import { makeHomeTurfSupport } from './home-turf-support.js';
import {wingOn,wingCareerOn,WING_SPOTS,WING_STATIONS} from './home-wing-config.js';
import {buildWingRoads} from './home-wing-roads.js';
import {buildWingShoulders} from './home-wing-shoulders.js';
import {createWingSpatialDraw} from './home-wing-spatial-draw.js';
import {createRhinoHabitat} from './home-wing-rhino-habitat.js';
import {buildWingStation} from './home-wing-station.js';
import {createWingSupport} from './home-wing-support.js';
import {createWingSafariTruck} from './home-wing-truck.js';
import { attachTerrainSupport,anchorTerrainRoot,terrainCameraSolid,terracedAirFloor } from './terrain-integration.js';
import {signalRidgewatchArt} from './nautilus-art-mode.js';
import {ridgeFloorOccludesMarker} from './ridge-sight-tap.js';
import * as OakNarrative from './oak-slice.js';
import { buildArchipelagoLight, paintArchipelagoTerrain } from './archipelago-light.js';
import { CRESCENT_POS, CRESCENT_LINKS, expandCrescentPosition, transferPath, chooseGate, chooseScenicGate, routePoint as flightRoutePoint, routeFractions } from './crescent-travel.js';
import { OAK_RADIUS, OAK_PERCH, OAK_SPOTS, OAK_BAKE_R, oakShape, oakClearings, oakPaths, buildOakSlice, oakRouteNodes, oakTerrainMaterial, buildOakForestLight, buildElderCrown } from './oak-slice.js';
// Isolated vertical slice. ?oak=classic is a comparison escape hatch; other island layouts remain unchanged.
const OAK_SLICE = !/[?&]oak=classic\b/.test(location.search);
const OAK_STORY_REVIEW=/[?&]oakStory=(?:A|B|storm|updraft|rootwake)(?:&|$)/.test(location.search)&&OAK_SLICE;
const OAK_PATCH_FALLBACK=OAK_STORY_REVIEW?EXHIBITS.find(x=>x.id==='patch-board'&&x.isle==='oak'):null;
if(OAK_PATCH_FALLBACK)EXHIBITS.splice(EXHIBITS.indexOf(OAK_PATCH_FALLBACK),1);
let oakExpanded = false;
// Expanded review default with a deliberate comparison escape hatch. Legacy
// construction runs first so all original interactive model references survive.
const ARCHIPELAGO = !/[?&]archipelago=classic\b/.test(location.search);
const SLICES = Object.fromEntries([DATA_SLICE,AI_SLICE,WORKSHOP_SLICE,ABOUT_SLICE].filter(Boolean).map(s=>[s.id,s]));
const CRESCENT = ARCHIPELAGO && OAK_SLICE && !/[?&]crescent=classic\b/.test(location.search);
const NEW_POS = {data:[0,0,0],ai:[8.4,.7,17.5],workshop:[18,.5,-5.6],about:[-17,-1.1,7]};
const PAIRS = [['data','ai'],['data','workshop'],['workshop','oak'],['data','about']];
const SLICE_DETAILS=/^(Data|Ai|Workshop|About)SliceDetail/;
const SLICE_FAR=/^(Data|Ai|Workshop|About)SliceFar/;
function prefixed(o,re,stop){for(let q=o;q&&q!==stop;q=q.parent){if(re.test(q.name))return true;}return false;}
const sliceYaw = { data:.04, ai:.10, workshop:-.48, about:.86 };


const ISLANDS = [
  { id: 'data', label: 'Data work', pos: [0, 0, 0], r: 3.6, kicker: 'Start here · the main work', title: 'Logan Mansfield, data work',
    lead: 'IT analyst moving into data analytics. I build the dashboards, models and pipelines that turn raw operational data into decisions. This is the hub; the streams lead to everything else.',
    items: [['Fraud Detection Pipeline', 'Retired', 'Its new model caught 110 of 111 fraudulent orders in its first 24 hours live. The big screen in the city plays its 23 days of data.', '/projects#fraud'],
      ['Attendance Forecasting', '2026', 'Daily theme-park attendance with XGBoost from weather, calendar and flight data.', '/projects#attendance'],
      ['Member Segmentation (RFM)', '', 'Recency, frequency and monetary membership modeling in SQL and Power BI.', '/projects#rfm']],
    body: 'Also on this island: USL Attendance, Roll Call, Attendance Nowcast and Owl Park Data Architecture.'+(dataEstuary?' Patch Board is in the security quarter.':''), links: ['All projects', 'Résumé PDF', 'GitHub'] },
  { id: 'ai', label: 'AI & agents', pos: [3.6, .7, 6.6], r: 2.4, kicker: 'AI tools, agents & learning', title: 'AI & agents',
    lead: 'Multi-agent software factories, hands-on learning repositories, and local-first AI tools for working with data and files.',
    items: [['Software Factory', 'Agents', 'Multi-agent harnesses, spec-driven workflows and agent-first CLIs.', 'https://github.com/lmansf/firstmate'],
      ['Educational Material', 'Learning-X', 'Hands-on learning-* repos covering RL, PyTorch, Dagster, dbt, Docker and Assembly.', 'https://github.com/lmansf?tab=repositories&q=learning'],
      ['Quack Query', 'Live', 'Ask a data file questions in plain English; DuckDB runs the SQL in your browser.', '/projects#quack-query'],
      ['Lighthouse', 'v0.15', 'A local-first desktop app answering questions over local files with citations.', '/projects#lighthouse']], links: ['All projects', 'GitHub'] },
  { id: 'workshop', label: 'Tinkering', pos: [6.9, .5, -2.2], r: 2.2, kicker: 'Hardware tinkering', title: 'Hardware tinkering',
    items: [['Roku Remote Takeover', 'Tinkering', 'Controlling a Roku on the local network from code over ECP.'],
      ['Owl OS', 'Tinkering', 'A custom Hyprland look over BlackArch Linux.'],
      ['Crow / Black Bird Oura Ring Unlock', 'Tinkering', 'Oura Ring Bluetooth proximity key that wakes Owl OS and the crow.'],
      ['Wi-Fi Cat Finder', 'In progress', 'Finding the cat through walls from Wi-Fi signals.']], links: ['All projects'] },
  { id: 'oak', label: 'Games & software', pos: [12.2, -.6, -5.8], r: 2.6, kicker: 'Builds you can play or run', title: 'Games & software',
    items: [['Owl Park', 'Live', 'An online owl park to wander, with its own shop.', '/projects#owl-park'], ['Crow Game', '', ''], ...(dataEstuary?[]:[['Patch Board', 'Live', 'Spots known security flaws (CVEs) in your software.', '/projects#patch-board']])], links: ['All projects'] },
  { id: 'about', label: 'About & résumé', pos: [-6.9, -1.1, 2.7], r: 2.4, kicker: 'Paid work, credentials, contact', title: 'About & résumé',
    items: [['IT Point of Sale Systems Analyst', '2024 to now', 'ZooTampa. Responsible for the Galaxy 8 ticketing platform and eGalaxy webstores; administers two POS platforms and about 90 terminals.', '/resume'],
      ['Guest Engagement Coordinator', '2022 to 2024', 'ZooTampa. Overhauled the department’s reporting, saving about four coordinator hours a week.', '/resume'],
      ['Data Analyst', '2019 to 2022', 'Excel Esports. Built a talent-scouting system in Excel and Python.', '/resume']],
    body: 'PL-300 (Power BI Data Analyst Associate), a LearnSQL SQL certificate and Fabric in a Day. Based in Tampa, FL.', links: ['Résumé PDF', 'Email me', 'LinkedIn'] },
];
// Small uninhabited islets that finish the chain, as a volcano would leave them.
const ISLETS = [[3.9, 1.9, -3.6, .7], [-3.8, 2.2, -2.2, .6], [16.3, -2.0, -8.5, 1.0], [-10.6, -2.4, 5.2, .85], [9.6, 2.3, -1.0, .5]];

// ── Layout v2 block-out (round 4 L1, Logan Dec 21: "make the islands larger, more spread out, so each project isn't
// right on top of themselves ... not all be perfectly round"). Behind ?layout=v2 until the Studio Director switches it.
// Plan: needs.md 14:40 UTC. Each island's edge sits at r * footprint(def, angle); the outline follows bible v1.3 sec. 14.
export const LAYOUT2 = !ARCHIPELAGO && typeof location !== 'undefined' && /[?&]layout=v2\b/.test(location.search);
export const FOOTPRINT_SPREAD = { data: 1.55, ai: 1.45, workshop: 1.6, about: 1.6, oak: 1 }; // ring (and, from C&P, station) spread from the island centre
const FP = { // a2/p2: long axis; a3/p3: lobes; a4: squareness; bay/pb/bw: the island's one notch
  data: { r: 4.8, pos: [0, 0, 0], a2: .08, p2: -.31, a3: 0, p3: 0, a4: .06, bay: 0, pb: 0, bw: .4 },
  ai: { r: 3.4, pos: [5.6, .7, 10.2], a2: .15, p2: .55, a3: .08, p3: -.4, a4: 0, bay: .18, pb: 2.1, bw: .42 },
  workshop: { r: 3.3, pos: [11.0, .5, -3.5], a2: .17, p2: -.31, a3: .05, p3: .7, a4: 0, bay: .18, pb: 1.2, bw: .45, a1: -.14, p1: -.31, tip: .3, pt: -.31, tw: .25 }, // r5: one tapered leaf tip (AD 15:05)
  oak: { r: 3.6, pos: [19.2, -.6, -9.1], a2: .18, p2: -.6, a3: .14, p3: .3, a4: 0, bay: .2, pb: -.9, bw: .4 },
  about: { r: 3.6, pos: [-10.6, -1.1, 4.15], a2: .2, p2: 2.77, a3: .06, p3: 1.9, a4: 0, bay: .4, pb: -2.2, bw: .35 }, // r5: a real concave inlet (AD 15:05)
};
// outlineAt: named so it can't clash with the collider footprint(obj, isle) inside the world function.
export function outlineAt(def, a) { if (oakExpanded && def.id === 'oak') return oakShape(a); if(def._slice)return def._slice.shape(a); const f = LAYOUT2 && FP[def.id]; if (!f) return 1; let d = a - f.pb; d = Math.atan2(Math.sin(d), Math.cos(d));
  let e = 0; if (f.tip) { e = a - f.pt; e = Math.atan2(Math.sin(e), Math.cos(e)); e = f.tip * Math.exp(-(e * e) / (f.tw * f.tw)); } // a1/p1: one end narrower; tip/pt/tw: a soft leaf tip
  return 1 + (f.a1 || 0) * Math.cos(a - (f.p1 || 0)) + e + f.a2 * Math.cos(2 * (a - f.p2)) + f.a3 * Math.cos(3 * (a - f.p3)) + f.a4 * Math.cos(4 * a) - f.bay * Math.exp(-(d * d) / (f.bw * f.bw)); }
// edge distance from the island centre toward local (x, z), as a fraction k of the edge
// v2 light-map radius per island = r x widest outline x 1.03 (world.js FP at 7fceeb2). Tech Art bakes light-<id>-v2.webp at exactly
// these values, so a change to FP means a re-bake and a new table (needs.md 20:27).
const V2_BAKE_R = { data: 5.58, ai: 4.55, workshop: 4.622, oak: 4.876, about: 4.653 };
const edgeR = (def, x, z, k = 1) => def.r * k * outlineAt(def, Math.atan2(z, x));
if (LAYOUT2) {
  for (const d of ISLANDS) { const f = FP[d.id]; if (f) { d.r = f.r; d.pos = f.pos.slice(); } }
  for (const it of ISLETS) { it[0] *= 1.55; it[2] *= 1.55; }
  // Data plaza: the city's towers are fixed, so its rings are placed by hand (relaxed apart: at least 1.75 between
  // rings, .44 clear of every building footprint, inside .72 of the edge). Other islands spread from their centres.
  const DATA_V2 = { 'fraud': [0.27, -0.23], 'attendance': [1.99, 0.09], 'rfm': [-1.38, 2.51], 'usl': [2.83, 1.97], 'nowcast': [-3.30, -0.65], 'roll-call': [1.71, -1.64], 'owl-park-pipeline': [-1.11, -3.27] };
  for (const e of EXHIBITS) { if (DATA_V2[e.id]) { e.at = DATA_V2[e.id].slice(); continue; } const k = FOOTPRINT_SPREAD[e.isle] || 1; e.at = [e.at[0] * k, e.at[1] * k]; }
}
// (The block-out's own radial warp is gone: Environments' islandBase takes opts.footprint since a2ca6c1.)

export const html = `
<div class="tw" role="region" aria-label="3D world exploration" tabindex="-1">
  <canvas tabindex="-1" aria-hidden="true"></canvas>
  <div class="tw-labels" aria-hidden="true"></div>
  <header class="tw-top">
    <div class="tw-where"><button class="tw-where__btn" type="button" aria-expanded="false" aria-controls="tw-isle-list"><i></i><span></span><b class="tw-where__more" aria-hidden="true"></b></button><ul class="tw-where__list" id="tw-isle-list" hidden></ul></div>
    <nav aria-label="World controls">
      <button class="tw-mapbtn" type="button" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/></svg><span>Map</span></button>
      <button class="tw-menubtn" type="button" aria-haspopup="dialog" aria-controls="tw-menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg><span>Menu</span></button>
    </nav>
  </header>
  <dialog class="tw-menu" id="tw-menu" aria-labelledby="tw-menu-title">
    <header class="tw-menu__header"><div><small>THE FIELD GUIDE</small><h2 id="tw-menu-title">Logan Mansfield</h2><p>IT analyst moving into data analytics</p></div><button class="tw-menu__close" type="button" aria-label="Close menu" autofocus>×</button></header>
    <div class="tw-menu__group"><h3>Portfolio</h3>
      <a href="/resume">Résumé <span>↗</span></a><a href="/projects">All projects <span>↗</span></a><a class="tw-classic" href="/?view=classic">Classic website <span>↗</span></a>
    </div>
    <div class="tw-menu__group"><h3>Connect</h3><a href="https://github.com/lmansf" rel="noopener">GitHub <span>↗</span></a><a href="https://www.linkedin.com/in/lmansf96" rel="noopener">LinkedIn <span>↗</span></a><a href="mailto:lmansf96@gmail.com">Email <span>↗</span></a></div>
    <div class="tw-menu__group tw-menu__settings"><h3>Explore</h3><p>Tap the ground to walk. Drag to look around. Tap another island to fly there, or use Map.</p><p class="tw-menu__keys">Keyboard: WASD · Space to fly · Shift to roll or air dash (one per flight; fly through gold gates to recharge) · Q/E to look · F to interact · M for map.</p></div>
  </dialog>
  <article class="tw-card" aria-live="polite"></article>
  <nav class="tw-stops" aria-label="Islands">
    <button class="tw-arrow" type="button" data-step="-1" aria-label="Previous island">‹</button>
    <ol></ol>
    <button class="tw-arrow" type="button" data-step="1" aria-label="Next island">›</button>
  </nav>
  <p class="tw-hint">WASD or arrows to walk · Space to fly · Shift to roll/dash · Q/E to look · F to interact · M for map</p>
  <aside class="tw-keylegend" aria-label="Keyboard controls: WASD move, Q and E look, F interact, Space jump or flap">
    <div class="tw-keylegend__move"><div class="tw-keylegend__keys" aria-hidden="true"><kbd>W <i>↑</i></kbd><kbd>A <i>←</i></kbd><kbd>S <i>↓</i></kbd><kbd>D <i>→</i></kbd></div><span>Move</span></div>
    <div class="tw-keylegend__look"><div aria-hidden="true"><kbd>Q <i>↶</i></kbd><kbd>E <i>↷</i></kbd></div><span>Look</span></div>
    <div class="tw-keylegend__interact"><kbd aria-hidden="true">F</kbd><span>Interact</span></div>
    <div class="tw-keylegend__lift"><kbd aria-hidden="true">Space</kbd><span>Jump / Flap</span></div>
  </aside>
  <p class="tw-ringhud" role="status"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7.5"/></svg><span><b>Ring</b> Bring it to the computer</span></p>
  <p class="tw-toast" role="status"></p>
  <div class="tw-coach" aria-hidden="true"><span class="tw-coach__hand"></span><b class="tw-coach__touch">Tap to walk · drag to look</b><b class="tw-coach__keys">WASD to walk · Q/E to look</b><b class="tw-coach__ex">Tap a project ring to explore</b></div>
</div>`;

function glowTex() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,230,170,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const BAKE_GAIN = 2.0; // light maps are stored at half brightness
const LINKS = { 'All projects': '/projects', 'Résumé PDF': '/resume', 'GitHub': 'https://github.com/lmansf', 'Email me': 'mailto:lmansf96@gmail.com', 'LinkedIn': 'https://www.linkedin.com/in/lmansf96' };
const COLORS = { data: '#56c2d8', ai: '#9b8cff', workshop: '#c8f169', oak: '#ff7a59', about: '#ff8fb1' };

// Island bases (grass top and rocky underside) come from islandBase() in twilight.js (Environments).
const clearings = id => EXHIBITS.filter(e => e.isle === id).map(e => [e.at[0], e.at[1], id === 'about' ? 1.0 : .6]); // career: the station stands ~.5 behind its ring, keep .45 round it clear
function scatter(g, r, n, avoid = [], id) {
  avoid = avoid.concat(clearings(id));
  for (let i = 0; i < n; i++) {
    const a = rnd() * 6.28, d = r * (.55 + rnd() * .38) * outlineAt(ISLANDS.find(q => q.id === id) || {}, Math.atan2(Math.sin(a), Math.cos(a))), x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (avoid.some(([ax, az, ar]) => Math.hypot(x - ax, z - az) < ar)) continue;
    const k = rnd(), open = id === 'about'; // career island stays open (review 14): one small tree at the edge, low bushes and rocks
    if (open && k < .35 && (g.userData.edgeTree || d < r * .85)) continue;
    const o = k < .35 ? (id === 'data' ? cityTree(.48 + rnd() * .1) : twTree(open ? .38 : .42 + rnd() * .22)) : (k < .65 ? twBush(open ? .6 : .9) : twRock(.8)); if (open && k < .35) g.userData.edgeTree = true;
    o.position.set(x, 0, z); o.rotation.y = rnd() * 6; if (id !== 'data' || k < .35) g.add(o); // data plaza: street trees only, no bushes or rocks; still built so the random streams stay the same (r3 slice)
  }
}
function stones(g, pts) {
  const curve = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, .02, z)));
  const n = Math.round(curve.getLength() / .22), geos = [], cTop = new THREE.Color('#9a93b4'), cSide = new THREE.Color('#6a6488'), cc = new THREE.Color();
  for (let i = 0; i <= n; i++) {
    const p = curve.getPoint(i / n), geo = soft(new THREE.CylinderGeometry(.08 + rnd() * .03, .09, .03, 12), .08, 9);
    geo.rotateY(rnd() * 3); geo.translate(p.x, .028, p.z);
    const pos = geo.attributes.position, col = new Float32Array(pos.count * 3), tone = .92 + (i % 3) * .06;
    for (let k = 0; k < pos.count; k++) { const top = THREE.MathUtils.clamp((pos.getY(k) - .013) / .03, 0, 1); cc.copy(cSide).lerp(cTop, top).multiplyScalar(tone); cc.toArray(col, k * 3); }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geos.push(geo);
  }
  const merged = mergeGeometries(geos);
  geos.forEach(gg => gg.dispose());
  if (!merged) return;
  const s = mesh(merged, SM('#ffffff', { vertexColors: true }));
  s.name = 'PathStones'; s.castShadow = false; s.userData.ground = true; s.userData.noCollide = true; g.add(s); // baked light map like the turf they sit on
}

// ── Island identities ──
function cat() {
  const g = new THREE.Group(), fur = M('#e0884a');
  const b = mesh(new THREE.SphereGeometry(.12, 12, 10), fur, 0, .12, 0); b.scale.set(.9, 1.1, 1.2); g.add(b);
  g.add(mesh(new THREE.SphereGeometry(.085, 12, 10), fur, 0, .27, .07));
  for (const s of [-1, 1]) { const e = mesh(new THREE.ConeGeometry(.03, .07, 4), fur, s * .05, .35, .07); g.add(e); }
  const tail = new THREE.CatmullRomCurve3([[0, .06, -.12], [.08, .1, -.2], [.1, .25, -.18]].map(p => new THREE.Vector3(...p)));
  const tailM = mesh(new THREE.TubeGeometry(tail, 10, .018, 5), fur); g.add(tailM); g.userData.tail = tailM;
  return g;
}
function workshop() {
  const g = new THREE.Group();
  // A cozy enterable brick shed with a butterfly shingle roof, lit window, and cutaway electronics interior.
  const shed = new THREE.Group(); shed.position.set(-.6, 0, -.5); shed.rotation.y = .5;
  shed.userData.shedHollow = { hw: .56, hd: .40, doorX: -.20, doorW: .38 };
  const shedM = twShed(); if (shedM) shed.add(shedM); else { // Blender shed (Environments); code shed as fallback
  tadd(shed, new THREE.BoxGeometry(1, .7, .75), PM('bricks'), 0, .35, 0);
  for (const s of [-1, 1]) { const r = tadd(shed, new THREE.BoxGeometry(1.18, .06, .52), PM('shingles'), 0, .84, s * .19); r.rotation.x = s * .6; }
  tadd(shed, new THREE.BoxGeometry(.28, .44, .03), PM('wood'), .22, .22, .38);
  tadd(shed, new THREE.PlaneGeometry(.24, .18), new THREE.MeshBasicMaterial({ color: TW.lamp[0], toneMapped: false }), -.24, .44, .38);
  }
  const shedIn = buildShedInterior(); shed.add(shedIn);
  const shedGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: '#ffc46a', transparent: true, opacity: .68, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  shedGlow.name = 'ShedDoorGlow'; shedGlow.raycast = () => {}; shedGlow.renderOrder = 4;
  shedGlow.position.set(-.20, .30, .44); shedGlow.scale.set(.52, .62, 1);
  shed.add(shedGlow);
  g.add(shed);
  // Antenna with pulsing Wi-Fi rings, for the cat finder.
  const WS = LAYOUT2 ? FOOTPRINT_SPREAD.workshop : 1; // v2: stations follow their spread rings (C&P 16:40)
  const mast = new THREE.Group(); mast.position.set(.95 * WS, 0, -.75 * WS);
  tadd(mast, new THREE.CylinderGeometry(.025, .04, 1.3, 10), SM(TW.metal, { metalness: .5, roughness: .4 }), 0, .65, 0);
  tadd(mast, new THREE.SphereGeometry(.05, 12, 10), new THREE.MeshBasicMaterial({ color: TW.spirit[1], toneMapped: false }), 0, 1.32, 0);
  const rings = [];
  for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(.2, .012, 6, 24, Math.PI * .8), new THREE.MeshBasicMaterial({ color: TW.spirit[1], transparent: true, toneMapped: false })); t.material.userData.unlit = true; t.name = 'WifiRing'; t.position.y = 1.32; t.rotation.z = Math.PI * .1; rings.push(t); mast.add(t); t.userData.live = true; }
  g.add(mast);
  const c = cat(); c.position.set(.25 * WS, 0, .65 * WS); c.rotation.y = -.6; g.add(c); c.userData.live = true;
  // The tinker desk: Owl OS on a brass-framed screen, and the ring beside it.
  const desk = new THREE.Group(); desk.position.set(.45 * WS, 0, .2 * WS); desk.rotation.y = -.75; desk.scale.setScalar(.95); desk.userData.boxCol = [4, 2]; g.add(desk);
  const rect = (w, h) => { const r = new THREE.Shape(); r.moveTo(-w, -h); r.lineTo(w, -h); r.lineTo(w, h); r.lineTo(-w, h); r.lineTo(-w, -h); return r; };
  const top = tadd(desk, new THREE.ExtrudeGeometry(rect(.5, .25), { depth: .05, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 3 }), PM('wood'), 0, .55, 0); top.rotation.x = -Math.PI / 2;
  const leg = lathe([[0, 0], [.05, 0], [.045, .06], [.03, .15], [.045, .3], [.03, .45], [.04, .52], [0, .52]], 12);
  for (const [x, z] of [[-.43, -.19], [.43, -.19], [-.43, .19], [.43, .19]]) tadd(desk, leg, PM('wood'), x, 0, z);
  const mon = new THREE.Group(); mon.position.set(-.1, .6, -.07); desk.add(mon);
  tadd(mon, new THREE.ExtrudeGeometry(rect(.28, .21), { depth: .07, bevelEnabled: true, bevelSize: .035, bevelThickness: .03, bevelSegments: 4 }), SM(TW.metal, { metalness: .6, roughness: .35 }), 0, .34, -.05);
  tadd(mon, lathe([[0, 0], [.13, 0], [.12, .03], [.04, .06], [.035, .14], [0, .14]], 16), SM(TW.metal, { metalness: .6, roughness: .35 }));
  const offT = osTex(false), onT = osTex(true);
  const scr = tadd(mon, new THREE.PlaneGeometry(.5, .38), new THREE.MeshBasicMaterial({ map: offT, toneMapped: false }), 0, .34, .056); scr.castShadow = false;
  const glow = new THREE.PointLight('#5a8cff', 1.2, 2); glow.position.set(0, .35, .4); mon.add(glow);
  const ring = tadd(desk, new THREE.TorusGeometry(.06, .02, 12, 28), new THREE.MeshStandardMaterial({ color: '#f2b33d', metalness: .9, roughness: .2, emissive: '#7a4a10', emissiveIntensity: .4 }), .3, .66, .08); ring.rotation.x = Math.PI / 2.4; ring.userData.live = true;
  tadd(desk, new THREE.CylinderGeometry(.075, .075, .05, 16), SM(TW.stone[2]), .3, .62, .08);
  for (const [i, col] of [TW.grass[2], TW.roof[1], TW.stone[2]].entries()) tadd(desk, new THREE.BoxGeometry(.2, .045, .14), SM(col), .28, .62 + i * .045, -.15).rotation.y = (rnd() - .5) * .4;
  g.userData = { rings, cat: c, ring, ringHome: ring.position.clone(), ringRot: ring.rotation.clone(), desk, mon, scr, offT, onT, glow, shed, shedIn, shedGlow };
  return g;
}
const MODELSOAK = () => !!model('OakTrunk');
function oak() {
  const g = new THREE.Group();
  const bark = M('#7a5136');
  const trunkM = model('OakTrunk'), canopyM = model('OakCanopy');
  if (trunkM && canopyM) { g.add(trunkM, canopyM); } // sculpted and painted in Blender
  else {
  g.add(mesh(new THREE.CylinderGeometry(.42, .62, 2.1, 12), bark, 0, 1.05, 0));
  for (let i = 0; i < 6; i++) { // root flares
    const a = i * 1.05 + .3, r = mesh(new THREE.CylinderGeometry(.08, .2, .7, 6), bark, Math.cos(a) * .55, .14, Math.sin(a) * .55);
    r.rotation.set(Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2); g.add(r);
  }
  for (const [a, tilt, L] of [[.4, .8, 1.2], [2.3, .9, 1.1], [4, .75, 1.3], [5.4, .95, 1]]) { // limbs
    const limb = mesh(new THREE.CylinderGeometry(.09, .18, L, 7), bark); limb.position.set(Math.cos(a) * .45, 2 + L * .25, Math.sin(a) * .45);
    limb.rotation.set(Math.sin(a) * tilt, 0, -Math.cos(a) * tilt); g.add(limb);
  }
  const canopy = [[0, 3.1, 0, 1.15], [1.05, 2.8, .2, .85], [-1, 2.85, -.1, .9], [.2, 2.75, 1, .8], [-.2, 2.8, -1, .85], [.7, 3.5, -.5, .7], [-.6, 3.55, .5, .7], [0, 3.9, 0, .6], [1.2, 2.4, -.8, .55], [-1.1, 2.35, .9, .55]];
  for (const [x, y, z, r] of canopy) g.add(mesh(new THREE.IcosahedronGeometry(r, 3), M(rnd() < .5 ? '#5a9e4b' : '#6fb257'), x, y, z));
  }
  // The hollow: an arched door with warm light, and a lantern.
  const door = new THREE.Group(); door.position.set(0, 0, MODELSOAK() ? .64 : .58);
  door.add(mesh(new THREE.CircleGeometry(.24, 16, 0, Math.PI), M('#2a170c'), 0, .5, 0), mesh(new THREE.PlaneGeometry(.48, .5), M('#2a170c'), 0, .25, 0));
  door.add(mesh(new THREE.PlaneGeometry(.36, .42), M('#ffcf7a', { emissive: '#ffb347', emissiveIntensity: 1 }), 0, .23, .005));
  door.userData.oakEgg = true; g.add(door);
  const egg = mesh(new THREE.SphereGeometry(.07, 14, 10), M('#f4efe2', { flatShading: false }), -.1, .07, .72); egg.scale.y = 1.3; egg.visible = false; egg.userData.live = true; g.add(egg); g.userData.egg = egg;
  const light = new THREE.PointLight('#ffb347', 2.5, 2.2); light.position.set(0, .35, .9); g.add(light);
  const lan = twLantern(true); lan.position.set(.55, 0, .75); g.add(lan);
  // Games: an arcade cabinet, a crow on a limb, an Owl Park sign.
  const cab = new THREE.Group(); cab.position.set(-.95, 0, .75); cab.rotation.y = .5;
  cab.add(mesh(new THREE.BoxGeometry(.34, .7, .3), M('#3a3f8f'), 0, .35, 0));
  const scr = mesh(new THREE.PlaneGeometry(.26, .2), M('#ff9e7a', { emissive: '#ff7a59', emissiveIntensity: .8 }), 0, .5, .151); cab.add(scr); g.userData.arcade = scr;
  cab.add(mesh(new THREE.BoxGeometry(.3, .05, .14), M('#2a2e66'), 0, .32, .18));
  g.add(cab);
  const crow = new THREE.Group(); crow.position.set(1.15, 2.55, .45);
  crow.add(mesh(new THREE.SphereGeometry(.09, 10, 8), M('#1c1f26'), 0, 0, 0), mesh(new THREE.SphereGeometry(.06, 10, 8), M('#1c1f26'), .07, .07, 0));
  const cb = mesh(new THREE.ConeGeometry(.02, .07, 5), M('#3a3f48'), .14, .07, 0); cb.rotation.z = -Math.PI / 2; crow.add(cb);
  g.add(crow);
  const sg = sign('Owl Park', '#2f6b3f'); sg.position.set(1, 0, 1); sg.rotation.y = -.6; sg.scale.setScalar(.85); g.add(sg);
  return g;
}
function signpost(names) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(.035, .045, 1.1, 6), M(C.bark), 0, .55, 0));
  names.forEach(([text, yaw], i) => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d');
    x.fillStyle = '#e9cfa0'; x.fillRect(0, 0, 256, 64); x.fillStyle = '#3a2a1c'; x.font = '600 30px "Schibsted Grotesk", sans-serif'; x.textBaseline = 'middle'; x.fillText(text, 16, 34);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const board = new THREE.Group(); board.position.y = .95 - i * .14; board.rotation.y = yaw;
    const b = mesh(new THREE.BoxGeometry(.55, .11, .025), [M('#e9cfa0'), M('#e9cfa0'), M('#e9cfa0'), M('#e9cfa0'), new THREE.MeshStandardMaterial({ map: t }), new THREE.MeshStandardMaterial({ map: t })]);
    b.position.x = .27; board.add(b); g.add(board);
  });
  return g;
}
function bench() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.BoxGeometry(.5, .04, .16), M('#b07d52'), 0, .2, 0), mesh(new THREE.BoxGeometry(.5, .12, .03), M('#b07d52'), 0, .3, -.07));
  for (const x of [-.2, .2]) g.add(mesh(new THREE.BoxGeometry(.04, .2, .14), M(C.ink), x, .1, 0));
  return g;
}

function dress(def) {
  const g = new THREE.Group(), id = def.id, r = def.r;
  const perch = new THREE.Vector3(0, 0, 0);
  if(ARCHIPELAGO&&id==='about'&&SLICES.about)g.userData.aboutSlice=true;
  if (id === 'about') {
    const t = homeTree(); { const tr = model('HomeTrunk'), cn = model('HomeCanopy'); if (tr && cn) { t.children.slice(0, 6).forEach(c => t.remove(c)); t.add(tr, cn); for (const [o, e, k] of [[tr, '#5a4238', .45], [cn, '#2f7a6a', .3]]) { o.material = o.material.clone(); o.material.emissive = new THREE.Color(e); o.material.emissiveMap = o.material.map; o.material.emissiveIntensity = k; } } } // painted self-light so the trunk and canopy don't drop to near-black on the phone close-up (round 4)
    t.scale.setScalar(1.15); t.position.set(-1.36, 0, -1.36); g.add(t); g.userData.nest = t.userData.nest; g.userData.homeTree = t; // on the rim opposite the landing, about .8 r out (review 22/25), so the stations stand in the open
    const gt = gate(); gt.scale.setScalar(.62); gt.position.set(1.05, 0, -.35); gt.rotation.y = -.5; g.add(gt); g.userData.gate = gt;
    for (let i = 0; i < 2; i++) { const f = flamingo(); f.scale.setScalar(.75); f.position.set(-1.25 + i * .3, 0, .75 + i * .15); f.rotation.y = 1.2 + i; g.add(f); }
    const pb = postbox(); pb.position.set(.6, 0, 1.05); pb.scale.setScalar(1.1); g.add(pb); g.userData.pb = pb;
    const b = bench(); b.position.set(-.35, 0, 1.25); b.rotation.y = .2; g.add(b);
    const stump = mesh(new THREE.CylinderGeometry(.16, .2, .25, 9), M(C.bark), .35, .12, .35); g.add(stump);
    const l = twLantern(true); l.position.set(1.4, 0, .5); g.add(l);
    perch.set(.35, .25, .35);
    scatter(g, r, 8, [[-1.36, -1.36, 1], [1.05, -.35, .9], [-1.1, .8, .5], [.6, 1.05, .4], [-.35, 1.25, .4], [.35, .35, .4], [1.4, .5, .3]], 'about');
    stones(g, [[-.9, 1.6], [-.2, .9], [.3, .4], [1.2, -.1], [2.1, -.6]]);
  } else if (id === 'data') {
    // A lantern-lit data city: stone towers and halls whose walls carry live
    // screens (the fraud model, attendance forecast, member segments, a query),
    // screens set into the street, and light flowing along lanes in the paving.
    const screens = [], deco = new THREE.Group(); deco.name='LegacyDataLanes';deco.userData.noCollide = true; g.add(deco);
    const face = .25; // turn screens toward the usual camera
    const tower = (x, z, r, h, kind, sw = .7) => {
      const t = new THREE.Group(); t.position.set(x, 0, z); t.rotation.y = face; g.add(t);
      tadd(t, soft(lathe([[0, 0], [r * 1.15, 0], [r * 1.1, .1], [r, .4], [r * .96, h * .5], [r * 1.02, h * .85], [r * .98, h], [r * 1.08, h + .06], [r * 1.08, h + .12], [0, h + .12]], 28), .02, 4), PM('bricks'));
      tadd(t, lathe([[0, r * 2.4], [r * .2, r * 2.1], [r * .55, r * 1.3], [r * 1.05, r * .3], [r * 1.35, 0], [r * 1.25, -.05], [0, -.05]], 28), PM('shingles'), 0, h + .14, 0);
      const band = tadd(t, new THREE.TorusGeometry(r * 1.1, .03, 8, 36), SM(TW.metal, { metalness: .6, roughness: .35 }), 0, h + .08, 0); band.rotation.x = Math.PI / 2;
      for (let i = 0; i < 5; i++) { const a = 1.4 + i * 1.05, y = .5 + (i % 3) * h * .28; const w = tadd(t, new THREE.PlaneGeometry(.1, .15), new THREE.MeshBasicMaterial({ color: TW.lamp[0], toneMapped: false }), Math.sin(a) * r * 1.0, y, Math.cos(a) * r * 1.0); w.rotation.y = a; w.castShadow = false; }
      if (kind) { const tex = twScreen(kind); screens.push(tex); const sh = sw * .62;
        tadd(t, new THREE.BoxGeometry(sw + .08, sh + .08, .05), SM(TW.metal, { metalness: .6, roughness: .35 }), 0, h * .55, r + .02);
        const sc = tadd(t, new THREE.PlaneGeometry(sw, sh), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, h * .55, r + .05); sc.castShadow = false; }
      return t;
    };
    const hall = (x, z, w, d, h, rot, kind) => {
      const t = new THREE.Group(); t.position.set(x, 0, z); t.rotation.y = rot; g.add(t);
      tadd(t, new THREE.BoxGeometry(w, h, d), PM('bricks'), 0, h / 2, 0);
      for (const s of [-1, 1]) { const r = tadd(t, new THREE.BoxGeometry(w + .14, .06, d * .62), PM('shingles'), 0, h + d * .2, s * d * .24); r.rotation.x = s * .62; }
      if (kind) { const tex = twScreen(kind); screens.push(tex); const sw = w * .78, sh = Math.min(h * .62, sw * .62);
        tadd(t, new THREE.BoxGeometry(sw + .08, sh + .08, .05), SM(TW.metal, { metalness: .6, roughness: .35 }), 0, h * .52, d / 2 + .02);
        const sc = tadd(t, new THREE.PlaneGeometry(sw, sh), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, h * .52, d / 2 + .05); sc.castShadow = false; }
      return t;
    };
    const hq = tower(.35, -1.3, .55, 2.4, 'fraud', .9);hq.name='CityHQFallback';
    const spire = tadd(hq, new THREE.CylinderGeometry(.015, .02, .6, 6), SM(TW.metal), 0, 2.4 + .14 + .55 * 2.4 + .25, 0);
    tadd(hq, new THREE.SphereGeometry(.07, 14, 10), new THREE.MeshBasicMaterial({ color: TW.lamp[0], toneMapped: false }), 0, 2.4 + .14 + .55 * 2.4 + .58, 0);
    const shift=(root,name)=>{if(ARCHIPELAGO){const p=DATA_CITY_ROOTS[name];root.position.x=p.to[0];root.position.z=p.to[1];root.scale.y=p.sy;root.name='DataFallbackBuilding';}return root;};
    if(ARCHIPELAGO){hq.position.x=.5;hq.position.z=-1.35;}
    shift(hall(-1.55, -1.05, .95, .62, 1.05, .55, 'kpi'),'CityBlock3');
    shift(tower(1.85, -.55, .38, 1.6, 'forecast', .6),'CityTowerB');
    shift(hall(2.2, .85, .78, .55, .8, -1.0, 'segments'),'CityKiosk');
    shift(tower(-2.3, .05, .34, 1.35, 'sql', .56),'CityTowerA');
    shift(tower(-.75, -2.45, .32, 1.9, null),'CityBlock2');shift(tower(1.35, -2.3, .28, 1.3, null),'CityBlock4');
    // Screens set into the street, showing data in motion.
    for (const [x, z, w, h, rot] of [[.35, -.15, 1.3, .7, face], [-1.0, .35, .9, .45, .6]]) {
      const tex = twScreen('flow', 256, 128); screens.push(tex);
      const fr = tadd(deco, new THREE.BoxGeometry(w + .08, .03, h + .08), SM(TW.stone[2]), x, .03, z); fr.rotation.y = rot; fr.castShadow = false;
      const sc = tadd(deco, new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), x, .05, z); sc.rotation.set(-Math.PI / 2, 0, rot); sc.castShadow = false;
    }
    // Lanes of light flowing through the paving, from the main tower outward.
    const laneMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: sway, c: { value: new THREE.Color(TW.spirit[1]) } }, // spirit cyan leads on the data island (Tech Art light.py, G3/G7)
      vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'uniform float t; uniform vec3 c; varying vec2 vU; void main(){ float d = fract(vU.x*5. - t*.6); float e = smoothstep(0.,.25,vU.y)*smoothstep(1.,.75,vU.y); gl_FragColor = vec4(c, e*(.07 + smoothstep(.0,.15,d)*smoothstep(.45,.15,d)*.22)); }' });
    for (const [x2, z2] of [[-1.55, -1.05], [1.85, -.55], [2.2, .85], [-2.3, .05], [-1.3, 1.35], [2.6, 2.2], [-2.8, -1.6]]) {
      const ax = .35, az = -1.3, dx = x2 - ax, dz = z2 - az, L = Math.hypot(dx, dz);
      const lane = new THREE.Mesh(new THREE.PlaneGeometry(L, .035), laneMat); lane.rotation.set(-Math.PI / 2, 0, -Math.atan2(dz, dx)); lane.position.set(ax + dx / 2, .045, az + dz / 2); deco.add(lane);
    }
    // Lantern strings between the towers.
    for (const [a, b] of [[[.35, 2.2, -1.3], [-1.55, 1.25, -1.05]], [[.35, 2.0, -1.3], [1.85, 1.45, -.55]], [[1.85, 1.3, -.55], [2.2, 1.0, .85]], [[-1.55, 1.2, -1.05], [-2.3, 1.2, .05]]])
      deco.add(lanternString(new THREE.Vector3(...a), new THREE.Vector3(...b), .3, 8));
    const l1 = twLantern(true); l1.position.set(.95, 0, .45); g.add(l1);
    g.userData.screens = screens;
    perch.set(.4, 0, .75);
    scatter(g, r, 6, [[0, 0, 2.7], [-1.3, 1.35, 1]], 'data');
  } else if (id === 'workshop') {
    const w = workshop(); g.add(w); g.userData.ws = w;
    perch.set(-.45, 0, .6);
    const wsS = LAYOUT2 ? FOOTPRINT_SPREAD.workshop : 1;
    g.userData.wsScale = wsS;
    scatter(g, r, 6, [[-.6, -.5, .9], [.95 * wsS, -.75 * wsS, .4], [.45 * wsS, .2 * wsS, .8], [-1.52 * wsS, -.02 * wsS, .55], [-.45, .6, .45], [.25 * wsS, .65 * wsS, .3], ...(LAYOUT2 ? [[.4, 1.2, .55]] : [])], 'workshop');
  } else if (id === 'ai') {
    const aiS = LAYOUT2 ? FOOTPRINT_SPREAD.ai : 1;
    g.userData.aiScale = aiS;
    // The Signal Loom courtyard supplies its own quiet mineral paths.
    for (const [tx, tz] of [[0.28 * aiS, -1.78 * aiS], [-1.70 * aiS, 1.25 * aiS]]) {
      const tr = cityTree(.44); tr.position.set(tx, 0, tz); tr.traverse(o => { if (o.isMesh) o.castShadow = false; }); g.add(tr);
    }
    const l = twLantern(true); l.position.set(1.48 * aiS, 0, 1.18 * aiS); g.add(l);
    perch.set(-1.62 * aiS, 0, -.10 * aiS);
  } else if (id === 'oak') {
    const o = oak(); o.position.set(0, 0, -.2); g.add(o); g.userData.oak = o;
    perch.set(0, 0, 1.95); // outside the hollow oak's door
    scatter(g, r, 6, [[0, -.2, 1.4], [-.95, .75, .4], [1, 1, .5], [.5, 1.05, .3]], 'oak');
  }
  dressProps(id, g); // Characters & Props: Blender models replace the code-built pieces
  // Detach unused hidden fallback primitives left behind when GLB props replaced them (lanterns, Wi-Fi mast)
  // and keep the hidden oak Easter egg detached until the door is clicked.
  g.traverse(o => {
    if (o.userData && o.userData.lantern && o.userData.cp) {
      for (const c of [...o.children]) if (c.isMesh && !c.visible) { o.remove(c); if (c.geometry) c.geometry.dispose(); }
    }
  });
  if (id === 'workshop' && g.userData.ws) {
    const rings = g.userData.ws.userData.rings || [], mast = rings[0] && rings[0].parent;
    if (mast) for (const c of [...mast.children]) if (c.isMesh && !c.visible && !rings.includes(c)) { mast.remove(c); if (c.geometry) c.geometry.dispose(); }
  }
  if (id === 'oak' && g.userData.oak && g.userData.oak.userData.egg && !g.userData.oak.userData.egg.visible) {
    g.userData.oak.remove(g.userData.oak.userData.egg);
  }
  return { g, perch };
}

function bridge(a, b) {
  const g = new THREE.Group();
  const pa = new THREE.Vector3(...a), pb = new THREE.Vector3(...b);
  const mid = pa.clone().lerp(pb, .5); mid.y -= pa.distanceTo(pb) * .08;
  const curve = new THREE.QuadraticBezierCurve3(pa, mid, pb); g.userData.curve = curve;
  const L = curve.getLength(), n = Math.round(L / .17), up = new THREE.Vector3(0, 1, 0);
  const plank = new THREE.BoxGeometry(.13, .03, .42), wood = M('#b98a5e'), wood2 = M('#a47750');
  for (let i = 1; i < n; i++) {
    const t = i / n, p = curve.getPoint(t), tan = curve.getTangent(t);
    const m = mesh(plank, i % 3 ? wood : wood2); m.position.copy(p);
    m.quaternion.setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(), tan, up)); m.rotateY(Math.PI / 2); m.rotateZ((rnd() - .5) * .08);
    g.add(m);
  }
  const side = new THREE.Vector3().subVectors(pb, pa).cross(up).normalize().multiplyScalar(.22);
  for (const s of [1, -1]) {
    const off = side.clone().multiplyScalar(s);
    const rope = new THREE.QuadraticBezierCurve3(pa.clone().add(off).setY(pa.y + .32), mid.clone().add(off).setY(mid.y + .3), pb.clone().add(off).setY(pb.y + .32));
    g.add(mesh(new THREE.TubeGeometry(rope, 40, .015, 5), M('#d8c39a')));
    for (let i = 0; i <= 8; i++) { const t = i / 8, p = curve.getPoint(t).add(off), r2 = rope.getPoint(t); const post = mesh(new THREE.CylinderGeometry(.01, .01, r2.y - p.y, 4), M('#d8c39a')); post.position.set(p.x, (p.y + r2.y) / 2, p.z); g.add(post); }
  }
  return g;
}

function cloud(s) {
  const m = twCloud(s); if (m) return m; // Blender clouds (Environments); code puffs as fallback
  const g = new THREE.Group();
  const n = 4 + (rnd() * 4 | 0);
  for (let i = 0; i < n; i++) { const r = (.4 + rnd() * .5) * s; g.add(mesh(new THREE.IcosahedronGeometry(r, 1), M('#b9b2d8', { roughness: 1, emissive: '#ffb59a', emissiveIntensity: .12, flatShading: false }), (i - n / 2) * .55 * s, (rnd() - .3) * .35 * s, (rnd() - .5) * .5 * s)); }
  g.traverse(o => { o.castShadow = false; o.receiveShadow = false; });
  return g;
}

export async function init(root) {
  // Yield between heavy island construction on a cold, covered visit. Preserve build order and RNG.
  const coveredBoot = !!window.__twLoaderOpaque;
  const breathe = () => new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve, 0)));
  const wrap = root.querySelector('.tw'), canvas = wrap.querySelector('canvas'); let arcade=null,handheld=null; if (LAYOUT2) wrap.dataset.layout = 'v2';
  const card = wrap.querySelector('.tw-card'), list = wrap.querySelector('.tw-stops ol'), labelBox = wrap.querySelector('.tw-labels');
  const toast = wrap.querySelector('.tw-toast'), where = wrap.querySelector('.tw-where');
  // The island pill opens a list of this island's projects; picking one walks the owl there and opens it (Playtester 19:01).
  const whereBtn = where.querySelector('.tw-where__btn'), whereList = where.querySelector('.tw-where__list');
  const whereOpen = o => { whereList.hidden = !o; whereBtn.setAttribute('aria-expanded', String(o)); if(o){clearViewKeys();closeGuide();} };
  function closeGuide(restore=false) { card.classList.remove('open'); card.querySelector('.tw-card__head')?.setAttribute('aria-expanded','false'); if(restore)whereBtn.focus({preventScroll:true}); }
  function fillWhere(d) { whereOpen(false); whereList.innerHTML = `<li class="tw-where__heading">Explore this island</li><li class="tw-where__teaser">${guideTeaser[d.id] || ''}</li><li><button type="button" class="tw-guidebtn">Island overview <span>↗</span></button></li>`;
    if(CRESCENT){const li=document.createElement('li');li.className='tw-where__heading';li.textContent='Flight routes';whereList.append(li);const free=document.createElement('li');free.innerHTML='<button type="button" data-free-flight>Take flight freely ↗</button>';whereList.append(free);for(const pair of CRESCENT_LINKS.filter(p=>p.includes(d.id))){const j=ISLANDS.findIndex(x=>x.id===pair.find(y=>y!==d.id)),l=document.createElement('li'),b=document.createElement('button');b.type='button';b.dataset.flightTo=j;b.textContent='Fly to '+ISLANDS[j].label+' ↗';l.append(b);whereList.append(l);const scenic=document.createElement('li'),sb=document.createElement('button');sb.type='button';sb.dataset.flightTo=j;sb.dataset.flightScenic='true';sb.textContent='Scenic route to '+ISLANDS[j].label+' ↗';scenic.append(sb);whereList.append(scenic);}const h=document.createElement('li');h.className='tw-where__heading';h.textContent='Projects';whereList.append(h);}
    if(d.id==='data'&&attendancePark){const li=document.createElement('li'),b=document.createElement('button');b.type='button';b.textContent='Visit Tomorrow Park ↗';b.dataset.attendanceVisit='true';li.append(b);whereList.append(li);}
    if(d.id==='workshop'&&atlasBench){const li=document.createElement('li'),b=document.createElement('button');b.type='button';b.textContent='Visit Atlas field bench ↗';b.dataset.atlasVisit='true';li.append(b);whereList.append(li);}
    if(d.id==='ai'&&robotYard){const li=document.createElement('li'),b=document.createElement('button');b.type='button';b.textContent='Visit crew workyard ↗';b.dataset.yardVisit='true';li.append(b);whereList.append(li);}
    for (const x of EXHIBITS.filter(x => x.isle === d.id)) { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.textContent = x.title; if(x.id==='quack-query'&&quackSluice){li.style.cssText='display:flex;align-items:center;gap:4px';b.dataset.quackVisit='true';b.textContent='Quack Query ↗';b.style.cssText='flex:1;min-width:0;width:auto;min-height:44px';const detail=document.createElement('button');detail.type='button';detail.dataset.id=x.id;detail.textContent='Details';detail.setAttribute('aria-label','Quack Query project details');detail.style.cssText='width:auto;flex:none;min-height:44px;color:#e8d5ac;padding:7px 10px';li.append(b,detail);}else{b.dataset.id = x.id;li.append(b);}whereList.append(li); }
    if(d.id==='oak'&&OAK_PATCH_FALLBACK){const li=document.createElement('li'),a=document.createElement('a');a.href='/projects#patch-board';a.textContent='Patch Board project details ↗';li.append(a);whereList.append(li);}
  }
  whereBtn.addEventListener('click', () => whereOpen(whereList.hidden && whereList.children.length > 0));
  whereList.addEventListener('click', ev => {if(ev.target.closest('[data-quack-visit]')){whereOpen(false);if(mode==='map')setMode('walk');approachQuackCanal();wrap.focus({preventScroll:true});return;}if(ev.target.closest('[data-atlas-visit]')){whereOpen(false);if(mode==='map')setMode('walk');approachAtlasBench();wrap.focus({preventScroll:true});return;}if(ev.target.closest('[data-attendance-visit]')){whereOpen(false);if(mode==='map')setMode('walk');approachAttendancePark();return;}if(ev.target.closest('[data-yard-visit]')){whereOpen(false);if(mode==='map')setMode('walk');approachRobotYard();return;}if(ev.target.closest('[data-free-flight]')){whereOpen(false);if(mode==='map')setMode('walk');startFreeFlight();return;} const f=ev.target.closest('[data-flight-to]');if(f){whereOpen(false);if(mode==='map')setMode('walk');requestFlight(+f.dataset.flightTo,f.dataset.flightScenic==='true');return;}if(ev.target.closest('.tw-guidebtn')) { whereOpen(false); if(mode==='map')setMode('walk'); card.classList.add('open'); card.querySelector('.tw-card__head')?.setAttribute('aria-expanded','true'); card.querySelector('.tw-card__head')?.focus({preventScroll:true}); return; } const b = ev.target.closest('button[data-id]'); if (!b) return; whereOpen(false); const e = ex.list.find(x => x.id === b.dataset.id); if (e) { whereBtn.focus({preventScroll:true}); walkToExhibit(e); } });
  wrap.addEventListener('keydown', ev => { if (ev.key === 'Escape') { if(!whereList.hidden) { whereOpen(false); whereBtn.focus(); } else if(card.classList.contains('open')) closeGuide(true); } });
  wrap.addEventListener('pointerdown', ev => { if (!whereList.hidden && !where.contains(ev.target)) whereOpen(false); });
  const menu = wrap.querySelector('.tw-menu'), menuBtn = wrap.querySelector('.tw-menubtn');
  menuBtn.addEventListener('click', () => { clearViewKeys();if(CRESCENT){clearGuidance(true);if(airborne||launchT>=0)returnFromFreeFlight();clearTouchFlight();dockIntent=null;}whereOpen(false); closeGuide(); keys.clear(); target = null; pendingEx = null; route = []; shiftHeld = false; clearRoll(); stopAirActions(); menu.showModal(); });
  menu.querySelector('.tw-menu__close').addEventListener('click', () => menu.close());
  menu.addEventListener('click', e => { if(e.target===menu) { const r=menu.getBoundingClientRect(); if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)menu.close(); } });
  menu.addEventListener('close', () => menuBtn.focus({preventScroll:true}));
  const toastSay = msg => { toast.textContent = msg; toast.classList.add('on'); clearTimeout(toastSay.t); toastSay.t = setTimeout(() => toast.classList.remove('on'), 4500); };
  // Classic view: the current site, one tap away. The real site remembers the
  // choice (localStorage, plus ?view=classic in links), so return visits open
  // straight into whichever view the visitor last used.
  wrap.querySelector('.tw-classic').addEventListener('click', () => { try { localStorage.setItem('lm-view', 'classic'); } catch (e) {} });

  // Procedural Web Audio soundscape & foley (lazy-unlocked on first gesture, zero external audio assets).
  const audio = createAudio({ reduce });
  const topNav = wrap.querySelector('.tw-menu__settings');
  let audioBtn = null;
  if (topNav) {
    audioBtn = document.createElement('button');
    audioBtn.type = 'button'; audioBtn.className = 'tw-audiobtn';
    const syncAudioBtn = () => {
      const m = audio.isMuted();
      audioBtn.textContent = m ? 'Sound off' : 'Sound';
      audioBtn.setAttribute('aria-pressed', String(!m));
      audioBtn.setAttribute('aria-label', m ? 'Unmute ambient sound and effects' : 'Mute ambient sound and effects');
    };
    syncAudioBtn();
    audioBtn.addEventListener('click', () => { audio.unlock(); audio.toggleMuted(); syncAudioBtn(); if (!audio.isMuted()) audio.playLantern(true); });
    topNav.append(audioBtn);
  }
  const unlockAudio = () => audio.unlock();
  addEventListener('pointerdown', unlockAudio, { once: true, passive: true });
  addEventListener('keydown', unlockAudio, { once: true, passive: true });

  const phone = innerWidth < 760 || matchMedia('(pointer: coarse)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !(phone&&new URLSearchParams(location.search).get('keeperAA')==='off'), powerPreference: 'high-performance' });
  const maxDpr = Math.min(devicePixelRatio || 1, phone ? 1.35 : 1.5);
  // Start phones at native CSS resolution, then earn detail once frame pacing is stable.
  let curDpr = Math.min(maxDpr, phone ? 1 : 1.25);
  renderer.setPixelRatio(curDpr);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.2;
  // Phones skip the live shadow map (style bible: baked light plus the owl's blob
  // shadow on phones). Desktop uses a tight 1024 shadow frustum focused on the
  // active island in walk mode (and disables it in aerial map view).
  renderer.shadowMap.enabled = !phone; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = !phone;
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(TW.fog, 26, 70);
  const camera = new THREE.PerspectiveCamera(40, 1, .1, ARCHIPELAGO ? 520 : 200);
  // Gentle bloom on lanterns, screens and sparks (fx.js); null means plain rendering.
  const fx = makeBloom(renderer, scene, camera, { phone, archipelago:ARCHIPELAGO }), bursts = [];

  // Sky dome: Lantern Twilight gradient with directional warm sunset horizon halo & subtle twinkling zenith stars.
  const oakSky={value:0}, archTint={value:new THREE.Color('#4e779b')}, tintTarget=new THREE.Color(), fogTarget=new THREE.Color();
  const SKY_TINTS={data:'#6398b0',ai:'#797ab7',workshop:'#bd9a77',about:'#b18b87'};
  const ATMO_FOG={data:'#718fa4',ai:'#777999',workshop:'#a1908c',about:'#b3a2a2'};
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(EXPANSE_ON&&ARCHIPELAGO?EXPANSE_SKY_RADIUS:ARCHIPELAGO?300:90, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uT: sway, uOak: oakSky, uTint:archTint },
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float uT; uniform float uOak; uniform vec3 uTint; varying vec3 vP;
      #define ARCHIPELAGO_SKY ${ARCHIPELAGO?1:0}
      float hash3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      void main(){
        vec3 d = normalize(vP); float h = d.y;
        vec3 sunD = normalize(vec3(-.78, .08, -.56));
        float sd = max(0., dot(d, sunD));
        vec3 c;
        #if ARCHIPELAGO_SKY
          // The selected archipelago sky used to overwrite the entire old
          // gradient and star calculation with mix(c,ac,1). Compile only
          // the chosen sky so no discarded per-fragment work is issued.
          vec3 bottom=.016+uTint*.15, horizon=.085+uTint*.38, middle=.022+uTint*.19, zenith=.009+uTint*.07;
          c=mix(bottom,horizon,smoothstep(-.40,-.018,h));
          c=mix(c,middle,smoothstep(-.015,.28,h));
          c=mix(c,zenith,smoothstep(.30,.80,h));
          c+=vec3(.16,.075,.027)*pow(sd,13.)*smoothstep(-.25,-.02,h)*(1.-smoothstep(.05,.35,h));
        #else
        vec3 low = vec3(.1175,.1338,.2157), hor = vec3(1.677,.3442,.1111), mid = vec3(.1357,.1492,.3487), top = vec3(.0295,.033,.0938);
        c = mix(low, hor, smoothstep(-.35,-.02,h));
        c = mix(c, mid, smoothstep(-.02,.16,h));
        c = mix(c, top, smoothstep(.16,.75,h));
        // Soft sunset horizon halo aligned with the directional sun (-14, 9, -10)
        c += vec3(.52, .20, .09) * pow(sd, 6.) * smoothstep(-.15, .04, h) * (1. - smoothstep(.04, .38, h));
        // Subtle twinkling zenith stars in the deep upper twilight sky
        float stZone = smoothstep(.20, .48, h);
        if (stZone > .001) {
          vec3 cell = floor(d * 68.);
          float rnd = hash3(cell);
          if (rnd > .978) {
            vec3 ctr = normalize(cell + .5);
            float dist = length(d - ctr) * 68.;
            float pt = smoothstep(.24, .03, dist);
            float tw = .65 + .35 * sin(uT * (1.4 + fract(rnd * 91.) * 2.4) + rnd * 62.8);
            vec3 scol = mix(vec3(.78, .86, 1.), vec3(1., .88, .70), fract(rnd * 37.));
            c += scol * pt * tw * stZone * .62;
          }
        }
        #endif
        // Elderwood: pale gold at the sunbreak, blue-green depth below.
        if(uOak>.001){vec3 oc = mix(vec3(.006,.028,.038), vec3(.022,.073,.079), smoothstep(-.34,-.02,h));
        oc = mix(oc, vec3(.012,.053,.080), smoothstep(.05,.42,h));
        float oakSun=max(0.,dot(d,normalize(vec3(.65,.065,-.75))));
        oc += vec3(.26,.12,.036)*pow(oakSun,45.)*smoothstep(-.24,-.02,h)*(1.-smoothstep(.07,.36,h));
        c = mix(c,oc,uOak);}
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })));

  scene.add(new THREE.HemisphereLight('#9fb2e8', '#2a2440', 1.1));
  const fill = new THREE.DirectionalLight('#a9b8ff', .55); fill.position.set(6, 10, 14); scene.add(fill);
  const sun = new THREE.DirectionalLight('#ffb685', 1.6); sun.position.set(-14, 9, -10); sun.castShadow = !phone;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -7.5, right: 7.5, top: 7.5, bottom: -7.5, near: 4, far: 36 }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02;
  scene.add(sun); scene.add(sun.target);

  // Islands.
  const islets = [], bridges = [];
  const isles = [];let robotYard=null, yardFocus=false, attendancePark=null, attendanceFocus=false, quackSluice=null, quackFocus=false, atlasBench=null, atlasFocus=false, ticketStory=null, ticketFocus=false,wingRuntime=null;
  for (const [i, def] of ISLANDS.entries()) {
    const grp = new THREE.Group(); grp.position.set(...def.pos);
    const opts = def.id === 'oak' ? { path: { at: [0, 1.0], toward: Math.PI / 2, w: .5 }, clear: [[0, -.2, 1.12]] } // worn path from the oak's door to the rim, no grass inside the hollow
      : def.id === 'about' ? (() => { const ORDER = ['esports', 'zootampa', 'itpos', 'resume', 'credentials', 'contact'], st = EXHIBITS.filter(e => e.isle === 'about').sort((a, b) => (ORDER.indexOf(a.id) + 99) % 99 - (ORDER.indexOf(b.id) + 99) % 99).map(e => e.at); // résumé path in career order (review 14): esports, zoo gate, IT/POS, credentials and postbox; follows the stations wherever they're placed
          return { path: linkPaths(st), clear: st.map(([x, z]) => [x, z, .55]), lawn: true, cool: [.25, .25, 1.1] }; })() // cool: the bake pools warm around the landing stump (review 28)
      : def.id === 'ai' ? { clear: [...clearings('ai').map(([x, z]) => [x, z, .55]), [0, 0, .95], [0, 1.32, .5], [0, -1.58, .85]], lawn: 'half' }
      : def.id === 'workshop' ? { clear: [...clearings('workshop').map(([x, z]) => [x, z, .5]), [-.6, -.5, .82], [.45 * (LAYOUT2 ? FOOTPRINT_SPREAD.workshop : 1), .2 * (LAYOUT2 ? FOOTPRINT_SPREAD.workshop : 1), .75], [-1.52 * (LAYOUT2 ? FOOTPRINT_SPREAD.workshop : 1), -.02 * (LAYOUT2 ? FOOTPRINT_SPREAD.workshop : 1), .5], [-.45, .6, .45]], lawn: 'half' } // tinker island: grass off the shed interior, project rings, desk and perch
      : def.id === 'data' ? { lanes: ISLANDS.filter(d => d !== def && d.id !== 'oak').map(d => Math.atan2(d.pos[2] - def.pos[2], d.pos[0] - def.pos[0])) } : {}; // cyan light lanes toward the next stops (AI, tinkering, career); the oak lane ran into the towers (review 13)
    const base = islandBase(def.r, i, def.id === 'data' ? 'city' : 'grass', LAYOUT2 ? { ...opts, footprint: a => outlineAt(def, a) } : opts); grp.add(base); // Env a2ca6c1: turf, lip, soil band, underside, grass and plaza follow the footprint
    if (def.id !== 'data') { const gf = grassField(def.r * .9, def.id === 'about' ? 260 : def.id === 'ai' ? 280 : def.id === 'workshop' ? 420 : 650, base.userData.grassAvoid, 0, def.r, def.id === 'about' ? .35 : def.id === 'ai' || def.id === 'workshop' ? .65 : 1, def.id === 'about' ? 1.6 : 0); if(def.id==='ai'){
      // Preserve the original seeded grass generation (and therefore
      // every later island's random sequence). Thin only this instance
      // buffer, leaving its dirt and gravel bedding intact.
      const m=new THREE.Matrix4(),c=new THREE.Color(),pos=new THREE.Vector3();let keep=0;const S=LAYOUT2?FOOTPRINT_SPREAD.ai:1;
      for(let j=0;j<gf.count;j++){gf.getMatrixAt(j,m);pos.setFromMatrixPosition(m);
        if(Math.hypot(pos.x,pos.z)<1.48*S||Math.hypot(pos.x+1.62*S,pos.z+.1*S)<.42||j%2===0)continue;
        if(gf.instanceColor){gf.getColorAt(j,c);gf.setColorAt(keep,c);}gf.setMatrixAt(keep++,m);
      }
      gf.count=keep;gf.instanceMatrix.needsUpdate=true;if(gf.instanceColor)gf.instanceColor.needsUpdate=true;
    } gf.userData.grass = true; grp.add(gf); } // career clumps lifted further (Tech Art 05:18: career should lead in brightness) // career island: a short open lawn (review 14)
    const { g, perch } = dress(def); grp.add(g);
    grp.userData = { def, i, dress: g, perch, base: def.pos[1], phase: i * 1.3 };
    scene.add(grp);
    isles.push(grp);
    if (coveredBoot) await breathe();
  }
  // Expand each authored landform in one pass after every old dress exists.
  // Bridge endpoints and paths share the exact same center-to-center angles.
  const expandedAngles = (id) => (CRESCENT?CRESCENT_LINKS:PAIRS).filter(p=>p.includes(id)).map(p=>{
    const from=ISLANDS.find(d=>d.id===id),other=ISLANDS.find(d=>d.id===p.find(x=>x!==id));
    return Math.atan2(other.pos[2]-from.pos[2],other.pos[0]-from.pos[0]);
  });
  if (ARCHIPELAGO) {
    if(CRESCENT)for(const def of ISLANDS)def.pos=CRESCENT_POS[def.id].slice();
    for (const def of ISLANDS) if(SLICES[def.id]){
      def._slice=SLICES[def.id]; def.r=def._slice.radius; def.pos=(CRESCENT?CRESCENT_POS:NEW_POS)[def.id].slice();
      const grp=isles[ISLANDS.indexOf(def)];grp.position.set(...def.pos);grp.userData.base=def.pos[1];
    }
    if(OAK_SLICE&&!CRESCENT){const oak=ISLANDS.find(d=>d.id==='oak'),ws=ISLANDS.find(d=>d.id==='workshop'); const a=-.596, gap=18.8;
      oak.pos=[ws.pos[0]+Math.cos(a)*gap,oak.pos[1],ws.pos[2]+Math.sin(a)*gap];}
    // Scenery islands remain discrete; no collision with the enlarged content land.
    const scenery=EXPANSE_ON&&CRESCENT?EXPANSE_ISLETS:CRESCENT?[[-31,-2,-21,.75],[25,-2,-15,.7],[31,-3,19,.8],[-25,-3,14,.65],[5,4,-36,.5]].map(expandCrescentPosition):[[-10.5,2.2,-11.8,.75],[10.5,-2.4,-15.5,.7],[44,-2.0,-21.5,1.0],[-25,-2.4,11.5,.85],[25,2.3,11.5,.5]];
    ISLETS.forEach((o,i)=>o.splice(0,4,...scenery[i]));
    for(const def of ISLANDS){
      const slice=def._slice;if(!slice)continue;
      const i=ISLANDS.indexOf(def),grp=isles[i],g=grp.userData.dress,angles=expandedAngles(def.id),paths=slice.paths(angles);
      def._angles=angles;def._paths=paths;
      const clear=slice.clearings(angles).slice();
      if(def.id==='ai')clear.push([...YARD_CENTER,1.12]);
      if(def.id==='workshop')clear.push([...ATLAS_CENTER,.87]);
      for(const e of EXHIBITS)if(e.isle===def.id&&slice.spots[e.id]){e.at=slice.spots[e.id].slice();clear.push([...e.at,.6]);}
      clear.push([slice.perch[0],slice.perch[1],.68]);
      for(const line of paths)for(let n=1;n<line.length;n++){const a=line[n-1],b=line[n],k=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.30);
        for(let j=0;j<=k;j++)clear.push([a[0]+(b[0]-a[0])*j/Math.max(k,1),a[1]+(b[1]-a[1])*j/Math.max(k,1),.64]);}
      for(const child of [...grp.children])if(child!==g)grp.remove(child);
      const aiSpacingBase=def.id==='ai'&&aiVillageSpacing, dataSpacingBase=def.id==='data'&&dataEstuary?.nativeExpansion;
      // Native morphology replaces all placeholder terrain children; never generate a massive discarded seed for the enlarged precinct.
      const base=withTwilightSeed(19091+i*827,()=>islandBase(aiSpacingBase?8.8:dataSpacingBase?10.4:def.r,i,'grass',{footprint:(aiSpacingBase||dataSpacingBase)?()=>1:slice.shape,clear,lawn:true,meadow:false,nativeDetail:.40,nativeFarSpacing:slice.headland?.72:.44,nativeNearSpacing:slice.headland?.40:undefined}));
      // Each author may replace the shared grass texture/vertex palette with a
      // local material. Preserve baked-light tag and world-aligned UVs.
      if(slice.terrainMaterial)slice.terrainMaterial(base,{phone});else if(slice.terrain)slice.terrain(base);else paintArchipelagoTerrain(base,def.id);
      if(slice.heightAware||slice.headland||slice.turfSupport||slice.id==='data')attachTerrainSupport(grp,base,slice);
      if(def.id==='about'&&wingOn()){const roads=buildWingRoads(),station=buildWingStation(grp.userData.turfSupport);station.group.userData.noCollide=true;roads.group.userData.noCollide=true;const shoulders=buildWingShoulders(roads,grp.userData.turfSupport),rhino=createRhinoHabitat(grp.userData.turfSupport,{profile:/[?&]debug\b/.test(location.search)});wingRuntime={roads,station,shoulders,rhino,support:createWingSupport({terrain:grp.userData.turfSupport,roads,station,shoulders})};}
      // Larger land should not balloon the old rim-decoration instance count.
      // The authored architecture/landscaping reads at map distance instead.
      base.traverse(m=>{if(/^(CareerStrata|RimTufts|CliffRoots|OuterGrass)$/.test(m.name)){
        // The two garden islands have authored vegetation. Their old crossed
        // card outer lawn also showed cyan X artifacts in their arrival views.
        if(m.name==='OuterGrass'&&m.isInstancedMesh&&(def.id==='workshop'||def.id==='about')){m.count=0;m.name='ArchipelagoDetailOuterGrass';return;}
        if(m.isInstancedMesh){const nn=Math.min(m.count,Math.ceil((slice.headland?11.2:def.r)*18)),old=m.count,mat=new THREE.Matrix4(),color=new THREE.Color();
          for(let j=0;j<nn;j++){const at=Math.floor(j*old/nn);m.getMatrixAt(at,mat);m.setMatrixAt(j,mat);
            if(m.instanceColor){m.getColorAt(at,color);m.setColorAt(j,color);}}m.count=nn;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;}
          m.name='ArchipelagoDetail'+m.name;
      }});
      // These expanded islands already carry authored sculpted vegetation.
      // Do not allocate the legacy crossed alpha-card interior lawn: at phone
      // size the cloned cards appeared as black X-shaped debris.

      slice.build(g,angles,{phone,heightAt:slice.heightAware?grp.userData.turfSupport.surface:null});if(def.id==='about'&&wingRuntime)g.add(wingRuntime.rhino.group);
      if(def.id==='data')attendancePark=createAttendancePark(g,wrap,{reduced:()=>reduce.matches,draw:()=>draw()});
      if(def.id==='ai'){quackSluice=createQuackSluice(g,wrap,{reduced:()=>reduce.matches,requestDraw:()=>{if(reduce.matches)draw();},onEvent:(...args)=>emit(...args),onDetails:()=>{const e=ex.list.find(e=>e.id==='quack-query');if(e){target=null;route=[];pendingEx=null;quackFocus=false;ex.open(e);if(reduce.matches)draw();}},onApproach:()=>approachQuackCanal()});}
      if(def.id==='about')ticketStory=createTicketStory(g,wrap,{isReduced:()=>reduce.matches,requestDraw:()=>{if(reduce.matches)draw();},onDetails:()=>{const e=ex.list.find(e=>e.id==='itpos');if(e)ex.open(e);},onApproach:()=>{const e=ex.list.find(e=>e.id==='itpos');if(e)walkToExhibit(e);},onEvent:(name,detail)=>{emit(name,detail);if(name==='it-ticket-story-start'){ticketFocus=true;}else if(name==='it-safari-phase'&&detail?.phase==='walk-to-safari'){ticketFocus=false;camSwing=null;}}});
      if(def.id==='workshop')atlasBench=createAtlasBench(g,wrap,{onApproach:()=>approachAtlasBench(),isReduced:()=>reduce.matches,requestDraw:()=>{if(reduce.matches)draw();},onEvent:(name,detail)=>{emit(name,detail);atlasFocus=true;const c=atlasBench.group.getWorldPosition(new THREE.Vector3());camSwing=Math.atan2(owl.position.x-c.x,owl.position.z-c.z);}});
      if(def.id==='ai')robotYard=createRobotYard(g,wrap,{
        isReduced:()=>reduce.matches,requestDraw:()=>{if(reduce.matches)draw();},
        onEvent:(name,detail)=>{emit(name,detail);if(name==='robot-yard-start'){yardFocus=true;const center=robotYard.group.getWorldPosition(new THREE.Vector3());camSwing=Math.atan2(owl.position.x-center.x,owl.position.z-center.z);target=null;pendingEx=null;route=[];}}
      });
      if(def.id==='about'&&wingRuntime&&ticketStory){const q=WING_STATIONS.itpos,e=WING_SPOTS.itpos;ticketStory.group.position.set(q[0],0,q[1]);ticketStory.group.rotation.y=Math.atan2(e[0]-q[0],e[1]-q[1]);}
      if(slice.heightAware){const interactiveRoots=def.id==='ai'?[quackSluice?.group,robotYard?.group]:def.id==='data'?[attendancePark?.group]:def.id==='workshop'?[atlasBench?.group]:def.id==='about'?[ticketStory?.group]:[];for(const root of interactiveRoots)anchorTerrainRoot(root,grp);}
      g.traverse(o=>{if(prefixed(o,SLICE_FAR,g))o.userData.noCollide=true;});
      grp.add(base,g);if(def.id==='about'&&wingRuntime)grp.add(wingRuntime.station.group);grp.userData.perch.set(slice.perch[0],slice.heightAware?(grp.userData.turfSupport.height(...slice.perch)??.02)+.005:0,slice.perch[1]);grp.userData.slice=slice;
      if(coveredBoot)await breathe();
    }
  }
  // Preserve the original seeded construction of every island, then replace
  // only Oak's terrain and scatter; its exact existing hollow and egg still work.
  if (OAK_SLICE) {
    const def = ISLANDS.find(d=>d.id==='oak'), workshopDef = ISLANDS.find(d=>d.id==='workshop');
    const grp=isles[ISLANDS.indexOf(def)], dress=grp.userData.dress, hero=dress.userData.oak;
    const oakConfig=Reflect.get(OakNarrative,'OAK_NARRATIVE_TERRAIN')??null;if(oakConfig?.heightAware)def._narrativeTerrain=oakConfig;
    hero?.traverse(o=>{if(o.isPointLight)o.intensity*=.72;});buildElderCrown(hero);
    const dir=new THREE.Vector2(def.pos[0]-workshopDef.pos[0],def.pos[2]-workshopDef.pos[2]).normalize();
    const gap=ARCHIPELAGO?18.8:LAYOUT2?16.4:14.4;
    def.r=OAK_RADIUS;if(!CRESCENT)def.pos=[workshopDef.pos[0]+dir.x*gap,def.pos[1],workshopDef.pos[2]+dir.y*gap];grp.position.set(...def.pos);grp.userData.base=def.pos[1];oakExpanded=true;
    const entranceAngle=CRESCENT?expandedAngles('oak'):Math.atan2(-dir.y,-dir.x);def._paths=oakPaths(entranceAngle);def._angles=Array.isArray(entranceAngle)?entranceAngle:[entranceAngle];
    for(const c of [...dress.children])if(c!==hero)dress.remove(c);
    for(const c of [...grp.children])grp.remove(c);
    const clear=oakClearings(entranceAngle);
    const {base,grass}=withTwilightSeed(89342,()=>{
      const b=oakConfig?.nativeBase?.()||islandBase(def.r,3,'grass',{footprint:oakShape,clear,lawn:false,meadow:false, nativeDetail:.44});if(!oakConfig?.nativeBase)oakTerrainMaterial(b);if(oakConfig?.heightAware){oakConfig.terrainMaterial(b);attachTerrainSupport(grp,b,oakConfig);}
      b.traverse(m=>{if(/^(CareerStrata|RimTufts|CliffRoots|OuterGrass)$/.test(m.name)){if(m.userData.grass&&m.isInstancedMesh)m.count=0;m.name='OakMapDetail'+m.name;}});
      const gf=grassField(def.r*.9,560,b.userData.grassAvoid,0,def.r,.58,.15);gf.userData.grass=true;gf.name='OakMapDetailGrass';gf.count=0;const sage=m=>{m.material.color.set('#a1ac81');m.material.emissiveIntensity*=.58;};sage(gf);b.traverse(m=>{if(m.isInstancedMesh&&m.userData.grass)sage(m);});return {base:b,grass:gf};
    });
    dress.add(buildOakSlice(entranceAngle,oakConfig?.heightAware?{heightAt:grp.userData.turfSupport.surface}:{}));if(oakConfig?.heightAware)anchorTerrainRoot(hero,grp);grp.add(base,grass,dress);
    grp.userData.perch.set(OAK_PERCH[0],oakConfig?.heightAware?(grp.userData.turfSupport.height(...OAK_PERCH)??.02)+.005:0,OAK_PERCH[1]);
    for(const e of EXHIBITS)if(e.isle==='oak'&&OAK_SPOTS[e.id])e.at=OAK_SPOTS[e.id].slice();
    // Only the scenery islet that would intersect the enlarged Oak moves out of the way.
    if(!CRESCENT){ISLETS[2][0]=def.pos[0]+10.6;ISLETS[2][2]=def.pos[2]-4.4;}
    if(coveredBoot)await breathe();
  }
  const byId = Object.fromEntries(ISLANDS.map(d => [d.id, d]));
  // Content islands are marked so they can't be mistaken for scenery: a
  // glowing landing ring where the owl touches down, a name label, and the
  // island's name at the top of the screen while you're on it. Decor islets get none of these.
  const beacons = [];
  isles.forEach(g => {
    // Outline only, in the island's lead accent like the project rings: cyan on
    // the data city and AI island, lantern amber elsewhere (Art Director review 18: the filled
    // lime pad on the tinker island was off palette and the brightest shape there).
    const col = new THREE.Color(g.userData.def.id === 'data' || g.userData.def.id === 'ai' ? '#3a7a9a' : '#c79a5e'), pp = g.userData.perch;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.32, .014, 8, 48), new THREE.MeshBasicMaterial({ color: col }));
    ring.material.userData.unlit = true;
    ring.name = 'LandingRing'; ring.rotation.x = Math.PI / 2; ring.position.set(pp.x,g.userData.terracedTerrain?(g.userData.turfSupport.surface(pp.x,pp.z)??.02)+.02:.04,pp.z); ring.userData.live = true; g.add(ring);
  });
  // Islets: scenery only, no label, no ring, no beacon. The owl can still land on them.
  for (const [x, y, z, r] of ISLETS) {
    const gi = islandBase(r, x, 'grass', r >= 1 ? { spring: { at: [-.1, .05], r: .3, toward: 2.56 } } : {}); gi.position.set(x, y, z); const gf = grassField(r * .85, 140, gi.userData.grassAvoid); gf.name = 'IsletGrass'; gf.userData.grass = true; gi.add(gf);
    const t = twTree(.45 + r * .25); t.position.set((rnd() - .5) * r * .5, 0, (rnd() - .5) * r * .5); gi.add(t);
    // The north scenery islet is visible at the end of the newly enlarged
    // AI headland. Retain the full tree and rock for close views, but at
    // distance use a matched low-poly silhouette rather than 5k subpixel tris.
    if(CRESCENT&&phone&&r<=.5&&z<isles[1].position.z-10){
      const oldRock=gi.children.find(o=>o.isMesh&&/^IslandBase.*Lod$/.test(o.name));
      if(oldRock){
        const old=oldRock.geometry,p=old.attributes.position;old.computeBoundingBox();const bb=old.boundingBox,N=9,P=[];
        for(let i=0;i<=N;i++){const yy=bb.min.y+(bb.max.y-bb.min.y)*i/N,sl=(bb.max.y-bb.min.y)/N;let rr=0;for(let j=0;j<p.count;j++)if(Math.abs(p.getY(j)-yy)<sl*.85)rr=Math.max(rr,Math.hypot(p.getX(j),p.getZ(j)));P.push(new THREE.Vector2(Math.max(.001,rr),yy));}
        const geo=new THREE.LatheGeometry(P,14),pp=geo.attributes.position,c=new Float32Array(pp.count*3),low=new THREE.Color('#393553'),hi=new THREE.Color('#817b97'),cc=new THREE.Color();
        for(let i=0;i<pp.count;i++){const t=(pp.getY(i)-bb.min.y)/(bb.max.y-bb.min.y||1);cc.copy(low).lerp(hi,Math.max(0,Math.min(1,t)));cc.toArray(c,i*3);}geo.setAttribute('color',new THREE.BufferAttribute(c,3));geo.computeBoundingSphere();
        const mat=new THREE.MeshBasicMaterial({vertexColors:true}),proxy=new THREE.Mesh(geo,mat);proxy.name='AiNorthernIsletRockProxy';
        const lod=new THREE.LOD();lod.name='AiNorthernIsletRockLOD';lod.position.copy(oldRock.position);lod.quaternion.copy(oldRock.quaternion);lod.scale.copy(oldRock.scale);gi.remove(oldRock);oldRock.position.set(0,0,0);oldRock.quaternion.identity();oldRock.scale.setScalar(1);lod.addLevel(oldRock,0);lod.addLevel(proxy,8);gi.add(lod);
      }
      const treeHigh=new THREE.Group(),bits=[];for(const o of [...t.children])treeHigh.add(o);
      const piece=(geo,col,x,y,z,sx=1,sy=1,sz=1)=>{geo.scale(sx,sy,sz);geo.translate(x,y,z);const a=geo.index?geo.toNonIndexed():geo;if(a!==geo)geo.dispose();const cc=new THREE.Color(col),p=a.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++)cc.toArray(c,i*3);a.setAttribute('color',new THREE.BufferAttribute(c,3));for(const k of Object.keys(a.attributes))if(!/^(position|normal|color)$/.test(k))a.deleteAttribute(k);bits.push(a);};
      piece(new THREE.CylinderGeometry(.055,.15,1.25,6),'#594436',.015,.60,0);
      for(const [x,y,z,R,col] of [[0,1.42,0,.54,'#518672'],[-.33,1.33,.06,.37,'#447b67'],[.32,1.34,-.12,.40,'#679882'],[.1,1.78,.01,.38,'#75a28a']])piece(new THREE.IcosahedronGeometry(R,0),col,x,y,z,1.1,.84,1.0);
      const geo=mergeGeometries(bits);bits.forEach(g=>g.dispose());const treeLow=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true}));treeLow.name='AiNorthernIsletTreeProxy';const lod=new THREE.LOD();lod.name='AiNorthernIsletTreeLOD';lod.addLevel(treeHigh,0);lod.addLevel(treeLow,8);t.add(lod);
    }
    if (r > .8) { const k = twRock(1); k.position.set(r * .4, 0, -r * .3); gi.add(k); }
    gi.userData.base = y; gi.userData.phase = x; islets.push(gi); scene.add(gi);
    if (coveredBoot) await breathe();
  }
  const listening=CRESCENT?createListeningIsle(scene,wrap):null;
  if(listening)listening.flight.onclick=()=>startFreeFlight();
  // Walkable arched twilight sky bridges, raised focal plinths, and volumetric sunset shafts
  const skyBr = CRESCENT?{group:new THREE.Group(),curves:[],deckMesh:null}:buildSkyBridges(isles, ISLANDS, outlineAt);
  scene.add(skyBr.group);
  for (const c of skyBr.curves) bridges.push({ userData: { curve: c.curve, ia: c.ia, ib: c.ib } });
  const plinthHeight = buildFocalPlinths(isles, ISLANDS);
  if(coastArt())finishCoastCampus(isles.find(g=>g.userData.def.id==='ai'));
  const sunShafts = buildSunShafts(isles, ISLANDS);
  if (sunShafts) scene.add(sunShafts);
  // Data streams: from the hub's tower to every other island, flowing.
  // Each lands in a receiver (C&P's StreamReceiver: plinth, brass ring, soft
  // glow in the island's accent) at the island's rim on the side facing the
  // hub, about .86 r out, so it never crosses the walkable middle or the hero
  // cameras (QA-33, review 27). The last 10% fades into the receiver, and the
  // tube's ends follow the hub and the island as they bob (vertex shader).
  const streams = [];
  const streamVS = 'uniform float s0; uniform float s1; varying vec2 vU; void main(){ vU = uv; vec3 p = position; p.y += mix(s0, s1, smoothstep(0., 1., uv.x)); gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.); }';
  const streamFS = 'uniform float t; uniform float opacity; varying vec2 vU; void main(){ float d = fract(vU.x*14. - t*.8); float a = smoothstep(.0,.15,d)*smoothstep(.55,.15,d); float edge = smoothstep(0.,.3,vU.x)*smoothstep(1.,.9,vU.x); gl_FragColor = vec4(mix(vec3(1.,.78,.45), vec3(.55,.88,1.), d), (.065 + a*.28)*edge*opacity); }';
  const streamT = { value: 0 }, streamOpacity={value:1}, streamMat = { uniforms: { t: streamT } }; // shared clock (kept as streamMat for the render loop)
  const hubTop = new THREE.Vector3(...byId.data.pos).add(new THREE.Vector3(.35, 5.15, -1.3));
  ISLANDS.forEach((d, i) => { if (i === 0 || CRESCENT) return;
    const g = isles[i]; g.updateMatrixWorld(true);
    const hl = g.worldToLocal(hubTop.clone()); hl.y = 0; hl.normalize(); if(ARCHIPELAGO&&d._slice){const a=Math.atan2(hl.z,hl.x)+.19;hl.set(Math.cos(a),0,Math.sin(a));} const rimR = edgeR(d, hl.x, hl.z, .86) / (g.scale.x || 1);
    let end;
    const rc = streamReceiver(d.id);
    if (rc) {
      rc.position.set(hl.x * rimR, 0, hl.z * rimR); rc.rotation.y = Math.atan2(-hl.x, -hl.z); // ring faces the island centre
      g.add(rc); g.updateMatrixWorld(true); g.userData.receiver = rc;
      end = (rc.userData.port || rc).getWorldPosition(new THREE.Vector3());
    } else end = g.localToWorld(new THREE.Vector3(hl.x * rimR, .7, hl.z * rimR));
    // Low arc (review 27, Art Director): it falls from the HQ crown over the hub
    // and crosses the gap low and level, never above the rims' 1.2 r, so at a
    // walk camera it arrives behind the island rather than across the frame;
    // bend sideways until the path's footprint keeps clear of every other
    // island (and of this one's walkable middle).
    const side = new THREE.Vector3(end.z - hubTop.z, 0, hubTop.x - end.x).normalize();
    const curveFor = off => { const m = hubTop.clone().lerp(end, .35).addScaledVector(side, off); m.y = end.y + .15; /* drops off the crown near the hub, then runs low and level into the receiver */ return new THREE.QuadraticBezierCurve3(hubTop, m, end); };
    const overLand = c => { let bad = 0; for (let k = 2; k < 39; k++) { const p = c.getPoint(k / 40); ISLANDS.forEach((o, j) => { const q = isles[j].position, rr = Math.hypot(p.x - q.x, p.z - q.z);
      if (j === i ? rr < o.r * .8 : j === 0 ? (k > 12 && rr < o.r * .95) : rr < o.r + .3) bad++; }); } return bad; };
    let curve = curveFor(0), worst = overLand(curve); for (const off of [1, -1, 2, -2, 3, -3, 4, -4]) { if (!worst) break; const c = curveFor(off), b = overLand(c); if (b < worst) { curve = c; worst = b; } }
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: streamT, opacity:streamOpacity, s0: { value: 0 }, s1: { value: 0 } }, vertexShader: streamVS, fragmentShader: streamFS });
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, ARCHIPELAGO?32:64, .028, ARCHIPELAGO?4:6), mat); tube.frustumCulled = false; scene.add(tube);
    streams.push({ mat, i, y0: g.position.y, h0: isles[0].position.y });
  });
  // Clouds below and among the islands.
  const clouds = [];
  for (let i = 0; i < 18; i++) {
    const far = i < 6, c = cloud(far ? 1.4 + rnd() : .5 + rnd() * .6), a = rnd() * 6.28, d = far ? 20 + rnd() * 10 : 5 + rnd() * 12;
    c.position.set(Math.cos(a) * d, far ? -1 + rnd() * 4 : -6.5 - rnd() * 5, Math.sin(a) * d); c.userData.speed = .05 + rnd() * .1; c.userData.a = a; c.userData.d = d;
    scene.add(c); clouds.push(c);
  }
  // Birds circling (batched into one InstancedMesh: -8 draw calls).
  const birdGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-.18, .06, 0), new THREE.Vector3(0, 0, .04), new THREE.Vector3(.18, .06, 0), new THREE.Vector3(0, 0, -.06)]);
  birdGeo.setIndex([0, 1, 3, 1, 2, 3]); birdGeo.computeVertexNormals();
  const birdMat = new THREE.MeshBasicMaterial({ color: '#2e3d48', side: THREE.DoubleSide }); birdMat.userData.unlit = true;
  const birds = Array.from({ length: 9 }, () => ({ r: 5 + rnd() * 9, h: 3 + rnd() * 3, s: .15 + rnd() * .2, p: rnd() * 6.28 }));
  const birdMesh = new THREE.InstancedMesh(birdGeo, birdMat, birds.length);
  birdMesh.name = 'SkyBirds'; birdMesh.frustumCulled = false; scene.add(birdMesh);
  const birdDummy = new THREE.Object3D();
  const tickBirds = t => {
    for (let i = 0; i < birds.length; i++) {
      const u = birds[i], a = t * u.s + u.p;
      birdDummy.position.set(Math.cos(a) * u.r, u.h + Math.sin(t + u.p) * .3, Math.sin(a) * u.r);
      birdDummy.lookAt(Math.cos(a + .1) * u.r, u.h, Math.sin(a + .1) * u.r);
      birdDummy.scale.set(1, 1 + Math.sin(t * 9 + u.p) * .6, 1);
      birdDummy.updateMatrix(); birdMesh.setMatrixAt(i, birdDummy.matrix);
    }
    birdMesh.instanceMatrix.needsUpdate = true;
  };
  tickBirds(0);
  // A waterfall off the data island's rim.
  const dataIsle = isles[0], fallFrom = new THREE.Vector3(2.15, -.05, 2.75);
  const fallGeo = new THREE.BoxGeometry(.05, .2, .05), fallMat = new THREE.MeshStandardMaterial({ color: '#bfefff', emissive: '#7fd6ef', emissiveIntensity: .7, transparent: true, opacity: .85 });
  const fall = new THREE.InstancedMesh(fallGeo, fallMat, 90); fall.visible = false;
  const fallSeeds = Array.from({ length: 90 }, () => [rnd(), (rnd() - .5) * .35, (rnd() - .5) * .25]);
  const brook = new THREE.CatmullRomCurve3([[-1.3, .03, 1.35], [-.2, .03, 1.9], [1.1, .03, 2.15], [2.2, .03, 2.8]].map(p => new THREE.Vector3(...p)));

  // The owl.
  const owl = buildOwl(); owl.scale.setScalar(.17); owl.rotation.order = 'YXZ'; scene.add(owl);
  owl.traverse(o => { if (o.isMesh) o.castShadow = true; });
  const anim = createOwlAnim(owl, { reduce });
  const heroLast = new THREE.Vector3(); let heroOn = false;

  // Project doorways: walk into a glowing ring (or tap it, or its name tag)
  // and the project opens in a panel with its links.
  let pendingEx = null, route = [];
  let routeRetries=0, routeProgressT=0, routeDistance=Infinity, routePoint=null;
  const planners=new Map();
  function planner(i){
    if(planners.has(i))return planners.get(i);
    const d=ISLANDS[i];let shape=d._slice?.shape,paths=d._paths;
    if(d.id==='oak'&&OAK_SLICE){shape=oakShape;paths=d._paths||oakPaths(expandedAngles('oak')[0]);}
    if(!shape||!paths)return null;
    const p=makeTrailPlanner({radius:d.r,shape,paths,colliders:colliders[i],terrain:isles[i].userData.turfSupport??null,spacing:(d.id==='data'&&dataEstuary?.nativeExpansion)? .34:.22,maxStep:d._slice?.stepTerrain ? .12 : null});planners.set(i,p);return p;
  }
  function assignProjectRoute(e){
    const i=e.group.userData.i,g=isles[i],p=planner(i);
    if(!ARCHIPELAGO||!p){route=[...oakRoute(e),...(e.isle==='about'?careerRoute(e):aroundRoute(e)),e.world.clone()];target=route.shift();return true;}
    const here=g.worldToLocal(owl.position.clone());
    let start=[here.x,here.z],egress=[];
    if(e.isle==='oak'&&insideOak()){
      const o=oakInfo();egress=[o.localToWorld(new THREE.Vector3(0,0,.5)),o.localToWorld(new THREE.Vector3(0,0,1.98))];
    }else if(e.isle==='workshop'&&insideShed()){
      const sh=shedInfo(),h=sh?.userData.shedHollow;
      if(h)egress=[sh.localToWorld(new THREE.Vector3(h.doorX,0,h.hd-.02)),sh.localToWorld(new THREE.Vector3(h.doorX,0,h.hd+.22))];
    }
    if(egress.length){const z=g.worldToLocal(egress.at(-1).clone());start=[z.x,z.z];}
    const nodes=p.route(start,e.at);
    if(!nodes){pendingEx=null;target=null;route=[];toastSay('The path is blocked. Try the nearby path, then choose the project again.');emit('walk-end',{id:e.id,how:'blocked'});return false;}
    route=[...egress,...nodes.map(([x,z])=>g.localToWorld(new THREE.Vector3(x,0,z)))];target=route.shift();routeProgressT=0;routeDistance=Infinity;routePoint=null;return true;
  }
  // Projects inside the hollow oak: walk to the door, through it, then to the alcove.
  function oakRoute(e) {
    const o = e.isle === 'oak' && isles[ISLANDS.findIndex(d => d.id === 'oak')].userData.dress.userData.oak; if (!o || !o.userData.hollow) return [];
    const h = o.userData.hollow, l = o.worldToLocal(e.world.clone()), op0 = o.worldToLocal(owl.position.clone());
    const exIn = Math.hypot(l.x - h.x, l.z - h.z) < h.r, owlIn = Math.hypot(op0.x - h.x, op0.z - h.z) < h.r * .92;
    if (OAK_SLICE && !exIn) {
      const idx=ISLANDS.findIndex(d=>d.id==='oak'),g=isles[idx];const here=g.worldToLocal(owl.position.clone());
      const egress=owlIn?[o.localToWorld(new THREE.Vector3(0,0,.5)),o.localToWorld(new THREE.Vector3(0,0,1.98))]:[];
      const from=egress.length?g.worldToLocal(egress[egress.length-1].clone()):here;
      const nodes=oakRouteNodes([from.x,from.z],e.at,colliders[idx],(x,z)=>Math.hypot(x,z)<edgeR(ISLANDS[idx],x,z,.89));
      return [...egress,...nodes.map(([x,z])=>g.localToWorld(new THREE.Vector3(x,0,z)))];
    }
    if (!exIn && owlIn && cur === ISLANDS.findIndex(d => d.id === 'oak')) return [o.localToWorld(new THREE.Vector3(0, 0, .5)), o.localToWorld(new THREE.Vector3(0, 0, 1.75))];
    if (!exIn) return [];
    const op = o.worldToLocal(owl.position.clone()); if (Math.hypot(op.x - h.x, op.z - h.z) < h.r * .92) return [];
    return [o.localToWorld(new THREE.Vector3(0, 0, 1.75)), o.localToWorld(new THREE.Vector3(0, 0, .5))];
  }
  // Around big buildings: if the straight walk to a project passes through a
  // collider (the data city's HQ, say), go via a point beside it first, on the
  // side the line already leans to (round 2: the owl got stuck behind the HQ).
  // Overlapping footprint circles of one object (the tinker desk's middle and
  // ends) are walked round as one: their enclosing circle.
  const clusterCache = [];
  function clusters(i) {
    if (clusterCache[i]) return clusterCache[i];
    const cs = colliders[i].filter(c => c[2] >= .14), used = new Set(), out = [];
    for (let k = 0; k < cs.length; k++) { if (used.has(k)) continue; const grp = [cs[k]]; used.add(k);
      for (let changed = true; changed;) { changed = false; for (let j = 0; j < cs.length; j++) { if (used.has(j)) continue;
        if (grp.some(c => Math.hypot(c[0] - cs[j][0], c[1] - cs[j][1]) < c[2] + cs[j][2] - .05)) { grp.push(cs[j]); used.add(j); changed = true; } } }
      if (grp.length === 1) { out.push(grp[0]); continue; }
      let x = 0, z = 0; for (const c of grp) { x += c[0]; z += c[1]; } x /= grp.length; z /= grp.length; let r = 0; for (const c of grp) r = Math.max(r, Math.hypot(c[0] - x, c[1] - z) + c[2]);
      out.push([x, z, r]); }
    return (clusterCache[i] = out);
  }
  function aroundRoute(e) {
    const i = e.group.userData.i; if (i !== cur || e.isle === 'oak') return [];
    const g = isles[i], b = new THREE.Vector3(e.at[0], 0, e.at[1]), pts = [];
    let a = g.worldToLocal(owl.position.clone()); a.y = 0;
    for (let step = 0; step < 2; step++) { // up to two detours (the career island has its own ring route)
      const ab = b.clone().sub(a); const L = ab.length(); if (L < .3) break; ab.divideScalar(L);
      let best = null, bt = 1e9;
      for (const [cx, cz, cr] of clusters(i)) { if (cr < .14) continue;
        const tc = (cx - a.x) * ab.x + (cz - a.z) * ab.z; if (tc < 0 || tc > L) continue;
        const px = a.x + ab.x * tc, pz = a.z + ab.z * tc, dd = Math.hypot(px - cx, pz - cz);
        if (dd < cr + .2 && tc < bt) { bt = tc; best = [cx, cz, cr, px, pz, dd]; } }
      if (!best) break;
      const [cx, cz, cr, px, pz, dd] = best; let nx = px - cx, nz = pz - cz;
      if (dd < 1e-3) { nx = -ab.z; nz = ab.x; if (nx * -cx + nz * -cz < 0) { nx = -nx; nz = -nz; } } // dead centre: pass on the plaza side
      const nl = Math.hypot(nx, nz); nx /= nl; nz /= nl;
      // Take the side whose detour spot is clear of every other footprint and
      // inside the rim; if neither is, the nearer side as before.
      const R = g.userData.def.r * .86, spot = (sx, d) => [cx + sx * nx * (cr + d), cz + sx * nz * (cr + d)];
      const clearAt = ([x, z]) => Math.hypot(x, z) < edgeR(g.userData.def, x, z, .86) && clusters(i).every(c => (c[0] === cx && c[1] === cz) || Math.hypot(x - c[0], z - c[1]) > c[2] + .22);
      let pick = null; for (const d of [.45, .32, .6]) { for (const sx of [1, -1]) { const q = spot(sx, d); if (clearAt(q)) { pick = q; break; } } if (pick) break; }
      if (!pick) pick = spot(1, .45);
      a = new THREE.Vector3(pick[0], 0, pick[1]); pts.push(g.localToWorld(a.clone()));
    }
    return pts;
  }
  // Career island: the stations stand inside a ring of paths round the home
  // tree, so walk round that ring (outside the stations) rather than straight
  // across, in steps of about 30 degrees the short way round (review 22).
  const CAREER_TREE = new THREE.Vector2(-1.36, -1.36);
  function careerRoute(e) {
    const i = e.group.userData.i; if (i !== cur || e.isle !== 'about') return [];
    const g = isles[i], o = g.worldToLocal(owl.position.clone()), ht = (g.userData.dress && g.userData.dress.userData.homeTree) || g.userData.homeTree, T = ht ? new THREE.Vector2(ht.position.x, ht.position.z) : CAREER_TREE; // the tree's real spot (it may move, review 25)
    const a0 = Math.atan2(o.z - T.y, o.x - T.x), a1 = Math.atan2(e.at[1] - T.y, e.at[0] - T.x);
    let da = a1 - a0; da = Math.atan2(Math.sin(da), Math.cos(da)); const n = Math.floor(Math.abs(da) / .4);
    // Try whole arcs round the tree, outer path first, and take the first one
    // whose every step (owl to ring) clears the station footprints (owl r .12
    // plus margin). A station that moves onto one path then just moves the walk
    // to another, out at the rim or in by the trunk.
    const def = g.userData.def, kR = LAYOUT2 ? FOOTPRINT_SPREAD.about : 1;
    const clampR = (x, z) => { const rr = Math.hypot(x, z), lim = edgeR(def, x, z, .82); return rr > lim && rr > 1e-4 ? [x * lim / rr, z * lim / rr] : [x, z]; };
    const clear = (x, z) => Math.hypot(x, z) < edgeR(def, x, z, .86) && colliders[i].every(c => Math.hypot(x - c[0], z - c[1]) > c[2] + .14);
    const arc = R => { const p = []; for (let k = 1; k <= n; k++) { const a = a0 + da * k / (n + 1); p.push(clampR(T.x + Math.cos(a) * R, T.y + Math.sin(a) * R)); } return p; };
    const ok = p => { const q = [[o.x, o.z], ...p, e.at]; for (let k = 1; k < q.length; k++) { const L = Math.hypot(q[k][0] - q[k - 1][0], q[k][1] - q[k - 1][1]), m = Math.max(1, Math.ceil(L / .05));
      for (let j = 1; j < m; j++) { const t = j / m; if (!clear(q[k - 1][0] + (q[k][0] - q[k - 1][0]) * t, q[k - 1][1] + (q[k][1] - q[k - 1][1]) * t)) return false; } } return true; };
    const radii = [1.6, 1.4, 1.8, 1.25, 1.1, .95, .8].map(r => r * kR);
    let pts = null; for (const R of radii) { const p = arc(R); if (ok(p)) { pts = p; break; } }
    if (!pts) pts = arc(1.6 * kR).map(([x, z]) => { for (const R of radii) { const a = Math.atan2(z - T.y, x - T.x), [X, Z] = clampR(T.x + Math.cos(a) * R, T.y + Math.sin(a) * R); if (clear(X, Z)) return [X, Z]; } return [x, z]; });
    pts = pts.map(([x, z]) => g.localToWorld(new THREE.Vector3(x, 0, z)));
    return pts;
  }
  // Readable events for QA and the studio (ring pickup, panel open, bursts):
  // a 'world:event' CustomEvent on the page and a log in window.__worldEvents.
  window.__worldEvents = window.__worldEvents || [];
  const emit = (type, detail = {}) => { const ev = { type, t: +performance.now().toFixed(0), ...detail }; (window.__worldEvents = window.__worldEvents || []).push(ev); if (window.__worldEvents.length > 200) window.__worldEvents.shift(); wrap.dispatchEvent(new CustomEvent('world:event', { detail: ev, bubbles: true })); };
  wrap.addEventListener('world:event', ev => { const d = ev.detail; if (!d || d.type !== 'burst') return; const L = (window.__worldEvents = window.__worldEvents || []); if (L[L.length - 1] !== d) { L.push({ t: +performance.now().toFixed(0), ...d }); if (L.length > 200) L.shift(); } });
  const ex = createExhibits({ scene, isles, wrap, camera, reduce, makeWisp: typeof FX.wisp === 'function' ? (sc, c) => { // adapter (Studio Director): fx.js wisp() returns a sprite; the exhibit hook wants { update }
      const w = FX.wisp(c), seed = Math.random() * 6.28; sc.add(w);
      return { update(p, dt, t, near) { w.position.copy(p); w.position.y += Math.sin(t * 1.6 + seed) * .03; w.material.opacity = .7 + Math.sin(t * 2.3 + seed) * .15; w.scale.setScalar(.12 * (1 + near * .5)); } }; } : undefined,
    onWalkTo: (pos, e) => walkToExhibit(e),
    hideTag: e => e.id==='quack-query'&&!!quackSluice?.near || !!(dataHeadwaterArt&&e.isle==='data'&&attendancePark?.atApproach(owl.position)),
    onClose:()=>{if(reduce.matches)requestAnimationFrame(()=>draw());},
    onOpen: e => { clearViewKeys();shiftHeld = false; clearRoll(); stopAirActions(); emit('panel-open', { id: e.id }); audio.playOpen(e.isle); anim.cheer(); coachTo(2); try { localStorage.setItem('lm-world-tips', 'done'); } catch (err) {} } });
  function walkToExhibit(e) {
    if(arcade?.engaged||arcade?.modal)return;
    authoredStationFraming=null;
    if(CRESCENT)clearGuidance(true);
    coachTo(1); if (mode !== 'walk') setMode('walk');
    keys.clear();
    // Reduced motion: no walking; set the owl down at the project and open it.
    if (reduce.matches) {
      const i = e.group.userData.i; if (i !== cur) go(i); owl.position.copy(e.world);
      // Look at the project from its open side: away from the nearest building.
      let best = null, bd = 1e9; for (const c of colliders[i]) { const d = Math.hypot(e.at[0] - c[0], e.at[1] - c[1]) - c[2]; if (d < bd) { bd = d; best = c; } }
      if (best) camYaw = Math.atan2(e.at[0] - best[0], e.at[1] - best[1]);
      if(OAK_SLICE&&e.isle==='oak'){const q=ISLANDS[i]._narrativeTerrain;camYaw=q?.views?.[e.id]??({'owl-park':.26,'crow-game':.12,'patch-board':-1.06}[e.id]??camYaw);if(Number.isFinite(q?.viewPitches?.[e.id]))camPitch=q.viewPitches[e.id];}
      if(ARCHIPELAGO&&ISLANDS[i]._slice&&Number.isFinite(ISLANDS[i]._slice.views?.[e.id]))camYaw=ISLANDS[i]._slice.views[e.id];
      authoredStationFraming=ISLANDS[i]._slice?.stationFraming?.[e.id]??null;draw(); ex.open(e); draw(); return;
    }
    pendingEx = e; routeRetries=0;
    if (e.group.userData.i !== cur) go(e.group.userData.i); else assignProjectRoute(e);
  }

  // Career island arrival (Cell B, Dec 22, Wren's brief: arrival connects to the first career exhibit).
  // On landing, the camera turns so the nearest career stop sits ahead of the owl, its name tag is cued
  // (shown even beyond the usual three, marked), and the status line names it for screen readers.
  function careerArrival() {
    const L = ex.list.filter(x => x.group.userData.i === cur); if (!L.length) return;
    if(ARCHIPELAGO&&ISLANDS[cur]._slice){camSwing=ISLANDS[cur]._slice.arrivalYaw??sliceYaw.about;emit('career-cue',{id:'esports'});return;}
    let first = L[0], bd = 1e9; for (const x of L) { const d = Math.hypot(x.world.x - owl.position.x, x.world.z - owl.position.z); if (d < bd) { bd = d; first = x; } }
    if (bd > .3) camSwing = Math.atan2(owl.position.x - first.world.x, owl.position.z - first.world.z);
    ex.cue(first, 6); toastSay(`First stop: ${first.title}. Tap its ring, or pick it from the list.`); emit('career-cue', { id: first.id });
  }

  // Life: swaying trees, little owls that take off when you come close,
  // lanterns you can light, the cat's rounds, an egg hidden in the oak.
  const swayers = []; scene.traverse(o => { if (o.userData && o.userData.sway !== undefined) swayers.push(o); });
  const minis = [];
  for (const [isleId, local] of [['about', [-.5, 2.55, -.35]], ['oak', [-.9, 3.4, .1]], ['data', [-1.55, 1.42, -1.05]]]) {
    const isle = isles.find(g => g.userData.def.id === isleId), o = buildOwl(); o.scale.setScalar(.1);
    o.traverse(m => { if (m.isMesh) m.castShadow = true; });
    const home = new THREE.Vector3(...local); isle.add(o); o.position.copy(home);
    minis.push({ o, home, homeYaw: o.rotation.y, state: 0, t0: 0, seed: rnd() * 6, anim: createOwlAnim(o, { reduce }) }); o.userData.mini = true; o.userData.live = true;
  }
  const turnTo = (o, yaw, k) => { const d = Math.atan2(Math.sin(yaw - o.rotation.y), Math.cos(yaw - o.rotation.y)); o.rotation.y += d * Math.min(1, k); };
  function startle(m, t) { if (m.state === 0) { m.state = 1; m.t0 = t; m.anim.crouch(); } }
  const lanterns = []; scene.traverse(o => { if (o.userData && o.userData.lantern) lanterns.push(o); });

  let lastScreen = -1;
  // Fireflies over each content island (cyan spirit motes over the data city).
  const flies = isles.map(g => { const id = g.userData.def.id, isData = id === 'data', isAi = id === 'ai'; const f = isData ? fireflies(30, g.userData.def.r * .85, 1.8, '#7fd6ef') : isAi ? fireflies(26, g.userData.def.r * .82, 1.7, '#9fe6f7') : fireflies(22, g.userData.def.r * .8, 1.6, '#ffe9a8'); if (isData) f.name = 'CityMotes'; else if (isAi) f.name = 'AiMotes'; g.add(f); return f; });
  // Dusk grade: the older props were flat-shaded in daytime colours; smooth
  // them and move them into the Lantern Twilight palette.
  const DUSK = new THREE.Color(TW.fog), OAK_FOG=new THREE.Color('#526759'), REMAP = { '#86c06c': TW.grass[1], '#6aa95a': TW.grass[2], '#4f9a5b': '#2f7a6a', '#7cc36e': '#4a9a85', '#3d7f5a': '#1f5a55', '#8a5a3b': TW.wood[1],
    '#b9b2a6': TW.stone[1], '#9d958a': '#5a5478', '#e3cfa0': '#8a84a8', '#56c2d8': '#3a7a9a', '#f7f4ec': TW.stone[0], '#ff7a59': TW.lamp[1], '#e8604a': TW.roof[1], '#1d8f86': '#3a7a9a',
    '#26303a': '#26222e', '#f2b33d': TW.lamp[1], '#c8f169': TW.spirit[1], '#7a5136': TW.wood[1], '#5a9e4b': '#2f7a6a', '#6fb257': '#4a9a85', '#d9b48a': TW.stone[1] };
  const graded = new Set();
  scene.traverse(o => { if (!o.isMesh) return; for (const m of [].concat(o.material)) { if (!m || graded.has(m) || !m.isMeshStandardMaterial || !m.flatShading) continue;
    graded.add(m); m.flatShading = false; const h = '#' + m.color.getHexString(); if (REMAP[h]) m.color.set(REMAP[h]); else m.color.lerp(DUSK, .22); m.needsUpdate = true; } });

  // ── Tinker island: pick up the ring, bring it to the computer ──
  // Blue by default. With the ring nearby the screen turns black and red and a
  // crow flies in to land on it; leave with the ring and the crow goes, and
  // geese fly across the sky, like Owl OS starting up and shutting down.
  const wsI = ISLANDS.findIndex(d => d.id === 'workshop'), ws = isles[wsI].userData.dress.userData.ws.userData;
  const crowM = cpCrow() || twCrow(); crowM.visible = false; scene.add(crowM);
  const geese = new THREE.Group(); for (let i = 0; i < 7; i++) { const gz = cpGoose() || twGoose(), k = Math.ceil(i / 2) * (i % 2 ? 1 : -1); gz.position.set(k * .55, 0, -Math.abs(k) * .5); geese.add(gz); } geese.visible = false; scene.add(geese);
  const tk = { holding: false, on: false, crow: 'away', ct: 0, from: new THREE.Vector3(), to: new THREE.Vector3(), ctrl: new THREE.Vector3(), gT: -1, gFrom: new THREE.Vector3(), gTo: new THREE.Vector3() };
  const tv = new THREE.Vector3(), tv2 = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  // True monitor-top contact for the sculpted crow. Measure once against
  // the actual authored monitor mesh; retain the established x/z landing.
  let crowSeatY=.60;if(crowM.userData.supportOffset){ws.mon.updateWorldMatrix(true,true);const v=ws.mon.localToWorld(new THREE.Vector3(0,.60,-.02)),ray=new THREE.Raycaster(v.clone().add(new THREE.Vector3(0,1,0)),new THREE.Vector3(0,-1,0),0,2),hit=ray.intersectObject(ws.mon,true)[0];if(hit&&Math.abs(hit.point.y-v.y)<.14)crowSeatY=ws.mon.worldToLocal(hit.point.clone()).y+.001;}
  const perchTop = out => ws.mon.localToWorld(out.set(0, crowSeatY, -.02));
  // A point in the camera's own view: x and y in screen space (-1..1), d units out. Used so the exits are seen, not behind you.
  const inView = (out, x, y, d) => out.set(x, y, .5).unproject(camera).sub(camera.position).normalize().multiplyScalar(d).add(camera.position);
  function crowGo(inbound) { tk.from.copy(crowM.visible ? crowM.position : ws.mon.localToWorld(tv2.set(-6, 3, -4))); if (inbound) perchTop(tk.to); else inView(tk.to, 1.25, .85, 9);
    tk.ctrl.copy(tk.from).lerp(tk.to, .5); tk.ctrl.y += inbound ? 1.2 : 2.6; tk.crow = inbound ? 'in' : 'out'; tk.ct = 0; crowM.visible = true; }
  // A soft glow that travels with the ring, so it reads as something to grab.
  const ringGlow = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3)),
    new THREE.PointsMaterial({ map: glowTex(), color: '#ffcf6a', size: .32, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  ringGlow.renderOrder = 5; ws.ring.add(ringGlow);
  const ringHud = wrap.querySelector('.tw-ringhud');
  // Optional local-only Blackbird discovery. The original ring is temporarily
  // concealed until Lighthouse reveals it, then carries across islands.
  const quest=createBlackbirdQuest(),questAiIdx=ISLANDS.findIndex(d=>d.id==='ai'),questDataIdx=ISLANDS.findIndex(d=>d.id==='data'),questZooIdx=ISLANDS.findIndex(d=>d.id==='about');
  const questScene=createBlackbirdScene({scene,wrap,screen:ws.scr,dataDress:isles[questDataIdx].userData.dress,zooRoot:isles[questZooIdx],workshopRoot:isles[wsI],quest,reduced:()=>reduce.matches,emit:(...args)=>emit(...args),announce:toastSay,requestDraw:()=>{if(reduce.matches)draw();}});
  const fraudScorer=isles[questDataIdx].userData.dress.getObjectByName('BlackbirdFraudScorer');if(fraudScorer&&dataEstuary?.nativeExpansion){const tx=dataEstuary.cityTransform;fraudScorer.position.applyAxisAngle(new THREE.Vector3(0,1,0),tx.yaw);fraudScorer.position.x+=tx.x;fraudScorer.position.z+=tx.z;fraudScorer.rotation.y+=tx.yaw;}if(isles[questDataIdx].userData.terracedTerrain)anchorTerrainRoot(fraudScorer,isles[questDataIdx]);
  const beaconObject=isles[questAiIdx].getObjectByName('AiKnowledgeBeacon');
  ws.ring.visible=false;ringGlow.visible=false;
  function takeQuestRing(){if(!quest.state.holding||tk.holding)return;ws.ring.visible=true;ws.ring.getWorldPosition(tv);tk.holding=true;pickupAt=clock.elapsedTime;scene.attach(ws.ring);emit('ring-pickup');audio.playPickup();emit('burst',{color:'#ffd27a',at:tv.toArray()});duckPanels(clock.elapsedTime,2.8);if(!reduce.matches)bursts.push(burst(scene,tv.clone(),'#ffd27a',36));anim.cheer();ringHud.classList.add('on');ringHud.querySelector('span').innerHTML='<b>Ring</b> Bring it to Owl OS';toastSay('You found the physical key. Bring it to Owl OS.');if(reduce.matches)draw();}
  const lighthouseQuest=beaconObject?createLighthouseQuest({scene,wrap,beacon:beaconObject,ring:ws.ring,progress:quest,reduced:()=>reduce.matches,onDetails:()=>{const e=ex.list.find(e=>e.id==='lighthouse');if(e)ex.open(e);},onReveal:()=>{ws.ring.visible=true;toastSay('The beam has found the Key Guild. Follow it to Tinkering.');},onCollect:takeQuestRing,onEvent:(...args)=>emit(...args),requestDraw:()=>{if(reduce.matches)draw();}}):null;
  function returnRing() { quest.returnRing();tk.holding = false; (ws.ringHomeParent || ws.desk).add(ws.ring); ws.ring.position.copy(ws.ringHome); ws.ring.rotation.copy(ws.ringRot); ringHud.classList.remove('on'); }
  function setOn(on, t) { tk.on = on;quest.setAwake(on); ws.scr.material.map = on ? ws.onT : ws.offT; ws.glow.color.set(on ? '#ff3048' : '#5a8cff'); if(reduce.matches){crowM.visible=on;if(on)perchTop(crowM.position);tk.crow=on?'here':'away';tk.gT=-1;geese.visible=false;return;}crowGo(on);
    audio.playOwlOS(on); if (on) audio.playCrow(); else audio.playGeese();
    // Geese cross the top third of the screen as you see it now (they used to fly above the frame when the camera looked down).
    if (!on) { const right = tv2.setFromMatrixColumn(camera.matrixWorld, 0).normalize(), c = inView(new THREE.Vector3(), 0, .5, 14);
      tk.gFrom.copy(c).addScaledVector(right, -14); tk.gTo.copy(c).addScaledVector(right, 14); tk.gT = 0; geese.visible = true; geese.position.copy(tk.gFrom); geese.lookAt(tk.gTo); } }
  function tinker(dt, t) {
    ws.ring.getWorldPosition(tv);ringGlow.visible=!!(quest.state.revealed&&(tk.holding||cur===wsI&&Math.hypot(tv.x-owl.position.x,tv.z-owl.position.z)<2.6));
    if (!tk.holding) { ws.ring.rotation.set(ws.ringRot.x, ws.ringRot.y, t * 1.2); ws.ring.position.y = ws.ringHome.y + .03 + Math.sin(t * 2.4) * .02; ringGlow.material.size = .3 + Math.sin(t * 3) * .06; }
    if (tk.holding) { ws.ring.position.set(owl.position.x, owl.position.y + .52 + Math.sin(t * 3) * .03, owl.position.z); ws.ring.rotation.set(Math.PI / 2.4, t * 2, 0); }
    ws.mon.localToWorld(tv.set(0, .34, 0)); const d = Math.hypot(tv.x - owl.position.x, tv.z - owl.position.z);
    if (tk.holding && !tk.on && cur === wsI && d < 1.65) { setOn(true, t); emit('owl-os-on'); ringHud.querySelector('span').innerHTML = '<b>Ring</b> Owl OS is awake'; toastSay('The ring woke up Owl OS. Look who came to see.'); }
    if (tk.on && (d > 2.0 || !tk.holding || cur !== wsI)) { setOn(false, t); emit('owl-os-off'); ringHud.querySelector('span').innerHTML = quest.state.sent?'<b>Ring</b> Key secured':'<b>Ring</b> Bring it to the computer'; }
    // The physical key remains portable across islands in this session.
    if (tk.crow === 'in' || tk.crow === 'out') {
      if (tk.crow === 'in') perchTop(tk.to);
      // In: a gliding approach that slows down, a flare (body up, quick big
      // flaps) and a little squash on touchdown. Out: a crouch, then a leap.
      const dur = tk.crow === 'in' ? 2.2 : 2.4; tk.ct = Math.min(1, tk.ct + dt / dur);
      const raw = tk.ct, e = tk.crow === 'in' ? 1 - Math.pow(1 - raw, 2.2) : (raw < .1 ? 0 : Math.pow((raw - .1) / .9, 1.6)), a = 1 - e;
      crowM.position.set(a * a * tk.from.x + 2 * a * e * tk.ctrl.x + e * e * tk.to.x, a * a * tk.from.y + 2 * a * e * tk.ctrl.y + e * e * tk.to.y, a * a * tk.from.z + 2 * a * e * tk.ctrl.z + e * e * tk.to.z);
      crowM.lookAt(tv2.set(tk.to.x, crowM.position.y, tk.to.z));
      const flare = tk.crow === 'in' ? Math.max(0, (raw - .72) / .28) : 0, crouch = tk.crow === 'out' && raw < .1 ? Math.sin(raw / .1 * Math.PI) : 0;
      const glide = tk.crow === 'in' && raw > .3 && raw < .7, rate = flare > 0 ? 30 : 20, amp = glide ? .15 : (flare > 0 ? 1.2 : .9);
      const f = crouch ? .2 : Math.sin(t * rate) * amp + (glide ? -.55 : 0) - flare * .3;
      // Visual-only wing unfolding on the existing shoulder pivots. The
      // summon, flight arc, landing point and quest state remain unchanged.
      const easeWing=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};crowM.userData.setSpread?.(tk.crow==='in'?easeWing(raw/.15)*(1-easeWing((raw-.64)/.20)):easeWing((raw-.10)/.18),dt);
      crowM.userData.wings[0].rotation.z = f; crowM.userData.wings[1].rotation.z = -f;
      crowM.rotation.x = tk.crow === 'in' ? -.6 * flare + .2 * (1 - flare) * Math.min(1, raw * 3) : .35 * Math.min(1, raw * 4);
      crowM.scale.set(1, 1 - crouch * .2, 1);
      if (raw >= 1) { if (tk.crow === 'in') { if(crowM.userData.supportOffset)crowM.position.y+=crowM.userData.supportOffset();tk.crow = 'here'; tk.landT = t; } else { tk.crow = 'away'; crowM.visible = false; crowM.scale.set(1, 1, 1); } }
    } else if (tk.crow === 'here') {
      // Perched: settle from the landing, then hop-turn to keep an eye on the owl, a head bob, a wing ruffle now and then.
      crowM.userData.setSpread?.(0,dt);perchTop(crowM.position); const since = t - (tk.landT || 0), settle = Math.max(0, 1 - since / .35);
      crowM.scale.set(1 + settle * .12, 1 - settle * .22, 1 + settle * .12);
      const hop = Math.max(0, Math.sin(t * 1.3)) > .97 ? Math.sin((t * 1.3 % (Math.PI * 2)) * 8) * .03 : 0; crowM.position.y += Math.max(0, hop);
      crowM.lookAt(tv2.set(owl.position.x, crowM.position.y, owl.position.z));
      const ruffle = (t % 6) < .3 ? Math.sin(t * 40) * .25 : 0; crowM.userData.wings[0].rotation.z = ruffle; crowM.userData.wings[1].rotation.z = -ruffle;
      crowM.rotation.x = Math.sin(t * 2.4) * .08 + (settle * -.3);if(crowM.userData.supportOffset)crowM.position.y+=crowM.userData.supportOffset();
    }
    if (tk.gT >= 0) { tk.gT += dt / 10; geese.position.lerpVectors(tk.gFrom, tk.gTo, tk.gT); geese.position.y += Math.sin(tk.gT * 6) * .2;
      geese.children.forEach((gz, i) => { const f = Math.sin(t * 7 + i) * .6; gz.userData.wings[0].rotation.z = f; gz.userData.wings[1].rotation.z = -f; });
      if (tk.gT >= 1) { tk.gT = -1; geese.visible = false; } }
  }


  // Labels over each island.
  const shortNames = {data:'Data',ai:'AI',workshop:'Tinkering',oak:'Games',about:'About'};
  const labels = isles.map(g => { const el = document.createElement('span'), d=g.userData.def; el.className = 'tw-label';
    el.innerHTML = `<i style="background:${COLORS[d.id]}"></i><span class="tw-label__full">${d.label}</span><span class="tw-label__short">${shortNames[d.id]}</span>`;
    labelBox.append(el); return el; });

  // ── Card and list ──
  ISLANDS.forEach((d, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<button type="button"><i style="background:${COLORS[d.id]}"></i>${d.label}</button>`;
    li.firstChild.addEventListener('click', ev => { go(i); if (mode === 'walk') { if(ev.detail===0) whereBtn.focus({preventScroll:true}); else li.firstChild.blur(); } });
    list.append(li);
  });
  for (const b of wrap.querySelectorAll('.tw-arrow')) b.addEventListener('click', () => go((cur + +b.dataset.step + isles.length) % isles.length));
  // Keys: WASD or arrows walk; N and P (or ] and [) jump islands; M opens the map.
  let homeTortoise=null;
  let shiftHeld = false, rollRequested = false, dashRequested = false, reducedWalkRaf = 0, reducedWalkLast = 0;
  const levelFlight=createLevelFlight(); let spaceHeld=false;
  const viewKeys=new Set();
  const clearViewKeys=()=>viewKeys.clear();
  const orbitActive=()=>viewKeys.size>0&&mode==='walk'&&!menu.open&&!ex.openEx&&whereList.hidden&&!card.classList.contains('open')&&!document.hidden;
  function advanceKeyboardOrbit(dt){if(!orbitActive())return;const turn=(viewKeys.has('q')?1:0)-(viewKeys.has('e')?1:0);if(!turn)return;camYaw=Math.atan2(Math.sin(camYaw+turn*1.65*dt),Math.cos(camYaw+turn*1.65*dt));camSwing=null;oakArrivalFraming=false;yardFocus=false;atlasFocus=false;}
  function resumeReducedInput(){if(reduce.matches&&!STEPPED&&!reducedWalkRaf){reducedWalkLast=performance.now();reducedWalkRaf=requestAnimationFrame(reducedWalkTick);}}
  const keys = new Set(), WALK = { w: 'f', arrowup: 'f', s: 'b', arrowdown: 'b', a: 'l', arrowleft: 'l', d: 'r', arrowright: 'r' };
  addEventListener('keydown', e => {
    const arcadeKey=e.key.toLowerCase();if(arcade?.engaged||arcade?.modal){if(arcadeKey==='escape'){e.preventDefault();arcade.exit();return;}if(arcade.modal){if(arcadeKey===' '||WALK[arcadeKey])e.preventDefault();return;}if(!(WALK[arcadeKey]||arcadeKey==='q'||arcadeKey==='e'||arcadeKey==='shift')){e.preventDefault();return;}}
    if (menu.open || e.target.closest('input,textarea,select,[contenteditable],[role=dialog]') || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if(k==='q'||k==='e'){if(mode==='walk'&&!ex.openEx&&!dragNow&&whereList.hidden&&!card.classList.contains('open')){e.preventDefault();viewKeys.add(k);camSwing=null;resumeReducedInput();}return;}
    if(CRESCENT&&guidance?.phase==='flight'&&k==='shift'&&!e.repeat){dashRequested=true;return;}
    if (k === 'shift' && !e.repeat && mode === 'walk' && !ex.openEx && !e.target.closest('button,a,select,[role=dialog]')) {
      if (fly >= 1 && keys.size && airborne && dashT < 0 && dashAvailable) dashRequested = true;
      else if (fly >= 1 && !airborne && launchT < 0) { shiftHeld = keys.size > 0; rollRequested = shiftHeld; }
    }
    if (WALK[k] && !e.target.closest('button,a')) { if(CRESCENT){dockIntent=null;if(guidance)clearGuidance(false);}e.preventDefault(); if (mode !== 'walk') setMode('walk'); keys.add(WALK[k]); target = null; pendingEx = null; route = []; if (reduce.matches && !STEPPED && !reducedWalkRaf) { reducedWalkLast = performance.now(); reducedWalkRaf = requestAnimationFrame(reducedWalkTick); } }
    // F is the single contextual keyboard interaction. Enter retains native
    // button behavior, and held F cannot repeatedly trigger an action.
    if (!e.repeat && (k==='f'||(k==='enter'&&!e.target.closest('button,a'))) && mode==='walk'&&!airborne&&!ex.openEx&&whereList.hidden&&!card.classList.contains('open')) {
      if(listening?.onLand(owl.position)){if(k==='f'&&listening.open())e.preventDefault();return;}
      if(k==='f'&&arcade?.offer()){e.preventDefault();return;}
      if(k==='f'&&lighthouseQuest?.collect()){e.preventDefault();return;}
      if(k==='f'&&lighthouseQuest?.toggle()){e.preventDefault();return;}
      if(k==='f'&&questScene.openOS()){e.preventDefault();return;}
      if(k==='f'&&questScene.inspect()){e.preventDefault();return;}
      if(k==='f'&&ticketStory&&(ticketStory.trigger()||(ticketStory.state.screenVisible&&ticketStory.state.running))){e.preventDefault();return;}
      else if(ex.nearest){e.preventDefault();ex.open(ex.nearest);}
      else if(k==='f'&&attendancePark?.change('weather')){e.preventDefault();return;}
      else if(k==='f'&&atlasBench?.trigger()){e.preventDefault();return;}
      else if(k==='f'&&tryWingLever()){e.preventDefault();return;}
      else if(k==='f'&&tryHomeCore()){e.preventDefault();return;}
      else if(k==='f'&&tryTortoiseScratch()){e.preventDefault();return;}
      else if(k==='f'&&CRESCENT&&dockShown&&!dockPrompt.hidden){e.preventDefault();requestFlight(dockShown.to,!!dockShown.scenic);}
    }
    if (k === 'n' || k === ']') go((cur + 1) % isles.length);
    if (k === 'p' || k === '[') go((cur - 1 + isles.length) % isles.length);
    if (k === 'm') setMode(mode === 'walk' ? 'map' : 'walk');
    if (k === ' ' && !e.target.closest('button,a')) {
      e.preventDefault(); if(e.repeat||spaceHeld)return;
      if (mode !== 'walk') setMode('walk');spaceHeld=true;levelFlight.reset();
      shiftHeld = false; clearRoll(); stopAirActions(); flap();
      if (reduce.matches && !STEPPED && !reducedWalkRaf) { reducedWalkLast=performance.now(); reducedWalkRaf=requestAnimationFrame(reducedWalkTick); }
    }
  });
  addEventListener('keyup', e => { const lower=e.key.toLowerCase(); if(lower==='q'||lower==='e')viewKeys.delete(lower); const k = WALK[lower]; if (k) keys.delete(k); if (e.key === 'Shift' && !e.shiftKey) shiftHeld = false; if(e.key===' '){spaceHeld=false;if(!touchFlapHeld)levelFlight.reset();} });
  function clearMoveKeys() { clearViewKeys();spaceHeld=false;levelFlight.reset();if(CRESCENT)clearTouchFlight();keys.clear(); shiftHeld = false; clearRoll(); stopAirActions(); }
  addEventListener('blur', clearMoveKeys);
  document.addEventListener('focusin', e => { if (e.target.closest('input,textarea,select,[contenteditable],[role=dialog],dialog')) clearMoveKeys(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearMoveKeys(); });
  // Reduced motion retains intentional keyboard locomotion, without restarting the scenic animation loop.
  function reducedWalkTick(now) {
    reducedWalkRaf = 0;
    if (!reduce.matches || (!arcade?.engaged&&!keys.size && !viewKeys.size && touchDirection.lengthSq()<.000001 && !touchFlapHeld && !airborne && launchT<0) || mode !== 'walk' || menu.open || ex.openEx || document.hidden) { walkV = 0; clearRoll(); clearDash(); return; }
    const dt = Math.min(.05, Math.max(.001, (now - reducedWalkLast) / 1000)); reducedWalkLast = now;
    if(!arcade?.modal){advanceKeyboardOrbit(dt);walk(dt, clock.elapsedTime);}arcade?.tick(dt);if(CRESCENT)updateFlightControls();anim.update(dt, clock.elapsedTime, { onGround: !airborne }); draw(dt);
    reducedWalkRaf = requestAnimationFrame(reducedWalkTick);
  }
  const mapBtn = wrap.querySelector('.tw-mapbtn');
  mapBtn.addEventListener('click', () => setMode(mode === 'walk' ? 'map' : 'walk'));
  let mode = 'walk'; wrap.dataset.mode = 'walk';
  function setMode(m) {
    if(arcade?.engaged||arcade?.modal)return;
    if (m !== 'walk' && CRESCENT){clearGuidance(true);if(airborne||launchT>=0)returnFromFreeFlight();clearTouchFlight();}
    if (m !== 'walk') { authoredArrivalFraming=null;authoredStationFraming=null;clearViewKeys();spaceHeld=false;levelFlight.reset();safari?.release();homeTortoise?.cancel(); shiftHeld = false; clearRoll(); stopAirActions(); }
    mode = m; if(m !== 'walk')course.hide(); wrap.dataset.mode = m; mapBtn.querySelector('span').textContent = m === 'walk' ? 'Map' : 'Walk'; mapBtn.setAttribute('aria-pressed', String(m === 'map'));
    // The atlas should frame the whole world, not the currently occupied island.
    // Quiet the info panel and preserve its explicit disclosure when switching.
    whereOpen(false); closeGuide();if(m==='map')toast.classList.remove('on');
    size(); if (m === 'map') aimFor(Math.max(cur, 0));
    if (reduce.matches) { focus.copy(focusTo); dist = distTo; yaw = yawTo; draw(); }
  }
  // One truthful, concise recruiting proof-point per island. All details and
  // links remain in the existing expandable guide.
  const guideTeaser = {
    data: 'Fraud model (retired) · 110 of 111 fraudulent orders caught in its first 24 hours live.',
    ai: 'Quack Query · DuckDB runs SQL right in your browser.',
    workshop: 'Owl OS · a custom Hyprland look over BlackArch Linux.',
    oak: OAK_SLICE ? (dataEstuary?'Follow the lantern trail · two places, two projects.':'Follow the lantern trail · three places, three projects.') : 'Owl Park · an online owl park with its own shop.',
    about: 'ZooTampa IT · two POS platforms and about 90 terminals.'
  };
  function renderCard(i) {
    const d = ISLANDS[i];
    closeGuide(); wrap.classList.toggle('ai-island',d.id==='ai');wrap.classList.toggle('oak-slice',OAK_SLICE&&d.id==='oak');
    where.querySelector('i').style.background = COLORS[d.id]; { const n = EXHIBITS.filter(x => x.isle === d.id).length; where.querySelector('.tw-where__btn > span').innerHTML = `<strong>${d.label}</strong><small>${n} project${n === 1 ? '' : 's'} · Explore</small>`; whereBtn.setAttribute('aria-label',`${d.label}, ${n} projects, explore this island`); } where.classList.add('on'); fillWhere(d);
    card.innerHTML = `<button class="tw-card__head" type="button" aria-label="Close island overview" aria-expanded="${card.classList.contains('open')}"><small>${d.kicker}</small><h2>${d.title}</h2><span class="tw-card__more" aria-hidden="true"></span><span class="tw-card__teaser">${guideTeaser[d.id] || ''}</span><span class="tw-card__label">Show project overview</span></button>${d.id === 'ai' ? '<div class="tw-relay"><button class="tw-relay__button" type="button">Send a signal <span aria-hidden="true">↗</span></button><span class="tw-relay__caption" aria-live="polite">Four projects, one illustrated signal path.</span></div>' : ''}<div class="tw-card__body">${d.lead ? `<p>${d.lead}</p>` : ''}
      ${d.items ? `<ul class="tw-items">${d.items.map(([t, m, s, href]) => `<li><a href="${href || '/projects'}"><b>${t}</b><em>${m}</em>${s ? `<span>${s}</span>` : ''}</a></li>`).join('')}</ul>` : ''}
      ${d.body ? `<p>${d.body}</p>` : ''}
      ${OAK_SLICE&&d.id==='oak'?'<div class="oak-trail-guide"><p>Follow the lantern trail</p><button type="button" data-oak-stop="owl-park">01 · Owl Park</button><button type="button" data-oak-stop="crow-game">02 · Crow Game</button>'+(dataEstuary?'':'<button type="button" data-oak-stop="patch-board">03 · Patch Board</button>')+'</div>':''}
      <div class="tw-links">${d.links.map(l => `<a href="${LINKS[l] || '/'}"${/^http/.test(LINKS[l] || '') ? ' rel="noopener"' : ''}>${l}</a>`).join('')}</div></div>`;
    card.querySelector('.tw-card__head').addEventListener('click', () => { delete card.dataset.ducked; closeGuide(true); });
    const relayButton = card.querySelector('.tw-relay__button');
    if(relayButton) relayButton.addEventListener('click', () => dispatchRelay());
    for(const btn of card.querySelectorAll('[data-oak-stop]'))btn.addEventListener('click',()=>{const e=ex.list.find(x=>x.id===btn.dataset.oakStop);if(!e)return;closeGuide();walkToExhibit(e);});
    card.scrollTop = 0;
    list.querySelectorAll('button').forEach((b, j) => b.toggleAttribute('aria-current', j === i));
    if(mode==='map') list.children[i].scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'auto' });

  }

  // ── Camera: orbit the focused island; drag to look around ──
  let cur = -1, yawOff = 0, pitch = .42;
  const focus = new THREE.Vector3(), focusTo = new THREE.Vector3(), camGoal = new THREE.Vector3();
  let dist = 24, distTo = 24, yaw = .5, yawTo = .5;
  function aimFor(i) {
    const d = ISLANDS[i];
    focusTo.set(d.pos[0], d.pos[1] + .7, d.pos[2]);
    distTo = (d.id === 'data' ? 21 * d.r / 3.6 : d.r * 3.4 + 4.5) * (innerWidth < 760 ? 1.4 : 1);
    yawTo = .25;
    if (mode === 'map') aimChain();
  }
  // Map detail budget: every mesh smaller than .15 across in radius (pebbles, flowers, mini owls, LEDs)
  // plus far grass fields leave the camera layer while the map is out, and come back as the camera returns.
  // On phones and the more spread-out layout the map is an index, not a close-up: also omit the next tier of tiny details. Walk mode is unchanged.
  let mapHid = null; const mapSp = new THREE.Sphere();
  function mapDetail(on) {
    if (on === !!mapHid) return;
    if (!on) { for (const [o, m] of mapHid) if (o.layers.mask === 1 << 30) o.layers.mask = m; mapHid = null; return; } // skip any the oak-interior switch moved meanwhile
    mapHid = []; scene.traverse(o => { if (!o.isMesh || !o.geometry || !o.visible) return;
      if (ARCHIPELAGO && (SLICE_DETAILS.test(o.name)||/^ArchipelagoDetail/.test(o.name))) { mapHid.push([o,o.layers.mask]);o.layers.set(30);return; }
      if (OAK_SLICE && /^(OakTrailStones|OakTrailFurniture|OakTrailSign|OakTrailBoardwalk|OakPavingInlays|OakWayfindingPlaque|OakBridgeGateGlow|OakBridgeGateFoliage|OakArchiveDetail|OakMapDetail|OakElderHedges|OakCrowGorge|OakWatchCliffs|OakOwlGarden)/.test(o.name)) { mapHid.push([o,o.layers.mask]);o.layers.set(30);return; }
      if (o.isInstancedMesh) { if (o.userData.grass && dist > 18) { mapHid.push([o, o.layers.mask]); o.layers.set(30); } return; }
      if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
      mapSp.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld); if (mapSp.radius < (phone || LAYOUT2 ? .22 : .15)) { mapHid.push([o, o.layers.mask]); o.layers.set(30); } });
  }
  // Map view: use the same whole-chain fit for both layouts, not one island.
  // Sample points: each island's rim at 16 angles (its real outline) and its name tag's anchor. For a set of yaws
  // near .25, find the shortest distance at which every point lands inside the safe part of the screen (clear of
  // the top bar, the island card and the stops bar), and take the yaw that gives the biggest chain.
  const mapCam = new THREE.PerspectiveCamera(), mv = new THREE.Vector3();
  function mapAnchor(d){return d.id==='oak'?(EXPANSE_ON?33.5:OAK_SLICE?7.15:4.6):d._slice?(d._slice.labelHeight||({data:5.4,ai:3.6,workshop:3.0,about:3.6}[d.id]||3.4)):d.id==='data'?3:2.4;}
  function aimChain() {
    // Sample points: each island's rim at 16 angles of its real outline, at turf height and 1.2 below (the cliff), and
    // its name tag's anchor. (A bounding box per island group pulls in streams and clouds and frames the chain too small.)
    const pts = [], tags = [], c = new THREE.Vector3(); let n = 0;
    isles.forEach((g, i) => { const d = ISLANDS[i]; c.add(g.position); n++;
      if(EXPANSE_ON){
        // Authored physical support bounds, not distant decoration or streams.
        // Cache local bounds of exact top mesh: map recalc remains bounded.
        const top=g.userData.terrainTop||g.children[0]?.children.find(o=>o.isMesh&&o.userData.ground),geom=top?.geometry;
        const fallback=EXPANSE_BOUNDS[d.id];let minX=fallback[0],maxX=fallback[1],minZ=fallback[2],maxZ=fallback[3],minY=-5,maxY=5;
        if(geom){if(!geom.boundingBox)geom.computeBoundingBox();const bb=geom.boundingBox;minX=Math.min(minX,bb.min.x);maxX=Math.max(maxX,bb.max.x);minZ=Math.min(minZ,bb.min.z);maxZ=Math.max(maxZ,bb.max.z);minY=bb.min.y;maxY=Math.max(bb.max.y,5);}
        for(const x of [minX,maxX])for(const z of [minZ,maxZ])for(const y of [minY,maxY])pts.push(new THREE.Vector3(g.position.x+x,g.position.y+y,g.position.z+z));
        if(d.id==='oak')for(const x of [-11.4,10.5])for(const z of [-10.7,10.1])for(const y of [21,33.1])pts.push(new THREE.Vector3(g.position.x+x,g.position.y+y,g.position.z+z));
      }else{for (let a = 0; a < 6.283; a += d._slice?.headland ? .19635 : .3927) { const r = d.r * outlineAt(d, a); for (const y of [.2, -1.2]) pts.push(new THREE.Vector3(g.position.x + Math.cos(a) * r, g.position.y + y, g.position.z + Math.sin(a) * r)); }}
      tags.push(new THREE.Vector3(g.position.x, g.position.y + mapAnchor(d), g.position.z)); });
    if(EXPANSE_ON)for(const x of [-LISTENING_ISLE.r,LISTENING_ISLE.r])for(const z of [-LISTENING_ISLE.r,LISTENING_ISLE.r])for(const y of [-1.5,2.3])pts.push(new THREE.Vector3(LISTENING_ISLE.x+x,LISTENING_ISLE.y+y,LISTENING_ISLE.z+z));
    c.divideScalar(n);
    if(ARCHIPELAGO){let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity;
      for(const p of pts){minX=Math.min(minX,p.x);maxX=Math.max(maxX,p.x);minZ=Math.min(minZ,p.z);maxZ=Math.max(maxZ,p.z);}
      c.x=(minX+maxX)*.5;c.z=(minZ+maxZ)*.5;
    }focusTo.set(c.x,c.y+.7,c.z);
    // Safe part of the screen, from the page itself: below the top bar and the "You're on" line, above the stops bar
    // (and the card on tall screens), right of the card on wide ones. Name tags are centred on their point, so they
    // keep about half a tag's width (70 px) from the sides.
    const W = wrap.clientWidth || innerWidth, H = wrap.clientHeight || innerHeight, tall = camera.aspect < .8, r = sel => { const e = wrap.querySelector(sel); return e && e.offsetParent !== null ? e.getBoundingClientRect() : null; };
    const wr = wrap.getBoundingClientRect(), bt = sel => Math.max(...[sel].map(r).filter(Boolean).map(b => b.bottom - wr.top), 0), top = bt('.tw-top') + 8, tagTop = Math.max(bt('.tw-where'), top) + 30, card = r('.tw-card'); // rims may pass under the "You're on" line; tags (30 px tall, anchored at their foot) stay below it
    let bot = Math.min(...['.tw-stops'].map(r).filter(Boolean).map(b => b.top - wr.top), H) - 8, left = 12;
    // On a phone the full-width card reserves a band. On desktop the
    // compact card only occupies one corner, so fit around that rectangle
    // instead of shrinking the entire archipelago to clear its top edge.
    if (card && tall) bot = Math.min(bot, card.top - wr.top - 8);
    const hint = r('.tw-hint'); if (hint && hint.height) bot = Math.min(bot, hint.top - wr.top - 7);
    const cardHits = (x,y,padx=0,pady=0) => !!(card && !tall &&
      x + padx >= card.left-wr.left-8 && x-padx <= card.right-wr.left+8 &&
      y + pady >= card.top-wr.top-8 && y-pady <= card.bottom-wr.top+8);
    const nx = px => px / W * 2 - 1, ny = py => 1 - py / H * 2, X0 = nx(left), X1 = nx(W - 12), Yt = ny(top), Ytt = ny(tagTop), Yb = ny(bot);
    const tagDims=labels.map(el=>[el.offsetWidth || 130, el.offsetHeight || 28]);
    mapCam.fov = EXPANSE_ON?expanseMapFov(camera.aspect):camera.fov; mapCam.aspect = camera.aspect; mapCam.near = .1; mapCam.far = EXPANSE_ON?950:400; mapCam.updateProjectionMatrix();
    const mapPitch = EXPANSE_ON?expanseMapPitch(camera.aspect):tall ? .56 : pitch;
    let lastShift=[0,0],lastArea=0;
    const fits = (yw, dd) => {
      mapCam.position.set(focusTo.x+Math.sin(yw)*Math.cos(mapPitch)*dd,focusTo.y+Math.sin(mapPitch)*dd,focusTo.z+Math.cos(yw)*Math.cos(mapPitch)*dd);
      mapCam.lookAt(focusTo);mapCam.updateMatrixWorld();mapCam.clearViewOffset();
      if(ARCHIPELAGO){
        // Exact projected content bounds (including label dimensions) rather
        // than centring a vacant patch of sky. Offset the map lens so the
        // chain uses the full space between top-level HUD and destination list.
        let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
        const take=(x,y,hw=0,hh=0)=>{minX=Math.min(minX,x-hw);maxX=Math.max(maxX,x+hw);minY=Math.min(minY,y-hh);maxY=Math.max(maxY,y);};
        for(const q of pts){mv.copy(q).project(mapCam);if(mv.z>1)return false;take((mv.x+1)*W/2,(1-mv.y)*H/2,3,3);}
        for(let i=0;i<tags.length;i++){mv.copy(tags[i]).project(mapCam);if(mv.z>1)return false;take((mv.x+1)*W/2,(1-mv.y)*H/2,tagDims[i][0]*.5+4,tagDims[i][1]+7);}
        const dx=(left+W-12-minX-maxX)*.5,dy=(top+bot-minY-maxY)*.5;
        if(maxX-minX>W-left-12||maxY-minY>bot-top)return false;
        lastShift=[dx,dy];lastArea=(maxX-minX)*(maxY-minY);
        mapCam.setViewOffset(W,H,-dx,-dy,W,H);
      }
      for(const q of pts){mv.copy(q).project(mapCam);if(mv.z>1||mv.x<X0||mv.x>X1||mv.y>Yt||mv.y<Yb||cardHits((mv.x+1)*W/2,(1-mv.y)*H/2,6,6))return false;}
      for(let i=0;i<tags.length;i++){mv.copy(tags[i]).project(mapCam);const tx=(tagDims[i][0]+8)/W;
        if(mv.z>1||mv.x<X0+tx||mv.x>X1-tx||mv.y>Ytt||mv.y<Yb||cardHits((mv.x+1)*W/2,(1-mv.y)*H/2-tagDims[i][1]/2,tagDims[i][0]/2,tagDims[i][1]/2))return false;}
      return true;
    };
    // The fit is off-centre when the safe box is (card on the left): shift the look-at point after the search.
    // For each yaw, the shortest fitting distance and how far apart the closest pair of islands sits on screen (px).
    // End-on views fit closest but stack the islands; side-on views spread them but shrink them.
    const cand = [], ctr = isles.map(g => g.position.clone().setY(g.position.y + .2));
    const yLo = tall ? -3.1 : -1.5, yHi = tall ? 3.11 : 1.51, yStep = tall ? .15 : .1;
    for (let yo = yLo; yo <= yHi; yo += yStep) { const yw = .25 + yo; let lo = 2, hi = EXPANSE_ON?420:ARCHIPELAGO?270:200; if (!fits(yw, hi)) continue;
      for (let n = 0; n < 24; n++) { const m = (lo + hi) / 2; if (fits(yw, m)) hi = m; else lo = m; }
      fits(yw, hi); const P = ctr.map(q => mv.copy(q).project(mapCam).clone()); let sep = 1e9;
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) sep = Math.min(sep, Math.hypot((P[i].x - P[j].x) * W / 2, (P[i].y - P[j].y) * H / 2));
      // Name tags (centred on their point, standing on it) must not overlap each other (Art Director review 39).
      const T = tags.map((q, i) => { mv.copy(q).project(mapCam); const x = (mv.x + 1) / 2 * W, y = (1 - mv.y) / 2 * H, tw = tagDims[i][0], th = tagDims[i][1]; return [x - tw / 2 - 4, x + tw / 2 + 4, y - th - 4, y]; });
      let clash = false; for (let i = 0; i < T.length && !clash; i++) for (let j = i + 1; j < T.length; j++) if (T[i][0] < T[j][1] && T[j][0] < T[i][1] && T[i][2] < T[j][3] && T[j][2] < T[i][3]) { clash = true; break; }
      // Every name tag whole on screen and below the top bar (Cell B, Dec 22: phone map labels fit).
      const out = T.some(([l, r, t, b]) => l < 4 || r > W - 4 || t < top || b > bot);
      cand.push({ d: hi, yo, yw, sep, clash, out, area:lastArea }); }
    // Rule: stay inside the sky dome and clear of the fog (distance under 80), with no two name tags overlapping; among those, islands at least 44 px apart
    // (centre to centre), take the closest view. With none that far apart, the widest spread.
    const ok0 = cand.filter(c => c.d < (EXPANSE_ON?380:ARCHIPELAGO?220:80)), ok2 = ok0.filter(c => !c.clash && !c.out), ok1 = ok2.length ? ok2 : ok0.filter(c => !c.clash), ok = ok1.length ? ok1 : ok0, pool = ok.length ? ok : cand, far = pool.filter(c => c.sep >= 44); let best = null;
    if (far.length) {
      if(ARCHIPELAGO){const D=Math.min(...far.map(c=>c.d));for(const c of far.filter(c=>c.d<=D*1.14)){if(!best||c.area>best.area+8||(Math.abs(c.area-best.area)<=8&&c.d<best.d))best=c;}}
      else for(const c of far)if(!best||c.d<best.d-.05||(Math.abs(c.d-best.d)<=.05&&Math.abs(c.yo)<Math.abs(best.yo)))best=c;
    }
    else for (const c of pool) if (!best || c.sep > best.sep) best = c;
    if (/[?&]debug\b/.test(location.search)) wrap.dataset.mapcands = cand.map(c => `${c.yw.toFixed(2)}:${c.d.toFixed(0)}:${c.sep.toFixed(0)}${c.clash ? 'x' : ''}${c.out ? 'o' : ''}`).join(" ");
    if (/[?&]debug\b/.test(location.search)) wrap.dataset.mapfit = best ? `yaw ${best.yw.toFixed(2)} dist ${best.d.toFixed(1)} closest pair ${best.sep.toFixed(0)} px${best.out ? ' tags-off-screen' : ''}` : 'none';
    { const m = /[?&]debug\b/.test(location.search) && location.search.match(/[?&]mapyaw=(-?[\d.]+)/); if (m) { const c = cand.reduce((a, c) => !a || Math.abs(c.yw - +m[1]) < Math.abs(a.yw - +m[1]) ? c : a, null); if (c) best = c; } } // debug: test one yaw
    if(best){distTo=best.d*1.04;yawTo=best.yw;yawOff=0;pitch=mapPitch;
      if(EXPANSE_ON){camera.fov=mapCam.fov;camera.far=mapCam.far;camera.updateProjectionMatrix();}
      if(ARCHIPELAGO){fits(best.yw,distTo);camera.setViewOffset(W,H,-lastShift[0],-lastShift[1],W,H);}
    }
  }

  // The ring pickup is a 2 to 3 s beat (camera lean, toast, screen turns red,
  // crow lands): fold the island card and fade an open project panel for it,
  // then put both back as they were (Art Director review 23).
  // Timed on the world clock (it advances at most .05 s a frame), so on a slow
  // device the beat still gets its frames.
  let duckUntil = -1, duckWasOpen = false;
  function duckPanels(t, secs) {
    if (reduce.matches) return; const pn = wrap.querySelector('.tw-ex');
    if (duckUntil < 0) { duckWasOpen = card.classList.contains('open'); if (duckWasOpen) { card.classList.remove('open'); card.dataset.ducked = '1'; } }
    if (pn) pn.classList.add('ducked'); duckUntil = t + secs;
  }
  function unduck(t) {
    if (duckUntil < 0 || t < duckUntil) return; duckUntil = -1; const pn = wrap.querySelector('.tw-ex');
    if (duckWasOpen && card.dataset.ducked === '1') card.classList.add('open'); delete card.dataset.ducked; if (pn) pn.classList.remove('ducked');
  }
  // The crow on the HQ crown (slice bar: a head turn or hop within 8 s). Its
  // model has no head bone, so it turns its whole body to a new look, hops in
  // place now and then, and flicks its wings as it lands. Timed on the world
  // clock, so ?animlog&fixed reads it at 30 frames a second.
  let oakScr = null; // the oak's alcove pictures (oakscreens.js)
  const hqc = { o: null, base: null, y0: 0, nextT: 1.5, from: 0, to: 0, t0: -9, hop: false };
  function crowIdle(t) {
    if (!hqc.o) { const d = isles[0] && isles[0].userData.dress; hqc.o = d && d.userData.hqCrow; if (!hqc.o) return; hqc.base = hqc.o.rotation.y; hqc.from = hqc.to = hqc.base; hqc.y0 = hqc.o.position.y; }
    const c = hqc.o;
    if (t >= hqc.nextT) { hqc.from = c.rotation.y; hqc.to = hqc.base + (Math.random() - .5) * 1.4; hqc.t0 = t; hqc.hop = Math.random() < .45; hqc.nextT = t + 2.2 + Math.random() * 3.2; }
    const k = Math.min(1, (t - hqc.t0) / .35), e = k * k * (3 - 2 * k);
    c.rotation.y = hqc.from + (hqc.to - hqc.from) * e;
    c.position.y = hqc.y0 + (hqc.hop && k < 1 ? Math.sin(k * Math.PI) * .035 : 0);
    const w = c.userData.wings; if (w) { const f = k < 1 ? Math.sin(k * Math.PI * 2) * .5 : 0; if (w[0]) w[0].rotation.z = f; if (w[1]) w[1].rotation.z = -f; }
  }
  let snapCam = 0, camYaw = .25, camPitch = .5, target = null, camZoom = 1, dragNow = false, pickupAt = -9;
  let arrivalT = (reduce.matches || /[?&](debug|stepped)\b/.test(location.search)) ? 1 : 0;
  const camPos = new THREE.Vector3(), camAt = new THREE.Vector3();
  function placeCamera(dt = 1) {
    if (mode === 'walk') {
      const inOak = insideOak(), inShed = insideShed();
      if (inOak !== wasInOak) setCutaway(inOak);
      if (inShed !== wasInShed) setShedCutaway(inShed);
      if (inOak&&!orbitActive()) { let dy = 0 - camYaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); camYaw += dy * Math.min(1, (reduce.matches ? 1 : dt * 3)); }
      if (inShed&&!orbitActive()) { let dy = .5 - camYaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); camYaw += dy * Math.min(1, (reduce.matches ? 1 : dt * 3.5)); }
      // Cinematic 2.2s opening arrival glide on first load (skipped under reduced-motion / debug / interaction)
      if (arrivalT < 1) {
        if (cur !== 0 || dragNow || keys.size || orbitActive() || target) arrivalT = 1;
        else arrivalT = Math.min(1, arrivalT + Math.min(dt, .05) / 2.2);
      }
      const arrEase = arrivalT < 1 ? Math.pow(1 - arrivalT, 3) : 0;
      // Ring pickup: the camera leans in on the owl for about a second (not under reduced motion).
      const pk = reduce.matches ? 1 : Math.min(1, (clock.elapsedTime - pickupAt) / 1.3), push = pk < 1 ? 1 - .3 * Math.sin(Math.PI * pk) : 1;
      // On the data island, a slightly wider lens position shows the actual skyline
      // and leaves breathing room around the owl. Other close/interior views unchanged.
      const dataView = cur >= 0 && ISLANDS[cur].id === 'data';
      const aiView = cur >= 0 && ISLANDS[cur].id === 'ai';
      const oakView = OAK_SLICE && cur >= 0 && ISLANDS[cur].id === 'oak';
      const oakArrive=oakView&&Math.hypot(owl.position.x-isles[cur].position.x-OAK_PERCH[0],owl.position.z-isles[cur].position.z-OAK_PERCH[1])<1.5;
      if(oakArrivalFraming&&(!oakView||dragNow||keys.size||viewKeys.size||orbitActive()||target||airborne||(!oakArrive&&fly>=1)))oakArrivalFraming=false;
      const framed=oakArrivalFraming&&oakArrive&&fly>=1,oakShot=framed?ISLANDS[cur]._narrativeTerrain?.arrivalFraming:null;
      if(framed){let a=(ISLANDS[cur]._narrativeTerrain?.arrivalYaw??-.53)-camYaw;a=Math.atan2(Math.sin(a),Math.cos(a));camYaw+=a*Math.min(1,reduce.matches?1:dt*6);camSwing=null;}
      const inRoom = inOak || inShed;
      const expandedView=ARCHIPELAGO&&cur>=0&&!!ISLANDS[cur]._slice;
      const atPerch=expandedView&&Math.hypot(owl.position.x-isles[cur].position.x-isles[cur].userData.perch.x,owl.position.z-isles[cur].position.z-isles[cur].userData.perch.z)<1.0;
      if(aiTrailheadFraming&&(!aiView||!atPerch||dragNow||keys.size||viewKeys.size||orbitActive()||target||airborne||pendingEx||ex.openEx))aiTrailheadFraming=false;
      const aiReveal=aiTrailheadFraming&&aiView&&atPerch&&fly>=1;
      // Opt-in authored arrival lens, never an experience/camera lock. The
      // island owns its initial composition. First player movement, orbit,
      // drag, project, flight or map gives control back permanently for visit.
      if(authoredArrivalFraming&&(!atPerch||dragNow||keys.size||viewKeys.size||orbitActive()||target||airborne||pendingEx||ex.openEx))authoredArrivalFraming=null;
      if(authoredStationFraming&&(dragNow||keys.size||viewKeys.size||orbitActive()||target||airborne||pendingEx||mode!=='walk'))authoredStationFraming=null;
      const authoredReveal=fly>=1?(authoredArrivalFraming||authoredStationFraming):null;
      const inOuterData=expandedView&&dataView&&Math.hypot(owl.position.x-isles[cur].position.x,owl.position.z-isles[cur].position.z)>3.7;
      const nearStation=expandedView&&ex.list.some(e=>e.group.userData.i===cur&&Math.hypot(owl.position.x-e.world.x,owl.position.z-e.world.z)<.72);
      const baseD = oakShot?.distance??(authoredReveal?(innerWidth<760?authoredReveal.distancePhone:authoredReveal.distanceDesktop):aiReveal?7.2:inShed ? 2.55 : inOak ? 3.0 : (atPerch?(innerWidth<760?(dataView?6.6:aiView?6.1:6.4):(dataView?8.0:7.0)):nearStation?5.4:inOuterData?5.9:innerWidth < 760 ? (dataView ? 8.1 : aiView ? 6.6 : oakView ? (oakArrive?8.9:7.5) : 7) : (dataView ? 8.15 : oakView ? (oakArrive?10.2:7.4) : 6.2)));
      // Optional workyard visit earns a closer, shallow inspection lens. It
      // never changes the user's zoom setting and releases on manual camera/
      // movement input, project selection, map, or leaving the AI island.
      let yardCenter=null,yardClose=false;
      if(yardFocus&&robotYard){if(!aiView||airborne||fly<1||dragNow||keys.size||pendingEx||ex.openEx)yardFocus=false;else{yardCenter=robotYard.group.getWorldPosition(new THREE.Vector3());const yd=Math.hypot(owl.position.x-yardCenter.x,owl.position.z-yardCenter.z);if(!target&&!route.length&&yd>2.25)yardFocus=false;yardClose=yardFocus&&!target&&!route.length&&yd<2.25;}}
      let parkCenter=null,parkClose=false;
      if(attendanceFocus&&attendancePark){
        if(!dataView||airborne||fly<1||dragNow||keys.size||orbitActive()||pendingEx||ex.openEx)attendanceFocus=false;
        else{parkCenter=attendancePark.group.getWorldPosition(new THREE.Vector3());const pd=Math.hypot(owl.position.x-parkCenter.x,owl.position.z-parkCenter.z);if(!target&&!route.length&&pd>2.15)attendanceFocus=false;parkClose=attendanceFocus&&!target&&!route.length&&pd<2.15;}
      }
      if(parkClose){const a=Math.atan2(owl.position.x-parkCenter.x,owl.position.z-parkCenter.z)+.43;let delta=Math.atan2(Math.sin(a-camYaw),Math.cos(a-camYaw));camYaw+=delta*Math.min(1,reduce.matches?1:dt*7);camSwing=null;}
      // Optional Atlas inspection follows the same user-led camera contract
      // as the workyard: only explicit interaction enables it; movement,
      // orbit, project or flight immediately restores the normal camera.
      let atlasCenter=null,atlasClose=false,atlasWide=false,atlasAimX=0,atlasShot=null;
      if(atlasFocus&&atlasBench){if(ISLANDS[cur]?.id!=='workshop'||airborne||fly<1||dragNow||keys.size||viewKeys.size||pendingEx||ex.openEx)atlasFocus=false;else{atlasCenter=atlasBench.group.getWorldPosition(new THREE.Vector3());const ad=Math.hypot(owl.position.x-atlasCenter.x,owl.position.z-atlasCenter.z);if(!target&&!route.length&&ad>1.7)atlasFocus=false;atlasClose=atlasFocus&&!target&&!route.length&&ad<1.7;}}
      // Voluntary Atlas lens: the ground resident and falling cup live at
      // the open right corner. Ease toward the belt after the jump, and
      // briefly toward the far side on departure; manual movement/orbit
      // above always releases this framing.
      if(atlasClose){const s=atlasBench.state,early=!s.running&&s.phase==='quiet'||s.elapsed<8.1||s.phase==='groom'||s.phase==='replace',far=s.phase==='seat'||s.phase==='hop'||s.phase==='returning'&&s.animalX<0;atlasWide=early||far;
        // Fixed scene-local tableau avoids the neighboring foreground gable
        // that an owl-relative orbit can cross. Only voluntary inspection uses
        // it; manual camera/walk releases through the existing gate above.
        const cameraLocal=early?[1.45,1.77,3.55]:far?[-.73,1.72,3.45]:[.12,1.58,2.75],aimLocal=early?[.35,.39,-.03]:far?[-.20,.39,-.03]:[0,.53,0];
        const g=atlasBench.group;atlasShot={goal:g.localToWorld(new THREE.Vector3(...cameraLocal)),aim:g.localToWorld(new THREE.Vector3(...aimLocal))};
        const a=Math.atan2(atlasShot.goal.x-atlasCenter.x,atlasShot.goal.z-atlasCenter.z);camYaw+=Math.atan2(Math.sin(a-camYaw),Math.cos(a-camYaw))*Math.min(1,reduce.matches?1:dt*2.8);camSwing=null;}
      // A deliberate Watch action frames the miniature from its open side.
      // Any steering/orbit/drag, panel, flight or departure ends inspection.
      let ticketCenter=null,ticketClose=false;
      if(ticketFocus&&ticketStory){if(ISLANDS[cur]?.id!=='about'||airborne||fly<1||dragNow||keys.size||viewKeys.size||pendingEx||ex.openEx||safari?.riding)ticketFocus=false;else{ticketCenter=ticketStory.group.localToWorld(new THREE.Vector3(.38+.18*Math.max(0,Math.min(1,(ticketStory.state.elapsed-12.8)/1.5)),0,.37));const md=Math.hypot(owl.position.x-ticketCenter.x,owl.position.z-ticketCenter.z);if(!target&&!route.length&&md>2.0)ticketFocus=false;ticketClose=ticketFocus&&!target&&!route.length&&md<2.0;}}
      if(ticketClose){const a=ticketStory.group.rotation.y-.52;camYaw+=Math.atan2(Math.sin(a-camYaw),Math.cos(a-camYaw))*Math.min(1,reduce.matches?1:dt*7);camSwing=null;}
      // Query Canal inspection is voluntary and immediately relinquishes
      // camera on walking, orbit, drag, project or departure.
      let quackCenter=null,quackClose=false;
      if(quackFocus&&quackSluice){if(!aiView||airborne||fly<1||dragNow||keys.size||orbitActive()||pendingEx||ex.openEx)quackFocus=false;else{quackCenter=quackSluice.group.getWorldPosition(new THREE.Vector3());const qd=Math.hypot(owl.position.x-quackCenter.x,owl.position.z-quackCenter.z);if(!target&&!route.length&&qd>2)quackFocus=false;quackClose=quackFocus&&!target&&!route.length&&qd<2;}}
      if(quackClose){const a=Math.atan2(owl.position.x-quackCenter.x,owl.position.z-quackCenter.z);camYaw+=Math.atan2(Math.sin(a-camYaw),Math.cos(a-camYaw))*Math.min(1,reduce.matches?1:dt*7);camSwing=null;}
      const d = baseD * (1 + arrEase * .46) * camZoom * push * (yardClose?.57:parkClose?.66:atlasClose?(innerWidth<760?(atlasWide?.67:.54):(atlasWide?.69:.58)):quackClose?.65:ticketClose?(innerWidth<760?.86:.78):1), k = reduce.matches ? 1 : 1 - Math.pow(.0005, dt);
      const eyeY = oakShot?.eyeY??(authoredReveal?authoredReveal.eyeY:aiReveal?2.1:parkClose?.56:yardClose?.56:atlasClose?(atlasWide?.35:.56):quackClose?.42:ticketClose?.61: inShed ? .38 : inOak ? .45 : atPerch?(dataView?1.6:1.1):nearStation?.72:inOuterData?.72:dataView ? 1.04 : aiView ? .80 : oakView ? (oakArrive?2.3:.94) : .45);
      const effYaw = camYaw - arrEase * .34;
      // Inside the hollow oak or workshop shed: a dollhouse view. The camera-facing
      // shell fades out smoothly while the interior stays cozy and unobstructed.
      camGoal.set(owl.position.x + Math.sin(effYaw) * Math.cos(camPitch) * d, owl.position.y + .3 + Math.sin(camPitch) * d, owl.position.z + Math.cos(effYaw) * Math.cos(camPitch) * d);
      if ((camFrame & 3) === 0 || reduce.matches) {
        camBlocked = blockedAt(effYaw, camPitch, d);
        // Blocked: first swing round the owl to the nearest clear side (small
        // turns first), only lifting when no side is clear. Not while the
        // player is steering with the keys or dragging the view.
        if (camBlocked && !framed && !authoredReveal && !parkClose && !quackClose && !atlasClose && !ticketClose && !inRoom && !keys.size && !dragNow && !orbitActive()) for (const o of [.45, -.45, .9, -.9, 1.4, -1.4]) if (!blockedAt(effYaw + o, camPitch, d)) { camSwing = camYaw + o; camBlocked = false; break; }
      }
      if (camSwing !== null && !orbitActive()) { let dy = camSwing - camYaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); camYaw += dy * Math.min(1, reduce.matches ? 1 : dt * 2.5); if (Math.abs(dy) < .02 || keys.size || dragNow || orbitActive()) camSwing = null; }
      camLift += (((camBlocked && !framed) ? .6 : 0) - camLift) * Math.min(1, reduce.matches ? 1 : dt * (camBlocked ? 4 : 1.2));
      if (!inRoom) fadeCanopies(dt);
      const P = oakShot?.pitch??(authoredReveal?authoredReveal.pitch:aiReveal?.21:parkClose?.70:quackClose?.73:ticketClose?.56:inShed ? .72 : inOak ? .78 : Math.min(1.25, camPitch + camLift + arrEase * .22 + (atPerch?.10:0)));
      camGoal.set(owl.position.x + Math.sin(effYaw) * Math.cos(P) * d, owl.position.y + .3 + Math.sin(P) * d, owl.position.z + Math.cos(effYaw) * Math.cos(P) * d);
      if(atlasShot)camGoal.copy(atlasShot.goal);
      if (!inRoom && !atlasShot) camClip(camGoal, d, dt);
      const snap = snapCam > 0;
      if (snap) { snapCam--; camPos.copy(camGoal); camAt.copy(owl.position).setY(owl.position.y + eyeY); if(authoredReveal){camAt.x+=authoredReveal.aimX;camAt.z+=authoredReveal.aimZ;}else if(aiReveal){camAt.x+=1.15;camAt.z-=1.02;}else if(oakShot){camAt.x+=oakShot.aimOffset[0];camAt.z+=oakShot.aimOffset[1];}else if(framed||atPerch){camAt.x+=(isles[cur].position.x-owl.position.x)*(atPerch?.22:.17);camAt.z+=(isles[cur].position.z-owl.position.z)*(atPerch?.22:.17);}if(parkClose){camAt.x+=(parkCenter.x-owl.position.x)*.82;camAt.z+=(parkCenter.z-owl.position.z)*.82;}if(atlasClose){camAt.copy(atlasShot.aim);}if(quackClose){camAt.x+=(quackCenter.x-owl.position.x)*.78;camAt.z+=(quackCenter.z-owl.position.z)*.78;}if(ticketClose){camAt.x+=(ticketCenter.x-owl.position.x)*.84;camAt.z+=(ticketCenter.z-owl.position.z)*.84;}if(yardClose){camAt.x+=(yardCenter.x-owl.position.x)*.43;camAt.z+=(yardCenter.z-owl.position.z)*.43;} } // debug look(): settle at once, as a person waits for the view to stop before tapping
      else { camPos.lerp(camGoal, k); const at=v.copy(owl.position).setY(owl.position.y + eyeY);if(authoredReveal){at.x+=authoredReveal.aimX;at.z+=authoredReveal.aimZ;}else if(aiReveal){at.x+=1.15;at.z-=1.02;}else if(oakShot){at.x+=oakShot.aimOffset[0];at.z+=oakShot.aimOffset[1];}else if(framed||atPerch){at.x+=(isles[cur].position.x-owl.position.x)*(atPerch?.22:.17);at.z+=(isles[cur].position.z-owl.position.z)*(atPerch?.22:.17);}if(parkClose){at.x+=(parkCenter.x-owl.position.x)*.82;at.z+=(parkCenter.z-owl.position.z)*.82;}if(atlasClose){at.copy(atlasShot.aim);}if(quackClose){at.x+=(quackCenter.x-owl.position.x)*.78;at.z+=(quackCenter.z-owl.position.z)*.78;}if(ticketClose){at.x+=(ticketCenter.x-owl.position.x)*.84;at.z+=(ticketCenter.z-owl.position.z)*.84;}if(yardClose){at.x+=(yardCenter.x-owl.position.x)*.43;at.z+=(yardCenter.z-owl.position.z)*.43;}camAt.lerp(at, k); }
      updateCutaway(dt, inOak, camPos, snap);
      updateShedCutaway(dt, inShed, snap);
      if(!atlasShot)keepCamOut();
      camera.position.copy(camPos); course.cullGround(camPos,owl.position);
      if(course.active && !dragNow && performance.now()-lastDrag>1500) { course.bias(v.copy(camAt),owl.position);camera.lookAt(v); }
      else camera.lookAt(camAt);
      return;
    }
    yardFocus=false;attendanceFocus=false;atlasFocus=false;quackFocus=false;ticketFocus=false;
    if (wasInOak) setCutaway(false);
    if (wasInShed) setShedCutaway(false);
    camPos.copy(camera.position); camAt.copy(focus);
    const p = pitch;
    camGoal.set(focus.x + Math.sin(yaw + yawOff) * Math.cos(p) * dist, focus.y + Math.sin(p) * dist, focus.z + Math.cos(yaw + yawOff) * Math.cos(p) * dist);
    updateCutaway(dt, false, camGoal);
    updateShedCutaway(dt, false, false);
    camera.position.copy(camGoal); camera.lookAt(focus);
  }
  // If a building or tree sits between the owl and the camera, pull the camera
  // in front of it (quickly), and ease back out once it's clear.
  const camRay = new THREE.Raycaster(), camFrom = new THREE.Vector3(), camDir = new THREE.Vector3();
  let oakArrivalFraming=false,aiTrailheadFraming=false,authoredArrivalFraming=null,authoredStationFraming=null;
  let occluders = null, camSolids = null, canopies = null, camLen = 99, camFrame = 0, camLift = 0, camBlocked = false, camSwing = null; const v2 = new THREE.Vector3();
  // The hollow oak and tinkering workshop shed: when the owl steps inside, fade
  // exterior shells smoothly to reveal a cozy dollhouse interior.
  let wasInOak = false, cutActive = false, wasInShed = false, shedCutActive = false;
  const oakIdx = ISLANDS.findIndex(d => d.id === 'oak'), cutV = new THREE.Vector3();
  // Warm light spilling from the oak doorway, so the way in is the brightest thing on the island (round 4 oak bar, Lighting check 6).
  let oakDoorGlow = null;
  function addDoorGlow(oak) { const o = oak.children.find(c => c.userData && c.userData.door), d = o && o.userData.door; if (!d) return null; // the hollow prop sits inside the oak group
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: '#ffc46a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    sp.name = 'OakDoorGlow'; sp.raycast = () => {}; sp.renderOrder = 4; sp.position.set(d.at[0], d.height * .42, d.at[1] + .02); sp.scale.set(d.width * 1.5, d.height * 1.15, 1); o.add(sp); return sp; }
  function oakInfo() { const o = isles[oakIdx] && isles[oakIdx].userData.dress.userData.oak; return o && o.userData.hollow ? o : null; }
  function insideOak() {
    if (cur !== oakIdx) return false; const o = oakInfo(); if (!o) return false;
    const p = o.worldToLocal(v.copy(owl.position)); return Math.hypot(p.x - o.userData.hollow.x, p.z - o.userData.hollow.z) < o.userData.hollow.r * .92;
  }
  function shedInfo() { return (ws && ws.shed) || null; }
  function insideShed() {
    if (cur !== wsI) return false; const s = shedInfo(); if (!s || !s.userData.shedHollow) return false;
    const h = s.userData.shedHollow, p = s.worldToLocal(v.copy(owl.position));
    return Math.abs(p.x) < h.hw * .96 && Math.abs(p.z) < h.hd * .96;
  }
  function shedCutawayParts(s) {
    if (s.userData.shedCutState) return s.userData.shedCutState;
    const parts = [];
    const prepMesh = m => {
      if (!m.userData.cutMatCloned) { m.material = Array.isArray(m.material) ? m.material.map(cloneMatKeep) : cloneMatKeep(m.material); m.userData.cutMatCloned = true; }
      return Array.isArray(m.material) ? m.material : [m.material];
    };
    s.traverse(m => {
      if (!m.isMesh) return;
      if (/^(ShedInterior|ShedScopeScreen)/.test(m.name)) return;
      parts.push({ m, mats: prepMesh(m), op: 1 });
    });
    return (s.userData.shedCutState = parts);
  }
  function updateShedCutaway(dt, inShed, snap = false) {
    if (!inShed && !shedCutActive) return;
    const s = shedInfo(); if (!s) return;
    const parts = shedCutawayParts(s);
    const rate = (reduce.matches || snap || dt >= 1) ? 1 : Math.min(1, dt * 8);
    let anyOpen = false;
    for (const it of parts) {
      const want = inShed ? 0 : 1;
      it.m.userData.cutFading = inShed;
      it.op += (want - it.op) * rate;
      if (Math.abs(it.op - want) < .005) it.op = want;
      const op = it.op, tr = op < .99;
      it.m.visible = op > .04;
      for (const mt of it.mats) { mt.opacity = op; if (tr !== mt.transparent) { mt.transparent = tr; mt.depthWrite = !tr; mt.needsUpdate = true; } }
      if (op < 1) anyOpen = true;
    }
    if (ws && ws.shedIn && ws.shedIn.userData.light) ws.shedIn.userData.light.intensity = inShed ? 1.15 : 0;
    shedCutActive = inShed || anyOpen;
  }
  function setShedCutaway(on) { wasInShed = on; if (on) shedCutActive = true; }
  // The hollow oak's inner walls and inner statics can't be seen from another island (the trunk hides them), so they
  // leave the camera's layer while the owl is elsewhere: about 13 phone draw calls off the workshop walk (Tech Art 14:58).
  let interiorFor = -2, interiorLand = -2, interiorMode = '', presentation=-2, presentAge=0, presentStage=3;
  const dataIdx = ISLANDS.findIndex(d => d.id === 'data'), aiIdx = ISLANDS.findIndex(d => d.id === 'ai'), aboutIdx = ISLANDS.findIndex(d => d.id === 'about');
  // Render detail belongs to the island the player is approaching, not only
  // the last island they touched. The gameplay island and its routes never
  // change here. Keep at most ONE authored near shell, with a hysteresis
  // margin at neighbouring rims to avoid bouncing between LODs.
  function approachPresentation(){
    if(!CRESCENT||mode!=='walk'||!airborne||fly<1||reduce.matches)return cur;
    let best=-1,bestScore=Infinity,heldScore=Infinity;
    for(let i=0;i<isles.length;i++){
      const g=isles[i],dx=owl.position.x-g.position.x,dz=owl.position.z-g.position.z;
      const rim=Math.hypot(dx,dz)-edgeR(g.userData.def,dx,dz,.94);
      const groundY=EXPANSE_ON?g.userData.turfSupport?.surface(dx,dz):null;const anchorY=EXPANSE_ON&&g.userData.def.id==='oak'&&Math.hypot(dx,dz)<12?g.position.y+Math.max(0,Math.min(33,owl.position.y-g.position.y)):g.position.y+(groundY??0);const lift=Math.abs(owl.position.y-anchorY);
      // Prefer the island at flight elevation; a distant tier beneath a
      // high-altitude pilot need not submit its small close-range geometry.
      const score=rim+Math.max(0,lift-3)*.35;
      if(i===presentation&&rim<8.5&&lift<13)heldScore=score;
      if(rim<6.5&&lift<11&&score<bestScore){best=i;bestScore=score;}
    }
    return heldScore<Infinity&&(best<0||heldScore<bestScore+1.65)?presentation:best;
  }
  function detailTier(o,g){
    let n=o.name;
    // Exterior architecture and real paving replace the far proxy atomically.
    // Garden foliage, furniture, tiny surface ornaments and illuminated
    // signage are then revealed across subsequent frames, never half a roof.
    for(let k=o;k&&k!==g;k=k.parent)if(SLICE_DETAILS.test(k.name)||/^ArchipelagoDetail/.test(k.name)){n=k.name;break;}
    if(/^ArchipelagoDetail/.test(n)||/Glow|Halo|Signs?$|Wayfinding|Plaque|WarmLamps|Lamp$/i.test(n))return 3;
    if(/RoseGarden|WestBeds|EastBeds|GardenAndPaving|Park$|PavingJoints|PathInlays|TrailFurniture|TrailCobbles|ResearchTrailPavers.*detail/i.test(n))return 2;
    return 1;
  }
  function spatialOxbowDetail(renderIsle,stage){
 if(!dataEstuary?.nativeExpansion||renderIsle!==dataIdx||mode!=='walk')return;const g=isles[dataIdx],local=g.worldToLocal(owl.position.clone()),dress=g.userData.dress,state=g.userData.oxbowDistrictNear??(g.userData.oxbowDistrictNear=new Map());for(const o of dress.children){const p=o.userData.districtCenter;if(!p)continue;const id=o.userData.districtId,distance=Math.hypot(local.x-p[0],local.z-p[1]),prior=state.get(id),near=distance<(prior===true?16.5:14.5);state.set(id,near);const visible=o.userData.districtNear?near:!near;if(o.visible===visible&&o.userData.oxbowStage===stage&&o.userData.oxbowNear===near)continue;o.visible=visible;o.userData.oxbowStage=stage;o.userData.oxbowNear=near;o.traverse(m=>{if(m.isMesh||m.isPoints||m.isSprite)m.layers.set(o.userData.districtNear?(near&&detailTier(m,g)<=stage?0:31):(!near?0:31));});}}
 function farInterior(dt=0) {
    const next=approachPresentation(),switching=next!==presentation;
    if(switching){
      const first=presentation===-2;presentation=next;presentAge=0;
      presentStage=first||reduce.matches||mode==='map'||!CRESCENT?3:1;
    }else presentAge+=dt;
    const stage=presentStage===3?3:presentAge>=.44?3:presentAge>=.19?2:1;
    const changedStage=stage!==presentStage;presentStage=stage;
    const renderIsle=CRESCENT?presentation:cur;
    if(CRESCENT&&phone&&aiIdx>=0)undersideDetail(isles[aiIdx].children[0],aiIdx===(mode==='map'?cur:renderIsle)&&!(mode==='walk'&&!airborne));
    if(renderIsle===interiorFor&&cur===interiorLand&&mode===interiorMode&&!changedStage){spatialOxbowDetail(renderIsle,stage);return;}
    interiorFor=renderIsle;interiorLand=cur;interiorMode=mode;
    wrap.dataset.presentationIsland=String(renderIsle);wrap.dataset.presentationStage=String(stage);
    if(CRESCENT)isles.forEach((g,j)=>undersideDetail(g.children[0],j===(mode==='map'?cur:renderIsle)&&!(phone&&j===aiIdx&&mode==='walk'&&!airborne)));
    const o = oakInfo();
    if (o) { // The full archipelago map needs the oak's complete silhouette, not a floating canopy.
      const onOak = mode === 'map' || renderIsle===oakIdx;
      // The near shell contains exterior walls. Off-island, the old layer filter
      // hid them while automatic LOD could select that shell: a floating crown.
      // Keep the full far trunk selected until the camera actually enters Oak.
      const shell=OAK_SLICE && o.getObjectByName('HollowOakLOD');
      const distant=OAK_SLICE && o.getObjectByName('ElderwoodDistantBase');if(distant)distant.visible=!onOak&&!shell;
      if(shell?.isLOD && shell.levels.length>1){
        shell.autoUpdate=!!onOak;
        if(!onOak)shell.levels.forEach((level,i)=>{level.object.visible=i===shell.levels.length-1});
      }
      o.traverse(m => { if (m.isMesh && /^(HollowOak(Wall|Static|Alcove|Arcade|Lantern|DoorLantern)|Crow(Wing|Static))/.test(m.name)) m.layers.set(onOak ? 0 : 31); }); }
    const setSub = (idx, re) => {
      const g = isles[idx]; if (!g) return;
      const on = renderIsle === idx || mode === 'map';
      g.traverse(m => { if ((m.isMesh || m.isPoints || m.isSprite) && re.test(m.name)) {const groundedMarker=/^(LandingRing|FlightDock)/.test(m.name);m.layers.set((groundedMarker?(idx===cur||mode==='map'):on) ? 0 : 31);} });
    };
    const commonOff = /^(CliffRoots|OuterGrass|RimTufts|WornPath|WornPathStones|LandingRing|FlightDock|FocalPlinth)/;
    for (let idx = 0; idx < isles.length; idx++) setSub(idx, commonOff);
    // Distant islets' grass clumps are sub-pixel in walk mode; keep them off when far
    for (const gi of islets) {
      const on = mode === 'map' || (cur >= 0 && gi.position.distanceTo(isles[cur].position) < 9);
      gi.traverse(m => { if (m.isMesh && /^(IsletGrass|OuterGrass|RimTufts|CliffRoots)$/.test(m.name)) m.layers.set(on ? 0 : 31); });
    }
    setSub(dataIdx, /^(CityDrone|CityMotes|CityConduit|CityConduitNode|CityFloorRing|CityFloorRingOuter|CityKerb|CityKerbInlay|Crow(Wing|Static))/);
    setSub(aiIdx, /^(AiAgentDrone|AiSwarmScout|AiMotes|AiFactoryScreen|AiLearningScreen|AiLighthouseScreen|AiQuackScreen|AiQuackGlow|AiCoreHalo|AiLighthouseHalo|CredBoardCert\d|PosCorner(Screen|ReaderScreen)|EsportsCorner.*Screen|CityFloorRing|CityFloorRingOuter)/);
    setSub(aboutIdx, /^(CredBoardCert\d|PosCorner(Led\d|Screen|ReaderScreen)|EsportsCorner.*Screen|ZooGate(Globe.*Halo|Spinner)|PostboxFlag|NestBox|PathStones)/);
    if(OAK_SLICE)setSub(oakIdx,/^(OakWayfindingPlaque|OakTrailStones|OakTrailFurnitureGlow|OakTrailBoardwalk|OakArchiveDetail|OakMapDetail|OakElderHedges|OakCrowGorge|OakWatchCliffs|OakOwlGarden)/);
    if(CRESCENT&&phone&&mode==='walk')for(let j=0;j<isles.length;j++){isles[j].traverse(o=>{if((o.isMesh||o.isPoints)&&/^(OakTrailStones|OakTrailFurniture|OakPavingInlays|OakArchiveDetail|OakMapDetail|OakElderHedges|OakWatchCliffs|OakOwlGarden|OakCrowGorge|FlightDock)/.test(o.name))o.layers.set(j===(/^FlightDock/.test(o.name)?cur:renderIsle)?0:31);});}
    if(ARCHIPELAGO)for(const g of isles){
      const d=g.userData.def;if(!d._slice)continue;
      const near=mode==='walk'&&renderIsle===g.userData.i;
      g.traverse(o=>{
        // The authored far proxy must actually become visible, not merely
        // change camera layers. Some modules initialize it hidden.
        if(SLICE_FAR.test(o.name))o.visible=!near;
        if(!o.isMesh&&!o.isPoints&&!o.isSprite)return;
        if(prefixed(o,SLICE_DETAILS,g)||/^ArchipelagoDetail/.test(o.name))o.layers.set(near&&detailTier(o,g)<=stage?0:31);
        else if(prefixed(o,SLICE_FAR,g))o.layers.set(near?31:0);
      });
    }
    if(dataEstuary?.nativeExpansion&&isles[dataIdx])for(const o of isles[dataIdx].userData.dress.children)if(o.userData.districtCenter)o.userData.oxbowStage=-1;spatialOxbowDetail(renderIsle,stage);
    setSub(wsI, /^(TinkerDesk(Keys|TabletScreen|PowerLed|Screen|Plank1|LampBulb)|RokuTvScreen|RokuGlow|PosCorner(Screen|ReaderScreen)|WifiRing|Ring(Strip|Static)|Cat(Tail|Static)|ShedInteriorStatic|ShedInteriorField|ShedScopeScreen|ShedInteriorBulb|ShedDoorGlow|WorkshopShedRoofJoinery|WorkshopWindowMullion|ShedDoorPlanks)/);
  }
  // Only the optional expanded workshop activates local-sector LOD.  Native
  // terrain and real solid silhouettes stay present; distant close-only
  // screen/ornament meshes retire on phone and restore automatically near
  // their actual interactable. Never change collision or quest state.
  let spaceLodAt=-1,spaceLodRoots=null;
  function workshopSectorLOD(){
    if(!WS_SPACE||!phone||mode!=='walk'||cur!==wsI||presentStage<3)return;
    if(clock.elapsedTime-spaceLodAt<.26)return;spaceLodAt=clock.elapsedTime;
    const g=isles[wsI];if(!spaceLodRoots){spaceLodRoots=[];g.traverse(o=>{if(o.userData.spaceCourt)spaceLodRoots.push(o);});}
    const q=g.worldToLocal(v.copy(owl.position));for(const o of spaceLodRoots){const sector=WS_SPACE.courts[o.userData.spaceCourt];if(!sector)continue;const near=Math.hypot(q.x-sector.point[0],q.z-sector.point[1])<16;
      o.traverse(m=>{if((m.isMesh||m.isSprite)&&/(ShedInteriorField|ShedScopeScreen|ShedInteriorBulb|ShedDoorGlow|TinkerDesk(Keys|TabletScreen|Screen|PowerLed|LampBulb)|RokuTvScreen|RokuGlow|WorkshopSliceDetailPlaque|WorkshopSliceDetail.*Lamp|WorkshopSurveyStationGlass)/.test(m.name))m.layers.set(near?0:31);});
    }
  }
  function cloneMatKeep(m) {
    const c = m.clone();
    if (Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile')) c.onBeforeCompile = m.onBeforeCompile;
    if (Object.prototype.hasOwnProperty.call(m, 'customProgramCacheKey')) c.customProgramCacheKey = m.customProgramCacheKey;
    return c;
  }
  function cutawayParts(o) {
    if (o.userData.cutState) return o.userData.cutState;
    o.updateMatrixWorld(true);
    const h = o.userData.hollow || { x: 0, z: 0 }, walls = [], canopy = [], bc = new THREE.Vector3();
    const prepMesh = m => {
      if (!m.userData.cutMatCloned) { m.material = Array.isArray(m.material) ? m.material.map(cloneMatKeep) : cloneMatKeep(m.material); m.userData.cutMatCloned = true; }
      return Array.isArray(m.material) ? m.material : [m.material];
    };
    for (const m of (o.userData.cutaway || [])) {
      if (!m || !m.isMesh || !m.geometry) continue;
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
      m.geometry.boundingBox.getCenter(bc); o.worldToLocal(m.localToWorld(bc));
      const ox = bc.x - h.x, oz = bc.z - h.z, L = Math.hypot(ox, oz) || 1;
      walls.push({ m, mats: prepMesh(m), nx: ox / L, nz: oz / L, op: 1 });
    }
    o.traverse(m => { if (m.isMesh && m.name === 'OakCanopy') canopy.push({ m, mats: prepMesh(m), op: 1 }); });
    return (o.userData.cutState = { walls, canopy });
  }
  function updateCutaway(dt, inOak, camP, snap = false) {
    if (!inOak && !cutActive) return;
    const o = oakInfo(); if (!o) return;
    const st = cutawayParts(o), h = o.userData.hollow || { x: 0, z: 0 };
    const rate = (reduce.matches || snap || dt >= 1) ? 1 : Math.min(1, dt * 8);
    let cx = 0, cz = 1;
    if (inOak && camP) {
      o.updateMatrixWorld(true); o.worldToLocal(cutV.copy(camP));
      const dx = cutV.x - h.x, dz = cutV.z - h.z, L = Math.hypot(dx, dz) || 1;
      cx = dx / L; cz = dz / L;
    }
    let anyOpen = false;
    const apply = (it, want) => {
      it.m.userData.cutFading = want === 0;
      it.op += (want - it.op) * rate;
      if (Math.abs(it.op - want) < .005) it.op = want;
      const op = it.op, tr = op < .99;
      it.m.visible = op > .04;
      for (const mt of it.mats) { mt.opacity = op; if (tr !== mt.transparent) { mt.transparent = tr; mt.depthWrite = !tr; mt.needsUpdate = true; } }
      if (op < 1) anyOpen = true;
    };
    for (const w of st.walls) apply(w, inOak && (w.nx * cx + w.nz * cz) > -.15 ? 0 : 1);
    for (const c of st.canopy) apply(c, inOak ? 0 : 1);
    cutActive = inOak || anyOpen;
  }
  function setCutaway(on) { wasInOak = on; ex.setCompact(on); if (on) cutActive = true; }
  function camHit(goal) {
    if (!occluders || cur < 0) return 1e9;
    camFrom.set(owl.position.x, owl.position.y + .45, owl.position.z); camDir.subVectors(goal, camFrom); const full = camDir.length(); camDir.normalize();
    camRay.set(camFrom, camDir); camRay.far = full; const hit = camRay.intersectObjects(occluders[cur], false)[0]; return hit ? hit.distance : 1e9;
  }
  function blockedAt(yaw, pitch, d) {
    const g = v2.set(owl.position.x + Math.sin(yaw) * Math.cos(pitch) * d, owl.position.y + .3 + Math.sin(pitch) * d, owl.position.z + Math.cos(yaw) * Math.cos(pitch) * d);
    return camHit(g) < g.distanceTo(camFrom.set(owl.position.x, owl.position.y + .45, owl.position.z)) - .1;
  }
  // Tree crowns overhead aren't occluders (the camera shouldn't climb into
  // them), so when one sits between the owl and the camera it fades instead.
  const canopyFade = new Map();
  function fadeCanopies(dt) {
    if (!canopies || cur < 0) return;
    if ((camFrame & 3) === 1 || reduce.matches) {
      camFrom.set(owl.position.x, owl.position.y + .45, owl.position.z); camDir.subVectors(camera.position, camFrom); const full = camDir.length(); camDir.normalize();
      camRay.set(camFrom, camDir); camRay.far = full; const hit = new Set(camRay.intersectObjects(canopies[cur], false).map(h => h.object));
      for (const m of canopies[cur]) canopyFade.set(m, hit.has(m) ? (m.userData.elderCrown?.035:.28) : 1);
    }
    for (const [m, want] of canopyFade) {
      if(m.userData.coastCanopy)m.userData.cutFading=want<.99;
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      for (const mt of mats) { if (mt.userData.op0 === undefined) mt.userData.op0 = mt.opacity; const o = mt.opacity + (want - mt.opacity) * Math.min(1, reduce.matches ? 1 : dt * 5);
        mt.opacity = Math.abs(o - want) < .01 ? want : o; const tr = mt.opacity < .99; if (tr !== mt.transparent) { mt.transparent = tr; mt.depthWrite = !tr; mt.needsUpdate = true; } }
      if (want === 1 && mats.every(mt => mt.opacity === 1)) canopyFade.delete(m);
    }
  }
  function camClip(goal, d, dt) {
    if (!occluders || cur < 0 || reduce.matches) return;
    camFrom.set(owl.position.x, owl.position.y + .45, owl.position.z); camDir.subVectors(goal, camFrom); const full = camDir.length(); camDir.normalize();
    if ((camFrame++ & 1) === 0 || reduce.matches) { const h = camHit(goal); camClip.want = h < full ? Math.max(.3, h - .25) : full; camFrom.set(owl.position.x, owl.position.y + .45, owl.position.z); }
    const want = Math.min(camClip.want || full, full);
    camLen = want < camLen || reduce.matches ? want : camLen + (want - camLen) * Math.min(1, dt * 2);
    if (camLen < full) goal.copy(camFrom).addScaledVector(camDir, camLen);
  }
  // Never leave the camera inside a wall or building: after the camera eases
  // toward its goal, cast from the owl's head to where the camera actually is,
  // and pull it in just short of the first visible solid (the oak's walls and
  // shell, the city's buildings, upper floors included). camClip above only
  // shortens the goal, which the easing could still cut through (Evaluator r2).
  const camHits = [];
  function keepCamOut() {
    if (!camSolids || cur < 0) return;
    camFrom.set(owl.position.x, owl.position.y + .45, owl.position.z); camDir.subVectors(camPos, camFrom); const full = camDir.length(); if (full < .3) return; camDir.normalize();
    const firstHit = (from, dir, far) => { camRay.set(from, dir); camRay.far = far; camHits.length = 0; camRay.intersectObjects(camSolids[cur], false, camHits);
      for (const h of camHits) { if (h.object.userData && h.object.userData.cutFading) continue; let vis = true; for (let q = h.object; q; q = q.parent) if (!q.visible) { vis = false; break; } if (vis) return h.distance; } return 1e9; };
    const hd = firstHit(camFrom, camDir, full + .2);
    if (hd < full + .15) {
      // Room to stay back: pull in just short of it. Too close (the owl hugging
      // a desk or wall): rise over it instead, so the camera never ends up in
      // the owl or the wall.
      if (hd > .95) camPos.copy(camFrom).addScaledVector(camDir, hd - .18);
      else { const yaw = Math.atan2(camDir.x, camDir.z); let ok = false;
        for (const P of [1.0, 1.25, 1.45]) { v2.set(Math.sin(yaw) * Math.cos(P), Math.sin(P), Math.cos(yaw) * Math.cos(P)); const d2 = Math.max(1.2, full * .8);
          if (firstHit(camFrom, v2, d2 + .2) > d2 + .1) { camPos.copy(camFrom).addScaledVector(v2, d2); ok = true; break; } }
        if (!ok) camPos.copy(camFrom).addScaledVector(camDir, Math.max(.6, hd - .18)); }
    }
    camera.position.copy(camPos);
  }
  let viewW = innerWidth, viewH = innerHeight;
  function size() {
    const w = wrap.clientWidth, h = wrap.clientHeight;
    viewW = w; viewH = h;
    renderer.setSize(w, h, false); if (fx) fx.setSize(w, h); camera.aspect = w / h;
    // Tall phone screens: keep at least about 30 degrees across, so the far
    // rings of an island are in view from where the owl lands (Evaluator r2:
    // Roll Call and Owl Park Data Architecture were off the sides). Wider
    // screens keep the 40 degree lens.
    camera.fov = EXPANSE_ON&&mode==='map'?expanseMapFov(camera.aspect):normalPlayFov(camera.aspect);
    camera.far=EXPANSE_ON&&mode==='map'?950:ARCHIPELAGO?520:200;
    if (mode === 'map') camera.clearViewOffset();
    else if (w >= 760) camera.setViewOffset(w, h, -w * .09, h * .04, w, h); else camera.setViewOffset(w, h, 0, h * .07, w, h);
    camera.updateProjectionMatrix(); if (mode === 'map') aimChain(); if (reduce.matches) draw();
  }
  new ResizeObserver(size).observe(wrap);

  // ── Owl flight between perches ──
  const perchWorld = i => isles[i].localToWorld(isles[i].userData.perch.clone());
  let fromP = new THREE.Vector3(), toP = new THREE.Vector3(), ctrlP = new THREE.Vector3(), fly = 1, flyDur = 1;
  function go(i) {
    if(arcade?.engaged||arcade?.modal)return;
    if(CRESCENT){clearTouchFlight();dockIntent=null;launchT=-1;}
    if(CRESCENT)clearGuidance(i===cur);
    if (i === cur) return;
    spaceHeld=false;levelFlight.reset();safari?.release();homeTortoise?.cancel(); course.hide(); shiftHeld = false; clearRoll(); resetAirSession();
    authoredStationFraming=null;oakArrivalFraming=OAK_SLICE&&ISLANDS[i].id==='oak'&&!pendingEx;aiTrailheadFraming=!!ISLANDS[i]._slice?.trailheadReveal&&!pendingEx;authoredArrivalFraming=pendingEx?null:(ISLANDS[i]._slice?.arrivalFraming??null);
    const prev = cur; toast.classList.remove('on');cur = i; detail(i); renderCard(i); aimFor(i); audio.setIsland(ISLANDS[i].id); yawOff = 0; target = null; airborne = false; vy = 0; if (mode === 'map' && prev >= 0) setMode('walk');
    toP.copy(perchWorld(i));
    if (prev < 0 || reduce.matches || CRESCENT) { owl.position.copy(toP); fly = 1; if(ARCHIPELAGO&&ISLANDS[i]._slice&&!pendingEx){camYaw=ISLANDS[i]._slice.arrivalYaw??sliceYaw[ISLANDS[i].id]??0;camSwing=null;}else if(ISLANDS[i].id==='ai'&&!pendingEx){camYaw=-Math.PI*.52;camSwing=null;} if(OAK_SLICE&&ISLANDS[i].id==='oak'&&!pendingEx){camYaw=ISLANDS[i]._narrativeTerrain?.arrivalYaw??-.53;if(Number.isFinite(ISLANDS[i]._narrativeTerrain?.arrivalPitch))camPitch=ISLANDS[i]._narrativeTerrain.arrivalPitch;camSwing=null;} }
    else { fromP.copy(owl.position); ctrlP.copy(fromP).lerp(toP, .5); ctrlP.y = Math.max(fromP.y, toP.y) + 2.2; fly = 0; flyDur = .9 + fromP.distanceTo(toP) * .12; flyWait = anim.CROUCH + .02; anim.crouch(); launchT = -1; audio.playTravel(); }
    if (reduce.matches) { focus.copy(focusTo); dist = distTo; yaw = yawTo; draw(); }
  }
  // Show the card for whichever island the owl is standing on.
  const detail = i => {if(!CRESCENT)isles.forEach((g, j) => undersideDetail(g.children[0], j === i));}; // Env r5: full underside rock only on the owl's island
  function setIsland(i) { if (i >= 0 && i !== cur) { cur = i; renderCard(i); aimFor(i); detail(i); audio.setIsland(ISLANDS[i].id); } }

  // ── Walking: island tops and bridge decks are the ground; props block ──
  // Each prop blocks a circle sized from its footprint near the ground (what
  // the owl would bump into), not its whole bounding box, so a tree blocks at
  // its trunk and not its canopy. Big composite props (the tinker yard, the
  // oak with its door and arcade) are split into their parts.
  const fpBox = new THREE.Box3(), fpV = new THREE.Vector3(), fpInv = new THREE.Matrix4();
  function footprint(obj, isle) {
    fpBox.makeEmpty(); fpInv.copy(isle.matrixWorld).invert(); let any = false;
    obj.traverse(o => {
      if (!o.isMesh || !o.visible || o.userData.noCollide) return;
      const pos = o.geometry.attributes.position, stepN = Math.max(1, Math.floor(pos.count / 400));
      for (let i = 0; i < pos.count; i += stepN) {
        fpV.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld).applyMatrix4(fpInv);
        if (fpV.y < .55) { fpBox.expandByPoint(fpV); any = true; }
      }
    });
    if (!any) return null;
    const w = fpBox.max.x - fpBox.min.x, d = fpBox.max.z - fpBox.min.z;
    if (w * d < .006 || fpBox.max.y - fpBox.min.y < .12) return null; // flat things (stepping stones, plaques) don't block
    return [(fpBox.min.x + fpBox.max.x) / 2, (fpBox.min.z + fpBox.max.z) / 2, Math.min(Math.max(w, d) / 2 * .8, 1.1)];
  }
  // An outer ring on the hollow oak's walls: the shipped colliders sit at r 1.1, but the wall meshes and root flares reach
  // about 1.63 from the centre, so the owl could clip outer wall/root faces (lap check). Measured from the wall meshes'
  // own vertices, in the prop's frame, keeping the doorway gap clear.
  function outerWall(hol, g, out) {
    const h = hol.userData.hollow; let r1 = 0; hol.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(hol.matrixWorld).invert(), wv = new THREE.Vector3(), mm = new THREE.Matrix4();
    hol.traverse(m => { if (!m.isMesh || !/^HollowOakWall/.test(m.name)) return; const pos = m.geometry.attributes.position; mm.multiplyMatrices(inv, m.matrixWorld);
      for (let k = 0; k < pos.count; k++) { wv.fromBufferAttribute(pos, k).applyMatrix4(mm); r1 = Math.max(r1, Math.hypot(wv.x - h.x, wv.z - h.z)); } });
    if (r1 <= h.r + .1) return; const rr = r1 - .1, pt = new THREE.Vector3();
    for (let a = 0; a < 6.28; a += .18) { let da = a - h.door; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) < h.gap + .14) continue;
      g.worldToLocal(hol.localToWorld(pt.set(h.x + Math.sin(a) * rr, 0, h.z + Math.cos(a) * rr))); out.push([pt.x, pt.z, .2]); }
  }
  // Rectangular props set at an angle (the workshop shed, the tinker desk):
  // measure their ground-band vertices in their own unrotated local frame and
  // tile that rectangle with circles in island space, so corners don't poke
  // past a single circle.
  const bcInv = new THREE.Matrix4(), bcToIsle = new THREE.Matrix4(), bcM = new THREE.Matrix4(), bcV = new THREE.Vector3(), bcS = new THREE.Vector3();
  function boxCols(obj, isle, nx, nz, out, yMax = .6, pad = .015) {
    obj.updateMatrixWorld(true); bcInv.copy(obj.matrixWorld).invert(); bcToIsle.copy(isle.matrixWorld).invert();
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    const scan = o => {
      if (!o.visible || (o !== obj && (o.userData.noCollide || o.userData.live))) return;
      if (o.isMesh && o.geometry && o.geometry.attributes.position) {
        const pos = o.geometry.attributes.position; bcM.multiplyMatrices(bcInv, o.matrixWorld);
        for (let k = 0; k < pos.count; k++) {
          bcV.fromBufferAttribute(pos, k).applyMatrix4(o.matrixWorld).applyMatrix4(bcToIsle);
          if (bcV.y >= yMax) continue;
          bcV.fromBufferAttribute(pos, k).applyMatrix4(bcM);
          if (bcV.x < x0) x0 = bcV.x; if (bcV.x > x1) x1 = bcV.x;
          if (bcV.z < z0) z0 = bcV.z; if (bcV.z > z1) z1 = bcV.z;
        }
      }
      for (const ch of o.children) scan(ch);
    };
    scan(obj);
    if (x1 <= x0 || z1 <= z0) return;
    const sc = obj.getWorldScale(bcS).x / (isle.scale.x || 1);
    const cw = (x1 - x0) / nx, cd = (z1 - z0) / nz, r = Math.hypot(cw / 2, cd / 2) * sc + pad;
    for (let ix = 0; ix < nx; ix++) for (let iz = 0; iz < nz; iz++) {
      bcV.set(x0 + (ix + .5) * cw, 0, z0 + (iz + .5) * cd);
      isle.worldToLocal(obj.localToWorld(bcV));
      out.push([bcV.x, bcV.z, r]);
    }
  }
  const chickenCampfire=ARCHIPELAGO&&isles[aboutIdx]?.userData.def._slice?createChickenCampfire(isles[aboutIdx].userData.dress):null;
  if(chickenCampfire&&isles[aboutIdx].userData.terracedTerrain){anchorTerrainRoot(chickenCampfire.root,isles[aboutIdx]);anchorTerrainRoot(isles[aboutIdx].userData.dress.getObjectByName('ChickenCampfirePitCollider'),isles[aboutIdx]);}
  homeTortoise=ARCHIPELAGO&&isles[aboutIdx]?.userData.def._slice?createHomeTortoise(isles[aboutIdx].userData.dress,wrap,()=>tryTortoiseScratch(),{hiss:()=>audio.playTortoiseHiss(),requestDraw:()=>{if(reduce.matches)draw();}}):null;
  const homeCoreMarker=(expeditionOn()||wingOn())?isles[aboutIdx]?.userData.dress.getObjectByName('SafariCherryMarker'):null;
  let homeCoreCollected=!!(homeCoreMarker&&fieldCoreState().collected);
  function ownsHomeCore(o){for(let p=o;p;p=p.parent)if(p===homeCoreMarker)return true;return false;}
  function tryWingLever(){if(!wingRuntime||mode!=='walk'||cur!==aboutIdx||airborne||safari?.riding||safari?.boarding)return false;if(!safari?.pullLever(owl.position))return false;toastSay(wingCareerOn()?(safari.state.nextSelection==='canopy'?'Canopy · earlier analytics & field education':'Estuary · field archive & posthouse'):(safari.state.nextSelection==='canopy'?'Next route · Canopy Exchange':'Next route · Estuary'));audio.playPickup();if(reduce.matches)draw();return true;}
  function tryHomeCore(){
    if(!homeCoreMarker||mode!=='walk'||cur!==aboutIdx||fly<1||airborne||ex.openEx||safari?.riding||safari?.boarding||guidance)return false;
    const p=homeCoreMarker.getWorldPosition(new THREE.Vector3());if(Math.hypot(owl.position.x-p.x,owl.position.z-p.z)>.72)return false;
    if(homeCoreCollected){toastSay('Cherry core sample already recorded.');return true;}
    collectHomeCore();homeCoreCollected=true;homeCoreMarker.userData.markerMaterial.color.set(0x8bc68d);
    audio.playPickup();anim.cheer();toastSay('Core sample recorded · fictional cherry specimen');if(reduce.matches)draw();return true;
  }
  function canTortoiseScratch(){return !!homeTortoise&&mode==='walk'&&cur===aboutIdx&&fly>=1&&!airborne&&launchT<0&&!guidance&&!menu.open&&!ex.openEx&&!ex.nearest&&!target&&!pendingEx&&!keys.size&&!safari?.riding&&!safari?.boarding;}
  function tryTortoiseScratch(){
    if(!canTortoiseScratch()||!homeTortoise.canPet)return false;
    const ok=homeTortoise.pet(owl.position,reduce.matches);
    // Explicit petting can briefly discover a side view so the owl doesn't
    // obscure the emote. Existing voluntary orbit damping, obstruction
    // handling and manual movement/drag/Q/E cancellation remain authoritative.
    if(ok&&!reduce.matches){const c=homeTortoise.root.getWorldPosition(new THREE.Vector3()),a=Math.atan2(owl.position.x-c.x,owl.position.z-c.z),rel=Math.atan2(Math.sin(camYaw-a),Math.cos(camYaw-a));if(Math.abs(rel)<.66){camSwing=a-1.04;}}
    if(ok&&reduce.matches)draw();return ok;
  }
  const colliders = isles.map(g => {
    const out = []; g.updateMatrixWorld(true);
    const visit = (ch, depth) => {
      if (ch.userData.noCollide || ch.userData.live) return; // moving things (the cat, the ring) don't block
      // Props built in Blender ship their own collider lists (the data city, the
      // hollow oak's wall with its doorway): use those, moved into island space.
      const src = ch.userData.colliders ? ch : ch.children.find(c => c.userData && c.userData.colliders);
      if (src) {
        const sc = src.getWorldScale(new THREE.Vector3()).x / g.scale.x, pt = new THREE.Vector3();
        const hol = ch.userData.hollow ? ch : src.userData.hollow ? src : null;
        for (const [x, z, r] of src.userData.colliders) { g.worldToLocal(src.localToWorld(pt.set(x, 0, z))); out.push([pt.x, pt.z, (hol ? Math.max(r, .1) : r) * sc]); }
        if (hol) outerWall(hol, g, out); // the hollow oak's shipped ring sits inside the walls' outer face
        if (src !== ch) ch.children.forEach(c => { if (c !== src) visit(c, depth + 1); });
        return;
      }
      const bc = ch.userData.boxCol || (ch.name === 'TinkerDesk' && [4, 2]);
      if (bc) { boxCols(ch, g, bc[0], bc[1], out); return; }
      if (ch.userData.shedHollow) { // rectangular room with a walkable front doorway opening
        const h = ch.userData.shedHollow, pt = new THREE.Vector3(), r = .09;
        ch.updateMatrixWorld(true);
        const addPt = (lx, lz) => { g.worldToLocal(ch.localToWorld(pt.set(lx, 0, lz))); out.push([pt.x, pt.z, r]); };
        for (let lx = -h.hw; lx <= h.hw + .01; lx += .18) addPt(lx, -h.hd); // back wall
        for (let lz = -h.hd + .18; lz <= h.hd - .05; lz += .18) { addPt(-h.hw, lz); addPt(h.hw, lz); } // side walls
        for (let lx = -h.hw; lx <= h.hw + .01; lx += .16) { if (Math.abs(lx - h.doorX) < h.doorW * .5) continue; addPt(lx, h.hd); } // front wall with doorway gap
        return;
      }
      if (ch.userData.hollow) { // a room you can walk into: a ring of wall with a door gap
        const h = ch.userData.hollow; for (let a = 0; a < 6.28; a += .35) { let da = a - h.door; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) < h.gap) continue; out.push([h.x + Math.sin(a) * h.r, h.z + Math.cos(a) * h.r, .16]); } return;
      }
      const fp = footprint(ch, g); if (!fp) return;
      if (fp[2] > .7 && depth < 2 && ch.children.length > 1) { ch.children.forEach(c => visit(c, depth + 1)); return; }
      out.push(fp);
    };
    g.userData.dress.children.forEach(ch => visit(ch, 0));
    return out;
  });
  // The stream receivers stand on each island's rim (added with the streams,
  // outside the dress group the scan above walks): give each its .15 post.
  isles.forEach((g, i) => { const rc = g.userData.receiver; if (rc) colliders[i].push([rc.position.x, rc.position.z, .15 * rc.scale.x]); });
  // The esports stage: its floor is walkable, but the raised parts (desk,
  // screen frame, riser) only had small circles, so the lap walked through
  // them. Cover the raised part (above .08) with one circle.
  isles.forEach((g, i) => { const st = g.getObjectByName('EsportsCorner'); if (!st) return; g.updateMatrixWorld(true); const v = new THREE.Vector3(); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    st.traverse(o => { if (!o.isMesh || !/Static$/.test(o.name)) return; const pos = o.geometry.attributes.position; for (let k = 0; k < pos.count; k++) { v.fromBufferAttribute(pos, k).applyMatrix4(o.matrixWorld); g.worldToLocal(v); if (v.y > .08 && v.y < .6) { x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); z0 = Math.min(z0, v.z); z1 = Math.max(z1, v.z); } } });
    if (x1 > x0) colliders[i].push([(x0 + x1) / 2, (z0 + z1) / 2, Math.hypot(x1 - x0, z1 - z0) / 2 * .85]); });
  // The tinker ring is a pickup the owl walks into and then carries: it never
  // blocks a tap or reads as a solid (lap check), so it takes no ray hits.
  scene.traverse(o => { if (o.isMesh && /^Ring(Static|Strip)?$/.test(o.name)) o.raycast = () => {}; });
  // Every project ring must be standable: a prop's footprint circle that covers
  // a ring (the wide zoo gate on the career island, say) is shrunk to stop just
  // short of it. The owl's own clearance is .1, so keep the ring .14 outside.
  colliders.forEach((cs, i) => { const id = ISLANDS[i] && ISLANDS[i].id; for (const e of EXHIBITS) { if (e.isle !== id) continue;
    for (const c of cs) { const d = Math.hypot(e.at[0] - c[0], e.at[1] - c[1]); if (c[2] + .1 > d - .04) c[2] = Math.max(.05, d - .18); } } });
  const occS = new THREE.Vector3(), occBox = new THREE.Box3();
  occluders = isles.map(g => { const out = []; g.userData.dress.traverse(o => {
    if (!o.isMesh || !o.visible || o.userData.coastCanopy) return; for (let q = o; q && q !== g; q = q.parent) if (q.userData.noCollide || q.userData.live) return;
    o.geometry.computeBoundingSphere(); if (o.geometry.boundingSphere.radius * o.getWorldScale(occS).x < .15) return;
    // Only things that stand on the ground (trunks, walls); a canopy overhead shouldn't push the camera up into it.
    occBox.setFromObject(o); const localBase=g.userData.terracedTerrain?(g.userData.turfSupport.surface((occBox.min.x+occBox.max.x)/2-g.position.x,(occBox.min.z+occBox.max.z)/2-g.position.z)??0):0;if(occBox.min.y - g.position.y-localBase > .5) return; out.push(o); }); g.traverse(o=>{if(o.isMesh&&o.userData.workshopNativeRock&&!out.includes(o))out.push(o)});return out; });
  // Everything solid the camera must stay out of: the ground-standing occluders
  // plus upper floors and shells that aren't tree crowns (the city's towers,
  // the hollow oak's shell and walls).
  camSolids = isles.map((g, i) => { const out = [...occluders[i]]; if(g.userData.terracedTerrain){g.traverse(o=>{if(terrainCameraSolid(o,g)&&!out.includes(o))out.push(o);});} g.userData.dress.traverse(o => {
    if (!o.isMesh || out.includes(o) || !/^(City|HollowOak|HQ)/.test(o.name) || /Screen|Stream|Glow|Canopy/.test(o.name)) return; out.push(o); }); return out; });
  canopies = isles.map(g => { const out = []; g.userData.dress.traverse(o => {
    if (!o.isMesh || !o.visible) return; if(o.userData.coastCanopy){o.material=o.material.clone();out.push(o);return;}if(g.userData.terracedTerrain&&g.userData.def.id==='ai'&&!/Tree|Crown/i.test(o.name))return;if(o.name === 'OakCanopy'){if(OAK_SLICE&&o.userData.elderCrown){o.material=Array.isArray(o.material)?o.material.map(m=>cloneMatKeep(m)):cloneMatKeep(o.material);out.push(o);}return;} for (let q = o; q && q !== g; q = q.parent) if (q.userData.noCollide || q.userData.live) return;
    occBox.setFromObject(o);const localBase=g.userData.terracedTerrain&&g.userData.def.id!=='ai'?(g.userData.turfSupport.surface((occBox.min.x+occBox.max.x)*.5-g.position.x,(occBox.min.z+occBox.max.z)*.5-g.position.z)??0):0; if (occBox.min.y - g.position.y-localBase > .5 && occBox.max.x - occBox.min.x > .5) { o.material = Array.isArray(o.material) ? o.material.map(m => m.clone()) : o.material.clone(); out.push(o); } }); return out; });
  const workshopCaveMeshes=[];isles.forEach(g=>g.traverse(o=>{if(o.isMesh&&o.userData.workshopCaveSolid)workshopCaveMeshes.push(o)}));
  const nativeRockMeshes=workshopCaveMeshes.filter(o=>o.userData.workshopNativeRock);
  const caveFrom=new THREE.Vector3(),caveTo=new THREE.Vector3();
  const bridgePts = bridges.map(b => b.userData.curve.getPoints(60));
  // Dynamic live-prop collision: transforms userData.proxy circles (props.js CAT_PROXY) into island space each frame.
  const catAt = { i: -1, x: 0, z: 0, circles: [] }, catV = new THREE.Vector3();
  function syncCatProxy(c) {
    if (!c || wsI < 0) return;
    const g = isles[wsI], proxy = (c.userData && c.userData.proxy) || [[0, 0, .16]];
    const sc = c.scale.x || 1, ry = c.rotation.y, cs = Math.cos(ry), sn = Math.sin(ry);
    catAt.i = wsI; catAt.x = g.position.x + c.position.x; catAt.z = g.position.z + c.position.z;
    catAt.circles.length = 0;
    for (const [lx, lz, lr] of proxy) catAt.circles.push([c.position.x + (lx * cs + lz * sn) * sc, c.position.z + (-lx * sn + lz * cs) * sc, lr * sc]);
  }
  syncCatProxy(ws && ws.cat);
  // A steep bank is solid rock, even where its grade prevents a walking
  // foothold. This raw geometric surface is only consulted for manual AI
  // flight, not ground routes or unrelated islands.
  function terracedFlightFloor(x,z){
    return terracedAirFloor(isles,x,z);
  }
  function ground(x, z, ox = x, oz = z, walkBoundary=false) {
    for (let i = 0; i < isles.length; i++) {
      const g = isles[i], dx = x - g.position.x, dz = z - g.position.z, r = edgeR(ISLANDS[i], dx, dz, .9);
      const interior=dx*dx+dz*dz<r*r,terrain=g.userData.turfSupport;
      // Expanded Home, Data and AI use actual rendered turf support; the
      // other islands retain their original analytic footprint.
      const supportY=terrain?terrain.height(dx,dz):null;
      if(supportY===null&&(ox!==x||oz!==z)&&g.userData.slice?.firmNativeTerrain&&!airborne&&terrain?.blocksNativeCliff(dx,dz,ox-g.position.x,oz-g.position.z))return {blocked:true,nativeCliff:true};
      if(walkBoundary&&ISLANDS[i]?._slice?.solidTerrainBoundary&&terrain&&supportY===null&&terrain.surface(dx,dz)!==null&&terrain.surface(ox-g.position.x,oz-g.position.z)!==null)return {blocked:true,rockBoundary:true};
      if (terrain?supportY!==null:interior) {
        const odx = ox - g.position.x, odz = oz - g.position.z;
        if ((ox !== x || oz !== z) && catAt.i === i && blocksSweep(catAt.circles,odx,odz,dx,dz)) return {blocked:true}; // live cat proxy is solid (QA-42, CAT_PROXY)
        if((ox!==x||oz!==z)&&i===aboutIdx&&homeTortoise?.blocks(x,z,ox,oz))return {blocked:true};
        if ((ox !== x || oz !== z) && blocksSweep(colliders[i],odx,odz,dx,dz)) return {blocked:true};
        // a raised perch (the career stump, top at y .25): stand on its top, not sunk into it (C&P 14:06)
        const pp = g.userData.perch; if (pp && pp.y > .05 && Math.hypot(dx - pp.x, dz - pp.z) < .17) return { y: g.position.y + pp.y + .005, isle: i };
        return { y: g.position.y + (terrain&&(g.userData.terracedTerrain||!interior)?supportY+.005:.02) + plinthHeight(i, dx, dz), isle: i };
      }
    }
    if(listening){const hit=listeningGround(x,z,ox,oz);if(hit)return hit;}
    for (let i = 0; i < islets.length; i++) {
      const g = islets[i], r = ISLETS[i][3] * .85, dx = x - g.position.x, dz = z - g.position.z;
      if (dx * dx + dz * dz < r * r) return { y: g.position.y + .02, isle: -1 };
    }
    for (const pts of bridgePts) {
      let best = 1e9, by = 0;
      for (const p of pts) { const d2 = (p.x - x) ** 2 + (p.z - z) ** 2; if (d2 < best) { best = d2; by = p.y; } }
      if (best < .34 * .34) return { y: by + .028, isle: -1, bridge: true };
    }
    return null;
  }
  function wingWalkAt(x,z,ox=x,oz=z,maxStep=.12){if(listening?.onLand(owl.position))return listeningGround(x,z,ox,oz);if(!wingRuntime||cur!==aboutIdx)return null;const g=isles[aboutIdx],dx=x-g.position.x,dz=z-g.position.z,px=ox-g.position.x,pz=oz-g.position.z,y=wingRuntime.support.walk(dx,dz,owl.position.y-g.position.y,maxStep);if(y===null)return null;if((x!==ox||z!==oz)&&(blocksSweep(colliders[aboutIdx],px,pz,dx,dz)||homeTortoise?.blocks(x,z,ox,oz)))return{blocked:true};return{y:y+g.position.y,isle:aboutIdx};}
  function wingVolumeAt(x,z,y){if(!wingRuntime)return false;const g=isles[aboutIdx];return wingRuntime.support.volumeBlocked(x-g.position.x,z-g.position.z,y-g.position.y);}
  function wingAirLanding(ax,ay,az,bx,by,bz){if(!wingRuntime)return null;const g=isles[aboutIdx],q=wingRuntime.support.landSweep(ax-g.position.x,ay-g.position.y,az-g.position.z,bx-g.position.x,by-g.position.y,bz-g.position.z);return q?{x:q.x+g.position.x,y:q.y+g.position.y,z:q.z+g.position.z,isle:aboutIdx}:null;}
  const course = createAerialCourse(scene, ARCHIPELAGO && OAK_SLICE && !CRESCENT, isles.map(i=>i.position), reduce);
  const courseFrom = new THREE.Vector3(); let courseExplained=false, courseLaunchHint=false;
  const moveDir = new THREE.Vector3();
  let vy = 0, airborne = false, flapT = 0, launchT = -1, flyWait = 0, stepAcc = 0, surgeUntil = 0;

  const flightGates=[],scenicGates=[],guideMat=new THREE.MeshBasicMaterial({color:'#e5c98b',toneMapped:false}),guideGeo=new THREE.TorusGeometry(.68,.022,5,32);
  const guideRings=new THREE.InstancedMesh(guideGeo,guideMat.clone(),5);guideRings.name='CrescentFlightGuide';guideRings.visible=false;guideRings.frustumCulled=false;guideRings.raycast=()=>{};if(CRESCENT)scene.add(guideRings);
  // A canonical physical catalog follows the player's spatial location,
  // not the stale last-landed island. Both directions use the same apertures.
  const inviteDockCache=new Map();
  function invitationDock(f){
    const key=f.from+':'+f.local.join(','),isle=isles[f.from];let cached=inviteDockCache.get(key);
    if(!cached){const p=gateWorld(f);cached={p,offset:p.y-isle.position.y};inviteDockCache.set(key,cached);}
    cached.p.y=isle.position.y+cached.offset;return cached.p;
  }
  const routeInvites=createRouteInvitations(scene,CRESCENT,()=>{
    const routes=[];
    for(const pair of CRESCENT_LINKS)for(const [gates,kind] of [[flightGates,'direct'],[scenicGates,'scenic']]){
      const from=ISLANDS.findIndex(d=>d.id===pair[0]),to=ISLANDS.findIndex(d=>d.id===pair[1]);
      const f=gates.find(g=>g.from===from&&g.to===to),dest=gates.find(g=>g.from===to&&g.to===from);
      if(f&&dest)routes.push({f,dest,from,to,fromId:pair[0],toId:pair[1],kind});
    }
    return routes;
  },invitationDock,{foregroundOcclusion:['L','M','N'].includes(WS_FORM)});
  const inviteRings=routeInvites.rings,inviteFrom=new THREE.Vector3();
  function passRouteGate(t){
    if(arcade?.engaged)return;
    if(!CRESCENT||!airborne||guidance||fly<1||mode!=='walk'||pendingEx||target||menu.open||ex.openEx)return;
    const pass=routeInvites.pass(inviteFrom,owl.position,t,rechargeAirDash);
    if(pass)emit('route-gate-pass',pass);
  }
  let guidance=null,dockIntent=null,touchFlapHeld=false;
  const touchDirection=new THREE.Vector2();
  const flightHud=document.createElement('div');flightHud.hidden=true;flightHud.style.cssText='position:absolute;z-index:9;left:50%;bottom:max(76px,env(safe-area-inset-bottom));transform:translateX(-50%);max-width:90%;width:max-content;padding:8px 12px;border:1px solid #b89a63;background:#14262be9;color:#f5dfb0;border-radius:14px;font:600 12px system-ui;display:none;align-items:center;gap:10px;box-shadow:0 6px 24px #0006';
  flightHud.className='tw-flight-status';flightHud.innerHTML='<span aria-live="polite"></span><button type="button" data-flight-dash style="color:inherit;background:none;border:1px solid #a48d62;border-radius:8px;padding:8px;min-height:44px;min-width:44px">Dash</button><button type="button" data-flight-cancel style="color:inherit;background:none;border:1px solid #a48d62;border-radius:8px;padding:8px;min-height:44px;min-width:44px">Return</button>';
  if(CRESCENT){wrap.append(flightHud);flightHud.querySelector('[data-flight-cancel]').onclick=()=>clearGuidance(true);flightHud.querySelector('[data-flight-dash]').onclick=()=>{if(guidance?.phase==='flight'&&!guidance.dashed){guidance.dashed=true;guidance.burst=.32;refreshFlightHud();}};}

  const dockPrompt=document.createElement('div');dockPrompt.className='tw-dock-prompt';dockPrompt.hidden=true;
  dockPrompt.innerHTML='<div><small>FLIGHT DOCK</small><strong></strong></div><div class="tw-dock-actions"><button type="button" data-dock-guided>Follow rings ↗ <kbd class="tw-dock-key" aria-hidden="true">F</kbd></button><button type="button" data-dock-free>Free flight</button></div>';
  const freeFlightHud=document.createElement('div');freeFlightHud.className='tw-freeflight';freeFlightHud.hidden=true;
  freeFlightHud.innerHTML='<div class="tw-flight-stick" role="group" aria-label="Flight steering"><button type="button" class="tw-flight-pad" aria-label="Drag to steer"><svg viewBox="0 0 72 72" aria-hidden="true"><path d="M36 6l-5 7h10zm0 60 5-7H31zM6 36l7 5V31zm60 0-7-5v10z"/></svg><span></span></button><small>STEER</small></div><div class="tw-flight-actions"><button type="button" data-touch-flap aria-label="Hold to climb with centered stick, maintain altitude while steering; release to glide">Flap ↑</button><button type="button" data-touch-dash aria-label="Air dash">Dash</button><button type="button" data-touch-return>Return</button></div>';
  let dockShown=null,stickPointer=null,flapPointer=null;
  const stick=freeFlightHud.querySelector('.tw-flight-pad'),stickKnob=stick.querySelector('span'),flapButton=freeFlightHud.querySelector('[data-touch-flap]');
  function clearTouchFlight(){handheld?.clear(false);touchDirection.set(0,0);touchFlapHeld=false;shiftHeld=false;rollRequested=false;if(!spaceHeld)levelFlight.reset();stickPointer=null;flapPointer=null;stickKnob.style.transform='translate(-50%,-50%)';flapButton.removeAttribute('data-held');}
  function returnFromFreeFlight(){if(cur<0)return;const i=cur;clearTouchFlight();airborne=false;vy=0;launchT=-1;cur=-1;go(i);}
  function startFreeFlight(gate=null){
    if(arcade?.engaged||arcade?.modal)return;
    if(!CRESCENT||fly<1||airborne||launchT>=0||mode!=='walk'||menu.open||ex.openEx)return;
    clearGuidance(false);target=null;route=[];pendingEx=null;dockIntent=null;keys.clear();clearTouchFlight();closeGuide();whereOpen(false);
    if(gate){const dest=(gate.scenic?scenicGates:flightGates).find(f=>f.from===gate.to&&f.to===gate.from),q=dest?flightRoutePoint(gateWorld(gate),gateWorld(dest),gate.scenic?.20:.24,gate.scenic?'scenic':'direct',ISLANDS[gate.from].id,ISLANDS[gate.to].id):isles[gate.to].position,dx=q.x-owl.position.x,dz=q.z-owl.position.z;camYaw=Math.atan2(-dx,-dz);camSwing=null;}
    flap();if(reduce.matches&&!STEPPED&&!reducedWalkRaf){reducedWalkLast=performance.now();reducedWalkRaf=requestAnimationFrame(reducedWalkTick);}
    updateFlightControls();toastSay(phone?'Hold A with centered joystick to climb; steer while holding A to stay level. Release to glide.':'Hold Space alone to climb; steer while holding to stay level. Q/E look. Release to glide.');
  }
  function updateFlightControls(){
    if(!CRESCENT)return;
    if(arcade?.engaged||arcade?.modal){handheld?.setVisible(false);dockPrompt.hidden=true;freeFlightHud.hidden=true;flightHud.style.display='none';dockShown=null;dockIntent=null;return;}
    const open=mode==='walk'&&fly>=1&&!menu.open&&!ex.openEx&&whereList.hidden&&!card.classList.contains('open');
    const mobileAir=!handheld&&phone&&open&&!guidance&&(airborne||launchT>=0);
    if(handheld){handheld.setVisible(open&&!guidance);handheld.setContext(airborne||launchT>=0?'flight':'ground',{dashReady:airborne&&dashAvailable});}
    if(freeFlightHud.hidden===mobileAir){freeFlightHud.hidden=!mobileAir;if(!mobileAir)clearTouchFlight();}
    const db=freeFlightHud.querySelector('[data-touch-dash]'),disabled=!airborne||!dashAvailable;if(db.disabled!==disabled)db.disabled=disabled;
    let best=null,dist=2.25;
    if(open&&!airborne&&launchT<0&&!guidance&&!pendingEx&&!target&&!listening?.onLand(owl.position)){for(const f of [...flightGates,...scenicGates.filter(g=>g.extraDock)]){if(f.from!==cur)continue;const p=gateWorld(f),d=Math.hypot(p.x-owl.position.x,p.z-owl.position.z);if(d<dist){dist=d;best=f;}}if(dockIntent?.from===cur)best=dockIntent;}
    // Project discovery has precedence if the owl is actually at a project.
    if(ex.nearest&&Math.hypot(ex.nearest.world.x-owl.position.x,ex.nearest.world.z-owl.position.z)<.65)best=null;
    if(best!==dockShown){dockShown=best;dockPrompt.hidden=!best;if(best)dockPrompt.querySelector('strong').textContent=(best.scenic?'Scenic to ':'To ')+ISLANDS[best.to].label;}
    if(!best)dockPrompt.hidden=true;
  }
  function updateStick(e){const r=stick.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),rr=r.width*.37,n=Math.max(rr,Math.hypot(dx,dy));touchDirection.set(dx/n,-dy/n);if(touchDirection.length()<.14)touchDirection.set(0,0);stickKnob.style.transform='translate(calc(-50% + '+(touchDirection.x*rr*.72)+'px),calc(-50% + '+(-touchDirection.y*rr*.72)+'px))';}
  if(CRESCENT){
    wrap.append(dockPrompt,freeFlightHud);
    dockPrompt.querySelector('[data-dock-guided]').onclick=()=>{if(dockShown){const to=dockShown.to,scenic=!!dockShown.scenic;dockIntent=null;requestFlight(to,scenic);}};
    dockPrompt.querySelector('[data-dock-free]').onclick=()=>startFreeFlight(dockShown);
    stick.onpointerdown=e=>{if(stickPointer!==null)return;e.preventDefault();stickPointer=e.pointerId;stick.setPointerCapture(e.pointerId);updateStick(e);};
    stick.onpointermove=e=>{if(e.pointerId===stickPointer)updateStick(e);};
    const releaseStick=e=>{if(e.pointerId!==stickPointer)return;stickPointer=null;touchDirection.set(0,0);stickKnob.style.transform='translate(-50%,-50%)';};
    stick.onpointerup=releaseStick;stick.onpointercancel=releaseStick;stick.onlostpointercapture=releaseStick;
    flapButton.onpointerdown=e=>{if(flapPointer!==null)return;e.preventDefault();flapPointer=e.pointerId;flapButton.setPointerCapture(e.pointerId);touchFlapHeld=true;levelFlight.reset();flapButton.setAttribute('data-held','');flap();};
    const releaseFlap=e=>{if(e.pointerId!==flapPointer)return;flapPointer=null;touchFlapHeld=false;if(!spaceHeld)levelFlight.reset();flapButton.removeAttribute('data-held');};
    flapButton.onpointerup=releaseFlap;flapButton.onpointercancel=releaseFlap;flapButton.onlostpointercapture=releaseFlap;
    flapButton.onclick=e=>{if(e.detail===0)flap();}; // keyboard/assistive click
    freeFlightHud.querySelector('[data-touch-dash]').onclick=()=>{if(airborne&&dashAvailable)dashRequested=true;};
    freeFlightHud.querySelector('[data-touch-return]').onclick=returnFromFreeFlight;
    if(phone){handheld=createHandheldControls(wrap,{mode:'normal',onDirection:(x,y)=>{
      touchDirection.set(x,y);if(x||y){dockIntent=null;if(guidance)clearGuidance(false);target=null;pendingEx=null;route=[];resumeReducedInput();}
    },onA:on=>{if(on&&(mode!=='walk'||fly<1||arcade?.engaged||arcade?.modal))return;touchFlapHeld=on;if(on){levelFlight.reset();shiftHeld=false;clearRoll();stopAirActions();flap();resumeReducedInput();}else if(!spaceHeld)levelFlight.reset();},onB:on=>{
      if(!on){shiftHeld=false;rollRequested=false;return;}if(airborne){if(dashAvailable)dashRequested=true;}else if(fly>=1&&launchT<0){shiftHeld=true;rollRequested=true;}resumeReducedInput();
    },onReturn:returnFromFreeFlight});}
  }
  const guideM=new THREE.Matrix4(),guideQ=new THREE.Quaternion(),guideV=new THREE.Vector3(),guideS=new THREE.Vector3(1,1,1);
  function gateWorld(f){const p=isles[f.from].localToWorld(new THREE.Vector3(f.local[0],0,f.local[1]));p.y=ground(p.x,p.z)?.y??p.y+.02;return p;}
  function updateRouteInvitations(t,force=false){
    if(!CRESCENT)return;
    const groundView=['L','M','N'].includes(WS_FORM)&&ISLANDS[cur]?.id==='workshop'&&!airborne&&launchT<0&&!guidance&&!dockIntent&&!dockShown&&
      Math.hypot(owl.position.x-isles[cur].position.x-spaceOffset('survey',WS_OUTLOOK)[0],owl.position.z-isles[cur].position.z-spaceOffset('survey',WS_OUTLOOK)[1])<1.8;
    routeInvites.update({visible:!arcade?.engaged&&mode==='walk'&&cur>=0&&fly>=1&&!guidance&&!menu.open&&!ex.openEx,
      airborne,cur,player:owl.position,cameraPos:camera.position,groundView,heading:moveDir.lengthSq()>.001?Math.atan2(moveDir.x,moveDir.z):owl.rotation.y,time:t,force,reduced:reduce.matches});
  }
  function refreshFlightHud(){flightHud.style.display=guidance?'flex':'none';flightHud.hidden=!guidance;if(!guidance)return;flightHud.querySelector('span').textContent=(guidance.phase==='approach'?'Walking to • ':guidance.scenic?'Scenic flight • ':'Flying to • ')+ISLANDS[guidance.to].label;flightHud.querySelector('[data-flight-dash]').hidden=guidance.phase!=='flight'||guidance.dashed;}
  function clearGuidance(returnHome){if(!guidance)return;dockIntent=null;const old=guidance;guidance=null;guideRings.visible=false;route=[];target=null;refreshFlightHud();if(returnHome&&old.phase==='flight'){airborne=false;vy=0;cur=-1;go(old.from);}}
  function requestFlight(to,scenic=false){
    if(arcade?.engaged||arcade?.modal)return false;
    dockIntent=null;clearTouchFlight();
    if(!CRESCENT||cur<0||to===cur||airborne||fly<1)return false;
    clearGuidance(false);const gates=scenic?scenicGates:flightGates,f=gates.find(g=>g.from===cur&&g.to===to),b=gates.find(g=>g.from===to&&g.to===cur);
    if(!f||!b){toastSay('Flight route unavailable. Use Map.');return false;}
    const here=isles[cur].worldToLocal(owl.position.clone()),nodes=planner(cur).route([here.x,here.z],f.local);
    if(!nodes){toastSay('Walk to a clear path, or use Map.');return false;}
    if(reduce.matches){go(to);return true;}
    pendingEx=null;route=nodes.map(([x,z])=>isles[cur].localToWorld(new THREE.Vector3(x,0,z)));target=route.shift();keys.clear();
    guidance={from:cur,to,scenic,gate:f,dest:b,phase:'approach',t:0,last:Infinity,stall:0,dashed:false,burst:0};refreshFlightHud();emit('transfer-start',{from:ISLANDS[cur].id,to:ISLANDS[to].id});return true;
  }
  function updateGuidance(dt){
    if(!guidance||guidance.phase!=='approach'||airborne||mode!=='walk')return;
    const g=guidance,p=gateWorld(g.gate),d=Math.hypot(p.x-owl.position.x,p.z-owl.position.z);
    if(d<.15){const b=gateWorld(g.dest);if(EXPANSE_ON)owl.position.copy(p);g.path=transferPath(owl.position.clone(),b,g.scenic?'scenic':'direct',ISLANDS[g.from].id,ISLANDS[g.to].id);g.startBob=isles[g.from].position.y;g.endBob=isles[g.to].position.y;g.phase='flight';g.t=0;g.ringKickT=0;g.guidePasses=0;g.guideGateTimes=routeFractions(g.scenic?'scenic':'direct',ISLANDS[g.from].id,ISLANDS[g.to].id,g.path.pts[0],g.path.pts.at(-1)).map(u=>g.path.time[20+Math.round(u*80)]);route=[];target=null;airborne=true;vy=0;resetAirSession();refreshFlightHud();return;}
    if(target||route.length){if(target){const dd=Math.hypot(target.x-owl.position.x,target.z-owl.position.z);if(g.point!==target||dd<g.last-.025){g.point=target;g.last=dd;g.stall=0;}else g.stall+=dt;}if(g.stall<3)return;}
    clearGuidance(false);toastSay('The walk to this flight dock is blocked. Try a clearer path.');
  }
  function advanceGuidance(dt){
    const g=guidance,{pts,time,duration}=g.path;
    if(dashRequested&&!g.dashed){g.dashed=true;g.burst=.32;dashRequested=false;refreshFlightHud();}
    const sample=t=>{let k=0;while(k<time.length-2&&time[k+1]<t)k++;const f=Math.min(1,Math.max(0,(t-time[k])/Math.max(.00001,time[k+1]-time[k]))),a=pts[k],b=pts[k+1],u=(k+f)/(pts.length-1);return new THREE.Vector3(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f+(1-u)*(isles[g.from].position.y-g.startBob)+u*(isles[g.to].position.y-g.endBob),a.z+(b.z-a.z)*f);};
    // Guide hoops sit at fixed points on its authored, collision-checked
    // flight path. Only actual traversal of such a point starts the same
    // little pulse, softened for the automatic camera. Never stack with
    // the guided Dash and never accelerate the final vertical touchdown.
    const level=g.t>time[20]&&g.t<time[99]-.5;
    const guideDash=level&&g.burst>0?.65:0,guideKick=g.t>time[20]&&g.t<time[100]-.10?ringKickSpeed(g.ringKickT,dt)*.66/3.4:0;
    const boost=1+Math.max(guideDash,guideKick);
    if(level)g.burst=Math.max(0,g.burst-dt);g.ringKickT=Math.max(0,g.ringKickT-dt);
    dashPose=guideDash>0?Math.sin(Math.PI*g.burst/.32):0;
    const prev=owl.position.clone(),priorT=g.t;g.t=Math.min(duration,g.t+dt*boost);owl.position.copy(sample(g.t));
    if(!reduce.matches&&g.guideGateTimes.some(tt=>priorT<tt&&tt<=g.t)){
      g.guidePasses++;if(g.ringKickT<=0)g.ringKickT=RING_KICK_DURATION;
      emit('guided-ring-pass',{from:ISLANDS[g.from].id,to:ISLANDS[g.to].id,passes:g.guidePasses});
    }
    vy=(owl.position.y-prev.y)/dt;flapT=vy>.2?.2:0;airH=1;
    const dx=owl.position.x-prev.x,dz=owl.position.z-prev.z;if(Math.hypot(dx,dz)>.0001){const h=Math.atan2(dx,dz),a=Math.atan2(Math.sin(h-owl.rotation.y),Math.cos(h-owl.rotation.y));owl.rotation.y+=a*Math.min(1,dt*8);const cy=Math.atan2(-dx,-dz)-camYaw;if(!orbitActive())camYaw+=Math.atan2(Math.sin(cy),Math.cos(cy))*Math.min(1,dt*2);}
    guideRings.visible=!reduce.matches;guideRings.material.color.set(g.scenic?'#a0d8c8':'#e5c98b');let count=0;
    const drawGate=tt=>{const p=sample(tt),v=sample(Math.min(tt+.12,duration)).sub(p).normalize();guideQ.setFromUnitVectors(guideV.set(0,0,1),v);guideM.compose(p,guideQ,guideS);guideRings.setMatrixAt(count++,guideM);};
    for(const tt of g.guideGateTimes){if(tt>=g.t-.10&&count<5)drawGate(tt);}guideRings.count=count;guideRings.instanceMatrix.needsUpdate=true;
    if(g.t>=duration){const p=gateWorld(g.dest);owl.position.copy(p);airborne=false;vy=0;resetAirSession();const to=g.to;clearGuidance(false);setIsland(to);audio.playLand();camSwing=Math.atan2(g.dest.local[0],g.dest.local[1]);toastSay(ISLANDS[to].label+' · explore the island');emit('transfer-end',{to:ISLANDS[to].id});}
  }
  if(CRESCENT){
    // Direct dock selection and placement remain exactly the established
    // short-route graph. Scenic docks are separately selected on flanks.
    const dockChecks=new Map();
    const info=(a,b)=>{const from=ISLANDS.findIndex(d=>d.id===a),to=ISLANDS.findIndex(d=>d.id===b),d=ISLANDS[from],shape=a==='oak'?oakShape:d._slice.shape,pp=isles[from].userData.perch,trail=planner(from);let vertical=dockChecks.get(from);
      if(!vertical){const g=isles[from],meshes=[];g.updateMatrixWorld(true);g.traverse(o=>{if(o.isMesh&&!o.userData.ground&&!/^(LandingRing|FlightDock)/.test(o.name)&&o.visible)meshes.push(o);});
        vertical=(x,z)=>{const y=g.position.y+(g.userData.terracedTerrain?(g.userData.turfSupport.height(x,z)??.02):0)+.19,offsets=EXPANSE_ON?[[0,0],[.52,0],[-.52,0],[0,.52],[0,-.52]]:[[0,0]];for(const [dx,dz] of offsets){const ray=new THREE.Raycaster(new THREE.Vector3(g.position.x+x+dx,y,g.position.z+z+dz),new THREE.Vector3(0,1,0),0,EXPANSE_ON?42:12);if(ray.intersectObjects(meshes,false).length)return false;}return true;};dockChecks.set(from,vertical);}
      return{from,to,d,shape,pp,trail,vertical};};
    for(const pair of CRESCENT_LINKS)for(const [a,b] of [pair,[pair[1],pair[0]]]){
      const {from,to,d,shape,pp,trail,vertical}=info(a,b);
      const fixed=d._slice?.docks?.[b]??d._narrativeTerrain?.docks?.[b];const local=fixed?(trail.clear(...fixed)&&vertical(...fixed)&&trail.route([pp.x,pp.z],fixed)?fixed.slice():null):chooseGate(d,ISLANDS[to],trail,colliders[from],[pp.x,pp.z],shape,vertical);if(!local){console.warn('No flight gate',a,b);continue;}
      flightGates.push({from,to,local});
      const ring=new THREE.Mesh(new THREE.TorusGeometry(.43,.030,5,28),guideMat);ring.name='FlightDock';ring.rotation.x=Math.PI/2;ring.position.set(local[0],isles[from].userData.terracedTerrain?(isles[from].userData.turfSupport.surface(...local)??.02)+.032:.052,local[1]);ring.userData.flightGateTo=to;ring.userData.noCollide=true;isles[from].add(ring);
    }
    const scenicDockGeo=new THREE.TorusGeometry(.43,.030,5,28),scenicDockMat=new THREE.MeshBasicMaterial({color:'#a0d8c8',toneMapped:false});
    for(const pair of CRESCENT_LINKS)for(const [a,b] of [pair,[pair[1],pair[0]]]){
      const {from,to,d,shape,pp,trail,vertical}=info(a,b);
      if(!flightGates.some(f=>f.from===from&&f.to===to))continue;
      const avoid=[...flightGates,...scenicGates].filter(f=>f.from===from).map(f=>[...f.local,1.35]);
      avoid.push(...ex.list.filter(e=>e.group.userData.i===from).map(e=>[...e.at,1.05]));
      if(a==='ai')avoid.push([...YARD_CENTER,2.0]);
      if(a==='about'&&d._slice?.headland){avoid.push(...HOME_RESERVE.map(([x,z,r])=>[x,z,r+.65]),...HOME_EDGE_POCKETS.map(p=>[...p,.95]));}
      const explicit=d._slice?.fixedScenicDocks?.[b],desired=explicit??d._slice?.scenicDocks?.[b]??d._narrativeTerrain?.scenicDocks?.[b],fixedTerrace=explicit||((d._slice?.heightAware||d._narrativeTerrain?.heightAware)&&!d._slice?.preserveDynamicScenicDock&&desired);
      const side=fixedTerrace?(trail.clear(...desired)&&vertical(...desired)&&trail.route([pp.x,pp.z],desired)&&!avoid.some(([x,z,r])=>Math.hypot(x-desired[0],z-desired[1])<r)?desired.slice():null):chooseScenicGate(d,ISLANDS[to],trail,colliders[from],[pp.x,pp.z],d._slice?.legacyScenicShape||shape,vertical,avoid,desired);
      if(!side){console.warn('No reachable exterior scenic flank',a,b);continue;}
      scenicGates.push({from,to,local:side,scenic:true,extraDock:true});
      const sr=new THREE.Mesh(scenicDockGeo,scenicDockMat);sr.name='FlightDockScenic';sr.rotation.x=Math.PI/2;sr.position.set(side[0],isles[from].userData.terracedTerrain?(isles[from].userData.turfSupport.surface(...side)??.02)+.032:.052,side[1]);sr.userData.flightGateTo=to;sr.userData.flightScenic=true;sr.userData.noCollide=true;isles[from].add(sr);
    }
    const hints=menu.querySelector('.tw-menu__settings');if(hints){hints.querySelector('p').textContent='Tap the ground to walk. Golden flight docks offer guided or free flight. Gold rings mark direct routes; mint rings mark longer scenic routes. Both recharge Dash in free flight. Use Map to travel instantly.';hints.querySelector('.tw-menu__keys').textContent='WASD · Space: hold alone to climb, hold while steering to stay level · Shift to roll or dash · Q/E look · F interact · M for map. Scenic Flyover is separate and being recharted.';}
    wrap.addEventListener('keydown',e=>{if(e.key==='Escape'&&guidance)clearGuidance(true);});
  }

  // Safari runabout: separate moving passenger deck; no static terrain/path mutation.
  const safariIndex=ISLANDS.findIndex(d=>d.id==='about'), safariV=new THREE.Vector3(), safariCarry=new THREE.Vector3(), safariBefore=new THREE.Vector3();
  const safari=ARCHIPELAGO?(wingRuntime?createWingSafariTruck({island:isles[safariIndex],index:safariIndex,roads:wingRuntime.roads,reduce}):createSafariTruck({island:isles[safariIndex],index:safariIndex,radius:ISLANDS[safariIndex].r,
    shape:ISLANDS[safariIndex]._slice?.safariShape|| (a=>outlineAt(ISLANDS[safariIndex],a)),colliders:colliders[safariIndex],obstaclePadding:ISLANDS[safariIndex]._slice?.headland ? .20 : 0,
    exhibits:ex.list.filter(e=>e.isle==='about').map(e=>e.at),
    // Keep the old authored east terrace/spur as a pedestrian overlook even
    // after its scenic dock shifts to the true flank; the established Safari
    // lane must not suddenly drive across that walkway.
    docks:[...[...flightGates,...scenicGates.filter(g=>g.extraDock)].filter(f=>f.from===safariIndex).map(f=>f.local),...Object.values(ISLANDS[safariIndex]._slice?.scenicDocks||{}),[isles[safariIndex].userData.perch.x,isles[safariIndex].userData.perch.z]],
    groundHeight:(x,z)=>ground(x,z)?.y,reduce,contour:expeditionOn()})):null;
  if(ticketStory&&safari)ticketStory.configureSafari({truck:safari,isle:isles[aboutIdx],terrain:isles[aboutIdx].userData.turfSupport,colliders:colliders[aboutIdx],ground:(x,z)=>ground(x,z)?.y});
  if(homeTortoise){const g=isles[aboutIdx],d=ISLANDS[aboutIdx];homeTortoise.configure({radius:d.r,shape:a=>outlineAt(d,a),terrain:g.userData.turfSupport,colliders:colliders[aboutIdx],protectedSites:[...ex.list.filter(e=>e.isle==='about').map(e=>[...e.at,.72]),...[...flightGates,...scenicGates.filter(f=>f.extraDock)].filter(f=>f.from===aboutIdx).map(f=>[...f.local,.92]),[g.userData.perch.x,g.userData.perch.z,.76],[-5.28,1.51,1.65]],road:safari?.state?.route||[]});}
  function tortoiseActor(){return {present:mode==='walk'&&cur===aboutIdx&&fly>=1&&!airborne&&!guidance&&!safari?.riding&&!safari?.boarding,rolling:rollT>=0||rollPose!==0||shiftHeld&&keys.size>0};}
  // Pooled footstep & landing dust puffs (1 InstancedMesh draw call, zero per-step allocation)
  const PUFF_N = 24, puffs = Array.from({ length: PUFF_N }, () => ({ a: 0, x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, s: .06 }));
  let puffIdx = 0;
  const puffGeo = new THREE.IcosahedronGeometry(.055, 0);
  const puffMat = new THREE.MeshBasicMaterial({ color: '#b8b2c9', transparent: true, opacity: .42, depthWrite: false });
  puffMat.userData.unlit = true;
  const puffMesh = new THREE.InstancedMesh(puffGeo, puffMat, PUFF_N);
  puffMesh.name = 'FootDust'; puffMesh.frustumCulled = false; puffMesh.raycast = () => {};
  const puffM4 = new THREE.Matrix4(), puffQ = new THREE.Quaternion(), puffV = new THREE.Vector3(), puffS = new THREE.Vector3();
  for (let i = 0; i < PUFF_N; i++) { puffM4.compose(puffV.set(0, -99, 0), puffQ, puffS.setScalar(.0001)); puffMesh.setMatrixAt(i, puffM4); }
  puffMesh.instanceMatrix.needsUpdate = true; scene.add(puffMesh);
  function spawnPuff(x, y, z, n = 1, rad = .04) {
    if (reduce.matches) return;
    for (let k = 0; k < n; k++) {
      const p = puffs[puffIdx++ % PUFF_N], a = (k / Math.max(1, n)) * 6.283 + Math.random() * .9;
      p.a = 1; p.x = x + Math.cos(a) * rad; p.y = y + .04; p.z = z + Math.sin(a) * rad;
      const sp = n > 1 ? .45 + Math.random() * .35 : .14 + Math.random() * .12;
      p.vx = Math.cos(a) * sp; p.vy = .24 + Math.random() * .2; p.vz = Math.sin(a) * sp;
      p.s = n > 1 ? .9 + Math.random() * .4 : .6 + Math.random() * .35;
    }
  }
  function tickPuffs(dt) {
    let any = false;
    for (let i = 0; i < PUFF_N; i++) {
      const p = puffs[i];
      if (p.a <= 0) continue;
      any = true; p.a = Math.max(0, p.a - dt * 1.9);
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vy *= .94;
      const sc = p.a > 0 ? p.s * (.5 + (1 - p.a) * .9) * Math.min(1, p.a * 2.2) : .0001;
      puffM4.compose(puffV.set(p.x, p.a > 0 ? p.y : -99, p.z), puffQ, puffS.setScalar(sc));
      puffMesh.setMatrixAt(i, puffM4);
    }
    if (any) puffMesh.instanceMatrix.needsUpdate = true;
  }
  // Space: on the ground, crouch first (anticipation), then launch; in the air, flap.
  function flap() {
    if(arcade?.engaged||arcade?.modal)return;
    if(CRESCENT&&guidance?.phase==='flight'){clearGuidance(false);}
    if (fly < 1 || launchT >= 0) return;
    if (airborne) { vy = Math.max(vy, 2.6); flapT = .35; audio.playFlap(false); return; }
    if (reduce.matches) { safari?.leave(); vy = 3.4; airborne = true; flapT = .35; audio.playFlap(true); return; }
    anim.crouch(); launchT = anim.CROUCH;
  }
  // Standing inside a prop (after a landing): ease back out to its edge.
  function pushOut(dt,support) {
    // The actual support determines the island, not the previously active
    // presentation (which may lag behind during a landing/bridge crossing).
    if(airborne||safari?.riding||fly<1)return;
    const i=support?.isle;if(i==null||i<0)return;
    const g=isles[i],dx=owl.position.x-g.position.x,dz=owl.position.z-g.position.z;
    // Avoid allocations on the overwhelmingly common non-overlapping frame.
    let cs=colliders[i];
    if(i===catAt.i&&catAt.circles.length&&(cs.some(c=>(dx-c[0])**2+(dz-c[1])**2<(c[2]+.1)**2)||catAt.circles.some(c=>(dx-c[0])**2+(dz-c[1])**2<(c[2]+.1)**2)))cs=cs.concat(catAt.circles);
    const at=recoverSolid(cs,dx,dz,dt*2.5,(x,z)=>(wingRuntime&&i===aboutIdx?wingWalkAt(x+g.position.x,z+g.position.z):ground(x+g.position.x,z+g.position.z))?.isle===i);
    if(at){owl.position.x=at[0]+g.position.x;owl.position.z=at[1]+g.position.z;return true;}
  }
  const WALK_SPEED = 1.4, WALK_ACCEL = WALK_SPEED / .26; let walkV = 0;
  let owlBank = 0, owlSlope = 0;
  // One deliberate ground roll per press; held Shift chains rolls while steering.
  const ROLL_DURATION = .62, ROLL_BOOST = 1.10;
  let rollT = -1, rollPose = 0, rollRecover = 0, rollBlocked = false;
  const DASH_DURATION = .32, DASH_EXTRA = 4.2, RING_BUMP_DURATION=RING_KICK_DURATION;
  let dashT = -1, dashPose = 0, dashAvailable = true, ringBumpT=0;
  function clearDash() { dashRequested = false; dashT = -1; dashPose = 0; }
  function stopAirActions() { clearDash(); ringBumpT=0; }
  function resetAirSession() { levelFlight.reset();stopAirActions(); dashAvailable=true;if(CRESCENT)routeInvites.reset(); }
  // The flight course calls this only after its own swept-aperture pass test.
  // Merely approaching a ring, route flight, hovering in map, or walking does not qualify.
  function rechargeAirDash() {
    if (mode!=='walk' || fly<1 || !airborne || target || pendingEx || menu.open || ex.openEx) return false;
    dashAvailable=true;
    if (ringBumpT<=0) ringBumpT=RING_BUMP_DURATION;
    return true;
  }
  function clearRoll() { rollRequested = false; rollT = -1; rollPose = 0; rollRecover = 0; rollBlocked = false; }
  function stopRoll() { if (rollT >= 0) { rollT = -1; rollRecover = rollPose > Math.PI ? Math.PI * 2 - rollPose : -rollPose; } }
  function settleRoll(dt) { if (rollRecover) { const n = Math.min(1, dt / .10); rollPose += rollRecover * n; rollRecover *= 1-n; if (Math.abs(rollRecover) < .015) { rollPose = 0; rollRecover = 0; } } }
  function walk(dt, t) {
    if(CRESCENT&&guidance?.phase==='flight'){levelFlight.reset();safari?.release();advanceGuidance(dt);return;}
    if(CRESCENT&&guidance?.phase==='approach'&&keys.size)clearGuidance(false);
    moveDir.set(0, 0, 0);
    if (launchT >= 0) { launchT -= dt; if (launchT < 0) { safari?.leave(); vy = 3.4; airborne = true; flapT = .35; audio.playFlap(true); spawnPuff(owl.position.x, owl.position.y, owl.position.z, 5, .10); } }
    const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw);
    if (keys.has('f')) { moveDir.x += fx; moveDir.z += fz; } if (keys.has('b')) { moveDir.x -= fx; moveDir.z -= fz; }
    if (keys.has('r')) { moveDir.x += -fz; moveDir.z += fx; } if (keys.has('l')) { moveDir.x -= -fz; moveDir.z -= fx; }
    if (!moveDir.lengthSq() && target) { moveDir.set(target.x - owl.position.x, 0, target.z - owl.position.z); if (moveDir.length() < .08 || (moveDir.length() < .45 && catAt.i === cur && Math.hypot(target.x - catAt.x, target.z - catAt.z) < .32)) target = null; } // a waypoint the stopped cat sits on counts as reached
    if(CRESCENT&&touchDirection.lengthSq()>.000001){
      moveDir.x+=fx*touchDirection.y-fz*touchDirection.x;moveDir.z+=fz*touchDirection.y+fx*touchDirection.x;
    }
    if(safari?.boarding){
      if(keys.size||target||pendingEx||touchDirection.lengthSq()>.000001||menu.open||ex.openEx)safari.cancelBoard();
      else {safari.boardWorld(safariV);moveDir.set(safariV.x-owl.position.x,0,safariV.z-owl.position.z);if(moveDir.length()<.115)moveDir.set(0,0,0);}
    }
    const moving = moveDir.lengthSq() > 0;
    const stickMagnitude=CRESCENT&&!keys.size&&!target&&!safari?.boarding&&touchDirection.lengthSq()>.000001?Math.min(1,touchDirection.length()):1;
    for (const m of minis) { m.o.getWorldPosition(v); if (Math.hypot(v.x - owl.position.x, v.z - owl.position.z) < 1.1 && v.y - owl.position.y < 3) startle(m, t); } // ground distance: a mini perched on a roof still sees the owl come near
    if (airborne) {
      clearRoll(); shiftHeld = false;
      if(arcade?.engaged){ // no upward power, launch or cross-island landing in this local game
        arcade.beginGlide();vy=Math.min(0,Math.max(-1.7,vy-4.4*dt));owl.position.y+=vy*dt;flapT=0;
        if(moving){moveDir.normalize();const x=owl.position.x+moveDir.x*1.7*dt*stickMagnitude,z=owl.position.z+moveDir.z*1.7*dt*stickMagnitude,rock=terracedFlightFloor(x,z);if(rock===null||owl.position.y>=rock+.04){owl.position.x=x;owl.position.z=z;}const a=Math.atan2(moveDir.x,moveDir.z);turnTo(owl,a,dt*8);}
        return;
      }
      // Gliding: steer with the same keys, flap with Space, sink slowly.
      const oldAirY=owl.position.y,oldAirX=owl.position.x,oldAirZ=owl.position.z;
      const manual=!guidance&&!target&&!pendingEx&&!menu.open&&!ex.openEx&&!safari?.boarding&&fly>=1;
      const manualMoving=moving&&(keys.size>0||(CRESCENT&&touchDirection.lengthSq()>.000001));
      const hold=levelFlight.step(dt,{held:spaceHeld||touchFlapHeld,moving:manualMoving,eligible:manual,y:oldAirY,vy});
      if(hold.climb||hold.pulse){flapT=Math.max(flapT,hold.climb?.35:.30);audio.playFlap(false);}
      vy = hold.mode==='level'?hold.vy:Math.max(hold.vy-5*dt,-1.7);
      owl.position.y += vy * dt; flapT -= dt;
      if(wingRuntime&&vy>0){const g=isles[aboutIdx],ceil=wingRuntime.support.ceiling(owl.position.x-g.position.x,owl.position.z-g.position.z,oldAirY-g.position.y,owl.position.y-g.position.y);if(ceil!==null){owl.position.y=ceil+g.position.y;vy=0;levelFlight.reset();}}
      let wantBank = 0;
      // A fresh Shift press in manual flight is one short, non-teleporting burst.
      const canDash = moving && (keys.size || (CRESCENT&&touchDirection.lengthSq()>.000001)) && !target && !pendingEx && !menu.open && !ex.openEx;
      if (!canDash) clearDash();
      if (canDash && dashRequested && dashT < 0 && dashAvailable) { dashT = 0; dashRequested = false; dashAvailable=false; }
      if (moving) { moveDir.normalize();
        const activeDash = dashT >= 0;
        const p = activeDash ? Math.min(1,(dashT+dt*.5)/DASH_DURATION) : 0;
        const bump = canDash && ringBumpT>0 ? ringKickSpeed(ringBumpT,dt) : 0;
        const speed = 3.4*stickMagnitude + Math.max(activeDash ? DASH_EXTRA*Math.sin(Math.PI*p) : 0,bump);
        if (activeDash || bump>0) {
          // Sweep the whole boosted path in short probes. Stop the burst at a
          // solid ground footprint or impending landing rather than tunnelling.
          const step=speed*dt, n=Math.max(1,Math.ceil(step/.055));
          let blocked=false;
          for(let i=0;i<n;i++) {const x=owl.position.x+moveDir.x*step/n,z=owl.position.z+moveDir.z*step/n;const gr=ground(x,z,owl.position.x,owl.position.z);
            const rock=terracedFlightFloor(x,z);
            if(wingVolumeAt(x,z,owl.position.y)||gr?.blocked || (rock!==null&&oldAirY<rock+.04) || (gr && (CRESCENT?oldAirY<gr.y-.03:vy<=0 && owl.position.y<=gr.y+.025))){blocked=true;break;}owl.position.x=x;owl.position.z=z;}
          if (blocked) stopAirActions();
          else if(activeDash) {dashT+=dt;dashPose=Math.sin(Math.PI*Math.min(1,dashT/DASH_DURATION));if(dashT>=DASH_DURATION)clearDash();}
        } else {const x=owl.position.x+moveDir.x*3.4*dt*stickMagnitude,z=owl.position.z+moveDir.z*3.4*dt*stickMagnitude,gr=ground(x,z),rock=terracedFlightFloor(x,z);if(!wingVolumeAt(x,z,owl.position.y)&&(rock===null||oldAirY>=rock+.04)&&(!CRESCENT||!gr||oldAirY>=gr.y-.03)){owl.position.x=x;owl.position.z=z;}}

        const yaw = Math.atan2(moveDir.x, moveDir.z); let dy = yaw - owl.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
        wantBank = THREE.MathUtils.clamp(-dy * .45, -.28, .28);
        owlBank += (wantBank - owlBank) * Math.min(1, dt * 8);
        owlSlope += (THREE.MathUtils.clamp(-vy * .06, -.18, .18) - owlSlope) * Math.min(1, dt * 6);
        owl.rotation.set(owlSlope, owl.rotation.y + dy * Math.min(1, dt * 8), owlBank);
        let cy = Math.atan2(-moveDir.x, -moveDir.z) - camYaw; cy = Math.atan2(Math.sin(cy), Math.cos(cy)); if(!orbitActive())camYaw += cy * Math.min(1, dt * .9); }
      else { owlBank += (0 - owlBank) * Math.min(1, dt * 6); owlSlope += (0 - owlSlope) * Math.min(1, dt * 6); owl.rotation.set(owlSlope, owl.rotation.y, owlBank); }
      if(workshopCaveMeshes.length&&workshopRockHit(workshopCaveMeshes,caveFrom.set(oldAirX,oldAirY,oldAirZ),caveTo.copy(owl.position))){owl.position.copy(caveFrom);vy=0;levelFlight.reset();stopAirActions();}
      ringBumpT=Math.max(0,ringBumpT-dt);
      const deck=!guidance&&!pendingEx&&!target&&vy<=0?safari?.landing(oldAirX,oldAirY,oldAirZ,owl.position.x,owl.position.y,owl.position.z):null;
      const wingLand=vy<=0?wingAirLanding(oldAirX,oldAirY,oldAirZ,owl.position.x,owl.position.y,owl.position.z):null;
      const onDeck=!!deck&&(!wingLand||deck.y>=wingLand.y-.02);
      const gr=onDeck?deck:wingLand||ground(owl.position.x, owl.position.z);
      const rock=terracedFlightFloor(owl.position.x,owl.position.z);
      // On a cliff face, hover a foot above the actual mesh until the
      // visitor glides downhill or flaps away. Never define rock as a
      // standable plateau, and never tunnel beneath the rendered surface.
      if(manual&&!gr&&rock!==null&&vy<=0&&oldAirY>=rock-.05&&owl.position.y<rock+.12){owl.position.y=rock+.12;vy=0;}
      airH = gr && !gr.blocked ? owl.position.y - gr.y : rock!==null?Math.max(0,owl.position.y-rock):9;
      if (vy <= 0 && gr && !gr.blocked && owl.position.y <= gr.y + .02 && (!CRESCENT||oldAirY>=gr.y-.035)) { resetAirSession(); airborne = false; vy = 0; owl.position.y = gr.y; if(onDeck){owl.position.x=deck.x;owl.position.z=deck.z;safari.land();emit('safari-board',{zone:deck.zone});}else{if(wingLand){owl.position.x=wingLand.x;owl.position.z=wingLand.z;}safari?.cancelBoard();} owlBank = 0; owlSlope = 0; audio.playLand(); spawnPuff(owl.position.x, owl.position.y, owl.position.z, 6, .12); if (gr.isle >= 0) setIsland(gr.isle); }
      if (owl.position.y < (CRESCENT?Math.min(...isles.map(g=>g.userData.base))-9:-9)) { airborne = false; vy = 0; const i = Math.max(cur, 0); cur = -1; go(i); }
      return;
    }
    levelFlight.reset();stopAirActions();
    airH = 0;
    const prevY = owl.position.y;
    const canRoll = moving && !safari?.riding && (keys.size > 0 || (CRESCENT&&touchDirection.lengthSq()>.000001)) && !target && !pendingEx && !menu.open && !ex.openEx && launchT < 0;
    if (!canRoll) { rollRequested = false; stopRoll(); }
    settleRoll(dt);
    if (canRoll && (shiftHeld || rollRequested) && rollT < 0 && !rollRecover && !rollBlocked && walkV > .15) { rollT = 0; rollPose = 0; rollRequested = false; }
    if (moving) {
      stepAcc += dt;
      if (rollT >= 0) stepAcc = 0;
      if (stepAcc >= .33) { stepAcc = 0; const curGr = ground(owl.position.x, owl.position.z); audio.playStep(curGr && curGr.bridge ? 'plank' : (cur >= 0 && ISLANDS[cur].id === 'data') ? 'stone' : 'grass'); spawnPuff(owl.position.x, owl.position.y, owl.position.z, 1, .04); }
      // Ease into the walk instead of starting at full speed: the stride (anim.js) follows ground
      // speed, so a standing start at 1.4 u/s outran it and the planted foot popped forward (foot
      // slide on walk start, Dec 22 grading). About a quarter second to full speed, and a slower
      // pace while the owl is still turning to face where it's going.
      moveDir.normalize();
      { const yawTo = Math.atan2(moveDir.x, moveDir.z); let dy0 = yawTo - owl.rotation.y; dy0 = Math.atan2(Math.sin(dy0), Math.cos(dy0));
        const turnK = THREE.MathUtils.clamp(1.25 - Math.abs(dy0) / 1.6, .3, 1);
        walkV = Math.min(WALK_SPEED * turnK * stickMagnitude, walkV + WALK_ACCEL * dt); if (walkV > WALK_SPEED * turnK * stickMagnitude) walkV = WALK_SPEED * turnK * stickMagnitude; }
      const rolling = rollT >= 0;
      const u = rolling ? Math.min(1, (rollT + dt*.5) / ROLL_DURATION) : 0;
      const step = walkV * dt * (rolling ? 1 + ROLL_BOOST * Math.pow(Math.sin(Math.PI*u), .65) : 1);
      let nativeCliffHit=false,hitRockBoundary=false;
      const tryMove = (x, z) => {
        if(cur===safariIndex && safari?.blocks(x,z,owl.position.x,owl.position.z))return null;
        const support=safari?.riding?safari.surface(x,z):null;
        if(support&&support.y>owl.position.y+.13)return null; // hood is a physical step: hop up
        const gr=support||(wingRuntime&&cur===aboutIdx?wingWalkAt(x,z,owl.position.x,owl.position.z,safari?.riding ? .85 : .12):ground(x, z, owl.position.x, owl.position.z,true));
        if(gr?.rockBoundary)hitRockBoundary=true;if(gr?.nativeCliff)nativeCliffHit=true;
        if(ISLANDS[cur]?._slice?.stepTerrain&&gr&&!gr.blocked){const from=ground(owl.position.x,owl.position.z);if(from&&!from.blocked&&Math.abs(gr.y-from.y)>.12)return null;}
        if (gr && !gr.blocked) {if(nativeRockMeshes.length&&workshopRockHit(nativeRockMeshes,caveFrom.copy(owl.position),caveTo.set(x,gr.y,z)))return null;owl.position.x = x; owl.position.z = z; return gr; } return null; };
      // Never let the burst advance farther per collision probe than walking.
      const segments = rolling ? Math.max(1, Math.ceil(step / Math.max(.001, WALK_SPEED * dt))) : 1;
      let gr = null, blocked = false;
      for (let j = 0; j < segments; j++) { const d = step / segments;
        const g = tryMove(owl.position.x + moveDir.x * d, owl.position.z + moveDir.z * d)
          || (Math.abs(moveDir.x) > .3 && tryMove(owl.position.x + moveDir.x * d, owl.position.z)) || (Math.abs(moveDir.z) > .3 && tryMove(owl.position.x, owl.position.z + moveDir.z * d));
        if (!g) { blocked = true; break; } gr = g;
      }
      if (rolling) {
        if (blocked || !gr) { rollBlocked = true; stopRoll(); settleRoll(dt); }
        else { rollT += dt; const p = Math.min(1, rollT/ROLL_DURATION);
          // Nonuniform angular phase: quicker over the short axis, hangs a little on the tall end.
          rollPose = Math.PI * 2 * (p - .045*Math.sin(2*Math.PI*p) + .065*Math.sin(4*Math.PI*p));
          if (p >= 1) { rollT = -1; rollPose = 0; }
        }
      } else if (gr) rollBlocked = false;
      // Walking to a tapped spot or project: steer around whatever is in the way
      // (keep the side that worked last, so the owl doesn't dither).
      if (!gr && target) for (const turn of [.5, -.5, 1, -1, 1.5, -1.5].map(a => a * (walk.side || 1))) {
        const c = Math.cos(turn), sn = Math.sin(turn), x = moveDir.x * c - moveDir.z * sn, z = moveDir.x * sn + moveDir.z * c;
        if ((gr = tryMove(owl.position.x + x * step, owl.position.z + z * step))) { walk.side = Math.sign(turn) || 1; moveDir.set(x, 0, z); break; }
      }
      if (!gr) { const edge = ground(owl.position.x + moveDir.x * .3, owl.position.z + moveDir.z * .3,owl.position.x,owl.position.z,true); if (!edge && !nativeCliffHit && !hitRockBoundary && !target && (!reduce.matches||arcade?.engaged)) { airborne = true; vy = arcade?.engaged?0:1.6; flapT = arcade?.engaged?0:.25;arcade?.engaged&&arcade.beginGlide(); } target = null; }
      const yaw = Math.atan2(moveDir.x, moveDir.z); let dy = yaw - owl.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      const wantBank = THREE.MathUtils.clamp(-dy * .22, -.14, .14);
      owlBank += (wantBank - owlBank) * Math.min(1, dt * 10);
      owl.rotation.set((rolling || rollRecover) ? 0 : owlSlope, owl.rotation.y + dy * Math.min(1, dt * 12), (rolling || rollRecover) ? 0 : owlBank);
      if (target || keys.has('f')) { let cy = Math.atan2(-moveDir.x, -moveDir.z) - camYaw; cy = Math.atan2(Math.sin(cy), Math.cos(cy)); if(!orbitActive())camYaw += cy * Math.min(1, dt * (target ? 1.2 : .6)); }
    } else {
      walkV = 0; rollBlocked = false;
      owlBank += (0 - owlBank) * Math.min(1, dt * 10);
      owlSlope += (0 - owlSlope) * Math.min(1, dt * 10);
      if (Math.abs(owlBank) > .001 || Math.abs(owlSlope) > .001) owl.rotation.set(owlSlope, owl.rotation.y, owlBank);
    }
    if(safari?.riding){
      const deck=safari.surface(owl.position.x,owl.position.z);
      if(deck&&owl.position.y-deck.y<=.13){owl.position.y=deck.y;return;}
      safari.leave();emit('safari-off');airborne=true;vy=0;return;
    }
    let here=wingRuntime&&cur===aboutIdx?wingWalkAt(owl.position.x,owl.position.z):ground(owl.position.x,owl.position.z);
    if(pushOut(dt,here))here=wingRuntime&&cur===aboutIdx?wingWalkAt(owl.position.x,owl.position.z):ground(owl.position.x,owl.position.z);
    if (here && !here.blocked) {
      owl.position.y += (here.y - owl.position.y) * Math.min(1, dt * 14);
      const wantSlope = moving ? THREE.MathUtils.clamp(-(owl.position.y - prevY) / Math.max(.005, dt * WALK_SPEED) * .42, -.2, .2) : 0;
      owlSlope += (wantSlope - owlSlope) * Math.min(1, dt * 8);
      if (here.isle >= 0) setIsland(here.isle);
      crossTick(here,t);
    }
  }
  // Sky bridge crossings (Cell B, Dec 22, Wren's brief: a satisfying two-way crossing). Stepping onto a
  // deck names the island ahead (toast, a rising chime, its label shows), stepping off onto the far island
  // settles it (falling chime); the same in both directions. Events for QA: bridge-enter / bridge-exit.
  let airH = 0;
  let onBridge = false, bridgeTo = -1, bridgeFrom = -1;
  function crossTick(here,t) {
    const now = !!here.bridge;
    if (now && !onBridge) {
      let bi = -1, bd = 1e9; bridgePts.forEach((pts, k) => { for (const p of pts) { const d = (p.x - owl.position.x) ** 2 + (p.z - owl.position.z) ** 2; if (d < bd) { bd = d; bi = k; } } });
      if (bi >= 0) { const b = bridges[bi].userData, A0 = isles[b.ia].position, B0 = isles[b.ib].position;
        const toB = Math.hypot(B0.x - owl.position.x, B0.z - owl.position.z) > Math.hypot(A0.x - owl.position.x, A0.z - owl.position.z);
        bridgeTo = toB ? b.ib : b.ia; bridgeFrom = toB ? b.ia : b.ib;
        audio.playBridge(true); toastSay(`Crossing to ${ISLANDS[bridgeTo].label}`); emit('bridge-enter', { from: ISLANDS[bridgeFrom].id, to: ISLANDS[bridgeTo].id }); }
      onBridge = true;
    } else if (!now && onBridge && here.isle >= 0) {
      onBridge = false; audio.playBridge(false);
      emit('bridge-exit', { to: ISLANDS[here.isle].id, back: here.isle === bridgeFrom });
      if (here.isle !== bridgeFrom) { if (ISLANDS[here.isle].id === 'about') careerArrival(); else toastSay(`Welcome to ${ISLANDS[here.isle].label}`); if(ISLANDS[here.isle].id==='ai')wakeSignalLoom(t,reduce.matches); }
      bridgeTo = -1; bridgeFrom = -1;
    }
  }

  // ── Pointer: drag to look, tap to pick ──
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let down = null, hover = -1;
  // A headset's hand pointer wobbles a degree or two during a click, about 15 px each, so a click there may move further
  // before it counts as a drag, the view holds still until it does, and the click lands where it began.
  const HEADSET = /OculusBrowser/.test(navigator.userAgent), TAP = HEADSET ? 40 : 6;
  function pick(e) {
    const r = canvas.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(ndc, camera); const hits=ray.intersectObjects([...isles,...(listening?.active?[listening.group]:[]), ...(skyBr.deckMesh ? [skyBr.deckMesh] : [])], true).filter(h => !h.object.isPoints && !h.object.isLine && h.object.visible && !(h.object.userData && h.object.userData.cutFading));
    const first=hits[0];if(first?.object.userData.rootWakePassage&&mode==='walk'&&ISLANDS[cur]?.id==='oak'&&!airborne){const g=isles[cur],walk=planner(cur);for(const h of hits.slice(1)){if(h.object.name!=='OakNarrativeTurf'||isleOf(h.object)!==g)continue;const p=g.worldToLocal(h.point.clone());if(p.x>=-1.95&&p.x<=1.95&&Math.abs(p.z+3.1)<.82&&walk?.clear(p.x,p.z))return h;break;}}
    return first; // fireflies, hidden and fading walls never block a tap
  }
  // Of the rings along the ray, take the one whose axis passes closest to it,
  // so a ring behind another can still be clicked.
  const axisPt = new THREE.Vector3();
  function pickExhibit() {
    let best = null, bd = 1e9;
    for (const hit of ray.intersectObject(ex.hitMesh)) { const e = ex.byInstance(hit.instanceId); axisPt.copy(e.world); axisPt.y += .45; const d = ray.ray.distanceToPoint(axisPt); if (d < bd) { bd = d; best = { ...hit, distance: ray.ray.origin.distanceTo(axisPt) }; } }
    return best;
  }
  function approachAttendancePark(){
    if(!attendancePark||cur!==dataIdx||mode!=='walk'||airborne||fly<1)return;
    const g=isles[cur],dest=attendancePark.approach(),from=g.worldToLocal(owl.position.clone()),to=g.worldToLocal(dest.clone()),nodes=planner(cur)?.route([from.x,from.z],[to.x,to.z]);
    if(!nodes){toastSay('Walk along the civic promenade, then try again.');return;}
    target=null;pendingEx=null;route=nodes.map(([x,z])=>g.localToWorld(new THREE.Vector3(x,0,z)));target=route.shift();attendanceFocus=true;doneCoach();
    const center=attendancePark.group.getWorldPosition(new THREE.Vector3());camSwing=Math.atan2(dest.x-center.x,dest.z-center.z);
    if(reduce.matches){const land=ground(dest.x,dest.z);if(land)owl.position.set(dest.x,land.y,dest.z);target=null;route=[];draw();}
  }
  function approachAtlasBench(){
    if(!atlasBench||cur<0||ISLANDS[cur].id!=='workshop'||mode!=='walk'||airborne||fly<1)return;
    const g=isles[cur],dest=atlasBench.approach(),from=g.worldToLocal(owl.position.clone()),to=g.worldToLocal(dest.clone()),nodes=planner(cur)?.route([from.x,from.z],[to.x,to.z]);
    if(!nodes)return;
    pendingEx=null;route=nodes.map(([x,z])=>g.localToWorld(new THREE.Vector3(x,0,z)));target=route.shift();
    if(!target)target=dest;atlasFocus=true;doneCoach();const center=atlasBench.group.getWorldPosition(new THREE.Vector3());camSwing=Math.atan2(dest.x-center.x,dest.z-center.z);
    if(reduce.matches){const land=ground(dest.x,dest.z);if(land)owl.position.set(dest.x,land.y,dest.z);target=null;route=[];draw();}
  }
  function approachQuackCanal(){
    if(!quackSluice||cur!==aiIdx||mode!=='walk'||airborne||fly<1)return;
    const g=isles[cur],dest=quackSluice.approach(),from=g.worldToLocal(owl.position.clone()),to=g.worldToLocal(dest.clone()),nodes=planner(cur)?.route([from.x,from.z],[to.x,to.z]);
    if(!nodes){toastSay('Walk toward the Query Canal from the main path.');return;}
    pendingEx=null;route=nodes.map(([x,z])=>g.localToWorld(new THREE.Vector3(x,0,z)));target=route.shift();quackFocus=true;yardFocus=false;doneCoach();
    const c=quackSluice.group.getWorldPosition(new THREE.Vector3());camSwing=Math.atan2(dest.x-c.x,dest.z-c.z);
    if(reduce.matches){const land=ground(dest.x,dest.z);if(land)owl.position.set(dest.x,land.y,dest.z);target=null;route=[];draw();}
  }
  function approachRobotYard(point){
    if(!robotYard||cur<0||ISLANDS[cur].id!=='ai'||mode!=='walk'||airborne||fly<1)return;
    const g=isles[cur],dest=point||robotYard.approach(),from=g.worldToLocal(owl.position.clone()),to=g.worldToLocal(dest.clone()),nodes=planner(cur)?.route([from.x,from.z],[to.x,to.z]);
    if(!nodes){toastSay('Walk to a clear path beside the Software Factory, then try again.');return;}
    pendingEx=null;route=nodes.map(([x,z])=>g.localToWorld(new THREE.Vector3(x,0,z)));target=route.shift();yardFocus=true;quackFocus=false;doneCoach();
    const center=robotYard.group.getWorldPosition(new THREE.Vector3());camSwing=Math.atan2(dest.x-center.x,dest.z-center.z);
    if(reduce.matches){const land=ground(dest.x,dest.z);if(land)owl.position.set(dest.x,land.y,dest.z);target=null;route=[];draw();}
  }
  function isleOf(o) { while (o && o.userData.i === undefined) o = o.parent; return o; }
  const coach = wrap.querySelector('.tw-coach');
  // Two hints, each until you act on it: how to move, then how to open a
  // project. Return visitors who have opened one before skip both.
  let coachStep = 0; let tipsDone = false; try { tipsDone = localStorage.getItem('lm-world-tips') === 'done'; } catch (err) {}
  function coachTo(n) { if (n <= coachStep) return; coachStep = n; coach.classList.toggle('ex', n === 1); coach.classList.toggle('gone', n >= 2); if (n === 1) setTimeout(() => coachTo(2), 7000); }
  if (tipsDone) coachTo(2); else setTimeout(() => coachTo(2), 10000);
  const doneCoach = () => coachTo(1);
  addEventListener('keydown', e => { if (WALK[e.key.toLowerCase()] || e.key === ' ') doneCoach(); });
  // Leave the world unobstructed on arrival; the clearly labelled card is
  // still a one-action route to the same complete portfolio information.
  // Focus moving to an off-screen name tag (or the panel closing) could scroll
  // the clipped world box sideways, so the canvas sat 50 px off and taps
  // landed beside their ring (Evaluator r2, phone). Keep it pinned.
  wrap.addEventListener('scroll', () => { if (wrap.scrollLeft || wrap.scrollTop) { wrap.scrollLeft = 0; wrap.scrollTop = 0; } });
  canvas.addEventListener('pointerdown', () => { if (card.classList.contains('open')) closeGuide(); });
  canvas.addEventListener('pointerdown', e => { clearViewKeys();dragNow = true; down = { x: e.clientX, y: e.clientY, yaw: yawOff, pitch, cy: camYaw, cp: camPitch, moved: 0 }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (down) {
      const dx = e.clientX - down.x, dy = e.clientY - down.y; down.moved = Math.max(down.moved, Math.hypot(dx, dy));
      if (HEADSET && !down.drag) { if (down.moved > TAP) { down.drag = true; down.x = e.clientX; down.y = e.clientY; } return; }
      if (mode === 'walk') { camYaw = down.cy - dx * .008; camPitch = Math.max(.08, Math.min(1.1, down.cp + dy * .004)); }
      else { yawOff = down.yaw - dx * .006; pitch = Math.max(.12, Math.min(1.05, down.pitch + dy * .004)); }
      if (reduce.matches) draw();
      return;
    }
    if (e.pointerType !== 'mouse') return;
    const rr = canvas.getBoundingClientRect();
    for (const m of minis) { m.o.getWorldPosition(v); v.project(camera); const sx = (v.x + 1) / 2 * rr.width, sy = (1 - v.y) / 2 * rr.height; if (Math.hypot(sx - (e.clientX - rr.left), sy - (e.clientY - rr.top)) < 70) startle(m, clock.elapsedTime); }
    const h = pick(e), g = h && isleOf(h.object); hover = g ? g.userData.i : -1;
    const xh = pickExhibit();
    canvas.style.cursor = xh || (hover >= 0 && hover !== cur) ? 'pointer' : 'grab';
  });
  const relayStops = ['software-factory','learning-labs','lighthouse','quack-query'];
  const relayNames = ['Software Factory','Learning-X labs','Lighthouse','Quack Query'];
  const relayDetails = ['AI crews build software','Hands-on engineering labs','Local answers with citations','Plain English to read-only SQL'];
  let relayStart=-100, relayPhase=-2;
  function updateRelayGuide(t) {
    const b=card.querySelector('.tw-relay__button'),caption=card.querySelector('.tw-relay__caption');
    if(!b||!caption)return;
    const age=t-relayStart,active=age>=0&&age<RELAY_DURATION;
    const phase=active?(reduce.matches?4:Math.min(4,Math.max(0,Math.floor((age-RELAY_LEAD)/RELAY_STEP)+1))):age>=RELAY_DURATION&&relayStart>=0?5:-1;
    b.disabled=(active&&!reduce.matches)||fly<1;
    if(phase===relayPhase&&caption.dataset.phase===String(phase))return;
    relayPhase=phase;caption.dataset.phase=String(phase);
    const activeStop=phase>0&&phase<=4&&!reduce.matches?ex.list.find(e=>e.id===relayStops[phase-1]):null;
    if(activeStop){ex.cue(activeStop,RELAY_STEP);const title=document.createElement('b');title.textContent=phase+'/4 · '+relayNames[phase-1];const detail=document.createElement('span');detail.textContent=relayDetails[phase-1];caption.replaceChildren(title,detail);}
    else if(active&&reduce.matches)caption.textContent='All four stations illuminated.';
    else if(active)caption.textContent='The loom is sending a signal…';
    else if(phase===5)caption.textContent='Four stations lit. Explore any project.';
    else caption.textContent='Four projects, one illustrated signal path.';
    b.firstChild.nodeValue=phase===5?'Send again ':'Send a signal ';
  }
  function dispatchRelay() {
    if(cur<0 || ISLANDS[cur].id!=='ai' || fly<1 || (!reduce.matches&&clock.elapsedTime-relayStart<RELAY_DURATION))return;
    relayStart=clock.elapsedTime;relayPhase=-2;triggerAiSwarm(relayStart,reduce.matches);
    audio.playToy('swarm');emit('toy',{id:'ai-swarm'});updateRelayGuide(relayStart);
    if(reduce.matches){tickProps(relayStart,true);draw();}
  }
  let lastDrag = 0; canvas.addEventListener('pointercancel', () => { dragNow = false; });
  canvas.addEventListener('pointerup', e => {
    lastDrag = performance.now();
    dragNow = false; const d = down; down = null; if (!d || d.moved > TAP) return; if (HEADSET) e = { clientX: d.x, clientY: d.y, pointerType: 'touch' };
    if (card.classList.contains('open') && !card.dataset.ducked) { card.classList.remove('open'); const hd = card.querySelector('.tw-card__head'); if (hd) hd.setAttribute('aria-expanded', 'false'); } // a tap on the world folds the card, so rings under it can be reached (Playtester 19:01)
    if(arcade?.engaged){if(e.pointerType==='mouse'&&!arcade.modal&&e.button===0){const hit=pick(e),g=isles[cur],p=hit&&isleOf(hit.object)===g?g.worldToLocal(hit.point.clone()):null;arcade.fire(p?[p.x,p.z]:null);}return;}
    if(arcade?.modal)return;
    if(CRESCENT&&(guidance||airborne||launchT>=0))return;
    const h = pick(e), xh = pickExhibit();
    const ridgeGroup=cur>=0?isles[cur]:null;
    const groundOccludesRidgeMarker=(markerDepth)=>!!(h&&ridgeGroup&&isleOf(h.object)===ridgeGroup&&ridgeFloorOccludesMarker({enabled:signalRidgewatchArt(),mode,island:ISLANDS[cur]?.id,hitName:h.object.name,localY:h.point.y-ridgeGroup.position.y,localZ:h.point.z-ridgeGroup.position.z,floorDistance:h.distance,markerDepth}));
    if(listening?.active){
      if(listening.owns(h?.object)&&listening.open())return;
      const gr=h&&listeningGround(h.point.x,h.point.z);
      if(gr&&!gr.blocked){const p=ground(h.point.x,h.point.z,owl.position.x,owl.position.z);if(p&&!p.blocked){target=h.point.clone();pendingEx=null;route=[];doneCoach();}return;}
      return;
    }
    if(arcade?.owns(h?.object)&&arcade.offer())return;
    if(mode==='walk'&&h?.object&&(!xh||h.distance<xh.distance-.05)){if(questScene.ownsOS(h.object)&&questScene.openOS())return;if(questScene.ownsScorer(h.object)&&questScene.inspect())return;for(let n=h.object;n;n=n.parent){if(n===ws.ring){if(lighthouseQuest?.collect())return;break;}if(n===beaconObject){if(lighthouseQuest?.toggle())return;break;}}}
    if(mode==='walk'&&cur===dataIdx&&attendancePark){const task=attendancePark.hit(h?.object);if(task){if(task.approach)approachAttendancePark();return;}}
    if(mode==='walk'&&quackSluice?.hit(h?.object,!!xh&&(!h||xh.distance<h.distance-.20)))return;
    if(mode==='walk'&&cur===aboutIdx&&ticketStory?.owns(h?.object)&&(!xh||h.distance<xh.distance-.05)){if(!ticketStory.trigger()){const e=ex.list.find(e=>e.id==='itpos');if(e&&!ticketStory.state.near)walkToExhibit(e);}return;}
    if(mode==='walk'&&atlasBench?.owns(h?.object)&&(!xh||h.distance<xh.distance-.05)&&ISLANDS[cur]?.id==='workshop'){if(!atlasBench.trigger())approachAtlasBench();return;}
    if(mode==='walk'&&robotYard){const task=robotYard.hit(h?.object);if(task?.handled){if(task.approach)approachRobotYard(task.approach);return;}}
    if(CRESCENT&&mode==='walk'){
      const r=canvas.getBoundingClientRect(),lim=e.pointerType==='mouse'?24:42,point=new THREE.Vector3();let chosen=null,best=lim;
      for(const f of [...flightGates,...scenicGates.filter(g=>g.extraDock)]){if(f.from!==cur)continue;point.copy(gateWorld(f));point.y+=.06;const depth=point.distanceTo(camera.position);point.project(camera);if(point.z>1||point.z< -1)continue;
        const d=Math.hypot((point.x+1)*r.width/2-(e.clientX-r.left),(1-point.y)*r.height/2-(e.clientY-r.top));
        if(d<best&&(!h||h.distance+1.0>=depth)){chosen=f;best=d;}}
      if(h?.object.userData.flightGateTo!==undefined&&h.object.parent.userData.i===cur)chosen=(h.object.userData.flightScenic?scenicGates:flightGates).find(f=>f.from===cur&&f.to===h.object.userData.flightGateTo);
      if(chosen){dockIntent=chosen;updateFlightControls();return;}
      dockIntent=null;
    }
    if(mode==='walk'&&cur===aboutIdx&&wingRuntime?.station.owns(h?.object)){if(!tryWingLever())toastSay('Hop off and step beside the turnout lever.');return;}
    if(mode==='walk'&&cur===aboutIdx&&ownsHomeCore(h?.object)){
      if(!tryHomeCore()&&!safari?.riding)toastSay('Walk to the marked tree, then collect its core.');
      return;
    }
    if(mode==='walk'&&homeTortoise?.owns(h?.object)&&tryTortoiseScratch())return;
    // A finger-sized tap area: a tap within about 44 px (touch) or 22 px (mouse)
    // of a ring on this island picks the nearest such ring on screen, so a ring
    // near the screen's edge, or one beside another, opens the one you meant
    // (Evaluator r2: phone taps on the career rings missed or opened the
    // neighbour).
    { const rr = canvas.getBoundingClientRect(), tx = e.clientX - rr.left, ty = e.clientY - rr.top, lim = e.pointerType === 'mouse' ? 22 : 44; let near = null, nd = lim;
      // Measure to the ring on the ground and to its marker above it, nearest
      // counts: a tap on a far ring's disc must not go to a nearer ring whose
      // hit column stands in front of it (QA-36: Nowcast behind Quack Query).
      // Measure to the whole marker column, ground disc to orb, not just its two ends: a tap on the
      // light beam between them fell outside both end points, so the raycast fallback could open a
      // neighbour whose hit column stood in front (Cell B, Dec 22: Crow Game tap opened Owl Park).
      for (const x of ex.list) { if (x.group.userData.i !== cur) continue; let d = 1e9,markerY=.04;
        v.copy(x.world); v.y += .04; v.project(camera); const ax = (v.x + 1) / 2 * rr.width, ay = (1 - v.y) / 2 * rr.height, az = v.z;
        v.copy(x.world); v.y += .62; v.project(camera); const bx = (v.x + 1) / 2 * rr.width, by = (1 - v.y) / 2 * rr.height, bz = v.z;
        if (az < 1 && bz < 1) { const sx = bx - ax, sy = by - ay, L2 = sx * sx + sy * sy, k = L2 > 1e-6 ? Math.max(0, Math.min(1, ((tx - ax) * sx + (ty - ay) * sy) / L2)) : 0; d = Math.hypot(ax + sx * k - tx, ay + sy * k - ty); markerY=.04+.58*k; }
        else if (az < 1) d = Math.hypot(ax - tx, ay - ty);
        if (d < nd) { axisPt.copy(x.world).y+=markerY;const depth=axisPt.sub(ray.ray.origin).dot(ray.ray.direction);if(!groundOccludesRidgeMarker(depth)){nd=d;near=x;} } }
      if (near && mode === 'walk') { walkToExhibit(near); return; } }
    // A ring wins over the ground behind it, and over a wall it stands just inside of (the oak).
    if (xh && (!h || xh.distance < h.distance + 2.5) && !groundOccludesRidgeMarker(xh.distance)) { walkToExhibit(ex.byInstance(xh.instanceId)); return; }
    if (!h) return;
    if(mode==='walk'&&cur===safariIndex&&safari?.owns(h.object)&&!airborne&&!safari.riding){
      if(safari.requestBoard(owl.position,h.point)){target=null;route=[];pendingEx=null;keys.clear();flap();doneCoach();
        if(reduce.matches&&!STEPPED&&!reducedWalkRaf){reducedWalkLast=performance.now();reducedWalkRaf=requestAnimationFrame(reducedWalkTick);}}
      else toastSay('Step closer to the safari truck, then tap its open bed to hop aboard.');
      return;
    }
    const say = msg => { toast.textContent = msg; toast.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => toast.classList.remove('on'), 4500); };
    let o = h.object; while (o && o.parent && !(o.userData.egg === true || o.userData.lantern || o.userData.oakEgg || o.userData.mini || o.userData.toy)) o = o.parent;
    if (o && o.userData.egg === true) { audio.playPickup(); say('You found a nest box. On the real site, a hidden SQL table holds the next clue.'); return; }
    if (o && o.userData.mini) { const m = minis.find(m => m.o === o); if (m) { audio.playFlap(false); startle(m, clock.elapsedTime); } return; }
    if (o && o.userData.lantern) { const u = o.userData; u.on = !u.on; u.light.intensity = u.on ? 1.4 : 0; if (!u.bulbCloned) { u.bulb.material = u.bulb.material.clone(); u.bulbCloned = true; } u.bulb.material.color.set(u.on ? TW.lamp[0] : '#5a4a3a'); audio.playLantern(u.on); if (reduce.matches) draw(); return; }
    if (o && o.userData.oakEgg) { const oakG = isles.find(g => g.userData.def.id === 'oak').userData.dress.userData.oak; if (oakG.userData.egg && !oakG.userData.egg.parent) oakG.add(oakG.userData.egg); oakG.userData.egg.visible = true; audio.playPickup(); say('An egg in the oak! On the real site, the egg hunt starts in a SQL source.'); if (reduce.matches) draw(); return; }
    if (o && o.userData.toy) {
      const toy = o.userData.toy;
      if (toy === 'swarm') { dispatchRelay(); return; }
      if (toy === 'roku') { const cmd = cycleRokuChannel(); audio.playToy('roku'); if (!reduce.matches) bursts.push(burst(scene, h.point.clone().add(new THREE.Vector3(0, .25, 0)), '#9fe6f7', 24)); emit('toy', { id: 'roku-ecp', cmd }); say(cmd ? `Roku ECP: ${cmd}` : 'Roku ECP command sent!'); return; }
      if (toy === 'scope' && ws && ws.shedIn && ws.shedIn.userData.cycleScope) { const modeLbl = ws.shedIn.userData.cycleScope(); ws.shedIn.userData.drawScope(clock.elapsedTime); audio.playToy('roku'); if (!reduce.matches) bursts.push(burst(scene, h.point.clone(), '#7fd6ef', 20)); emit('toy', { id: 'shed-scope', mode: modeLbl }); say(`Oscilloscope channel: ${modeLbl}`); return; }
    }
    // Additional in-world toys matched by sculpted prop names (Data HQ surge, Oak Arcade, Career Postbox & Zoo Turnstiles, Tinkering Shed entry)
    const hitNm = (h.object && h.object.name) || '';
    const g = isleOf(h.object);
    if (g && g.userData.i === cur && mode === 'walk') {
      const id = ISLANDS[cur] && ISLANDS[cur].id;
      if (id === 'workshop' && !wasInShed && /^(WorkshopShed|WorkshopWindow|ShedDoor)/.test(hitNm)) {
        const s = shedInfo();
        if (s) {
          s.updateMatrixWorld(true);
          route = [s.localToWorld(new THREE.Vector3(-.20, 0, .62)), s.localToWorld(new THREE.Vector3(-.10, 0, .06))];
          target = route.shift(); pendingEx = null; doneCoach(); audio.playLantern(true);
          say('Stepping inside the Tinkering Workshop — live oscilloscope & dev bench!');
          return;
        }
      }
      if (id === 'data' && /CityHQ|CityStatic/.test(hitNm) && h.point.y > g.position.y + .45) {
        surgeUntil = clock.elapsedTime + 4.5; audio.playToy('surge');
        if (!reduce.matches) bursts.push(burst(scene, h.point.clone(), '#7fd6ef', 36));
        emit('toy', { id: 'data-surge' }); say(CRESCENT?'Data surge pulsed through the Signal Harbour!':'Data surge pulsed from HQ across all 4 sky streams!'); return;
      }
      if (id === 'oak' && /Arcade/i.test(hitNm)) {
        audio.playToy('arcade'); if (!reduce.matches) bursts.push(burst(scene, h.point.clone(), '#ffe2a3', 28));
        emit('toy', { id: 'oak-arcade' }); say('Arcade cabinet humming — Owl Park & Crow prototypes live!'); return;
      }
      if (id === 'about' && /Postbox/i.test(hitNm)) {
        audio.playToy('postbox'); if (!reduce.matches) bursts.push(burst(scene, h.point.clone().add(new THREE.Vector3(0, .2, 0)), '#ffe2a3', 26));
        emit('toy', { id: 'career-postbox' }); say('Postbox flag raised! Open "Get in touch" to reach Logan.'); return;
      }
      if (id === 'about' && /ZooGate/i.test(hitNm)) {
        audio.playToy('turnstile'); if (!reduce.matches) bursts.push(burst(scene, h.point.clone(), '#ffb347', 22));
        emit('toy', { id: 'career-turnstile' }); say('ZooTampa turnstiles spinning — 2 POS platforms, ~90 terminals!'); return;
      }
    }
    // Walking: tap the ground of this island or a sky bridge to walk there; tap another island to fly.
    if (mode === 'walk' && (!g || g.userData.i === cur || h.object === skyBr.deckMesh)) { target = h.point.clone(); pendingEx = null; doneCoach(); return; }
    if (g) { doneCoach(); go(g.userData.i); }
  });

  // ── Frame ──
  const clock = new THREE.Clock(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s1 = new THREE.Vector3(1, 1, 1);
  const lookTmp = new THREE.Vector3();
  // One-time visual initializers & static sync for prefers-reduced-motion: reduce
  // (runs without starting any animation loop).
  let staticScratch=false;
  function syncStatic() {
    farInterior();homeTortoise?.tick(0,clock.elapsedTime,mode==='walk'&&(cur===aboutIdx||presentation===aboutIdx&&presentStage===3),owl.position,true,tortoiseActor());const scratch=homeTortoise?.update(0,clock.elapsedTime,canTortoiseScratch(),owl.position,true,tortoiseActor());if(scratch)owl.rotation.y=Math.atan2(scratch.look.x-owl.position.x,scratch.look.z-owl.position.z)+Math.PI/2*scratch.turn;if(scratch||staticScratch){anim.update(.016,clock.elapsedTime,{onGround:!airborne,scratch});staticScratch=!!scratch;}chickenCampfire?.update(mode==='walk',cur===aboutIdx,owl.position,clock.elapsedTime,true,fly>=1&&!airborne);
    if (!oakScr) { const o = oakInfo(); if (o) oakScr = oakScreens(o.userData.screens, setScreen); }
    if (!oakDoorGlow) { const o = oakInfo(); if (o) oakDoorGlow = addDoorGlow(o); }
    if (oakDoorGlow) { oakDoorGlow.visible = !wasInOak; const near = Math.min(1, Math.max(.2, (camera.position.distanceTo(oakDoorGlow.getWorldPosition(tv)) - 1) / 2)); oakDoorGlow.material.opacity = near * .8; }
    syncCatProxy(ws && ws.cat);
    if (cur >= 0) {
      blobTick();
      const pw = perchWorld(0), dx = owl.position.x - pw.x, dz = owl.position.z - pw.z;
      const still = !airborne && !target && fly >= 1 && cur === 0 && dx * dx + dz * dz < .16;
      if (still !== heroOn) { heroOn = still; heroPose(owl, still); }
    }
  }
  function draw(dt) {
    if(listening){
      listening.sync(mode==='walk'&&fly>=1&&!airborne&&!guidance,owl.position,!menu.open&&!ex.openEx&&whereList.hidden&&!card.classList.contains('open'),mode==='map');
      where.style.visibility=listening.active?'hidden':'';
    }
    if(CRESCENT&&reduce.matches){updateFlightControls();updateRouteInvitations(clock.elapsedTime,true);}
    streamOpacity.value=ARCHIPELAGO&&mode==='walk'?.43:1;
    if (mode === 'map') { const k = 1 - Math.pow(.02, dt || 1); focus.lerp(focusTo, k); }
    mapDetail(mode === 'map' && dist > distTo * .6); // map view: drop sub-pixel detail once the camera is out
    { const m = mode === 'map'; scene.fog.near = m ? (ARCHIPELAGO?dist+65:Math.max(26, dist-8)) : 26; scene.fog.far = m ? (ARCHIPELAGO?dist+120:Math.max(70,dist+40)) : 70; } // map sits further out: keep its islands out of the fog
    placeCamera(dt || 1);
    {const walk=mode==='walk'&&fly>=1&&!airborne&&!guidance,allowed=walk&&!ex.openEx&&!card.classList.contains('open')&&whereList.hidden&&!menu.open&&!dockIntent&&!pendingEx;camera.updateMatrixWorld();
      if(reduce.matches)tinker(0,clock.elapsedTime);
      questScene.sync({atWorkshop:cur===wsI,atData:cur===questDataIdx,player:owl.position,camera,allowed,walk:mode==='walk'});
      const fraudTag=ex.list.find(e=>e.id==='fraud')?.tagEl;if(fraudTag)fraudTag.hidden=questScene.nearScorer;
      lighthouseQuest?.sync({active:cur===questAiIdx&&walk,atWorkshop:cur===wsI,player:owl.position,camera,allowed,walk});if(reduce.matches)lighthouseQuest?.tick(0,mode==='walk');
    }
    if(attendancePark)attendancePark.sync(mode==='walk'&&cur===dataIdx&&fly>=1&&!airborne,owl.position,!ex.openEx&&!card.classList.contains('open')&&whereList.hidden&&!menu.open&&!dockIntent);
    if(ticketStory){const active=mode==='walk'&&cur===aboutIdx&&fly>=1&&!airborne&&!safari?.riding&&!safari?.boarding;if(active)camera.updateMatrixWorld();ticketStory.sync(active,owl.position,camera,active&&!ex.openEx&&!card.classList.contains('open')&&whereList.hidden&&!menu.open,ex.nearest?.id,active?ex.list.find(e=>e.id==='itpos')?.tagEl:null);}
    if(atlasBench){const active=mode==='walk'&&cur>=0&&ISLANDS[cur].id==='workshop'&&fly>=1&&!airborne;if(active)camera.updateMatrixWorld();atlasBench.sync(active,owl.position,camera,!ex.openEx&&!card.classList.contains('open')&&whereList.hidden&&!menu.open);}
    if(quackSluice){const active=mode==='walk'&&cur>=0&&ISLANDS[cur].id==='ai'&&fly>=1&&!airborne;if(active)camera.updateMatrixWorld();quackSluice.sync(active,owl.position,camera,!ex.openEx&&!card.classList.contains('open')&&whereList.hidden&&!menu.open&&!yardFocus&&!pendingEx);}
    if(robotYard){const active=mode==='walk'&&cur>=0&&ISLANDS[cur].id==='ai'&&fly>=1&&!airborne;if(active)camera.updateMatrixWorld();robotYard.sync(active,owl.position,camera,!ex.openEx&&!card.classList.contains('open')&&whereList.hidden&&!menu.open&&!quackSluice?.near);if(reduce.matches)robotYard.tick(0,active,true);}
    const visibleIsle=CRESCENT&&presentation>=0?presentation:cur;
    const oakGrade=OAK_SLICE&&mode==='walk'&&visibleIsle===oakIdx?1:0;
    oakSky.value+=(oakGrade-oakSky.value)*((reduce.matches||/[?&]stepped\b/.test(location.search))?1:1-Math.pow(.009,dt||1));
    if(ARCHIPELAGO){
      const id=mode==='walk'&&visibleIsle>=0?ISLANDS[visibleIsle].id:'map',k=(reduce.matches||/[?&]stepped\b/.test(location.search))?1:1-Math.pow(.009,dt||1);
      tintTarget.set(SKY_TINTS[id]||'#556c8c');archTint.value.lerp(tintTarget,k);
      fogTarget.set(ATMO_FOG[id]||'#657691').lerp(OAK_FOG,oakSky.value);
      if(CRESCENT)scene.fog.color.lerp(fogTarget,k);else scene.fog.color.copy(fogTarget);
      if(mode==='walk'){scene.fog.near=20-4*oakSky.value;scene.fog.far=48-10*oakSky.value;}
      // Active content islands and bridges are the map's hero. Keep clouds low
      // and behind the walk; nothing should occlude the selected route.
      for(const c of clouds)c.visible=mode==='walk'&&(c.position.y < -4 || (cur>=0&&c.position.distanceTo(isles[cur].position)>12));
    }else{scene.fog.color.copy(DUSK).lerp(OAK_FOG,oakSky.value);if(mode==='walk'){scene.fog.near=26-10*oakSky.value;scene.fog.far=70-32*oakSky.value;}}
    if(OAK_SLICE&&islets[4])islets[4].visible=!(oakGrade&&oakArrivalFraming&&camera.position.distanceTo(islets[4].position)<6);
    if (reduce.matches) { syncStatic(); ex.update(.016, 0, owl.position, mode === 'walk' ? cur : -1, mode === 'walk' && fly >= 1 && !airborne); }
    // Focus desktop shadow frustum tightly on the active island (and update only on island switch or every 3rd moving frame).
    if (!phone) {
      const wantShadow = mode === 'walk' && cur >= 0;
      if (sun.castShadow !== wantShadow) { sun.castShadow = wantShadow; renderer.shadowMap.enabled = wantShadow; if (wantShadow) renderer.shadowMap.needsUpdate = true; }
      if (wantShadow) {
        const ip = isles[cur].position;
        const switched = sun._lastCur !== cur;
        sun._lastCur = cur;
        sun.target.position.set(ip.x, ip.y, ip.z);
        sun.position.set(ip.x - 14, ip.y + 9, ip.z - 10);
        sun.target.updateMatrixWorld();
        const owlMoved = owl.position.distanceToSquared(sun._lastOwl || (sun._lastOwl = new THREE.Vector3(999, 0, 0))) > 1e-4;
        if (switched || (owlMoved && ((sun._sTick = (sun._sTick || 0) + 1) % 3 === 0))) {
          sun._lastOwl.copy(owl.position);
          renderer.shadowMap.needsUpdate = true;
        }
      }
    }
    // Labels follow their islands on screen (skip DOM writes for hidden labels).
    const w = viewW, h = viewH;
    isles.forEach((g, i) => {
      const mayShow = mode === 'map' || (i !== cur && (mode !== 'walk' || i === hover || i === bridgeTo));
      const lbl = labels[i];
      if (!mayShow) {
        if (lbl._op !== 0) { lbl._op = 0; lbl.style.opacity = '0'; }
        return;
      }
      v.copy(g.position); v.y += mapAnchor(ISLANDS[i]); v.project(camera);
      const show = v.z < 1;
      const op = show ? (i === hover ? 1 : .85) : 0;
      if (lbl._op !== op) { lbl._op = op; lbl.style.opacity = String(op); }
      if (show) lbl.style.transform = `translate(${((v.x + 1) / 2 * w).toFixed(1)}px,${((1 - v.y) / 2 * h).toFixed(1)}px) translate(-50%,-100%)`;
    });
    if(wingRuntime?.spatial)wingRuntime.spatial.update(camera,mode==='walk'&&(cur===aboutIdx||presentation===aboutIdx));
    if (fx) fx.render(); else renderer.render(scene, camera);
  }
  const _prevV = new THREE.Vector3();
  function frame(dtO, skipDraw) {
    const fT0 = performance.now(); if (STATS && !skipDraw) renderer.info.reset();
    const dt = dtO !== undefined ? dtO : Math.min(clock.getDelta(), .05); if (dtO !== undefined) clock.elapsedTime += dtO;
    const t = clock.elapsedTime, k = 1 - Math.pow(.02, dt);
    focus.lerp(focusTo, k); dist += (distTo - dist) * k;
    let dy = yawTo - yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); yaw += dy * k;
    const screenDue = t - lastScreen > .1;
    isles.forEach((g, i) => {
      const lift = i === hover && i !== cur ? .25 : 0;
      g.position.y += (g.userData.base + Math.sin(t * .6 + g.userData.phase) * .12 + lift - g.position.y) * (1 - Math.pow(.05, dt));
      const activeIsle = mode === 'map' || i === cur;
      tick(g.userData.dress, t);
      const u = g.userData.dress.userData;
      if (u.gate) tick(u.gate, t);
      if (u.plant) tick(u.plant, t); if (u.fc) tick(u.fc, t); if (u.dp) tick(u.dp, t); if (u.pb) tick(u.pb, t);
      if (activeIsle) {
        if(u.nativeGauge)u.nativeGauge.rotation.z=.52*Math.sin(t*1.15)+.14*Math.sin(t*3.2);
        if (u.ws) u.ws.userData.rings.forEach((r, j) => { const p = ((t * .6 + j / 3) % 1); r.scale.setScalar(.5 + p * 1.6); r.material.opacity = 1 - p; });
        if (u.screens && screenDue) u.screens.forEach(s => s.userData.draw(t));
        if (u.oak) u.oak.userData.arcade.material.emissiveIntensity = .6 + Math.sin(t * 6) * .25;
        if (u.orb) { u.orb.rotation.y = t; u.orb.position.y = 1.85 + Math.sin(t * 2) * .05; }
        if (u.flag) { const p = u.flag.geometry.attributes.position; for (let j = 0; j < p.count; j++) { const x = p.getX(j); p.setZ(j, Math.sin(x * 9 - t * 5) * .04 * (x + .23)); } p.needsUpdate = true; }
      }
    });
    if(attendancePark)attendancePark.tick(dt,reduce.matches);
    quackSluice?.tick(dt);
    if(atlasBench)atlasBench.tick(dt,mode==='walk'&&cur>=0&&ISLANDS[cur].id==='workshop'&&fly>=1&&!airborne,reduce.matches);
    if(robotYard)robotYard.tick(dt,mode==='walk'&&cur>=0&&ISLANDS[cur].id==='ai'&&fly>=1&&!airborne,reduce.matches);
    tickProps(t, reduce.matches); // courier drone round the data plaza (C&P 09:45 ask, needs.md)
    farInterior(dt);workshopSectorLOD();
    turnstiles(isles, t); // eased turnstile pushes (anim.js), over kit.js's constant spin
    swayers.forEach(o => { o.rotation.z = Math.sin(t * 1.1 + o.userData.sway) * .035; o.rotation.x = Math.sin(t * .8 + o.userData.sway * 2) * .02; });
    for (const m of minis) {
      // Little owls use the hero owl's motion (anim.js): crouch, leap, flap up,
      // wheel round in flap-and-glide bursts, glide home, flare, land.
      const k2 = t - m.t0, CR = .16; let st = { onGround: true };
      if (m.state === 1) {
        if (k2 < CR) st = { onGround: true };
        else { const f = k2 - CR, a = f * 2.0 + m.seed, r = 1.6 * Math.min(1, f);
          _prevV.copy(m.o.position);
          m.o.position.set(m.home.x + Math.sin(a) * r, m.home.y + Math.min(f, 1.2) * 1.4, m.home.z + Math.cos(a) * r);
          const dx = m.o.position.x - _prevV.x, dz = m.o.position.z - _prevV.z; if (dx * dx + dz * dz > 1e-8) turnTo(m.o, Math.atan2(dx, dz), dt * 7);
          st = { onGround: false, flapping: f < 1.3 || (f % 1.7) < .55 };
          if (f > 4.5) { m.state = 2; m.t0 = t; m.from = m.o.position.clone(); } }
      } else if (m.state === 2) {
        const e = Math.min(1, k2 / 1.4); _prevV.copy(m.o.position); m.o.position.lerpVectors(m.from, m.home, e * (2 - e));
        const dx = m.o.position.x - _prevV.x, dz = m.o.position.z - _prevV.z; if (e < .85 && dx * dx + dz * dz > 1e-8) turnTo(m.o, Math.atan2(dx, dz), dt * 7);
        st = e >= 1 ? { onGround: true } : { onGround: false, flapping: e < .25, flare: e > .7 };
        if (e >= 1) { m.state = 0; m.landT = t; m.o.rotation.set(0, m.o.rotation.y, 0); }
      } else if (m.landT !== undefined && t - m.landT > .45) {
        // Settled: a little hop-turn back to face out from its perch, as it sat before (it used to stay facing its last glide line).
        turnTo(m.o, m.homeYaw, dt * 4); if (Math.abs(Math.atan2(Math.sin(m.homeYaw - m.o.rotation.y), Math.cos(m.homeYaw - m.o.rotation.y))) < .01) { m.o.rotation.y = m.homeYaw; m.landT = undefined; }
      }
      m.anim.update(dt, t, st);
    }
    const catIsle = ws && ws.cat;
    if (catIsle) { // the cat's clip (Animator): walks its circle, stops to sit a while, tail always going
      catIsle.getWorldPosition(catV); const near = (owl.position.x - catV.x) ** 2 + (owl.position.z - catV.z) ** 2 < .45 ** 2; // it stops for the owl rather than walk through it (QA-42)
      const cu = catIsle.userData, walking = Math.sin(t * .2) > -.3 && !near; if (cu.a === undefined) { cu.a = t * .35; cu.w = 0; cu.ph = 0; cu.tailPh = 0; if (cu.tail) cu.tail0 = cu.tail.rotation.clone(); }
      cu.w += ((walking ? 1 : 0) - cu.w) * Math.min(1, dt * 4); cu.a += dt * .35 * cu.w; cu.ph += dt * 7.5 * cu.w; cu.tailPh += dt * (2.2 + 2.4 * cu.w); // eases into and out of the walk with integrated phases (no FM tail whip or cusp)
      const a=cu.a, [cx,cz,cr]=ws.catOrbit||[LAYOUT2?.4:.05,LAYOUT2?1.2:.25,LAYOUT2?.42:.6];
      const catBob = (.5 - .5 * Math.cos(cu.ph * 2)) * .016 * cu.w;
      catIsle.position.set(cx + Math.cos(a) * cr, catBob, cz + Math.sin(a) * cr);
      catIsle.rotation.set(Math.cos(cu.ph * 2) * .018 * cu.w, -a, Math.sin(cu.ph) * .045 * cu.w);
      syncCatProxy(catIsle);
      if (cu.tail && cu.tail0) {
        cu.tail.rotation.y = cu.tail0.y + Math.sin(cu.tailPh) * (.28 + .14 * (1 - cu.w));
        cu.tail.rotation.z = cu.tail0.z + Math.cos(cu.tailPh * .5) * .08 * cu.w;
        cu.tail.rotation.x = cu.tail0.x + Math.sin(t * 1.3) * .12 * (1 - cu.w) + .06 * cu.w;
      } }
    // Waterfall drops (skip off-island updates in walk mode when far from Oak/Workshop).
    if (fall.parent && fall.visible && (mode === 'map' || cur === oakIdx || cur === wsI)) {
      fallSeeds.forEach(([s, ox, oz], j) => { const k2 = (s + t * .35) % 1; m4.compose(v.set(fallFrom.x + ox * .3 + k2 * .5, fallFrom.y - k2 * 5, fallFrom.z + oz), q.identity(), s1.set(1, 1 + k2 * 2, 1)); fall.setMatrixAt(j, m4); });
      fall.instanceMatrix.needsUpdate = true;
    }
    const surgeK = t < surgeUntil ? 1 + Math.min(1, (surgeUntil - t) / 1.2) * 2.4 : 1;
    streamMat.uniforms.t.value += dt * surgeK; sway.value = t; unduck(t); crowIdle(t); if (!oakScr) { const o = oakInfo(); oakScr = oakScreens(o && o.userData.screens, setScreen); } oakScr.tick(t); if (!oakDoorGlow) { const o = oakInfo(); if (o) oakDoorGlow = addDoorGlow(o); } if (oakDoorGlow) { oakDoorGlow.visible = !wasInOak; const near = Math.min(1, Math.max(.2, (camera.position.distanceTo(oakDoorGlow.getWorldPosition(tv)) - 1) / 2)); oakDoorGlow.material.opacity = near * (reduce.matches ? .8 : .72 + Math.sin(t * 1.6) * .12); } // fades up close, so the room itself reads
    // (Animator r5: the comment above used to run on and comment out the rest of this line since merge 8942d16: tinker(), so no ring pickup, crow or geese; blobTick; flies; stream levels; lastScreen, so screens redrew every frame)
    for (const st of streams) { st.mat.uniforms.s0.value = isles[0].position.y - st.h0; st.mat.uniforms.s1.value = isles[st.i].position.y - st.y0; }
    if (ws && ws.shedGlow) { ws.shedGlow.visible = !wasInShed && cur === wsI; if (ws.shedGlow.visible) ws.shedGlow.material.opacity = .56 + Math.sin(t * 1.9) * .12; }
    if (ws && ws.shedIn && cur === wsI && screenDue) ws.shedIn.userData.drawScope(t);
    if (screenDue) lastScreen = t; flies.forEach(f => tickFlies(f, t)); tinker(dt, t); questScene.tick(dt); lighthouseQuest?.tick(dt,mode==='walk'); blobTick();
    owlPush.value.copy(owl.position);
    if (catIsle) catPush.value.copy(catV);
    tickPuffs(dt); audio.setInterior(wasInOak || wasInShed); audio.setFlying(fly < 1 || airborne); audio.tick(t);
    islets.forEach(g => { g.position.y = g.userData.base + Math.sin(t * .5 + g.userData.phase) * .15; });
    clouds.forEach(c => { c.userData.a += c.userData.speed * dt * .05; c.position.x = Math.cos(c.userData.a) * c.userData.d; c.position.z = Math.sin(c.userData.a) * c.userData.d; });
    tickBirds(t);

    // A tiny resident belongs to the completed presentation on approach,
    // not the landing event. Interaction remains ground/cur gated separately.
    homeTortoise?.tick(dt,t,mode==='walk'&&(cur===aboutIdx&&!airborne||presentation===aboutIdx&&presentStage===3),owl.position,reduce.matches,tortoiseActor());
    // Safari truck moves on the island before player movement. Only confirmed
    // passengers inherit its short local-frame transform; map/travel never do.
    safariCarry.set(0,0,0);
    if(safari?.riding)safariBefore.copy(owl.position);
    const wasSafariRider=!!safari?.riding;
    safari?.tick(dt,owl.position,cur===safariIndex&&mode==='walk'&&fly>=1&&!guidance,!airborne&&fly>=1);if(wingRuntime){if(cur===safariIndex)wingRuntime.station.tick(dt,safari.state.nextSelection);wingRuntime.rhino.tick(dt,isles[safariIndex].worldToLocal(camera.position.clone()));}
    // NPC passenger follows this exact truck pose, never the player's support.
    ticketStory?.tick(dt,mode==='walk'&&cur===aboutIdx&&fly>=1&&!guidance,reduce.matches,owl.position);
    if(wasSafariRider&&safari?.riding)safariCarry.subVectors(owl.position,safariBefore);
    // Owl: fly along an arc, else walk or glide, else (map) perch and watch the camera.
    let aState;
    const wasManualRouteAir=CRESCENT&&mode==='walk'&&airborne&&fly>=1&&!guidance&&!target&&!pendingEx&&!menu.open&&!ex.openEx;
    if(wasManualRouteAir)inviteFrom.copy(owl.position);
    const wasCourseAir = !CRESCENT && mode === 'walk' && fly >= 1 && airborne && !target && !pendingEx && !menu.open && !ex.openEx;
    if (wasCourseAir) courseFrom.copy(owl.position);
    if (fly < 1) {
      const waiting = flyWait > 0;
      if (waiting) flyWait -= dt; else fly = Math.min(1, fly + dt / flyDur);
      const e = fly < .5 ? 2 * fly * fly : 1 - Math.pow(-2 * fly + 2, 2) / 2, a = 1 - e;
      owl.position.set(a * a * fromP.x + 2 * a * e * ctrlP.x + e * e * toP.x, a * a * fromP.y + 2 * a * e * ctrlP.y + e * e * toP.y, a * a * fromP.z + 2 * a * e * ctrlP.z + e * e * toP.z);
      const e2 = Math.min(1, e + .02), a2 = 1 - e2;
      lookTmp.set(a2 * a2 * fromP.x + 2 * a2 * e2 * ctrlP.x + e2 * e2 * toP.x, owl.position.y, a2 * a2 * fromP.z + 2 * a2 * e2 * ctrlP.z + e2 * e2 * toP.z);
      if (fly > 0 && fly < .995) owl.lookAt(lookTmp);
      aState = waiting ? { onGround: true } : { onGround: fly >= 1, flapping: fly < .38 || fly > .78, flare: fly > .84 };
      if (fly >= 1) { audio.playLand(); spawnPuff(owl.position.x, owl.position.y, owl.position.z, 6, .12); }
      // Tall phone screens: on landing, turn the view so the island's projects
      // are centred in front of the owl (QA-37; Logan couldn't find the owl or
      // the content on his phone). Wider screens keep the flight's heading.
      if (fly >= 1 && !pendingEx && ARCHIPELAGO&&cur>=0&&ISLANDS[cur]._slice){if(!keys.size&&!dragNow)camSwing=ISLANDS[cur]._slice.arrivalYaw??sliceYaw[ISLANDS[cur].id]??0;}
      else if (fly >= 1 && !pendingEx && camera.aspect < .8 && cur >= 0) { const L = ex.list.filter(x => x.group.userData.i === cur); if (L.length) { let cx = 0, cz = 0; for (const x of L) { cx += x.world.x; cz += x.world.z; } cx /= L.length; cz /= L.length;
        if (Math.hypot(owl.position.x - cx, owl.position.z - cz) > .4) camSwing = Math.atan2(owl.position.x - cx, owl.position.z - cz); } }
      if (fly >= 1 && !pendingEx && cur >= 0 && ISLANDS[cur].id === 'about') careerArrival();
      if (fly >= 1 && !pendingEx && OAK_SLICE && cur >= 0 && ISLANDS[cur].id === 'oak' && !keys.size && !dragNow) {camSwing=ISLANDS[cur]._narrativeTerrain?.arrivalYaw??-.53;toastSay('Elderwood · follow the lantern trail');}
      if (fly >= 1 && !pendingEx && cur >= 0 && ISLANDS[cur].id === 'ai') {wakeSignalLoom(t,reduce.matches);if(!keys.size&&!dragNow)camSwing = ARCHIPELAGO?(ISLANDS[cur]._slice?.arrivalYaw??sliceYaw.ai):-Math.PI*.52;}
      if (fly >= 1 && pendingEx) assignProjectRoute(pendingEx);
    } else if (mode === 'walk') {
      if(!arcade?.modal){advanceKeyboardOrbit(dt);walk(dt, t);}arcade?.tick(dt);
      aState = { onGround: !airborne, flapping: airborne && (flapT > 0 || vy > 0), flare: airborne && vy < 0 && airH < .45, rollPose: rollPose, dash: dashPose, carrierDelta:safariCarry };
      if (!down && performance.now() - lastDrag > 1500) {const scenic=ARCHIPELAGO&&OAK_SLICE&&airborne&&!reduce.matches&&owl.position.y>5;camPitch += ((CRESCENT&&guidance?.phase==='flight'?.29:scenic?.72:.5) - camPitch) * Math.min(1, dt * 1.5);}
    } else {
      toP.copy(perchWorld(cur)); owl.position.lerp(toP, 1 - Math.pow(.001, dt));
      lookTmp.set(camera.position.x, owl.position.y, camera.position.z); owl.lookAt(lookTmp);
      aState = { onGround: true };
    }
    if(CRESCENT){if(wasManualRouteAir)passRouteGate(t);updateGuidance(dt);updateFlightControls();updateRouteInvitations(t);}
    const courseAir = !CRESCENT && ARCHIPELAGO && OAK_SLICE && mode === 'walk' && fly >= 1 && airborne && !target && !pendingEx && !menu.open && !ex.openEx;
    if(!CRESCENT && ARCHIPELAGO && OAK_SLICE && mode==='walk' && fly>=1 && !airborne && cur===0 && !courseLaunchHint && Math.abs(owl.position.x)<1.25 && owl.position.z>6.4 && !pendingEx) {
      courseLaunchHint=true; toastSay('Sky trail ahead · step off this rim, press Space to climb.');
    }
    if (courseAir && !courseExplained && !wasCourseAir) {
      courseExplained=true; toastSay('Sky trail · fly through gold gates to recharge Shift. Space flaps.');
    }
    if(course.update(courseAir,courseFrom,owl.position,dt,wasCourseAir,mode==='walk' && fly>=1)) {
      rechargeAirDash();
      if(course.state.current===course.centers.length-1)toastSay('Data island ahead · release Space to land.');
    }
    for (let i = bursts.length - 1; i >= 0; i--) if (!bursts[i](dt)) bursts.splice(i, 1);
    // A tapped project opens only after arrival in the enlarged review. A
    // blocked walk replans twice; failing that the visitor remains in control.
    if (!pendingEx && !target && route.length && fly >= 1 && mode === 'walk' && !airborne) target = route.shift();
    if (pendingEx && fly >= 1 && mode === 'walk' && !airborne) {
      const d=Math.hypot(pendingEx.world.x-owl.position.x,pendingEx.world.z-owl.position.z);
      const catNear=d<.45&&catAt.i===cur&&Math.hypot(pendingEx.world.x-catAt.x,pendingEx.world.z-catAt.z)<.32;
      if(d<.12||catNear||(!ARCHIPELAGO&&!target&&!route.length)){
        const e=pendingEx;route=[];pendingEx=null;target=null;
        if(OAK_SLICE&&e.isle==='oak'&&d<.12&&!keys.size&&!dragNow){const q=ISLANDS[cur]._narrativeTerrain;camSwing=q?.views?.[e.id]??({'owl-park':.26,'crow-game':.12,'patch-board':-1.06}[e.id]??null);if(Number.isFinite(q?.viewPitches?.[e.id]))camPitch=q.viewPitches[e.id];}
        else if(ARCHIPELAGO&&ISLANDS[cur]._slice&&!dragNow){
          const i=cur;let nearest=null,dd=Infinity;for(const c of colliders[i]){const rr=Math.hypot(e.at[0]-c[0],e.at[1]-c[1])-c[2];if(rr<dd){dd=rr;nearest=c;}}
          const station=ISLANDS[cur]._slice.stations?.find(s=>s.id===e.id),view=ISLANDS[cur]._slice.views?.[e.id];if(Number.isFinite(view))camSwing=view;else if(station?.pos)camSwing=Math.atan2(e.at[0]-station.pos[0],e.at[1]-station.pos[1]);else if(nearest&&dd<1.6)camSwing=Math.atan2(e.at[0]-nearest[0],e.at[1]-nearest[1]);
        }
        const ok=d<.12||catNear;if(ok&&coastHarbor())authoredStationFraming=ISLANDS[cur]._slice?.stationFraming?.[e.id]??null;emit('walk-end',{id:e.id,how:ok?'arrived':'stuck',d:+d.toFixed(2)});ex.open(e,ok?{}:{stuck:true,from:owl.position});
      }else{
        if(!target&&route.length){target=route.shift();routePoint=null;}
        if(ARCHIPELAGO){
          if(target){const td=Math.hypot(target.x-owl.position.x,target.z-owl.position.z);
            if(routePoint!==target||td<routeDistance-.035){routePoint=target;routeDistance=td;routeProgressT=0;}else routeProgressT+=dt;
          }
          if((!target&&!route.length)||routeProgressT>2.5){
            if(routeRetries++<2){assignProjectRoute(pendingEx);}
            else {const e=pendingEx;pendingEx=null;target=null;route=[];emit('walk-end',{id:e.id,how:'blocked',d:+d.toFixed(2)});toastSay('The route is blocked. Choose a clear spot and try again.');}
          }
        }
      }
    }
    if(cur>=0&&ISLANDS[cur].id==='ai')updateRelayGuide(t);
    chickenCampfire?.update(mode==='walk',cur===aboutIdx,owl.position,t,reduce.matches,fly>=1&&!airborne);
    ex.update(dt, t, owl.position, mode === 'walk'&&!arcade?.engaged ? cur : -1, fly >= 1 && mode === 'walk' && !airborne&&!arcade?.engaged);
    const scratch=homeTortoise?.update(dt,t,canTortoiseScratch(),owl.position,reduce.matches,tortoiseActor())||null;
    if(scratch)turnTo(owl,Math.atan2(scratch.look.x-owl.position.x,scratch.look.z-owl.position.z)+Math.PI/2*scratch.turn,dt*12);
    let lookEx = ex.nearest;
    if (!lookEx && !arcade?.engaged&&mode === 'walk' && fly >= 1 && !airborne && cur >= 0) {
      let bd = 1.2;
      for (const e of ex.list) { if (e.group.userData.i !== cur) continue; const d = Math.hypot(e.world.x - owl.position.x, e.world.z - owl.position.z); if (d < bd) { bd = d; lookEx = e; } }
    }
    anim.lookAt(scratch?scratch.look:lookEx ? v.set(lookEx.world.x, lookEx.world.y + .8, lookEx.world.z) : null);
    if (mode !== 'walk' || fly < 1) { clearRoll(); stopAirActions(); }
    if (airborne) clearRoll(); else stopAirActions();
    aState.rollPose=rollPose;aState.dash=dashPose;aState.scratch=scratch;
    anim.update(dt, t, aState);
    { // hero pose (C&P 09:45): on while the owl stands still at the data arrival spot, off as soon as it moves
      const pw = perchWorld(0), dx = owl.position.x - pw.x, dz = owl.position.z - pw.z;
      const still = owl.position.distanceToSquared(heroLast) < 1e-7 && !airborne && !target && fly >= 1 && cur === 0 && dx * dx + dz * dz < .16;
      heroLast.copy(owl.position); if (still !== heroOn) { heroOn = still; heroPose(owl, still); } }
    if (skipDraw) { placeCamera(dt); if (FIXED) instrument(fT0); } else { draw(dt); instrument(fT0); }
  }

  // Baked light (Blender, Cycles): each island's ground has the light it
  // receives baked into a light map, with soft shadows under every prop and
  // tree and warm pools around lanterns, windows and screens. The ground then
  // draws with that baked light instead of computing it, which is cheaper on
  // phones; props, the owl and anything that moves stay live.
  const owners = [...isles.map(g => [g.userData.def.id, g, g.userData.def.r]), ...islets.map((g, i) => ['islet' + i, g, ISLETS[i][3]])];
  const liveOf = o => { for (let p = o; p; p = p.parent) if (p.userData && p.userData.live) return true; return false; };
  const bakedReady = (async () => {
    if (/[?&]nobake\b/.test(location.search)) return;
    const loader = new THREE.TextureLoader(); let n = 0;
    await Promise.all(owners.map(async ([id, g, r]) => {
      // ?layout=v2: every content island's map baked at the v2 sizes (Tech Art r5, light-<id>-v2.webp, studio/techart-qa-r5 9ae98c1).
      // Falls back to the plain map if the v2 file isn't there yet, so v2 never loses its bake.
      const v2 = LAYOUT2 && id in V2_BAKE_R, oakBake = OAK_SLICE && id==='oak', expanded=ARCHIPELAGO&&!!g.userData.slice; let tex, isV2 = false;
      const bakeCols=expanded?(g.userData.def._slice.bakeColliders?.(colliders[g.userData.i])||colliders[g.userData.i]):null;
      const spatial = expanded ? (g.userData.def._slice.lightMap?.(g.userData.def,g.userData.def._paths,bakeCols)||buildArchipelagoLight(g.userData.def,g.userData.def._paths,bakeCols)) : null;
      if(expanded)tex=spatial.texture;else if(oakBake&&ARCHIPELAGO)tex=buildOakForestLight(colliders[g.userData.i],CRESCENT?expandedAngles('oak'):expandedAngles('oak')[0]);else try { tex = await loader.loadAsync(`/assets/world/baked/light-${id}${oakBake ? '-elderwood' : v2 ? '-v2' : ''}.webp`); isV2 = v2; } catch (e) { if (oakBake || !v2) return; try { tex = await loader.loadAsync(`/assets/world/baked/light-${id}.webp`); } catch (e2) { return; } }
      tex.channel = 1; tex.colorSpace = THREE.LinearSRGBColorSpace;
      const R = expanded?spatial.radius:oakBake ? OAK_BAKE_R : isV2 ? V2_BAKE_R[id] : r * 1.03; // a v2 map spans the island's widest lobe; the plain map keeps r x 1.03
      g.traverse(o => {
        if (!o.isMesh || !o.userData.ground || o.userData.coastOwnBake) return;
        o.updateMatrix(); const p = o.geometry.attributes.position, uv1 = new Float32Array(p.count * 2), v = new THREE.Vector3();
        const local = expanded?g.matrixWorld.clone().invert().multiply(o.matrixWorld):o.matrix;
        for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(local); uv1[i * 2] = v.x / (2 * R) + .5; uv1[i * 2 + 1] = v.z / (2 * R) + .5; }
        o.geometry = o.geometry.clone(); o.geometry.setAttribute('uv1', new THREE.BufferAttribute(uv1, 2));
        const old=o.material,groundMat=o.userData.facetedRockGround&&Array.isArray(old)?old[0]:old;
        const baked=new THREE.MeshBasicMaterial({ map: groundMat.map, lightMap: tex, lightMapIntensity: BAKE_GAIN, vertexColors: !!groundMat.vertexColors, ...(!groundMat.map && !groundMat.vertexColors && groundMat.color ? { color: groundMat.color } : {}) });
        if(o.userData.keeperSingleTerrain&&!Array.isArray(old)){const mat=old.clone();mat.lightMap=tex;mat.lightMapIntensity=BAKE_GAIN;mat.onBeforeCompile=old.onBeforeCompile;mat.customProgramCacheKey=old.customProgramCacheKey;mat.needsUpdate=true;o.material=mat;}else o.material=o.userData.storyGround&&Array.isArray(old)?old.map(m=>new THREE.MeshBasicMaterial({map:m.map,lightMap:tex,lightMapIntensity:BAKE_GAIN,vertexColors:!!m.vertexColors,side:m.side,color:'#ffffff'})):o.userData.facetedRockGround&&Array.isArray(old)?[baked,new THREE.MeshBasicMaterial({vertexColors:true,color:'#ffffff',lightMap:tex,lightMapIntensity:BAKE_GAIN})]:baked; // a plain-coloured ground piece (path stones) keeps its colour // keep Environments' painted turf lip and lawn lift
        if(id==='ai'&&phone&&o.userData.keeperSingleTerrain&&o.name==='SignalAscentTerrain'&&keeperSpatialEnabled())installKeeperSpatialDraw(o,{cell:5.5});
        o.receiveShadow = false; n++;
      });
    }));
    wrap.dataset.baked = n ? 'yes' : 'no'; if (reduce.matches) draw();
  })();
  if(phone&&wingRuntime)bakedReady.then(()=>{if(!wingRuntime.spatial)wingRuntime.spatial=createWingSpatialDraw({terrainTop:isles[aboutIdx].userData.terrainTop,roads:wingRuntime.roads,shoulders:wingRuntime.shoulders,base:isles[aboutIdx]});}).catch(()=>{});
  // Soft feathered radial contact shadows under the owl and Tinkering cat (replaces hard flat blob circle).
  const fTex = featherShadowTex();
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(.62, .62).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: fTex, transparent: true, opacity: .82, depthWrite: false }));
  blob.material.userData.unlit = true; blob.name = 'OwlContactShadow'; blob.raycast = () => {};
  blob.renderOrder = 2; scene.add(blob);
  const catBlob = new THREE.Mesh(new THREE.PlaneGeometry(.46, .46).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: fTex, transparent: true, opacity: .68, depthWrite: false }));
  catBlob.material.userData.unlit = true; catBlob.name = 'CatContactShadow'; catBlob.raycast = () => {};
  catBlob.renderOrder = 2; catBlob.visible = false; scene.add(catBlob);
  const blobTick = () => {
    const gr = ground(owl.position.x, owl.position.z);
    blob.visible = !!(gr && !gr.blocked) && wrap.dataset.baked === 'yes';
    if (blob.visible) { blob.position.set(owl.position.x, gr.y + .028, owl.position.z); const h = Math.max(0, owl.position.y - gr.y); blob.scale.setScalar(Math.max(.45, 1 - h * .28)); blob.material.opacity = .82 * Math.max(.22, 1 - h * .38); }
    catBlob.visible = !!(ws && ws.cat && cur === wsI && mode === 'walk' && wrap.dataset.baked === 'yes');
    if (catBlob.visible) catBlob.position.set(catAt.x, isles[wsI].position.y + .042, catAt.z);
  };

  // ?stats: frame time and renderer counts on screen. ?animlog: per-frame owl
  // part and critter transforms in window.__animlog (last 600 frames).
  const STATS = /[?&]stats\b/.test(location.search), ANIMLOG = /[?&]animlog\b/.test(location.search), FIXED = ANIMLOG && /[?&]fixed\b/.test(location.search); let fixedAcc = 0;
  let statsEl = null, statsN = 0, statsT = performance.now(), statsMs = 0;
  if (STATS) { statsEl = document.createElement('pre'); statsEl.className = 'tw-stats'; wrap.append(statsEl); renderer.info.autoReset = false; } // counts every pass (bloom included) per frame
  const r3 = v => [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)];
  function instrument(t0) {
    if (STATS) { statsN++; statsMs += performance.now() - t0; const now = performance.now(); if (now - statsT > 500) { const i = renderer.info; statsEl.textContent = `fps ${(statsN * 1000 / (now - statsT)).toFixed(0)}  frame ${(statsMs / statsN).toFixed(1)} ms\ncalls ${i.render.calls}  tris ${(i.render.triangles / 1000).toFixed(1)}k\ngeo ${i.memory.geometries}  tex ${i.memory.textures}`; statsN = 0; statsMs = 0; statsT = now; } }
    if (ANIMLOG) { const u = owl.userData, L = (window.__animlog = window.__animlog || []);
      L.push({ t: +clock.elapsedTime.toFixed(3), pos: r3(owl.position), yaw: +owl.rotation.y.toFixed(3), rigPos: r3(u.rig.position), rigRot: r3(u.rig.rotation), rigScale: r3(u.rig.scale), wingL: r3(u.wingL.rotation), wingR: r3(u.wingR.rotation), neck: r3(u.neck.rotation), lid: +u.lids[0].rotation.x.toFixed(3),
        feet: u.rig.children.filter(c => c.userData && c.userData.side).map(f => [r3(f.position), +f.rotation.x.toFixed(3)]), crow: crowM.visible ? r3(crowM.position) : null, hqCrow: hqc.o ? [+hqc.o.rotation.y.toFixed(3), +hqc.o.position.y.toFixed(3)] : null, geese: geese.visible ? r3(geese.position) : null, minis: minis.map(m => m.state), spin: turnstileAngle(), cat: (c => c ? [r3(c.position), +c.rotation.y.toFixed(3), c.userData.tail ? +c.userData.tail.rotation.y.toFixed(3) : null] : null)(isles[wsI] && isles[wsI].userData.dress.userData.ws && isles[wsI].userData.dress.userData.ws.userData.cat) });
      if (L.length > 600) L.shift(); }
  }
  if(/[?&]afterStorm=on(?:&|$)/.test(location.search)&&/[?&]oakStory=rootwake(?:&|$)/.test(location.search)&&oakIdx>=0){
    const g=isles[oakIdx],local=(p)=>g.worldToLocal(p.clone()),world=(p,y)=>g.localToWorld(new THREE.Vector3(p[0],y,p[1]));
    const adapter={
      canOffer:()=>cur===oakIdx&&mode==='walk'&&!airborne&&fly>=1&&!guidance&&!pendingEx&&!menu.open&&!ex.openEx,
      position:()=>{const p=local(owl.position);return{p:[p.x,p.z],y:p.y,yaw:owl.rotation.y};},
      height:(x,z)=>{const p=world([x,z],0),h=ground(p.x,p.z);return h?.isle===oakIdx&&!h.blocked?h.y-g.position.y:null;},
      clear:(x,z)=>!!planner(oakIdx)?.clear(x,z),direct:(a,b)=>!!planner(oakIdx)?.segmentClear(a,b),route:(a,b)=>planner(oakIdx)?.route(a,b),
      focus:()=>{wrap.focus({preventScroll:true});if(arcade?.engaged)resumeReducedInput();},clearInput:clearMoveKeys,
      capture:()=>({p:local(owl.position),rot:owl.rotation.clone(),camYaw,camPitch,camSwing,camZoom,yawOff,authoredArrivalFraming,authoredStationFraming,oakArrivalFraming}),
      enter:()=>{clearGuidance(false);clearMoveKeys();target=null;route=[];pendingEx=null;dockIntent=null;closeGuide();whereOpen(false);authoredArrivalFraming=null;authoredStationFraming=null;oakArrivalFraming=false;wrap.focus({preventScroll:true});resumeReducedInput();},
      restore:(q)=>{clearMoveKeys();target=null;route=[];pendingEx=null;dockIntent=null;airborne=false;vy=0;launchT=-1;flapT=0;fly=1;owl.position.copy(g.localToWorld(q.p.clone()));owl.rotation.copy(q.rot);camYaw=q.camYaw;camPitch=q.camPitch;camSwing=q.camSwing;camZoom=q.camZoom;yawOff=q.yawOff;authoredArrivalFraming=q.authoredArrivalFraming;authoredStationFraming=q.authoredStationFraming;oakArrivalFraming=q.oakArrivalFraming;wrap.focus({preventScroll:true});updateFlightControls();},
      safeReturn:(q)=>{clearMoveKeys();airborne=false;vy=0;launchT=-1;flapT=0;const p=world(q.p,q.y);const h=ground(p.x,p.z);if(h?.isle===oakIdx&&!h.blocked)p.y=h.y;owl.position.copy(p);owl.rotation.set(0,q.yaw,0);},
      direction:(x,y)=>{if(!arcade?.engaged||arcade.modal){if(!x&&!y)touchDirection.set(0,0);return;}touchDirection.set(x,y);if(x||y){target=null;route=[];pendingEx=null;resumeReducedInput();}},
      input:(k,on)=>{if(!arcade?.engaged||arcade.modal)return;if(k==='roll'){shiftHeld=on;rollRequested=on;}else if(on)keys.add(k);else keys.delete(k);target=null;route=[];pendingEx=null;resumeReducedInput();}
    };
    arcade=createAfterStormScene({THREE,island:g,wrap,adapter,mobile:phone});
  }
  // Test hook for the studio's QA scripts (?debug only).
  const DEBUG_MODE = /[?&]debug\b/.test(location.search);
  if (DEBUG_MODE) window.__world = { expanseSurvey:()=>EXPANSE_ON?surveyExpanseRoutes({THREE,isles,links:CRESCENT_LINKS,flightGates,scenicGates,gateWorld,camSolids,canopies,nativeRockMeshes,wingRuntime,scene,planner,ground,variant:EXPANSE_TINKER}):null, get expanseProfileCount(){return EXPANSE_ON?expanseProfileCount():0;}, get arcade(){return arcade?.state||null;},get handheld(){return arcade?.engaged?arcade.handheld:handheld?.state||null;},safari,wingRuntime,get renderStats(){const r=renderer.info.render;return {calls:r.calls,triangles:r.triangles,points:r.points,lines:r.lines,frame:r.frame,memory:{...renderer.info.memory}};},get homeCore(){return homeCoreMarker?{collected:homeCoreCollected,marker:homeCoreMarker.getWorldPosition(new THREE.Vector3()).toArray()}:null;},get ticketStory(){return ticketStory?.state||null;},get blackbirdQuest(){return questScene.state;},get lighthouseQuest(){return lighthouseQuest?.state||null;},get atlasBench(){return atlasBench?{...atlasBench.state,focus:atlasFocus}:null;},get quackSluice(){return quackSluice?{...quackSluice.state,focus:quackFocus}:null;},get tortoise(){return homeTortoise?.state||null;},get owlWalking(){return anim.walking;},get presentation(){return {island:presentation,stage:presentStage,age:presentAge};},get authoredArrivalFraming(){return !!authoredArrivalFraming;},get keyboardYaw(){return camYaw;},get viewKeys(){return [...viewKeys];},get levelAltitude(){return levelFlight.altitude;},get flightVerticalSpeed(){return vy;},get robotYard(){return robotYard?.state||null;},get attendancePark(){return attendancePark?.state||null;}, crescent:CRESCENT,flightGates,scenicGates,inviteRings,get invitePasses(){return routeInvites.passes;},get inviteGateState(){return routeInvites.active;},get inviteCatalog(){return routeInvites.catalog;},requestFlight,get guidance(){return guidance&&{phase:guidance.phase,from:guidance.from,to:guidance.to,scenic:guidance.scenic,t:guidance.t,duration:guidance.path?.duration,ringKickT:guidance.ringKickT,guidePasses:guidance.guidePasses};},course, THREE, owl, isles, ex, colliders, minis, startle, go, walkToExhibit, flap, rechargeAirDash, ground, insideShed, skyBridges: skyBr.curves, scene, trailPlanner: planner, get layout(){return ISLANDS.map(d=>({id:d.id,r:d.r,pos:d.pos,paths:d._paths,perch:d.id==='oak'&&OAK_SLICE?OAK_PERCH:d._slice?.perch,shape:d.id==='oak'&&OAK_SLICE?oakShape:d._slice?.shape}));}, shed: ws && ws.shed, get cur() { return cur; }, setTarget: p => { target = p; }, zoom: z => { camZoom = z; }, camera, captureGreyboxView(from,to,fov=40){camera.position.set(...from);camera.lookAt(new THREE.Vector3(...to));camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);renderer.render(scene,camera);}, crowM, geese, get time() { return clock.elapsedTime; }, step: n => { for (let i = 0; i < n; i++) frame(1 / 30, i < n - 1); }, look: (y, p) => { camYaw = y; if (p !== undefined) camPitch = p; snapCam = 3; }, get state() { return { fly, airborne, mode, holding: tk.holding, on: tk.on, crow: tk.crow, inShed: wasInShed, inOak: wasInOak, pending: pendingEx && pendingEx.id, target: !!target, route: route.length, rollPose, rolling: rollT >= 0, dashPose, dashing: dashT >= 0, dashAvailable, ringBumpT }; } };
  size();
  go(0); focus.copy(focusTo); dist = distTo; yaw = yawTo; placeCamera(100);
  let visible = true, raf = 0;
  let perfN = 0, perfSum = 0, perfLast = 0, perfSince = 0, goodSince = 0;
  const minDpr = Math.min(maxDpr, phone ? .75 : .9);
  let nextAdjust = 0, economy = false;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(wrap);
  // ?debug&warp: QA on slow software-rendered browsers runs the simulation in
  // real time with several small steps per drawn frame.
  const WARP = /[?&]warp\b/.test(location.search); let lastNow = performance.now();
  const STEPPED = DEBUG_MODE && /[?&]stepped\b/.test(location.search);
  window.__twWakeWorld = () => { lastNow = performance.now(); clock.getDelta(); perfLast = 0; perfSince = 0; };
  const loop = () => {
    if (visible && !document.hidden && !STEPPED) {
      // Do not render invisible frames under the crew. One actual warm frame is submitted below.
      if (window.__twLoaderOpaque && !FIXED) { perfLast = 0; } else if (FIXED) {
        const now = performance.now(); fixedAcc += Math.min((now - lastNow) / 1000, 1); lastNow = now; let n = Math.floor(fixedAcc * 30); fixedAcc -= n / 30; n = Math.max(1, n); for (let i = 0; i < n; i++) frame(1 / 30, i < n - 1);
      } else if (WARP) {
        const now = performance.now(), real = Math.min((now - lastNow) / 1000, .6); lastNow = now; const n = Math.max(1, Math.ceil(real / .03)); for (let i = 0; i < n; i++) frame(real / n, i < n - 1);
      } else {
        const now = performance.now(), frameGap = perfLast ? now - perfLast : 0; perfLast = now;
        frame();
        // Wall-time windows (not 45 frames) react on genuinely slow phones.
        // Ignore a foreground resume, but count real slow frames; hysteresis prevents resizing churn.
        if (!DEBUG_MODE && frameGap > 0) {
          if (!perfSince) perfSince = now;
          perfSum += Math.min(frameGap, 1500); perfN++;
          if (now - perfSince >= 850 && perfN >= 3) {
            const avg = perfSum / perfN, change = dpr => {
              curDpr = dpr; renderer.setPixelRatio(curDpr); size();
            };
            if (now >= nextAdjust && avg > 32) {
              goodSince = 0;
              if (curDpr > minDpr + .01) change(Math.max(minDpr, +(curDpr - .2).toFixed(2)));
              else if (!economy && fx) { economy = true; fx.setEconomy(true); }
              nextAdjust = now + 1800;
            } else if (avg < 19) {
              if (!goodSince) goodSince = now;
              if (now >= nextAdjust && now - goodSince > 4000 && fly >= 1 && !airborne && !target) {
                if (economy && fx) { economy = false; fx.setEconomy(false); }
                else if (curDpr < maxDpr - .01) change(Math.min(maxDpr, +(curDpr + .15).toFixed(2)));
                nextAdjust = now + 6000; goodSince = 0;
              }
            } else goodSince = 0;
            perfN = 0; perfSum = 0; perfSince = now;
          }
        }

      }
    } else { perfLast = 0; perfN = 0; perfSum = 0; perfSince = 0; goodSince = 0; }
    raf = requestAnimationFrame(loop);
  };
  if (coveredBoot && !STEPPED && !reduce.matches) {
    // Let the bake settle before compiling, otherwise ground materials get replaced
    // during the first visible visit. Bound waiting so a failed asset cannot trap visitors.
    const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
    await Promise.race([bakedReady, delay(2200)]);
    if(OAK_SLICE||ARCHIPELAGO){ // These small, shared canvas maps should not first upload mid-flight.
      const maps=new Set(),oakMaps=new Set();
      (ARCHIPELAGO?isles:[isles[oakIdx]]).forEach(isle=>isle?.traverse(o=>{if(!o.isMesh)return;for(const m of (Array.isArray(o.material)?o.material:[o.material]))for(const k of ['map','bumpMap','lightMap'])if(m?.[k]?.isTexture){maps.add(m[k]);if(isle===isles[oakIdx])oakMaps.add(m[k]);}}));
      let n=0;for(const map of maps){if(!map.isCanvasTexture&&!oakMaps.has(map))continue;try{renderer.initTexture(map);}catch(_){} if(++n%8===0)await breathe();}
    }
    if (fx) fx.prepare();
    await breathe();
    if (renderer.compileAsync) {
      try { await Promise.race([renderer.compileAsync(scene, camera), delay(2800)]); }
      catch (_) { /* normal draw will compile the fallback */ }
    }
    await breathe();
    frame(1 / 60, false); // upload buffers/targets and compile the actual post-process path before reveal
    await breathe();
  }
  if (reduce.matches) draw(); else loop();
  reduce.addEventListener('change', () => { cancelAnimationFrame(raf); if (!reduce.matches) loop(); else {tickProps(clock.elapsedTime,true);if(cur>=0&&ISLANDS[cur].id==='ai')updateRelayGuide(clock.elapsedTime);draw();} });
}
