// Shared look table (Environments, round 6). Every colour the island art is
// graded through comes from the swatch set, which was sampled from the frozen
// colour-script images in refs/colour-script/ (one per island). No new hex
// values: a tint is white mixed toward a swatch by a weight, a glow is a swatch
// at a strength. Change a weight here, not a hex in the art code, and measure
// the change with the Evaluator's skymask.mjs + maskpal.py before and after
// (a drop over 1 point on any island goes back).
export const SWATCH = ['#6fb39a', '#2f7a6a', '#173f45', '#b8b2c9', '#7c7598', '#3d3858', '#5a5478', '#2c2844', '#e0884e', '#b4532e', '#5e2a24', '#8a6a58', '#5a4238', '#2e2228', '#7a6058', '#4a3a3a', '#241c22', '#ffe2a3', '#ffb347', '#e0782a', '#c9f4ff', '#7fd6ef', '#3a7a9a', '#c79a5e', '#ffc58a', '#7a7fb8', '#232a5a', '#5c6394', '#ff6f61'];
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const sw = h => { if (!SWATCH.includes(h)) throw new Error('look.js: ' + h + ' is not in the swatch set'); return h; };
// tint(swatch, k): white mixed toward the swatch by k, as a hex for material.color
export const tint = (h, k) => '#' + hex(sw(h)).map(v => Math.round(255 + (v - 255) * k).toString(16).padStart(2, '0')).join('');
export const LOOK = {
  grass: { sat: .4, glow: .45, glowSwatch: sw('#2f7a6a') }, // clump cards: +0.4 saturation on the instance colour, self-light from the mid grass swatch (was .22)
  rockB: { tint: tint('#7c7598', .68), glow: sw('#5a5478'), glowK: .4 }, // nature.glb IslandBaseB and its LOD (the career and data undersides)
  homeTrunk: { tint: tint('#b8b2c9', .25), glow: sw('#7c7598'), glowK: 2.6 }, // career home tree, lifted off near-black into twilight bark-slate
  homeCanopy: { tint: tint('#6fb39a', .42) },
};
