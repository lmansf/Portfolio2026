// Pictures for the four alcove screens inside the hollow oak (round 4 bar:
// "the alcove screens show a picture, not flat pale cyan"). Each is a small
// canvas drawn in the Lantern Twilight ramps, original shapes only, with a
// slow bit of motion so the room feels alive. tick(t) redraws about 8 times
// a second.
import { THREE } from './kit.js';

const BG = '#1d1424', AMBER = '#ffe2a3', GOLD = '#ffb347', CYAN = '#7fd6ef', ICE = '#c9f4ff', LEAF = '#4f8f6a', DUSK = '#5c6394', INK = '#2a2440';

function make(draw, w = 256, h = 160) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.flipY = false;
  let last = -1;
  const paint = t => { x.fillStyle = BG; x.fillRect(0, 0, w, h); draw(x, w, h, t); tex.needsUpdate = true; };
  paint(0);
  return { tex, tick(t) { if (t - last < .12) return; last = t; paint(t); } };
}
const label = (x, w, h, s) => { x.font = `600 ${h * .11 | 0}px "Schibsted Grotesk", sans-serif`; x.fillStyle = AMBER; x.fillText(s, w * .06, h * .9); };

// Owl Park: a little park, two trees and a round owl on a branch, blinking.
const owlpark = (x, w, h, t) => {
  x.fillStyle = DUSK; x.fillRect(0, h * .62, w, h * .38);
  for (const [cx, r] of [[.2, .16], [.78, .2]]) { x.fillStyle = '#6a4b3f'; x.fillRect(w * cx - 4, h * .4, 8, h * .25); x.fillStyle = LEAF; x.beginPath(); x.arc(w * cx, h * .36, h * r, 0, 7); x.fill(); }
  const ox = w * .5, oy = h * .42; x.fillStyle = '#8a6a58'; x.beginPath(); x.ellipse(ox, oy, h * .13, h * .16, 0, 0, 7); x.fill();
  x.fillStyle = '#e7c79c'; x.beginPath(); x.ellipse(ox, oy + h * .04, h * .08, h * .09, 0, 0, 7); x.fill();
  const blink = (t % 3.2) < .15; for (const s of [-1, 1]) { x.fillStyle = AMBER; x.beginPath(); x.arc(ox + s * h * .05, oy - h * .04, h * .035, 0, 7); x.fill(); if (!blink) { x.fillStyle = INK; x.beginPath(); x.arc(ox + s * h * .05, oy - h * .04, h * .018, 0, 7); x.fill(); } }
  x.strokeStyle = '#6a4b3f'; x.lineWidth = 4; x.beginPath(); x.moveTo(w * .32, oy + h * .17); x.lineTo(w * .68, oy + h * .17); x.stroke();
  label(x, w, h, 'Owl Park');
};
// Crow game: a crow running along a pipe, pipes scrolling past.
const crow = (x, w, h, t) => {
  x.fillStyle = INK; x.fillRect(0, h * .66, w, h * .34);
  const off = (t * 40) % 64; x.fillStyle = DUSK; for (let i = -1; i < 6; i++) { x.fillRect(i * 64 - off, h * .66, 30, 8); x.beginPath(); x.arc(i * 64 - off + 15, h * .35, h * .16, Math.PI, 0); x.lineWidth = 6; x.strokeStyle = DUSK; x.stroke(); }
  const cy = h * .55 - Math.abs(Math.sin(t * 6)) * h * .05, cx = w * .4; x.fillStyle = '#141018'; x.beginPath(); x.ellipse(cx, cy, h * .1, h * .07, -.2, 0, 7); x.fill();
  x.beginPath(); x.arc(cx + h * .09, cy - h * .05, h * .05, 0, 7); x.fill(); x.fillStyle = GOLD; x.beginPath(); x.moveTo(cx + h * .13, cy - h * .06); x.lineTo(cx + h * .2, cy - h * .04); x.lineTo(cx + h * .13, cy - h * .02); x.fill();
  x.fillStyle = ICE; x.beginPath(); x.arc(cx + h * .1, cy - h * .06, 2, 0, 7); x.fill();
  label(x, w, h, 'Crow Game');
};
// Patch Board: a shield and a list of packages with status dots, one scanning.
const patch = (x, w, h, t) => {
  const sx = w * .2, sy = h * .42; x.fillStyle = CYAN; x.beginPath(); x.moveTo(sx, sy - h * .22); x.lineTo(sx + h * .17, sy - h * .14); x.lineTo(sx + h * .14, sy + h * .1); x.lineTo(sx, sy + h * .2); x.lineTo(sx - h * .14, sy + h * .1); x.lineTo(sx - h * .17, sy - h * .14); x.closePath(); x.fill();
  x.strokeStyle = BG; x.lineWidth = 5; x.beginPath(); x.moveTo(sx - h * .07, sy); x.lineTo(sx - h * .01, sy + h * .06); x.lineTo(sx + h * .08, sy - h * .07); x.stroke();
  const k = Math.floor(t * 1.5) % 5;
  for (let i = 0; i < 5; i++) { const y = h * (.16 + i * .12); x.fillStyle = i === k ? 'rgba(127,214,239,.25)' : 'rgba(255,226,163,.08)'; x.fillRect(w * .4, y, w * .54, h * .09);
    x.fillStyle = i === 2 ? GOLD : CYAN; x.beginPath(); x.arc(w * .44, y + h * .045, h * .025, 0, 7); x.fill(); x.fillStyle = 'rgba(255,226,163,.6)'; x.fillRect(w * .48, y + h * .03, w * (.2 + (i * 37 % 20) / 100), h * .03); }
  label(x, w, h, 'Patch Board');
};
// Lighthouse: a lighthouse with a turning beam.
const lighthouse = (x, w, h, t) => {
  x.fillStyle = DUSK; x.fillRect(0, h * .7, w, h * .3);
  const bx = w * .62, by = h * .3, a = Math.sin(t * 1.1) * .9; x.fillStyle = 'rgba(255,226,163,.28)'; x.beginPath(); x.moveTo(bx, by); x.lineTo(bx + Math.cos(a - .14) * w, by + Math.sin(a - .14) * w * .3); x.lineTo(bx + Math.cos(a + .14) * w, by + Math.sin(a + .14) * w * .3); x.fill();
  x.beginPath(); x.moveTo(bx, by); x.lineTo(bx - Math.cos(a - .14) * w, by - Math.sin(a - .14) * w * .3); x.lineTo(bx - Math.cos(a + .14) * w, by - Math.sin(a + .14) * w * .3); x.fill();
  x.fillStyle = '#d9d2c4'; x.beginPath(); x.moveTo(bx - h * .08, h * .72); x.lineTo(bx - h * .05, by + h * .04); x.lineTo(bx + h * .05, by + h * .04); x.lineTo(bx + h * .08, h * .72); x.fill();
  x.fillStyle = '#c0533f'; x.fillRect(bx - h * .065, h * .5, h * .13, h * .05); x.fillStyle = AMBER; x.fillRect(bx - h * .04, by - h * .04, h * .08, h * .08);
  label(x, w, h, 'Lighthouse');
};

const DRAW = { owlpark, crow, patch, lighthouse };
export function oakScreens(list, setScreen) {
  const live = [];
  for (const s of list || []) { const d = DRAW[s.kind]; if (!d || !s.mesh) continue; const m = make(d); setScreen(s.mesh, m.tex); s.mesh.name = s.mesh.name; live.push(m); }
  return { tick(t) { for (const m of live) m.tick(t); } };
}
