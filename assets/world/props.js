// Characters & Props: Blender-built props and critters for the sky islands.
// models/props.glb  hollow oak, tinker desk, career island set, lantern,
//                   signpost, entry frame, ring (one file, roots by name)
// models/critters.glb  crow, goose, cat
// models/city.glb   the Data island's cyberpunk city kit
// Everything is painted in vertex colour (colour x top-light gradient x baked
// occlusion; see /mnt/project-files/sky-islands/blender/charprops/). Each
// builder returns a fresh Group, or null when its file couldn't load, so the
// caller can keep its code-built fallback. Node names lose their dots in
// three.js ("TinkerDesk.Screen" -> "TinkerDeskScreen").
import { RELAY_MINIS, relayStops } from './ai-terrace-layout.js';
import { AI_SOLID_COLS } from './ai-solid-footprints.js';
import * as THREE from './vendor/three.module.min.js';
import { buildCrow } from './crow-character.js';
import { gltfLoader } from './gltf.js'; // meshopt-aware loader (Tech Art & QA)
import { mergeGeometries } from './vendor/jsm/BufferGeometryUtils.js';
import { PM, screen as twScreen } from './twilight.js';
import { model } from './models.js';
import { LOOK } from './look.js';
import { signalLoom, relayGateway, signalCourtyard, makeRelay, RELAY_DURATION, RELAY_LEAD, RELAY_STEP, RELAY_TRAVEL } from './ai-arrival.js';
import { addLighthouseBeacon } from './model-detail-ai-lighthouse.js';
import { EXHIBITS } from './exhibits.js';
import { reinforceBillboard } from './city-billboard-detail.js';
import { addSoftwareFactoryGantry } from './model-detail-ai-factory.js';
import { addOakBark } from './oak-bark.js';
import { decorateCityHQ } from './city-hq-detail.js';
import { DATA_CITY_ROOTS, DATA_CITY_COLLIDERS } from './data-layout.js';
import {dataEstuary} from './data-estuary-plan.js';
const DATA_HARBOUR=!/[?&]archipelago=classic\b/.test(location.search);

const ROOTS = {};
// Painted colour keeps reading on faces the dusk lights barely reach (the same
// trick models.js uses for Environments' pieces). Glow materials stay unlit.
const lit = new WeakSet();
function paintLit(m, k = .28, pool = false) {   // pool: glow only where the paint is bright (the lamp pool), not on the bare wood
  if (lit.has(m)) return; lit.add(m);
  const f = pool ? ' * smoothstep(.15, .45, vColor.r)' : '';
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n#ifdef USE_COLOR\ntotalEmissiveRadiance += vColor.rgb * ' + k.toFixed(2) + f + ';\n#endif'); };
  m.customProgramCacheKey = () => 'cpLit' + k + (pool ? 'p' : '');
}
// Fine scored stone-panel joints on the skyline silhouettes, aligned to the
// architectural planes rather than random noise. Screen-space derivatives
// fade the shallow grooves at distance to keep the overview clean. This one
// shared facade material is merged like the existing satin meshes.
const cityFacades = new Map();
function cityFacade(m) {
  if (cityFacades.has(m)) return cityFacades.get(m);
  const n = m.clone();
  n.roughness = .76;
  paintLit(n, .13);
  const base = n.onBeforeCompile;
  n.onBeforeCompile = (s, r) => {
    base(s, r);
    s.vertexShader = 'varying vec3 vCityP, vCityN;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvCityP = position; vCityN = normal;');
    s.fragmentShader = 'varying vec3 vCityP, vCityN;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec3 facadeN = normalize(vCityN);
      float facade = 1. - smoothstep(.35, .85, abs(facadeN.y));
      float courses = vCityP.y * 3.2;
      float cf = fract(courses), aa = clamp(fwidth(courses), .008, .07);
      float panelFade = 1. - smoothstep(.055, .16, fwidth(courses));
      float joint = 1. - smoothstep(.016, .045 + aa, min(cf, 1.-cf));
      float ledge = smoothstep(.055, .09+aa, cf) * (1. - smoothstep(.115, .16+aa, cf));
      float across = abs(facadeN.x) > abs(facadeN.z) ? vCityP.z : vCityP.x;
      float columns = across * 1.9 + .5 * mod(floor(courses),2.);
      float vf = fract(columns), va = clamp(fwidth(columns),.008,.07);
      float vjoint = (1.-smoothstep(.014,.042+va,min(vf,1.-vf))) * (1.-joint);
      float panel = .99 + .035 * mod(floor(courses),2.);
      diffuseColor.rgb *= mix(1., panel - .25*joint - .12*vjoint + .115*ledge, facade*panelFade);
    `);
  };
  n.customProgramCacheKey = () => 'wren-city-facade-v1';
  cityFacades.set(m, n);
  return n;
}
let HALO = null;
function haloTex() {   // a soft round falloff, drawn once
  if (HALO) return HALO; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  if (x && x.createRadialGradient) { const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); }
  HALO = new THREE.CanvasTexture(c); return HALO;
}
function prep(scene) {
  scene.traverse(o => {
    if (!o.isMesh) return;
    const m = o.material;
    const city = /^City/.test(o.name), hero = /^CityHQ/.test(o.name);
    if (/^(x_)?glow/.test(m.name)) {   // x_: materials appended by glbappend.py
      // Screens, bulbs and data strips: unlit and bright so bloom picks them up.
      if (/Arcade(Screen|Marquee)|LampGlow|LODGlow/.test(o.name) && o.geometry.attributes.color) { o.material = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, name: m.name }); o.material.userData.unlit = true; } // painted game picture
      else if (!m.userData.unlit) {
        const c = m.emissive && m.emissive.getHex() ? m.emissive.clone() : m.color.clone();
        // Deliberate light hierarchy: brass window warmth, softer peripheral neon, and
        // a clear HQ focal spire. Reuse the existing batched material colours.
        if (city && !/Screen|MastBulb|Window|RoofBulb/.test(o.name)) c.multiplyScalar(hero ? .68 : .40);
        o.material = new THREE.MeshBasicMaterial({ color: c, toneMapped: false, name: m.name }); o.material.userData.unlit = true;
      }
      o.castShadow = false;
    } else {
      o.castShadow = o.receiveShadow = true;
      if (o.geometry.attributes.color) {
        // City cladding retains its painted albedo and existing grain, with less uniform
        // self-light. Keep the material batching and do not move the collider geometry.
        paintLit(m, city ? .16 : .28);
        if (city && /Body|Crown|Cap|Top|Podium/.test(o.name) && !/LOD/.test(o.name)) {
          const c = o.geometry.attributes.color;
          const warm = /TowerB|Block[135]/.test(o.name);
          const rgb = hero ? [.98, 1.06, 1.11] : warm ? [1.22, 1.08, .83] : [.90, 1.00, 1.16];
          // Distinct warm-slate and blue-slate cladding in the existing palette.
          for (let i=0;i<c.count;i++) c.setXYZ(i, Math.min(1,c.getX(i)*rgb[0]), Math.min(1,c.getY(i)*rgb[1]), Math.min(1,c.getZ(i)*rgb[2]));
          c.needsUpdate = true;
          // The building's broad vertical body is the stone panel material;
          // caps, crown and metal details keep a contrasting smooth finish.
          if (/Body|Podium/.test(o.name)) o.material = cityFacade(m);
        }
        if (hero && /BladeFrame|ScreenFrame|Ledges|Door.*Frame|Door.*Canopy|Fin[LR]|RoofKit|Mast$/.test(o.name)) {
          // Bronze craftsman-like trim identifies the HQ without moving its
          // collision silhouette. Preserve the baked gradient and occlusion.
          const c = o.geometry.attributes.color, shade = new THREE.Color('#5a4238'), glint = new THREE.Color('#c79a5e'), v = new THREE.Color(), tint = new THREE.Color();
          for (let i=0;i<c.count;i++) {
            v.setRGB(c.getX(i),c.getY(i),c.getZ(i)); const l = .2126*v.r+.7152*v.g+.0722*v.b;
            tint.copy(shade).lerp(glint, Math.min(1,l*3.4+.18));
            v.lerp(tint, /Fin[LR]|RoofKit/.test(o.name) ? .38 : .64);
            c.setXYZ(i,v.r,v.g,v.b);
          }
          c.needsUpdate = true;
        }
      }
    }
  });
  for (const r of scene.children) ROOTS[r.name] = r;
}
if (!/[?&](nomodels|noprops)\b/.test(location.search)) {
  const L = gltfLoader(), u = f => new URL('./models/' + f, import.meta.url).href;
  const files = await Promise.all(['props.glb', 'critters.glb', 'city.glb'].map(f => L.loadAsync(u(f)).catch(() => null)));
  for (const g of files) if (g) prep(g.scene);
}
// A fresh copy of a root: geometry and materials are shared, transforms are not.
export function prop(name) { const r = ROOTS[name]; if (!r) return null; const c = r.clone(true); c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); return c; }
export const hasProps = () => !!ROOTS.HollowOak;
const find = (g, n) => g.getObjectByName(n);
// Fewer draw calls: fold every static mesh of a group into one mesh per
// material (and attribute set). Meshes whose name matches `keep`, and
// everything under a kept node, stay separate so code can still move, hide or
// repaint them. Cached per root, so each prop is merged once.
const merged = new Map();
function mergeStatic(g, keep) {
  g.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(g.matrixWorld).invert(), buckets = new Map(), drop = [];
  const kept = o => { for (let p = o; p && p !== g; p = p.parent) if (keep.test(p.name)) return true; return false; };
  g.traverse(o => {
    if (!o.isMesh || kept(o)) return;
    const geo = o.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    const m = o.material;
    if (!m.map) for (const a of Object.keys(geo.attributes)) if (!/^(position|normal|color)$/.test(a)) geo.deleteAttribute(a);   // uv is unused without a map
    // Bucket by what the material looks like, not by its object: the loader and
    // prep() hand out one material per mesh, which left the city at ~80 draws
    // (round 3 Performance: phone map 382 draw calls).
    const look = [m.type, m.color && m.color.getHexString(), m.emissive && m.emissive.getHexString(), m.roughness, m.metalness, m.vertexColors, m.toneMapped, m.side, m.transparent, m.opacity, m.flatShading,
      m.map && m.map.uuid, m.customProgramCacheKey ? m.customProgramCacheKey() : ''].join();
    const attrs = Object.entries(geo.attributes).map(([k, v]) => k + v.itemSize + v.array.constructor.name + v.normalized).sort().join();
    const key = look + '|' + attrs + '|' + !!geo.index;
    if (!buckets.has(key)) buckets.set(key, { mat: o.material, geos: [], shadow: o.castShadow }); buckets.get(key).geos.push(geo); drop.push(o);
  });
  // A merged mesh may carry children (pivots, screens, other parts): hand any
  // that aren't merged themselves to g, where they keep their world pose.
  const gone = new Set(drop);
  for (const o of drop) for (const ch of [...o.children]) if (!gone.has(ch)) g.attach(ch);
  for (const o of drop) o.parent.remove(o);
  for (const { mat, geos, shadow } of buckets.values()) { const m = new THREE.Mesh(mergeGeometries(geos), mat); m.castShadow = shadow; m.receiveShadow = true; m.name = g.name + 'Static'; g.add(m); }
  return g;
}
// Merge the already-merged static parts of several placed props into one set
// of meshes under g (one per look). Only meshes named ...Static that are direct
// children of each root, so moving parts, screens and colliders stay as they are.
function mergeAcross(g, roots, name) {
  g.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(g.matrixWorld).invert(), buckets = new Map(), drop = [];
  for (const r of roots) { if (!r) continue; for (const o of r.children) {
    if (!o.isMesh || !/Static$/.test(o.name)) continue;
    const geo = o.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld)), m = o.material;
    const look = [m.type, m.color && m.color.getHexString(), m.emissive && m.emissive.getHexString(), m.roughness, m.metalness, m.vertexColors, m.toneMapped, m.side, m.transparent, m.opacity, m.flatShading,
      m.map && m.map.uuid, m.customProgramCacheKey ? m.customProgramCacheKey() : ''].join();
    const attrs = Object.entries(geo.attributes).map(([k, v]) => k + v.itemSize + v.array.constructor.name + v.normalized).sort().join();
    const key = look + '|' + attrs + '|' + !!geo.index;
    if (!buckets.has(key)) buckets.set(key, { mat: m, geos: [], shadow: o.castShadow }); buckets.get(key).geos.push(geo); drop.push(o);
  } }
  for (const o of drop) o.parent.remove(o);
  for (const { mat, geos, shadow } of buckets.values()) { const mm = new THREE.Mesh(mergeGeometries(geos), mat); mm.castShadow = shadow; mm.receiveShadow = true; mm.name = name; mm.userData.noCollide = true; g.add(mm); }
}
// Moving parts that hold several static meshes: merge inside the pivot so it
// still moves as one (round 3 Performance: phone map 382 draw calls, cap 300).
// The regex keeps the parts code finds by name.
const SUBMERGE = [['LanternLamp', /Glass/], ['ZooGateSpinner0', /(?!)/], ['ZooGateSpinner1', /(?!)/], ['TinkerDeskMonitor', /Screen|Led/]];
// Round 5: RingPad left the keep list: code only reads its position (an empty that stays), so the
// cushion and tassel fold into the desk's static meshes (workshop walk: two fewer draws).
const KEEP = {
  HollowOak: /Wall\d|Screen|Glow/, TinkerDesk: /Monitor|Bulb|TabletScreen|Keys|Plank/, EsportsCorner: /Screen/, ZooGate: /Spinner|Glow/,
  PosCorner: /Led|Screen/, CredBoard: /Cert\d$/, Postbox: /Flag/, Lantern: /Lamp/, Signpost: /Front|Back/, StreamReceiver: /Glow|Inner/, EntryFrame: /Glow|Panel/, Ring: /Strip/,
  Crow: /Wing/, Goose: /Wing/, CityDrone: /Rotor|Lamp/, Cat: /Tail/, WifiMast: /(?!)/, City: /Screen(Back)?$|Stream/,
  RokuStation: /Screen|Glow/, AiFactoryStation: /Screen|Glow/, AiLighthouseStation: /Screen|Beacon/, AiLearningStation: /Screen|Glow/, AiQuackStation: /Screen|Glow/, AiCoreArch: /Orb|Ring/,
};
for (const n of Object.keys(ROOTS)) if (KEEP[n]) mergeStatic(ROOTS[n], KEEP[n]);
for (const r of Object.values(ROOTS)) for (const [n, protect] of SUBMERGE) { const k = r.getObjectByName(n); if (k && !k.isMesh) mergeStatic(k, protect); }
reinforceBillboard(ROOTS.CityBillboard, paintLit);
// The city kit is merged as one group (its roots never move on their own).
// Project spots on the Data island are exhibits.js's (Animation & Gameplay own
// them, QA-24); the round 2 skyline is laid out so every ring clears its
// building by .5 or more.
if (ROOTS.CityHQ) decorateCityHQ(ROOTS.CityHQ);
if (ROOTS.CityHQ) {
  const city = new THREE.Group(); city.name = 'City';
  for (const n of Object.keys(ROOTS).filter(n => /^City/.test(n) && n !== 'CityDrone' && n !== 'CityLOD' && !/Lod$/.test(n))) {
    const root=ROOTS[n],p=DATA_CITY_ROOTS[n];
    // Real root transforms BEFORE batching: doors/screens/materials remain
    // attached, and original HQ, skybridge and resident perch are exact.
    if(DATA_HARBOUR&&n==='CityStreets')continue;
    if(DATA_HARBOUR&&p){root.position.x=p.to[0];root.position.z=p.to[1];root.scale.y*=p.sy;}
    city.add(root);
  }
  mergeStatic(city, KEEP.City); ROOTS.City = city;
  if(DATA_HARBOUR&&ROOTS.CityLOD){
    // The original far geometry is already low-poly and painted. Move each
    // physically attributed triangle as a rigid building part, retaining
    // its actual silhouette/UV/colour, omitting obsolete street clutter.
    ROOTS.CityLOD.traverse(o=>{if(!o.isMesh)return;const src=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone(),pos=src.attributes.position,attrs=Object.keys(src.attributes),arr=Object.fromEntries(attrs.map(k=>[k,[]]));
      const buildings=Object.values(DATA_CITY_ROOTS);
      for(let i=0;i<pos.count;i+=3){const x=(pos.getX(i)+pos.getX(i+1)+pos.getX(i+2))/3,y=(pos.getY(i)+pos.getY(i+1)+pos.getY(i+2))/3,z=(pos.getZ(i)+pos.getZ(i+1)+pos.getZ(i+2))/3;
        let pick=null,dist=Infinity;for(const p of buildings){const dx=Math.abs(x-p.from[0]),dz=Math.abs(z-p.from[1]);if(dx>p.half[0]+.12||dz>p.half[1]+.12)continue;const D=dx*dx+dz*dz;if(D<dist){dist=D;pick=p;}}
        const bridge=x> -1.35&&x<.27&&z>-1.55&&z< -1.05&&y>1.05&&y<1.55;if(bridge)pick={from:[0,0],to:[0,0],sy:1};
        if(!pick)continue;
        for(let j=i;j<i+3;j++)for(const k of attrs){const a=src.attributes[k],v=a.array.subarray(j*a.itemSize,(j+1)*a.itemSize);for(let l=0;l<v.length;l++){let value=v[l];if(k==='position'){if(l===0)value+=pick.to[0]-pick.from[0];if(l===1)value*=pick.sy;if(l===2)value+=pick.to[1]-pick.from[1];}arr[k].push(value);}}
      }
      const g=new THREE.BufferGeometry();for(const k of attrs){const a=src.attributes[k];g.setAttribute(k,new THREE.BufferAttribute(new a.array.constructor(arr[k]),a.itemSize,a.normalized));}g.computeVertexNormals();g.computeBoundingSphere();src.dispose();o.geometry=g;
    });
  }
}

// Wrap a prop group's children in a real THREE.LOD if a companion *Lod/*LOD root exists in the GLB.
// Preserves all userData handles (cutaway, colliders, screens, spinners) on the outer group.
function attachPropLod(g, lodName, dist = 16) {
  const src = ROOTS[lodName] || ROOTS[lodName.replace(/Lod$/, 'LOD')];
  if (!g || !src) return g;
  const near = new THREE.Group(); near.name = (g.name || 'Prop') + 'Near';
  for (const c of [...g.children]) near.add(c);
  const far = src.clone(true); far.name = lodName; far.visible = false;
  far.position.set(0, 0, 0); far.rotation.set(0, 0, 0);
  far.traverse(o => { if (o.isMesh) { o.userData.noCollide = true; o.castShadow = false; o.raycast = () => {}; } });
  const lod = new THREE.LOD(); lod.name = (g.name || 'Prop') + 'LOD'; lod.autoUpdate = true;
  lod.addLevel(near, 0); lod.addLevel(far, dist);
  g.add(lod);
  return g;
}

// ── Games island: the hollow great oak ──
// Island-local frame, origin = trunk centre (world.js puts the oak at (0, 0, -.2)).
// Colliders: greybox blockout of the trunk, walls and root flares (C&P twin r6, blender/charprops-twin/oak_footprint.mjs):
// the solid footprint in the owl band (ground +.10 to +.60), slots thinner than the owl closed, the doorway kept open,
// covered by circles. A proxy separate from the render mesh; re-run the script and walltest.mjs after any oak mesh change.
export const OAK_META = {"exhibits": [{"id": "owlpark", "at": [-0.562, -0.144], "face": -1.822, "screen": "HollowOakAlcove0Screen"}, {"id": "crow", "at": [-0.247, -0.525], "face": -2.702, "screen": "HollowOakAlcove1Screen"}, {"id": "patch", "at": [0.247, -0.525], "face": 2.702, "screen": "HollowOakAlcove2Screen"}, {"id": "lighthouse", "at": [0.562, -0.144], "face": 1.822, "screen": "HollowOakAlcove3Screen"}], "colliders": [[0.73, -0.91, 0.22], [-0.77, -0.83, 0.22], [-1.17, -0.13, 0.22], [1.17, -0.11, 0.22], [0.95, 0.45, 0.22], [0.71, 0.91, 0.22], [0.45, -1.01, 0.22], [0.87, -0.73, 0.22], [-0.69, 0.89, 0.22], [-0.89, -0.63, 0.22], [-1.05, -0.37, 0.22], [-1.23, 0.09, 0.22], [0.89, 0.67, 0.22], [-0.41, -1.03, 0.22], [1.05, -0.33, 0.22], [-1.13, 0.29, 0.22], [-1.03, 0.49, 0.22], [-0.87, 0.65, 0.22], [0.51, 1.01, 0.22], [0.23, -1.05, 0.22], [-0.49, 0.99, 0.22], [1.15, 0.11, 0.22], [-0.19, -1.09, 0.2], [0.67, 0.33, 0.2], [-0.63, -1.01, 0.18], [1.01, -0.55, 0.18], [0.65, -1.13, 0.16], [0.01, -1.09, 0.16], [0.87, -1.09, 0.16], [-0.87, -1.03, 0.16], [0.95, -0.95, 0.16], [-0.95, -0.17, 0.14], [-1.39, -0.09, 0.14], [0.81, 1.11, 0.14], [-0.99, -0.91, 0.12], [-0.53, -0.83, 0.12], [-0.97, -0.03, 0.12], [1.11, 0.61, 0.12], [-0.81, 1.09, 0.12], [-0.35, 1.17, 0.12], [0.35, 1.17, 0.12], [0.49, -0.79, 0.1], [0.95, -0.13, 0.1], [1.39, -0.09, 0.1], [1.17, 0.33, 0.1], [1.17, 0.47, 0.1], [0.93, 0.89, 0.1], [0.29, 0.97, 0.1], [0.91, 1.01, 0.1], [0.37, -1.23, 0.08], [0.47, -1.23, 0.08], [1.07, -0.83, 0.08], [-1.05, -0.79, 0.08], [1.09, -0.75, 0.08], [0.59, -0.73, 0.08], [0.85, -0.43, 0.08], [-1.27, -0.35, 0.08], [-1.37, -0.23, 0.08], [1.37, 0.01, 0.08], [0.95, 0.21, 0.08], [-0.91, 0.87, 0.08], [-0.27, 0.93, 0.08], [-0.89, 0.99, 0.08], [-0.27, 1.03, 0.08], [0.27, 1.07, 0.08], [-0.69, 1.13, 0.08], [0.67, 1.17, 0.08], [0.65, -0.67, 0.06], [-1.11, -0.61, 0.06], [0.83, -0.51, 0.06], [-0.83, -0.41, 0.06], [-0.83, -0.33, 0.06], [1.27, -0.31, 0.06], [-0.85, -0.27, 0.06], [1.37, -0.21, 0.06], [0.93, -0.03, 0.06], [-1.45, 0.05, 0.06], [-0.99, 0.09, 0.06], [0.71, 0.53, 0.06], [0.67, 0.69, 0.06], [-0.29, -1.27, 0.05], [0.25, -1.27, 0.05], [-0.39, -1.25, 0.05], [0.09, -1.23, 0.05], [-1.03, -1.05, 0.05], [-0.23, -0.89, 0.05], [0.29, -0.83, 0.05], [-0.39, -0.81, 0.05], [0.35, -0.81, 0.05], [-1.11, -0.69, 0.05], [-0.63, -0.65, 0.05], [-0.67, -0.61, 0.05], [0.83, -0.35, 0.05], [1.33, -0.27, 0.05], [0.85, -0.23, 0.05], [-1.45, 0.13, 0.05], [-0.95, 0.15, 0.05], [0.85, 0.23, 0.05], [-1.25, 0.51, 0.05], [-0.65, 0.67, 0.05], [0.47, 1.23, 0.05], [0.53, 1.23, 0.05], [0.73, 1.23, 0.05]], "cutaway": ["HollowOakWall00", "HollowOakWall01", "HollowOakWall02", "HollowOakWall03", "HollowOakWall04", "HollowOakWall05", "HollowOakWall06", "HollowOakWall07", "HollowOakWall08", "HollowOakWall09"], "door": {"at": [0, 1.447], "width": 0.6, "height": 0.88, "face": 3.141592653589793}, "canopySeat": {"y": 2.3, "r": 1.25}, "lights": {"lantern": [0.016, 0.91, -0.881], "doorLantern": [0.014, 0.83, 1.31], "lantern2": [-0.768, 0.86, 0.298]}};
export function hollowOak() {
  const g = prop('HollowOak'); if (!g) return null;
  const m = OAK_META, d = m.door.at;
  g.userData = {
    exhibits: m.exhibits.map(e => ({ id: e.id, at: e.at, face: e.face })),
    colliders: m.colliders,
    cutaway: m.cutaway.map(n => find(g, n)).filter(Boolean),
    screens: m.exhibits.map(e => ({ mesh: find(g, e.screen), kind: e.id })).filter(s => s.mesh),
    // For world.js's wall ring: centre, radius, door angle (atan2(x, z), as world.js lays the ring) and
    // half-width of the opening in radians.
    hollow: { x: 0, z: 0, r: 1.1, door: Math.atan2(d[0], d[1]), gap: (m.door.width / 2) / Math.hypot(d[0], d[1]) + .05 },
    door: m.door, canopySeat: m.canopySeat,
    lanterns: ['HollowOakLanternGlow', 'HollowOakDoorLanternGlow'].map(n => find(g, n)).filter(Boolean),
  };
  const bark = addOakBark(g, g.userData.cutaway);
  for (const relief of bark) paintLit(relief.material, .28);
  g.userData.cutaway.push(...bark);
  return attachPropLod(g, 'HollowOakLod', 18);
}

// ── Data island: the cyberpunk city kit ──
// Roots sit at their suggested spots in island-local units.
export const CITY_META = {"colliders": [[0.5, -1.35, 0.546], [-3.05, 0.5, 0.303], [2.95, -0.35, 0.458], [-2.55, -1.75, 0.356], [-0.6, -2.75, 0.284], [-1.45, -1.25, 0.372], [1.9, -2.5, 0.282], [-1.6, -2.6, 0.314], [2.75, -1.45, 0.306], [2.05, 1.9, 0.186], [-1.982, 2.208, 0.07], [-1.118, 1.892, 0.07], [-2.1, -0.95, 0.05], [2.0, -0.95, 0.05], [-2.1, 1.75, 0.05]], "screens": [{"mesh": "CityHQScreen", "kind": "fraud"}, {"mesh": "CityTowerAScreen", "kind": "sql"}, {"mesh": "CityTowerBScreen", "kind": "forecast"}, {"mesh": "CityBlock3Screen", "kind": "kpi"}, {"mesh": "CityBlock1Screen", "kind": "flow"}, {"mesh": "CityKioskScreen", "kind": "segments"}, {"mesh": "CityKioskScreenBack", "kind": "segments"}, {"mesh": "CityBillboardScreen", "kind": "kpi"}], "streams": ["CityHQStream"]};
export function cyberCity() {
  if (!ROOTS.City) return null;
  const g = ROOTS.City.clone(true);
  const m = CITY_META;
  g.userData = { colliders: DATA_HARBOUR?DATA_CITY_COLLIDERS:m.colliders,
    screens: m.screens.map(s => ({ mesh: find(g, s.mesh), kind: s.kind })).filter(s => s.mesh),
    streams: m.streams.map(n => find(g, n)).filter(Boolean) };
  // Far city (round 5, Performance): real THREE.LOD switching between full city (level 0) and
  // CityLOD (level 1, 2 draws) while the owl is off the data island, keeping phone walk views under
  // caps while keeping CityHQ, screens, colliders and map-from-data intact.
  if (ROOTS.CityLOD) {
    const nearGrp = new THREE.Group(); nearGrp.name = 'CityNear';
    for (const c of [...g.children]) nearGrp.add(c);
    const far = ROOTS.CityLOD.clone(true); far.name = 'CityFar'; far.visible = false;
    far.traverse(o => { if (o.isMesh) { o.userData.noCollide = true; o.castShadow = false; o.raycast = () => {}; } });
    const lod = new THREE.LOD(); lod.name = 'CityLOD'; lod.autoUpdate = true;
    lod.addLevel(nearGrp, 0); lod.addLevel(far, 14);
    let owl = null, r = 0, wasFar = false; const P = new THREE.Vector3(), C = new THREE.Vector3();
    lod.update = function (cam) {
      if (!owl) { let s = g; while (s.parent) s = s.parent; if (s !== g) owl = s.children.find(c => c.userData && c.userData.sculpted) || null; }
      if (!r) for (let q = g; q; q = q.parent) if (q.userData && q.userData.def) { r = q.userData.def.r || 0; break; }
      let isFar = false;
      if (owl && r) {
        owl.getWorldPosition(P); g.getWorldPosition(C); P.y = C.y = 0;
        isFar = P.distanceTo(C) > (dataEstuary?.nativeExpansion?17:r) + (wasFar ? .6 : 1);   // a little hysteresis at the rim
      } else if (cam) {
        g.getWorldPosition(C); isFar = cam.position.distanceTo(C) >= 14;
      }
      wasFar = isFar; nearGrp.visible = !isFar; far.visible = isFar; this._currentLevel = isFar ? 1 : 0;
    };
    g.add(lod);
  }
  return g;
}

import { addTinkerDeskJoinery } from './tinker-desk-detail.js';

// ── Tinker island: desk, monitor (Owl OS screen), ring pad ──
// Desk top about 1.0 x .5 at height .55; front faces +z.
export function tinkerDesk() {
  const g = prop('TinkerDesk'); if (!g) return null;
  g.userData = { desk: g, mon: find(g, 'TinkerDeskMonitor'), scr: find(g, 'TinkerDeskScreen'), tablet: find(g, 'TinkerDeskTabletScreen'),
    ringPad: find(g, 'TinkerDeskRingPad'), bulb: find(g, 'TinkerDeskLampBulb') };
  addTinkerDeskJoinery(g, paintLit);
  return g;
}
// Put a canvas texture (e.g. twilight.js osTex) on the monitor screen.
// glTF screens carry glTF UVs (v runs top to bottom), so a canvas texture on
// them must not be flipped the way three.js flips canvases by default; flipped,
// the charts and text read upside down/mirrored (QA-23). Each screen owns its
// texture, so this changes nothing elsewhere.
export function setScreen(mesh, tex) {
  if (!mesh) return;
  tex.flipY = false; tex.needsUpdate = true;
  const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  mat.userData.unlit = true;
  mesh.material = mat;
}
export function ringModel() {
  const g = prop('Ring'); if (!g) return null; g.userData.live = true;
  // A warm strip, so the glow doesn't fight the gold (Art Director, r1 review).
  const strip = find(g, 'RingStrip'); if (strip) { strip.material = strip.material.clone(); strip.material.color.set('#ffe2a3'); }   // lamp ramp (#ffcf7a was 13 dE off, round 4)
  return g;
}

// ── Career island, in path order ──
// Crisp bible-palette canvas graphics for the already-kept Career station screens and certificates
// (0 extra draw calls; lifts arrival-distance station storytelling without competing with the ZooGate globes).
const CAREER_TEX = new Map();
function careerCanvas(key, w, h, paint) {
  if (CAREER_TEX.has(key)) return CAREER_TEX.get(key);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); if (x) paint(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false;
  CAREER_TEX.set(key, t); return t;
}
// About-only cabinet joinery and rack face detailing. Geometry follows PosCorner's
// measured GLB parts in their original local frame; all handles stay within the
// existing countertop projection. A single painted mesh, no collision proxy.
function dressPosCabinet(P) {
  if (!P) return;
  const parts = [], rack = new THREE.Matrix4().compose(new THREE.Vector3(.36, 0, -.03),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -.174532925), new THREE.Vector3(1, 1, 1));
  const box = (x, y, z, w, h, d, hex, frame = null) => {
    const b = new THREE.BoxGeometry(w, h, d);
    b.translate(x, y, z); b.deleteAttribute('uv');
    const c = new THREE.Color(hex), n = b.attributes.normal, col = new Float32Array(n.count * 3);
    for (let i=0; i<n.count; i++) {
      const shade = n.getY(i) > .5 ? 1.12 : n.getY(i) < -.5 ? .76 : n.getZ(i) > .5 ? 1 : .86;
      col.set([c.r*shade, c.g*shade, c.b*shade], i*3);
    }
    b.setAttribute('color', new THREE.BufferAttribute(col, 3));
    if (frame) b.applyMatrix4(frame);
    parts.push(b);
  };
  // Raised walnut frame with darker inset doors and an understated kick rail.
  box(-.08,.023,.123,.454,.035,.009,'#50403c');
  box(-.08,.256,.126,.454,.028,.014,'#936a4b');
  box(-.08,.052,.126,.454,.019,.014,'#80593f');
  for (const x of [-.293,-.08,.133]) box(x,.154,.126,.022,.186,.014,'#936a4b');
  for (const x of [-.186,.026]) box(x,.154,.122,.184,.170,.003,'#68493d');
  // Brass pulls inset just beneath the countertop, not proud of its lip.
  for (const x of [-.113,-.047]) {
    for (const y of [.192,.224]) box(x,y,.132,.021,.009,.012,'#80623e');
    box(x,.208,.136,.011,.036,.007,'#c69c67');
  }
  // Rack-local face rails and vent bands; existing LED strips remain clear.
  for (const x of [-.115,.115]) box(x,.28,.123,.012,.49,.009,'#484852',rack);
  for (let i=0; i<4; i++) {
    const y=.10+i*.11;
    box(.045,y-.020,.129,.078,.011,.003,'#1f232d',rack);
    box(.045,y-.005,.129,.078,.006,.003,'#484e59',rack);
    box(.089,y+.015,.131,.010,.034,.006,'#77716f',rack);
  }
  const geo = mergeGeometries(parts); parts.forEach(b => b.dispose());
  const mat = new THREE.MeshStandardMaterial({ vertexColors:true, roughness:.78 });
  paintLit(mat, .28);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'AboutPosCabinetStatic'; mesh.userData.noCollide = true;
  mesh.receiveShadow = true; mesh.castShadow = false; P.add(mesh);
}
function paintCareerStations(E, P, B) {
  const BG = '#1d1424', SLATE = '#2c2844', CYAN = '#7fd6ef', DEEP = '#3a7a9a', AMBER = '#ffb347', CREAM = '#ffe2a3', SAGE = '#6fb39a';
  if (E && E.userData.screens) {
    const big = find(E, 'EsportsCornerScreen'), mon = find(E, 'EsportsCornerMonScreen');
    if (big) {
      const tex = careerCanvas('esportsBig', 256, 112, (x, w, h) => {
        x.fillStyle = BG; x.fillRect(0, 0, w, h);
        x.fillStyle = SLATE; x.fillRect(0, 0, w, 24);
        x.strokeStyle = CYAN; x.lineWidth = 2; x.strokeRect(2, 2, w - 4, h - 4);
        x.fillStyle = AMBER; x.font = '700 13px "Schibsted Grotesk", sans-serif'; x.fillText('EXCEL ESPORTS', 12, 17);
        x.fillStyle = CYAN; x.font = '600 10px "JetBrains Mono", monospace'; x.fillText('SCOUTING', w - 68, 16);
        // Tournament bracket on left
        x.strokeStyle = CYAN; x.lineWidth = 2;
        for (const [y0, y1] of [[36, 54], [72, 90]]) {
          x.beginPath(); x.moveTo(14, y0); x.lineTo(44, y0); x.lineTo(44, y1); x.lineTo(14, y1); x.stroke();
          x.beginPath(); x.moveTo(44, (y0 + y1) / 2); x.lineTo(74, (y0 + y1) / 2); x.stroke();
        }
        x.strokeStyle = CREAM; x.beginPath(); x.moveTo(74, 45); x.lineTo(74, 81); x.moveTo(74, 63); x.lineTo(106, 63); x.stroke();
        x.fillStyle = AMBER; x.fillRect(108, 56, 20, 14);
        // Scouting bars on right
        const bars = [.42, .65, .82, .96, .74];
        bars.forEach((v, i) => {
          const bx = 148 + i * 19, bh = v * 62;
          x.fillStyle = i === 3 ? AMBER : i % 2 ? CYAN : SAGE;
          x.fillRect(bx, h - 14 - bh, 13, bh);
        });
      });
      setScreen(big, tex); big.material.color.setScalar(.86);
    }
    if (mon) {
      const tex = careerCanvas('esportsMon', 128, 68, (x, w, h) => {
        x.fillStyle = BG; x.fillRect(0, 0, w, h);
        x.fillStyle = DEEP; x.fillRect(4, 4, w - 8, 12);
        x.strokeStyle = 'rgba(127,214,239,.35)'; x.lineWidth = 1;
        for (let r = 0; r < 4; r++) {
          const y = 20 + r * 11;
          x.fillStyle = r === 1 ? 'rgba(111,179,154,.35)' : 'rgba(44,40,68,.7)';
          x.fillRect(4, y, w - 8, 9);
          x.fillStyle = r === 0 ? CREAM : CYAN; x.fillRect(8, y + 3, 28 + (r * 17) % 24, 3);
          x.fillStyle = r === 1 ? AMBER : SAGE; x.fillRect(w - 36, y + 3, 24, 3);
        }
      });
      setScreen(mon, tex); mon.material.color.setScalar(.82);
    }
  }
  if (P && P.userData.screen) {
    const scr = P.userData.screen;
    const tex = careerCanvas('posScr', 192, 128, (x, w, h) => {
      x.fillStyle = BG; x.fillRect(0, 0, w, h);
      x.fillStyle = DEEP; x.fillRect(0, 0, w, 24);
      x.fillStyle = CREAM; x.font = '700 12px "Schibsted Grotesk", sans-serif'; x.fillText('POS · GALAXY 8', 10, 16);
      // 3x2 POS touch tiles on left
      const cols = [CYAN, SAGE, AMBER, SAGE, CYAN, DEEP];
      for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
        x.fillStyle = cols[r * 3 + c];
        x.fillRect(10 + c * 36, 34 + r * 36, 30, 28);
        x.fillStyle = BG; x.fillRect(14 + c * 36, 46 + r * 36, 18, 4);
      }
      // Receipt column on right
      x.fillStyle = SLATE; x.fillRect(124, 34, 58, 82);
      for (let i = 0; i < 4; i++) { x.fillStyle = CREAM; x.fillRect(130, 42 + i * 11, 34, 3); x.fillStyle = CYAN; x.fillRect(168, 42 + i * 11, 8, 3); }
      x.fillStyle = SAGE; x.fillRect(130, 92, 46, 18);
      x.fillStyle = BG; x.font = '700 10px "Schibsted Grotesk", sans-serif'; x.fillText('PAID', 141, 105);
    });
    setScreen(scr, tex); scr.material.color.setScalar(.86);
  }
  if (B && B.userData.certs) {
    const specs = [
      ['PL-300', 'POWER BI', AMBER],
      ['SQL', 'LEARNSQL', CYAN],
      ['FABRIC', 'DATA ENG', SAGE],
    ];
    B.userData.certs.forEach((mesh, i) => {
      const [code, sub, accent] = specs[i] || specs[0];
      const tex = careerCanvas('cred' + i, 128, 170, (x, w, h) => {
        x.fillStyle = '#efe4cc'; x.fillRect(0, 0, w, h);
        x.strokeStyle = '#3d3858'; x.lineWidth = 6; x.strokeRect(7, 7, w - 14, h - 14);
        x.strokeStyle = accent; x.lineWidth = 2; x.strokeRect(13, 13, w - 26, h - 26);
        x.fillStyle = '#2c2844'; x.textAlign = 'center';
        x.font = '700 22px "Schibsted Grotesk", sans-serif'; x.fillText(code, w / 2, 54);
        x.fillStyle = '#5a4238'; x.font = '600 12px "Schibsted Grotesk", sans-serif'; x.fillText(sub, w / 2, 74);
        x.fillStyle = '#7a6058'; for (let r = 0; r < 3; r++) x.fillRect(26, 90 + r * 11, w - 52, 3);
        // Credential seal
        x.fillStyle = accent; x.beginPath(); x.arc(w / 2, 138, 14, 0, Math.PI * 2); x.fill();
        x.strokeStyle = '#2c2844'; x.lineWidth = 2; x.stroke();
      });
      mesh.material = new THREE.MeshStandardMaterial({ map: tex, roughness: .85, metalness: 0, emissive: '#ffe2a3', emissiveMap: tex, emissiveIntensity: .22 });
    });
  }
}

// Career material vocabulary (Studio v3 r1, Cell A; Wren: "unify gate, cabinet and planting with a single
// material vocabulary"). The career stations came from separate passes (pale grey stone, navy steel, teal
// postbox, orange roof), so each painted vertex is regraded onto four shared ramps from the swatch set:
// violet slate stone, walnut timber, aged brass and terracotta tile. Each vertex keeps its own light (its
// luminance picks the place on the ramp, so baked occlusion and top light survive). Screens, glows, LEDs,
// certificates and the flag are separate meshes or unlit materials and are left alone. No draw calls added.
const VOCAB = (() => { const R = hs => hs.map(h => new THREE.Color(h));
  return { stone: R(['#2c2844', '#3d3858', '#5a5478', '#7c7598', '#b8b2c9']), wood: R(['#2e2228', '#5a4238', '#8a6a58']), brass: R(['#5a4238', '#c79a5e', '#ffe2a3']), tile: R(['#5e2a24', '#b4532e', '#e0884e']) }; })();
function careerVocabulary(meshes) {
  const hsl = {}, cc = new THREE.Color(), lum = c => .2126 * c.r + .7152 * c.g + .0722 * c.b;
  const ramp = (stops, t) => { t = THREE.MathUtils.clamp(t, 0, 1) * (stops.length - 1); const i = Math.min(stops.length - 2, Math.floor(t)); return cc.copy(stops[i]).lerp(stops[i + 1], t - i); };
  const lums = {}; for (const k of Object.keys(VOCAB)) lums[k] = VOCAB[k].map(lum);
  const place = (k, L) => { const ls = lums[k], lo = ls[0], hi = ls[ls.length - 1]; return (L - lo) / Math.max(1e-4, hi - lo); };
  for (const m of meshes) {
    const mat = m.material; if (!mat || mat.isMeshBasicMaterial || !mat.vertexColors || mat.transparent) continue;
    const col = m.geometry.attributes.color; if (!col) continue;
    // The painted colour is vertex colour x material colour: bake both into the vertex and set the material to white
    // (a clone that keeps the painted self-light), so the regrade sees the colour the viewer sees.
    const mc = mat.color ? mat.color.clone() : new THREE.Color(1, 1, 1);
    if (!m.userData.vocabCloned) { m.geometry = m.geometry.clone(); const cl = mat.clone(); cl.onBeforeCompile = mat.onBeforeCompile; if (mat.customProgramCacheKey) cl.customProgramCacheKey = mat.customProgramCacheKey; cl.color.setRGB(1, 1, 1); m.material = cl; m.userData.vocabCloned = true; }
    const a = m.geometry.attributes.color, src = new THREE.Color();
    for (let i = 0; i < a.count; i++) {
      src.setRGB(a.getX(i) * mc.r, a.getY(i) * mc.g, a.getZ(i) * mc.b); cc.copy(src); cc.getHSL(hsl, THREE.SRGBColorSpace); const L = lum(cc), H = hsl.h * 360;
      if (hsl.l > .82 && hsl.s < .5) { a.setXYZ(i, src.r, src.g, src.b); continue; } // near-white paint (signs, lettering) keeps its read
      let k;
      if (hsl.s < .22) k = 'stone';                                // greys, pale piers, steel
      else if (H >= 32 && H < 58 && hsl.l > .42) k = 'brass';      // gold and brass trims
      else if ((H < 24 || H >= 340) && hsl.s > .45) k = 'tile';     // roofs, red-orange paint
      else if (H < 58 || H >= 300) k = 'wood';                     // browns, purples-browns
      else k = 'stone';                                            // teal, navy, green paint joins the slate
      if (k === 'tile') { a.setXYZ(i, src.r, src.g, src.b); continue; } // terracotta roofs are already the shared accent
      const c = ramp(VOCAB[k], place(k, L));
      a.setXYZ(i, c.r, c.g, c.b);
    }
    a.needsUpdate = true;
  }
}
export function esportsCorner() { const g = prop('EsportsCorner'); if (g) g.userData = { screens: ['EsportsCornerScreen', 'EsportsCornerMonScreen'].map(n => find(g, n)).filter(Boolean) }; return g; }
// Zoo entrance ironwork, authored within the GLB's local gate frame. Pillars
// at x=±.5, caps y=.845, arch trim apex .9375, globes y=.925. Brackets
// occupy only the upper shoulders; the original turnstiles and lanes remain
// untouched. Plinth band stays inside the original ±.10 footprint.
function zooGateCraftwork(g) {
  const parts = [], brass = '#c99a60', iron = '#57434b', gilt = '#e0b474';
  const finish = (geo, color) => {
    if (geo.index) { const old = geo; geo = old.toNonIndexed(); old.dispose(); }
    geo.deleteAttribute('uv');
    const c = new THREE.Color(color), rgb = new Float32Array(geo.attributes.position.count * 3);
    for (let i = 0; i < rgb.length; i += 3) { rgb[i] = c.r; rgb[i+1] = c.g; rgb[i+2] = c.b; }
    geo.setAttribute('color', new THREE.BufferAttribute(rgb, 3)); parts.push(geo);
  };
  const plate = (vertices, depth, z, color) => {
    const sh = new THREE.Shape(vertices.map(p => new THREE.Vector2(p[0], p[1])));
    sh.closePath();
    finish(new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, z - depth / 2), color);
  };
  // Continuous mitered, rectangular-section bent straps, not disconnected
  // cylinders: the light catches their plane and the underside stays open.
  const strap = (points, width, depth, z, color) => {
    const a = [], b = [];
    for (let i = 0; i < points.length; i++) {
      const p = new THREE.Vector2(...points[i]);
      const lo = new THREE.Vector2(...points[Math.max(0,i-1)]), hi = new THREE.Vector2(...points[Math.min(points.length-1,i+1)]);
      const d0 = p.clone().sub(lo), d1 = hi.clone().sub(p);
      if (!d0.lengthSq()) d0.copy(d1); if (!d1.lengthSq()) d1.copy(d0);
      d0.normalize(); d1.normalize();
      const n0 = new THREE.Vector2(-d0.y,d0.x), n1 = new THREE.Vector2(-d1.y,d1.x);
      const n = n0.clone().add(n1).normalize().multiplyScalar(width / (2 * Math.max(.5, n0.dot(n0.clone().add(n1).normalize()))));
      a.push(p.clone().add(n).toArray()); b.push(p.clone().sub(n).toArray());
    }
    plate(a.concat(b.reverse()), depth, z, color);
  };
  for (const side of [-1, 1]) {
    const mirror = ps => ps.map(([x,y]) => [side*x,y]);
    // A sweeping shoulder brace plus stepped brass collar on each stone pier.
    strap(mirror([[.447,.565],[.415,.655],[.365,.713],[.278,.769],[.185,.792]]), .042, .047, .009, iron);
    strap(mirror([[.446,.593],[.408,.665],[.351,.723],[.270,.770]]), .014, .020, .037, brass);
    finish(new THREE.BoxGeometry(.184,.027,.184).translate(side*.5,.093,0), iron);
    finish(new THREE.BoxGeometry(.176,.018,.176).translate(side*.5,.119,0), brass);
    finish(new THREE.BoxGeometry(.152,.022,.152).translate(side*.5,.795,0), brass);
  }
  // Crown: an open arch carrying a little stylised live-oak emblem, in the
  // same aged brass as the lantern world. Clear of the existing ZOO sign.
  strap([[-.215,.889],[-.163,.984],[-.085,1.047],[0,1.074],[.085,1.047],[.163,.984],[.215,.889]], .030,.040,0,brass);
  plate([[-.014,.935],[-.017,.975],[-.046,1.00],[-.084,.993],[-.116,1.018],[-.095,1.039],[-.053,1.042],[-.025,1.032],[0,1.062],[.025,1.032],[.053,1.042],[.095,1.039],[.116,1.018],[.084,.993],[.046,1.00],[.017,.975],[.014,.935]],.028,.015,gilt);
  const geo = mergeGeometries(parts); for (const p of parts) p.dispose();
  if (!geo) return;
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .74, metalness: .15 }));
  mesh.name = 'ZooGateCraftwork'; mesh.userData.noCollide = true; mesh.receiveShadow = true;
  g.add(mesh);
}
export function zooGate() {
  const g = prop('ZooGate');
  if (g) {
    g.userData = { spinners: ['ZooGateSpinner0', 'ZooGateSpinner1'].map(n => find(g, n)).filter(Boolean) };
    g.userData.spinners.forEach(s => { s.userData.live = true; });
    zooGateCraftwork(g);
  }
  return g;
}
export function posCorner() { const g = prop('PosCorner'); if (g) g.userData = { leds: [0, 1, 2, 3].map(i => find(g, 'PosCornerLed' + i)).filter(Boolean), screen: find(g, 'PosCornerScreen') }; return g; }
export function credBoard() { const g = prop('CredBoard'); if (g) g.userData = { certs: [0, 1, 2].map(i => find(g, 'CredBoardCert' + i)).filter(Boolean) }; return g; }
export function postbox() { const g = prop('Postbox'); if (g) { g.userData = { flag: find(g, 'PostboxFlag') }; if (g.userData.flag) g.userData.flag.userData.live = true; } return g; }

// ── Kit ──
export function lantern() { const g = prop('Lantern'); if (g) { const lamp = find(g, 'LanternLamp'); g.userData = { lantern: true, lamp, glass: find(g, 'LanternGlass'), live: true }; } return g; }
// Stream receiver (Art Director review 27): where a hub data stream lands at an
// island's rim. Stone plinth, upright brass ring, a soft orb in the island's
// accent colour. Origin on the ground; the ring faces local +z (the island
// side); userData.port is the ring's centre, where the stream should end.
const ACCENT = { data: '#7fd6ef', ai: '#7fd6ef', workshop: '#ffb347', oak: '#ffb347', about: '#ffc58a' };
export function streamReceiver(isle = 'data') {
  const g = prop('StreamReceiver'); if (!g) return null;
  const c = new THREE.Color(ACCENT[isle] || isle);
  // Glow and inner orb share one material and one draw (round 3 Performance).
  const gl = find(g, 'StreamReceiverGlow'), inr = find(g, 'StreamReceiverInner');
  if (gl) { gl.material = gl.material.clone(); gl.material.color.copy(c).multiplyScalar(.9); }
  if (gl && inr) { g.updateMatrixWorld(true); const geo = inr.geometry.clone().applyMatrix4(new THREE.Matrix4().copy(gl.matrixWorld).invert().multiply(inr.matrixWorld));
    const a = gl.geometry.clone(); for (const k of Object.keys(a.attributes)) if (!geo.attributes[k]) a.deleteAttribute(k); for (const k of Object.keys(geo.attributes)) if (!a.attributes[k]) geo.deleteAttribute(k);
    const mg = mergeGeometries(a.index && geo.index ? [a, geo] : [a.index ? a.toNonIndexed() : a, geo.index ? geo.toNonIndexed() : geo]); if (mg) { gl.geometry = mg; inr.parent.remove(inr); } }
  const port = find(g, 'StreamReceiverPort'); g.userData = { port, orb: find(g, 'StreamReceiverGlow'), accent: c, colliders: [[0, 0, .15]] };
  return g;
}
export function signpost() { const g = prop('Signpost'); if (g) g.userData = { boards: [0, 1].map(i => find(g, 'SignpostBoard' + i)).filter(Boolean) }; return g; }
export function entryFrame() { const g = prop('EntryFrame'); if (g) g.userData = { glow: find(g, 'EntryFrameGlow'), panel: find(g, 'EntryFramePanel') }; return g; }

// ── Critters (wings flap with rotation.z, like the code-built ones) ──
const winged = (name, l, r) => { const g = prop(name); if (g) g.userData.wings = [find(g, l), find(g, r)]; return g; };
// City courier drone (critters.glb CityDrone): flies an ellipse round the
// plaza, centre (0, .25), rx 1.2, rz .8, at y .95 with a small bob, about 14 s
// a lap, facing along its path with a slight bank; the rotor spins.
// tickProps(t) moves it; world.js calls it once a frame (needs.md).
const DRONES = [];
export function drone() {
  const g = prop('CityDrone'); if (!g) return null;
  g.name = 'CityDrone'; g.userData = { rotor: find(g, 'CityDroneRotor'), live: true, noCollide: true, flight: { cx: 0, cz: .25, rx: 1.2, rz: .8, y: .95, lap: 14 } };
  g.traverse(o => { if (o.isMesh) o.castShadow = false; });
  return g;
}
const AI_ANIM = { orb: null, ringA: null, ringB: null, beacon: null, holo: null, swarmUntil: 0, swarmDrones: [] };
let rokuCycle = null;
export function triggerAiSwarm(now = 0, reduced = false) { AI_ANIM.swarmUntil = now + RELAY_DURATION;AI_ANIM.relayStart=now; AI_ANIM.relay?.run(now,reduced); }
export function wakeSignalLoom(t,reduced=false) { if(!reduced)AI_ANIM.wakeAt=t; }
export function cycleRokuChannel() { return rokuCycle ? rokuCycle() : null; }
export function tickProps(t, reduced = false) {
  AI_ANIM.relay?.update(t,reduced);
  const relayAge=t-(AI_ANIM.relayStart??-100);
  const stationEnergy=i=>{
    if(relayAge<0||relayAge>=RELAY_DURATION)return 0;
    if(reduced)return .30;
    const elapsed=relayAge-RELAY_LEAD-i*RELAY_STEP-RELAY_TRAVEL;
    return elapsed<0?0:.19+.72*Math.exp(-elapsed*3.6);
  };
  for(const [i,scr,base] of AI_ANIM.relayScreens||[])scr.material.color.setScalar(base+stationEnergy(i)*.62);

  const wakeAge=t-(AI_ANIM.wakeAt??-100),waking=!reduced&&wakeAge>=0&&wakeAge<1.55,wakeP=waking?wakeAge/1.55:1;
  if(AI_ANIM.wake){const w=AI_ANIM.wake;w.visible=waking;w.scale.setScalar(.34+.30*(1-Math.pow(1-wakeP,2)));w.material.opacity=waking?.52*Math.sin(wakeP*Math.PI):0;}
  if(AI_ANIM.lens){
    const active=t<AI_ANIM.swarmUntil, energy=waking?Math.sin(wakeP*Math.PI):0;
    AI_ANIM.lens.material.emissiveIntensity=active?.90:.38+.38*energy;
    AI_ANIM.lens.position.y=.74+.035*energy;AI_ANIM.orbit.position.y=AI_ANIM.lens.position.y;
    if(!reduced){AI_ANIM.lens.rotation.y=t*.25;AI_ANIM.orbit.rotation.z=.35+Math.sin(t*.55)*.18+.3*energy;}
    else{AI_ANIM.lens.rotation.y=0;AI_ANIM.orbit.rotation.z=.35;}
  }
  const boost = t < AI_ANIM.swarmUntil ? Math.min(1, (AI_ANIM.swarmUntil - t) / 1.2) : 0;
  for (const d of DRONES) {
    const f = d.userData.flight, isAi = d.name === 'AiAgentDrone';
    const spd = isAi ? 1 + boost * 1.45 : 1;
    const a = t * Math.PI * 2 / f.lap * spd + (f.phase || 0);
    const radK = isAi ? 1 + boost * .32 : 1;
    d.position.set(f.cx + Math.cos(a) * f.rx * radK, f.y + Math.sin(t * 1.7 + (f.phase || 0)) * .04 + (isAi ? boost * .22 : 0), f.cz + Math.sin(a) * f.rz * radK);
    const dx = -Math.sin(a) * f.rx, dz = Math.cos(a) * f.rz;   // tangent
    d.rotation.set(0, Math.atan2(dx, dz), -.15 - (isAi ? boost * .18 : 0));
    if (d.userData.rotor) d.userData.rotor.rotation.y = t * (25 + (isAi ? boost * 20 : 0));
  }
  // Extra swarm scout drones fan out over AI stations only while swarm toy is active (zero steady-state draw calls!)
  for (let i = 0; i < AI_ANIM.swarmDrones.length; i++) {
    const sd = AI_ANIM.swarmDrones[i];
    sd.visible = boost > .02;
    if (!sd.visible) continue;
    const a = t * 1.65 + i * 2.094, rx = 1.28 * boost, rz = .98 * boost;
    sd.position.set(Math.cos(a) * rx, .95 + Math.sin(t * 3.2 + i) * .12 + (1 - boost) * .3, -.15 + Math.sin(a) * rz);
    sd.rotation.set(0, Math.atan2(-Math.sin(a) * rx, Math.cos(a) * rz), -.22);
    if (sd.userData.rotor) sd.userData.rotor.rotation.y = t * 42;
  }
  if (AI_ANIM.orb) {
    const s = 1 + boost * 1.8;
    AI_ANIM.orb.position.y = 1.02 + Math.sin(t * 1.6) * .045;
    AI_ANIM.orb.rotation.y = t * .7 * s;
    AI_ANIM.orb.scale.setScalar(1 + boost * .16);
  }
  if (AI_ANIM.ringA) { AI_ANIM.ringA.rotation.y = t * .95 * (1 + boost * 2.2); AI_ANIM.ringA.rotation.z = Math.sin(t * .7) * .25; }
  if (AI_ANIM.ringB) { AI_ANIM.ringB.rotation.y = -t * .68 * (1 + boost * 2.0); AI_ANIM.ringB.rotation.x = -.58 + Math.cos(t * .6) * .22; }
  if (AI_ANIM.beacon) {
    const p = .86 + (reduced?0:Math.sin(t * 2.2) * .14) + stationEnergy(2) * .45;
    AI_ANIM.beacon.scale.set(p, 1, p);
  }
  // Research hub table: the little five-island plan turns slowly; a swarm lifts and spins it (restrained, no new lights).
  if (AI_ANIM.holo) {
    const h = AI_ANIM.holo;
    h.rotation.y = t * .22 * (1 + boost * 2.4);
    h.position.y = h.userData.y0 + Math.sin(t * 1.3) * .006 + boost * .03;
    h.scale.setScalar(h.userData.s0 * (1 + boost * .12));
    h.material.opacity = .72 + boost * .2;
  }
}
// AI research hub (Cell A, Studio v3 r1, Wren lift 1): a carved slate planning table on the dais centre, brass-collared,
// with a small hovering plan of the five islands and their bridges. Two draw calls (table, plan), 1.1k triangles.
// The group ships its own collider (r .2) and is the swarm toy, so a tap on the hub sends the agent swarm.
function aiResearchHub() {
  const g = new THREE.Group(); g.name = 'AiResearchHub';
  const parts = [], cc = new THREE.Color();
  const piece = (geo, hex, y, dark = 0) => { geo.translate(0, y, 0); const p = geo.attributes.position, c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { cc.set(hex); if (dark) cc.multiplyScalar(1 - dark * (1 - THREE.MathUtils.clamp((p.getY(i) - y + .03) / .06, 0, 1))); cc.toArray(c, i * 3); }
    geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); for (const k of Object.keys(geo.attributes)) if (!/^(position|normal|color)$/.test(k)) geo.deleteAttribute(k); parts.push(geo.index ? geo.toNonIndexed() : geo); };
  piece(new THREE.CylinderGeometry(.15, .2, .05, 8), '#3d3858', .025, .45);          // foot, darker where it meets the dais (contact)
  piece(new THREE.CylinderGeometry(.085, .11, .19, 8), '#2c2844', .145);              // column
  piece(new THREE.CylinderGeometry(.125, .125, .022, 8), '#c79a5e', .245);            // brass collar
  piece(new THREE.CylinderGeometry(.24, .17, .06, 8), '#5a5478', .286);               // table bowl
  piece(new THREE.CylinderGeometry(.262, .25, .018, 8), '#c79a5e', .323);             // brass rim
  piece(new THREE.CylinderGeometry(.235, .235, .006, 8), '#2c2844', .332);            // dark glass top
  const tg = mergeGeometries(parts); parts.forEach(p => p.dispose()); tg.computeVertexNormals();
  const tm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .78, metalness: .12, flatShading: true });
  paintLit(tm, .22);
  const table = new THREE.Mesh(tg, tm); table.name = 'AiResearchTable'; table.castShadow = true; table.receiveShadow = true; g.add(table);
  // The plan: five tiny islands in the map's ring, joined by four bridges, AI marked in lantern amber.
  const isl = [[0, .12, .044, '#ffb347'], [-.115, .035, .04, '#7fd6ef'], [-.07, -.1, .036, '#7fd6ef'], [.075, -.1, .038, '#7fd6ef'], [.118, .03, .04, '#7fd6ef']], hp = [];
  for (const [x, z, r, hex] of isl) { const d = new THREE.CylinderGeometry(r, r * .55, .014, 7); d.translate(x, 0, z);
    const p = d.attributes.position, c = new Float32Array(p.count * 3); cc.set(hex); for (let i = 0; i < p.count; i++) cc.toArray(c, i * 3); d.setAttribute('color', new THREE.BufferAttribute(c, 3));
    for (const k of Object.keys(d.attributes)) if (!/^(position|normal|color)$/.test(k)) d.deleteAttribute(k); hp.push(d.toNonIndexed()); }
  for (let i = 0; i < isl.length; i++) { const a = isl[i], b = isl[(i + 1) % isl.length]; if (i === isl.length - 1) break;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), br = new THREE.BoxGeometry(.006, .004, len); br.rotateY(Math.atan2(b[0] - a[0], b[1] - a[1])); br.translate((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2);
    const p = br.attributes.position, c = new Float32Array(p.count * 3); cc.set('#c9f4ff'); for (let k = 0; k < p.count; k++) cc.toArray(c, k * 3); br.setAttribute('color', new THREE.BufferAttribute(c, 3));
    for (const k of Object.keys(br.attributes)) if (!/^(position|normal|color)$/.test(k)) br.deleteAttribute(k); hp.push(br.toNonIndexed()); }
  const hg = mergeGeometries(hp); hp.forEach(p => p.dispose());
  // Unlit, kept well under the bloom threshold (no pure white), semi-transparent so it reads as a projection.
  const hm = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .72, depthWrite: false, color: new THREE.Color(.8, .8, .8) });
  const holo = new THREE.Mesh(hg, hm); holo.name = 'AiResearchPlan'; holo.position.y = .40; holo.userData.y0 = .40; holo.userData.s0 = 1.4; holo.scale.setScalar(1.4); holo.castShadow = false; holo.renderOrder = 2; g.add(holo);
  AI_ANIM.holo = holo;
  g.userData.colliders = [[0, 0, .2]];
  g.userData.toy = 'swarm';
  return g;
}
// Crow: a blue-violet sheen on the black feathers so it reads glossy, not as a
// flat cutout (Art Director, round 4 note): a soft rim light plus a lower roughness.
const crowMats = new Map();
function crowSheen(m) {
  let c = crowMats.get(m); if (c) return c;
  c = m.clone(); c.roughness = Math.min(c.roughness ?? .7, .48);
  c.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n#ifdef USE_COLOR\ntotalEmissiveRadiance += vColor.rgb * 0.28;\n#endif\nfloat crowFr = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 2.6);\ntotalEmissiveRadiance += vec3(0.28, 0.32, 0.48) * crowFr * 0.32;'); };
  c.customProgramCacheKey = () => 'cpCrow'; crowMats.set(m, c); return c;
}
export const crow = () => { const g = ROOTS.Crow ? buildCrow() : null; if (g) g.traverse(o => { if (o.isMesh && o.material && !o.material.isMeshBasicMaterial) o.material = crowSheen(o.material); }); return g; };
export const goose = () => { const g = winged('Goose', 'GooseWingL', 'GooseWingR'); if (g) g.traverse(o => { if (o.isMesh) o.castShadow = false; }); return g; };
// The cat walks, so the static collider scan skips it (userData.live). It ships its own collision proxy instead:
// a capsule (two circles, cat-local x/z/r) separate from the render mesh, sized to the body's footprint
// (render bounds x -.17 to .14, z -.14 to .16). world.js reads userData.proxy for live props each frame (needs.md, C&P twin r6).
export const CAT_PROXY = [[-.05, .01, .15], [.05, .01, .15]];
export function cat() { const g = prop('Cat'); if (g) g.userData = { tail: find(g, 'CatTail'), live: true, proxy: CAT_PROXY }; return g; }

// ── Swap the code-built pieces of an island for these models ──
// world.js calls dressProps(id, g) at the end of dress(def), where g is the
// island's dress group. It keeps every handle world.js and anim.js read
// (userData.ws fields, oak.userData.arcade/egg, gate spinners, pb.flag,
// screens), so nothing else has to change; with no models it does nothing.
// Career stations from the doorway list. Each id's ring is on the path; the
// station sits behind it on the path's inner side (toward the home tree),
// turned to face the path. The path counts as laid once an
// 'itpos' ring exists; until then the round 2 spots below hold. 'credentials'
// falls back to the résumé ring.
const LEGACY = { esports: { x: -1.3, z: -.1, ry: .35 }, zootampa: { x: 1.2, z: -.2, ry: -.3 }, itpos: { x: 1.9, z: .35, ry: -.6 },
  credentials: { x: -.25, z: .3, ry: .15 }, contact: { x: .8, z: 1.05, ry: -.4 } };
const CAREER = ['esports', 'zootampa', 'itpos', 'credentials', 'contact'], EDGE = 2.4 * .86, TREE0 = new THREE.Vector2(-1.36, -1.36), LAND = new THREE.Vector2(.35, .35), EAST = new THREE.Vector2(2.0, -.6); // world.js homeTree spot; the owl lands on the perch stump; the east rim faces the data hub
// Per station: how far behind its ring (off), slide along the path (slide),
// scale (s), and the model's own centre in local x (cx; the zoo gate's booth
// end makes it lopsided). Tuned so neighbours keep at least .15 clear and the
// IT desk stands beside the zoo gate, not in front of it (Director 04:50 UTC).
const STN = { esports: { off: .6, s: .65, cx: 0, hw: .57 }, zootampa: { off: .65, s: .55, cx: -.255, hw: .86 },
  itpos: { off: .55, s: .72, cx: .09, hw: .42 }, credentials: { off: .5, s: .8, cx: 0, hw: .42 }, contact: { off: .45, s: 1, cx: 0, hw: .12 } };
const GAP = .3;   // lawn kept between neighbouring stations (review 22: 1.5 owl-widths or more)
// What blocks the owl, in each model's local units (x, z, r): only the solid
// parts, so the open stage and the turnstile lanes stay walkable.
const STN_COLLIDE = {
  esports: [[-.35, -.42, .14], [0, -.42, .14], [.35, -.42, .14], [-.13, -.15, .13], [.25, .2, .1]],
  zootampa: [[-.87, .05, .2], [.52, 0, .09]],   // booth and end post; the owl walks through the turnstiles (they spin)
  itpos: [[-.2, 0, .16], [.12, 0, .16], [.4, 0, .12]], credentials: [[-.3, 0, .1], [0, 0, .1], [.3, 0, .1]], contact: [[0, .04, .12]] };
export function careerStations(list = EXHIBITS, tree = null) {
  const TREE = tree || TREE0;   // the home tree's spot (Environments may move it)
  const ring = {}; for (const e of list) if (e.isle === 'about') ring[e.id] = new THREE.Vector2(e.at[0], e.at[1]);
  if (!ring.itpos) return { ...LEGACY };   // path not laid yet: round 2 spots
  if (!ring.credentials && ring.resume) ring.credentials = ring.resume.clone();
  // Each station tries spots round its ring (either side of the path, a few
  // depths and slides) and keeps the first-best that: stays on the lawn inside
  // the rim and off the home tree, keeps every ring clear, leaves .3 of lawn to
  // the stations already placed, and never stands on a straight walk the owl
  // takes (landing spot to every ring, and ring to ring along the path both
  // ways). It then turns to face its own ring. (Review 22 clock face; A&G
  // 05:05: the owl stopped short of esports.)
  const ids = CAREER.filter(k => ring[k]), out = {}, placedCols = [], P2 = (x, z) => new THREE.Vector2(x, z);
  // The lawn's edge grows with the island (round 4 L1: larger islands): at least
  // the old .86 r, and always .75 past the farthest career ring.
  const EDGE_ = Math.max(EDGE, ...ids.map(k => ring[k].length() + .75));
  const rings = Object.values(ring), walks = [];
  for (const k of ids) walks.push([LAND, ring[k]], [EAST, ring[k]]);
  for (let i = 0; i + 1 < ids.length; i++) walks.push([ring[ids[i]], ring[ids[i + 1]]]);
  const dSeg = (p, a, b) => { const ab = b.clone().sub(a), u = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / Math.max(ab.lengthSq(), 1e-9))); return p.distanceTo(a.clone().addScaledVector(ab, u)); };
  const cols = (k, q, ry, sc) => STN_COLLIDE[k].map(([x, z, r]) => {
    const lx = (x - STN[k].cx) * sc, lz = z * sc;   // about the model's own centre
    return [q.x + lx * Math.cos(ry) + lz * Math.sin(ry), q.y - lx * Math.sin(ry) + lz * Math.cos(ry), r * sc];
  });
  ids.forEach((k, i) => {
    const p = ring[k], c = STN[k];
    // Review 25 / A&G 10:05: the station stands on the far side of its ring from
    // the landing (ring between the owl's arrival and the station) and faces the
    // landing. It may swing a little round the ring, or stand deeper, to stay
    // .5 clear of the trunk, keep the lawn gap to its neighbours and stay inside the rim.
    const n0 = p.clone().sub(LAND); if (n0.lengthSq() < 1e-6) n0.set(0, -1); n0.normalize();
    let best = null;
    for (const off of [.55, .45, .65, .75, .85, .95]) for (const sw of [0, .12, -.12, .25, -.25, .38, -.38, .5, -.5, .65, -.65]) {
      const n = n0.clone().rotateAround(P2(0, 0), sw), q = p.clone().addScaledVector(n, off);
      const f = LAND.clone().sub(q).normalize(), ry = Math.atan2(f.x, f.y), C = cols(k, q, ry, c.s);
      let bad = 0;
      for (const [x, z, r] of C) {
        const v = P2(x, z);
        if (v.length() + r > EDGE_ + .1) bad += 3;
        if (v.distanceTo(TREE) < r + .5) bad += 3;
        for (const R of rings) if (v.distanceTo(R) < r + .2) bad += 3;
        for (const [A, B] of walks) if (dSeg(v, A, B) < r + .14) bad += 1;
        for (const [px, pz, pr] of placedCols) if (Math.hypot(x - px, z - pz) < r + pr + GAP) bad += 1;
      }
      const score = bad * 10 + Math.abs(off - c.off) + Math.abs(sw) * 1.2;
      if (!best || score < best.score) best = { score, q, ry, C, bad };
    }
    placedCols.push(...best.C);
    out[k] = { x: best.q.x - c.s * c.cx * Math.cos(best.ry), z: best.q.y + c.s * c.cx * Math.sin(best.ry), ry: best.ry, s: c.s, ring: [p.x, p.y], bad: best.bad };
  });
  return out;
}
const placed = (o, x, z, ry = 0, s = 1) => { o.position.set(x, 0, z); o.rotation.y = ry; o.scale.setScalar(s); return o; };
function swapLanterns(g) {
  const found = [], made = []; g.traverse(o => { if (o.userData && o.userData.lantern && !o.userData.cp) found.push(o); });
  found.forEach(o => {
    const L = lantern(); if (!L) return; L.userData.lantern = false; L.userData.live = false; made.push(L);
    o.children.filter(c => c.isMesh).forEach(c => { c.visible = false; });
    o.add(L); o.userData.cp = true;
    // The old lantern's point light sat right under the new iron cap and washed
    // it pale pink; move it into the glass.
    if (o.userData.light && L.userData.lamp) o.userData.light.position.set(L.userData.lamp.position.x, L.userData.lamp.position.y - .145, 0);
    // world.js dims or lights the lantern through userData.bulb.
    if (L.userData.glass) o.userData.bulb = L.userData.glass;
  });
  // The posts, caps and brackets of every lantern on this island in one draw per
  // look (round 3 Performance); the swinging lamp and its glass stay separate.
  if (made.length > 1) mergeAcross(g, made, 'LanternsStatic');
}
export function dressProps(id, g) {
  if (id === 'about') {
    // Home tree trunk lift + THREE.LOD wiring (runs after world.js clones tr.material so both near and LOD share it).
    const ht0 = g.children.find(c => c.getObjectByName && (c.getObjectByName('HomeTrunk') || c.userData.nest));
    const tr = ht0 && ht0.getObjectByName('HomeTrunk');
    if (tr && tr.isMesh) {
      if (LOOK.homeTrunk.glow && tr.material && tr.material.emissive) {
        tr.material.emissive.set(LOOK.homeTrunk.glow);
        tr.material.emissiveIntensity = LOOK.homeTrunk.glowK;
      }
      const lo = model('HomeTrunkLod');
      if (lo) {
        lo.material = tr.material; lo.visible = false; lo.userData.noCollide = true;
        const par = tr.parent, lod = new THREE.LOD(); lod.name = 'HomeTrunkLOD'; lod.autoUpdate = true;
        if (par) par.remove(tr);
        lod.addLevel(tr, 0); lod.addLevel(lo, 14);
        if (par) par.add(lod);
      }
    }
  }
  if (!hasProps()) return;
  const u = g.userData;
  if (id === 'workshop' && u.ws) {
    const ws = u.ws, w = ws.userData, D = tinkerDesk();
    if (D) {
      const old = w.desk; D.position.copy(old.position); D.rotation.copy(old.rotation); ws.remove(old); ws.add(D);
      const d = D.userData;
      setScreen(d.scr, w.offT); if (w.onT) { w.onT.flipY = false; w.onT.needsUpdate = true; } w.scr = d.scr;
      if (d.scr && d.scr.material) d.scr.material.color.setScalar(.85);   // the lamp, not the screen, is the brightest point (tinker mood)
      // The lamp's warm pool is painted into the planks' top (desk.py lamp_pool);
      // a stronger painted light makes it glow at dusk (Director 06:40).
      const pm = new Map(); D.traverse(o => { if (o.isMesh && /Plank/.test(o.name)) { let m = pm.get(o.material); if (!m) { m = o.material.clone(); lit.delete(m); paintLit(m, .7, true); pm.set(o.material, m); } o.material = m; } });
      // The three planks share that material, so draw them as one mesh, kept under
      // the name TinkerDeskPlank1 (world.js reads its ends for the desk's colliders).
      { const pls = []; D.traverse(o => { if (o.isMesh && /^TinkerDeskPlank\d$/.test(o.name)) pls.push(o); });
        if (pls.length > 1 && pls.every(o => o.material === pls[0].material)) { const p1 = pls.find(o => o.name === 'TinkerDeskPlank1') || pls[0], par = p1.parent; D.updateMatrixWorld(true);
          const inv = new THREE.Matrix4().copy(p1.matrixWorld).invert();
          const geos = pls.map(o => { const gg = o.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld)); for (const k of Object.keys(gg.attributes)) if (!/^(position|normal|color)$/.test(k)) gg.deleteAttribute(k); return gg; });
          const mg = mergeGeometries(geos.every(gg => !!gg.index) ? geos : geos.map(gg => gg.index ? gg.toNonIndexed() : gg));
          if (mg) { p1.geometry = mg; for (const o of pls) if (o !== p1) o.parent.remove(o); } } }
      if (w.glow) { d.mon.add(w.glow); w.glow.position.set(0, .34, .4); }
      w.desk = D; w.mon = d.mon;
      // The desk lamp is the tinker island's brightest point (bible sec. 4/7):
      // a little bigger with a hot cream bulb. Its warm pool is baked by Tech
      // Art (a live point light here lit the shed gable, so there is none).
      const lamp = D.getObjectByName('TinkerDeskLamp');
      if (lamp && d.bulb) {
        lamp.scale.setScalar(1.3); d.bulb.material = d.bulb.material.clone(); d.bulb.material.color.set('#ffb347');   // amber bulb in a dim warm shade (review 23)
        // a soft amber halo round the bulb so it reads as the island's hottest point (Director 05:44)
        const H = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: '#ffb347', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: .85 }));
        H.scale.setScalar(.16); H.renderOrder = 2; d.bulb.add(H);
        // and a second halo of constant screen size, so from the island walk and
        // close-up the lamp is still the brightest point (round 4 tinker bar 4);
        // up close at the desk the first halo is larger and this one hides in it.
        const F = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: '#ffe2a3', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: .8, sizeAttenuation: false }));
        F.scale.setScalar(.045); F.renderOrder = 2; F.name = 'TinkerLampFarHalo'; d.bulb.add(F);
      }
      // The keys were the island's hottest point: lit by the screen glow and
      // ivory. Dim their painted light to 40% and tone them down.
      const keys = D.getObjectByName('TinkerDeskKeys');
      if (keys && keys.material) { const km = keys.material.clone(); km.color.set('#ffffff'); lit.delete(km); paintLit(km, .15); keys.material = km; }   // warm stone keycaps (#8a7466 painted), painted light .15: neutral grey under the blue monitor light (check 13)
      if (w.glow && w.glow.isLight) { w.glow.intensity = Math.min(w.glow.intensity, .4); w.glow.position.set(0, .5, .28); }   // the screen's light tints the keys less (mood check 13)
      // The ring: the same pivot conventions as the old torus (its axis on local z).
      const R = ringModel();
      if (R) {
        // A finger ring (review 26): about 40% of the old size, standing upright
        // in the slot of a small velvet cushion; world.js bobs it above there.
        const ring = new THREE.Group(); R.rotation.x = -Math.PI / 2; R.scale.setScalar(.54); ring.add(R); ring.userData.live = true;
        const rb = new THREE.Box3().setFromObject(R), rr = (rb.max.y - rb.min.y) / 2;
        D.updateMatrixWorld(true); const p = d.ringPad.position.clone(); p.y += .012 + rr - .006;
        ring.position.copy(p); ring.rotation.set(0, .45, 0); D.add(ring);
        w.ring = ring; w.ringHome = ring.position.clone(); w.ringRot = ring.rotation.clone();
      }
      attachPropLod(D, 'TinkerDeskLod', 16);
    }
    // Wi-Fi mast for the cat finder: the Blender mast replaces the code pole;
    // the code's pulsing rings move to its glowing tip.
    const W = prop('WifiMast'), rings = w.rings || [];
    if (W && rings[0] && rings[0].parent) {
      const mast = rings[0].parent; mast.children.filter(c => c.isMesh && !rings.includes(c)).forEach(c => { c.visible = false; });
      mast.add(W); rings.forEach(r => r.position.set(.018, 1.28, 0));
    }
    // Shed door (review 26, test 3): the Environments shed's door is a flat
    // dark slab. Lay painted planks, two braces and a brass knob over it.
    const shed = g.getObjectByName('WorkshopShed'), win = g.getObjectByName('WorkshopWindow');
    if (shed && !shed.userData.cpDoor) {
      shed.userData.cpDoor = true;
      let sz = 1; if (win && win.geometry) { win.geometry.computeBoundingBox(); sz = Math.sign((win.geometry.boundingBox.min.z + win.geometry.boundingBox.max.z) / 2) || 1; }
      const door = new THREE.Group(); door.name = 'ShedDoorPlanks'; door.position.set(-.2, .34, sz * .418); if (sz < 0) door.rotation.y = Math.PI;
      // Planks, braces and knob: one Blender-built, vertex-painted mesh (extras.py ShedDoor; round 5, Models check 1).
      const dm = prop('ShedDoor'); if (dm) { dm.traverse(o => { o.castShadow = false; }); door.add(dm); }
      shed.add(door);
    }
    const C = cat(); if (C && w.cat) { C.position.copy(w.cat.position); C.rotation.copy(w.cat.rotation); C.userData.live = true; ws.remove(w.cat); ws.add(C); w.cat = C; }
    // Roku Remote Takeover station: bespoke sculpted media console, TV, purple Roku box & angled remote.
    const roku = prop('RokuStation') || posCorner();
    if (roku) {
      const rx = -1.52 * (u.wsScale || 1), rz = -.02 * (u.wsScale || 1);
      roku.position.set(rx, 0, rz);
      roku.rotation.y = Math.atan2(-1.18 * (u.wsScale || 1) - rx, .22 * (u.wsScale || 1) - rz);
      roku.scale.setScalar(.74);
      roku.name = 'RokuStation';
      roku.userData.colliders = [[-.26, 0, .18], [.26, 0, .18]];
      roku.userData.toy = 'roku';
      roku.traverse(o => { if (o.isMesh) o.castShadow = false; });
      const rScr = find(roku, 'RokuTvScreen') || roku.userData.screen;
      if (rScr) {
        const channels = [
          { title: 'ROKU · ECP :8060', cmd: '> POST /keypress/Play', tiles: ['#5a5478', '#3a7a9a', '#5c6394', '#2f7a6a', '#7c7598', '#7a6058'] },
          { title: 'ROKU · HOME MENU', cmd: '> POST /keypress/Home', tiles: ['#3a7a9a', '#6b4c9a', '#2f7a6a', '#8c564b', '#5a5478', '#3c7a8e'] },
          { title: 'ROKU · OWL STREAM', cmd: '> POST /launch/dev-app', tiles: ['#2c5870', '#c79a5e', '#4a9a85', '#5a3d8a', '#3d3858', '#6fb39a'] },
        ];
        const rTexs = channels.map((ch, ci) => careerCanvas('rokuScr' + ci, 224, 128, (x, w2, h2) => {
          x.fillStyle = '#20182a'; x.fillRect(0, 0, w2, h2);
          x.fillStyle = '#48346e'; x.fillRect(0, 0, w2, 24);
          x.fillStyle = '#ffe2a3'; x.font = '700 12px "Schibsted Grotesk", sans-serif'; x.fillText(ch.title, 10, 16);
          for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
            x.fillStyle = ch.tiles[r * 3 + c];
            x.fillRect(10 + c * 68, 32 + r * 30, 58, 22);
            x.fillStyle = '#c9f4ff'; x.fillRect(16 + c * 68, 41 + r * 30, 28, 3);
          }
          x.fillStyle = '#2a243e'; x.fillRect(10, 96, w2 - 20, 22);
          x.fillStyle = '#7fd6ef'; x.font = '600 10px "JetBrains Mono", monospace'; x.fillText(ch.cmd, 16, 111);
        }));
        let rIdx = 0;
        setScreen(rScr, rTexs[0]); rScr.material.color.setScalar(.86);
        rokuCycle = () => { rIdx = (rIdx + 1) % rTexs.length; rScr.material.map = rTexs[rIdx]; rScr.material.needsUpdate = true; return channels[rIdx].cmd; };
      }
      g.add(roku); u.roku = roku;
    }
  }
  if (id === 'ai') {
    // AI & agents island: centerpiece Neural Orrery Archway (vertical silhouette landmark on map & walk)
    // + 4 bespoke sculpted stations (Software Factory, Educational Material, Quack Query, Lighthouse) + agent drone.
    const S = u.aiScale || 1;
    const screens = [];
    AI_ANIM.relayScreens=[];
    const BG = '#1d1424', DEEP = '#2c2844', SLATE = '#3d3858', CYAN = '#7fd6ef', ICE = '#c9f4ff', AMBER = '#ffb347', CREAM = '#ffe2a3', SAGE = '#6fb39a';
    const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);

    // 0. Centerpiece Neural Orrery Archway at back-center [0, 0, -1.58] facing arrival perch (+Z)
    const arch = relayGateway();
    if (arch) {
      arch.position.set(0, 0, -1.58 * S);
      arch.rotation.y = 0;
      arch.scale.setScalar(.96);
      arch.name = 'AiCoreArch';
      arch.userData.toy = 'swarm';
      AI_ANIM.orb = find(arch, 'AiCoreOrb');
      AI_ANIM.ringA = find(arch, 'AiCoreRingA');
      AI_ANIM.ringB = find(arch, 'AiCoreRingB');
      if (AI_ANIM.orb) {
        const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: '#7fd6ef', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: .65 }));
        halo.scale.setScalar(.62); halo.name = 'AiCoreHalo'; AI_ANIM.orb.add(halo);
      }
      g.add(arch); u.aiArch = arch;
    }

    // 1. Software Factory (bespoke triple-monitor command desk + glowing orchestrator server spire behind [-.85, -.62])
    const fac = prop('AiFactoryStation') || posCorner();
    if (fac) {
      const {at:[fx,fz],yaw,scale}=RELAY_MINIS.factory;
      fac.position.set(fx, 0, fz); fac.rotation.y = yaw; fac.scale.setScalar(scale);
      fac.name = 'AiFactoryStation';
      fac.userData.colliders = AI_SOLID_COLS.factoryRelay;
      fac.userData.toy = 'swarm';
      const fScr = find(fac, 'AiFactoryScreen') || fac.userData.screen;
      if (fScr) {
        const tex = careerCanvas('aiFactory', 224, 140, (x, w2, h2) => {
          x.fillStyle = BG; x.fillRect(0, 0, w2, h2);
          x.fillStyle = DEEP; x.fillRect(0, 0, w2, 24);
          x.fillStyle = ICE; x.font = '700 11px "Schibsted Grotesk", sans-serif'; x.fillText('SOFTWARE FACTORY', 10, 16);
          x.fillStyle = AMBER; x.font = '700 10px "JetBrains Mono", monospace'; x.fillText('CREW · LIVE', w2 - 74, 16);
          const lanes = [['FIRSTMATE', .92, CYAN], ['OPENSPEC', .88, SAGE], ['GH-AXI CLI', .95, CYAN], ['PLAYGROUND', .84, AMBER]];
          lanes.forEach(([nm, v, col], i) => {
            const y = 34 + i * 24;
            x.fillStyle = SLATE; x.fillRect(10, y, w2 - 20, 16);
            x.fillStyle = col; x.fillRect(10, y, (w2 - 20) * v, 16);
            x.fillStyle = BG; x.font = '700 9px "JetBrains Mono", monospace'; x.fillText(nm, 16, y + 11);
          });
        });
        setScreen(fScr, tex); fScr.material.color.setScalar(.9); AI_ANIM.relayScreens.push([0,fScr,.9]);
      }
      if (!ROOTS.AiFactoryStation) addSoftwareFactoryGantry(fac);
      g.add(fac);
    }

    // 2. Educational Material (bespoke pitched-roof timber library kiosk + colorful notebooks + lab tablet behind [.85, -.62])
    const edu = prop('AiLearningStation') || credBoard();
    if (edu) {
      const {at:[ex,ez],yaw,scale}=RELAY_MINIS.learning;
      edu.position.set(ex, 0, ez); edu.rotation.y = yaw; edu.scale.setScalar(scale);
      edu.name = 'AiLearningStation';
      edu.userData.colliders = AI_SOLID_COLS.learningRelay;
      const eScr = find(edu, 'AiLearningScreen');
      if (eScr) {
        const tex = careerCanvas('aiLearnTab', 224, 132, (x, w2, h2) => {
          x.fillStyle = BG; x.fillRect(0, 0, w2, h2);
          x.fillStyle = DEEP; x.fillRect(0, 0, w2, 24);
          x.fillStyle = CREAM; x.font = '700 11px "Schibsted Grotesk", sans-serif'; x.fillText('LEARNING-X LABS', 10, 16);
          const items = [['RL & PyTorch', CYAN], ['Dagster & dbt', SAGE], ['Docker · Git · Asm', AMBER], ['Chat · Encryption', ICE]];
          items.forEach(([nm, col], i) => {
            const y = 34 + i * 22;
            x.fillStyle = col; x.fillRect(12, y + 3, 8, 8);
            x.fillStyle = '#efe4cc'; x.font = '600 10px "JetBrains Mono", monospace'; x.fillText(nm, 28, y + 11);
          });
        });
        setScreen(eScr, tex); eScr.material.color.setScalar(.9); AI_ANIM.relayScreens.push([1,eScr,.9]);
      }
      g.add(edu);
    }

    // 3. Quack Query (bespoke DuckDB SQL analytics console + golden duck figurine behind [-.92, .62])
    const quack = prop('AiQuackStation') || esportsCorner();
    if (quack) {
      const {at:[qx,qz],yaw,scale}=RELAY_MINIS.quack;
      quack.position.set(qx, 0, qz); quack.rotation.y = yaw; quack.scale.setScalar(scale);
      quack.name = 'AiQuackStation';
      quack.userData.colliders = AI_SOLID_COLS.quackRelay;
      const sqlTex = twScreen('sql', 256, 160);
      screens.push(sqlTex);
      const qScr = find(quack, 'AiQuackScreen') || (quack.userData.screens && quack.userData.screens.find(m => /EsportsCornerScreen$/.test(m.name)));
      if (qScr) { setScreen(qScr, sqlTex); qScr.material.color.setScalar(.92); AI_ANIM.relayScreens.push([3,qScr,.92]); }
      g.add(quack);
    }

    // 4. Lighthouse (bespoke tall stylized twilight lighthouse tower + local-search lectern behind [.92, .62])
    const lh = prop('AiLighthouseStation') || posCorner();
    if (lh) {
      const {at:[lx,lz],yaw,scale}=RELAY_MINIS.lighthouse;
      lh.position.set(lx, 0, lz); lh.rotation.y = yaw; lh.scale.setScalar(scale);
      lh.name = 'AiLighthouseStation';
      const composed=typeof location!=='undefined'&&new URLSearchParams(location.search).get('coastHarbor')==='on';if(composed)lh.scale.y*=.58;
      lh.userData.colliders = AI_SOLID_COLS.lighthouseRelay;
      AI_ANIM.beacon = find(lh, 'AiLighthouseBeacon');
      if (AI_ANIM.beacon) {
        const bh = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: '#ffe2a3', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: .75 }));
        bh.scale.setScalar(.48); bh.name = 'AiLighthouseHalo'; AI_ANIM.beacon.add(bh);
      }
      const lScr = find(lh, 'AiLighthouseScreen') || lh.userData.screen;
      if(composed&&lScr)lScr.scale.y/=.58;
      if (lScr) {
        const tex = careerCanvas('aiLighthouse', 224, 140, (x, w2, h2) => {
          x.fillStyle = BG; x.fillRect(0, 0, w2, h2);
          x.fillStyle = '#3d3858'; x.fillRect(0, h2 * .72, w2, h2 * .28);
          const bx = w2 * .66, by = h2 * .30;
          x.fillStyle = 'rgba(255,226,163,.30)';
          x.beginPath(); x.moveTo(bx, by); x.lineTo(12, by - 22); x.lineTo(12, by + 26); x.closePath(); x.fill();
          x.fillStyle = '#d9d2c4';
          x.beginPath(); x.moveTo(bx - 12, h2 * .74); x.lineTo(bx - 7, by + 6); x.lineTo(bx + 7, by + 6); x.lineTo(bx + 12, h2 * .74); x.closePath(); x.fill();
          x.fillStyle = '#c0533f'; x.fillRect(bx - 10, h2 * .52, 20, 8);
          x.fillStyle = CREAM; x.fillRect(bx - 6, by - 6, 12, 12);
          x.fillStyle = ICE; x.font = '700 12px "Schibsted Grotesk", sans-serif'; x.fillText('LIGHTHOUSE', 12, 24);
          x.fillStyle = CYAN; x.font = '600 9px "JetBrains Mono", monospace'; x.fillText('LOCAL CITATIONS', 12, h2 - 12);
        });
        setScreen(lScr, tex); lScr.material.color.setScalar(.9); AI_ANIM.relayScreens.push([2,lScr,.9]);
      }
      if (!ROOTS.AiLighthouseStation) addLighthouseBeacon(lh);
      g.add(lh);
    }

    // The signal loom replaces the decorative swarm with a legible relay.
    const hub=signalLoom();hub.position.set(0,.103,0);g.add(hub);u.aiHub=hub;
    const courtyard=signalCourtyard(S);g.add(courtyard);
    AI_ANIM.lens=hub.userData.lens;AI_ANIM.orbit=hub.userData.orbit;AI_ANIM.wake=hub.userData.wake;
    AI_ANIM.relay=makeRelay(S);g.add(AI_ANIM.relay.group);
    tickProps(0);
    if (screens.length) u.screens = screens;
    mergeAcross(g, [arch, fac, edu, quack, lh], 'AiIslandStatic');
  }
  if (id === 'oak' && u.oak) {
    const o = u.oak, H = hollowOak();
    if (H) {
      // Keep Environments' canopy and the door light; the hollow replaces the
      // trunk, the painted door, the arcade cabinet, the crow stub and the sign.
      for (const c of [...o.children]) { if (c.isLight || c.name === 'OakCanopy' || c.position.y > 2 || c === o.userData.egg) continue; o.remove(c); }
      // The code-built crow on the canopy limb (two spheres and a cone, world.js oak()) becomes the
      // Blender crow, same spot, beak the same way (+x). Round 5: Models check 1, Lighting 4 baked share.
      for (const c of [...o.children]) if (!c.isMesh && c.position.y > 2 && c.children.length === 3 && c.children.every(m => m.isMesh && /^(Sphere|Cone)Geometry$/.test(m.geometry.type))) {
        const K = crow(); if (!K) break; K.position.copy(c.position); K.position.y -= .09; K.rotation.y = Math.PI / 2; K.scale.setScalar(.9); K.name = 'OakCrow'; K.userData.noCollide = true;
        o.remove(c); o.add(K); u.oakCrow = K; break;
      }
      o.add(H);
      const frame = H.getObjectByName('HollowOakDoorFrame'); if (frame) frame.userData.oakEgg = true;
      if (o.userData.egg) o.userData.egg.position.set(-.16, .07, 1.25);
      o.userData.arcade = { material: {} }; // world.js pulses it; the alcove screens glow instead
      o.userData.hollow = H.userData.hollow; o.userData.exhibits = H.userData.exhibits; o.userData.cutaway = H.userData.cutaway; o.userData.screens = H.userData.screens;
    }
  }
  if (id === 'data') {
    const city = cyberCity();
    if (city) {
      const bricks = PM('bricks');
      for (const c of [...g.children]) {
        let brick = false; c.traverse(m => { if (m.material === bricks) brick = true; });
        if (brick) g.remove(c);
        else if (c.userData.noCollide) for (const d of [...c.children]) if (!(d.material && d.material.isShaderMaterial)) c.remove(d); // keep the light lanes, drop floor screens and strings
      }
      g.add(city);
      // An iron garden lantern doesn't belong in the future city (Art Director, r1 review).
      for (const c of [...g.children]) if (c.userData.lantern) g.remove(c);
      // The city's holo screens carry the same live charts world.js redraws.
      u.screens = city.userData.screens.map(sc => { const tex = twScreen(sc.kind); setScreen(sc.mesh, tex); return tex; });
      u.city = city;
      // Round 3 data slice: a crow perched on the HQ crown's front rail and a
      // courier drone circling the plaza under the sky bridge (Character Artist).
      // HQ crow on the sky-bridge roof by the HQ, in frame at hero-data-hq and isle-data-close (review 34)
      const pc = crow(); if (pc) { pc.position.set(-.05, 1.405, -1.36); pc.rotation.y = .7; pc.scale.setScalar(1.05); pc.userData.noCollide = true; pc.name = 'HQCrow'; g.add(pc); u.hqCrow = pc; }
      const dr = drone(); if (dr) { g.add(dr); u.drone = dr; DRONES.push(dr); tickProps(0); }
    }
  }
  if (id === 'about') {
    // Career island (review 14): one curved path, esports -> zoo gate ->
    // IT/POS corner -> credentials board -> post box. The Level Designer owns
    // the path (EXHIBITS in exhibits.js); each station stands just behind its
    // ring, on the far side of the path from the walk camera, and faces the path.
    const rm = c => { if (c) g.remove(c); };
    const at = (c, x, z) => Math.abs(c.position.x - x) < .01 && Math.abs(c.position.z - z) < .01;
    for (const c of [...g.children]) if (at(c, -1.25, .75) || at(c, -.95, .9) || at(c, -.35, 1.25)) g.remove(c); // flamingos and bench
    // The owl's perch stump read as a hole on the pink ring (review 16): same
    // spot and size, painted as a cut log with a pale ring-marked top.
    // Round 5: the stump is Blender-built (extras.py: bark ridges, growth-ringed cut top, one mesh), same size and top height (.126).
    for (const c of [...g.children]) if (c.isMesh && at(c, .35, .35) && c.geometry.type === 'CylinderGeometry') {
      const P = prop('PerchStump'); if (!P) continue;
      P.position.copy(c.position); P.name = 'PerchStump';
      g.remove(c); g.add(P);
    }
    rm(u.gate); rm(u.pb);
    // where the home tree actually stands in this build (it may move; review gate r3)
    const ht = g.children.find(c => c.getObjectByName && (c.getObjectByName('HomeTrunk') || c.userData.nest));
    // The nest box (the Easter egg's click target: its group keeps userData.egg) and the trunk's knot hole
    // were kit.js boxes and circles; they become the Blender NestBox and TreeHollow, same poses (round 5).
    if (ht && ht.userData.nest) {
      const nb = ht.userData.nest, N = prop('NestBox');
      if (N && nb.children.length && nb.children.every(c => c.isMesh && /^(Box|Circle)Geometry$/.test(c.geometry.type))) { for (const c of [...nb.children]) nb.remove(c); nb.add(N); }
      const hole = ht.children.find(c => c.isMesh && c.geometry.type === 'CircleGeometry'), T = hole && prop('TreeHollow');
      if (T) { T.position.copy(hole.position); T.rotation.copy(hole.rotation); ht.remove(hole); ht.add(T); }
    }
    const st = careerStations(EXHIBITS, ht ? new THREE.Vector2(ht.position.x, ht.position.z) : null), E = esportsCorner(), Z = zooGate(), P = posCorner(), B = credBoard(), M = postbox();
    const put = (o, k, s) => { const q = st[k]; if (!o || !q) return; g.add(placed(o, q.x, q.z, q.ry, q.s || s)); if (q.s) o.userData.colliders = STN_COLLIDE[k]; };
    put(E, 'esports', .8); put(Z, 'zootampa', .8); put(P, 'itpos', .8); put(B, 'credentials', .85); put(M, 'contact', 1.05);
    dressPosCabinet(P);
    paintCareerStations(E, P, B);
    u.gate = Z; u.pb = M;
    // Gate globe lamps: the island's brightest point (round 4 bar 3), a soft additive halo on each.
    // The globes are merged into the gate's static glow (draw calls), so the halos sit at their spots in the gate's frame.
    if (Z) for (const [n, x] of [['ZooGateGlobeL', -.5], ['ZooGateGlobeR', .5]]) {
      const H = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: '#ffe2a3', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: .9 }));
      H.scale.setScalar(.34); H.position.set(x, .925, 0); H.name = n + 'Halo'; H.userData.noCollide = true; Z.add(H); }
    u.career = { esports: E, zoo: Z, pos: P, creds: B, postbox: M, spots: st };
    attachPropLod(E, 'EsportsCornerLod', 16);
    const hasZooLod = !!(ROOTS.ZooGateLod || ROOTS.ZooGateLOD);
    if (hasZooLod) attachPropLod(Z, 'ZooGateLod', 16);
    // Studio v3 r1 (Cell A, Wren lift 2): one material vocabulary for gate, cabinet, board and postbox, before the merge.
    careerVocabulary([Z, P, B, M].filter(Boolean).flatMap(r => r.children.filter(o => o.isMesh && /Static$/.test(o.name))));
    if (!g.userData.aboutSlice) mergeAcross(g, hasZooLod ? [P, B, M] : [Z, P, B, M], 'CareerStatic');   // one static draw per look for the stations (round 3 Performance); EsportsCorner keeps its own: world.js reads its raised parts for a collider
  }
  swapLanterns(g);
}
