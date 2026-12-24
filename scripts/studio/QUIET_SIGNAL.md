# The Quiet Signal — Wren character vertical slice

Author: Wren / OpenAI. December 23, 2026.
Review only; no placement or production release until authorized. The encounter is a
standalone tab so it can evolve separately from the larger map redesign.

## Intent
The characters from the intro should have an identity after the loading screen.
This is a short optional encounter, not a second loading animation, tutorial modal,
dialogue tree or AI chatbot. The owl is the existing player rig. Wren carries her swept
manta wings, narrow keel, smoked visor, twin curved mint optics and downward ports
from the original future-crew design; now she has an original three-dimensional mesh.

1. A little scout looks at your owl and responds to proximity with a dip and a flight.
2. She leads you toward a dormant relay, checking back and waiting when you stop.
3. When you walk near it, she wakes the relay with a visible signal; the trail lamps
   light up and she leaves a short mint wake.
4. The owl follows voluntarily, can detour, or use the optional Follow Wren control.
   At the outlook Wren discovers a five-island constellation, then moves to a perch.
   Explore the world or stay. Never infer control or take over the avatar.

The relay, lamps and miniature constellation are fictional stagecraft for the world,
not a representation of live data or an assertion that the robot is autonomous AI.
All logic is local and deterministic. No accounts, tracking or model calls.

## Implementation / future integration
- `wren-model.js`: reusable scene graph, batched hull materials, separate rig/eyes;
  only small pose transforms, no autonomous loop. Reuse this model and the scout
  behavior in a future map, not the demonstration island.
- `scene.js`: an original irregular floating woodland clearing, authored path ribbon,
  color-field ground, low-cost static contact pools, geometry batches, existing owl
  asset and rig; dynamic relay beam, lamps, and stylized five-island model. No shadow
  map, post-processing or heavy runtime textures. Pixel budget is capped by device.
- `encounter.js`: proximity-based state machine, tap/pointer/arrow key navigation,
  optional assist, restart, accessible state updates, reduced motion and explicit
  fallback. Camera follows both owl and next action. Animation stops after a brief
  idle period and when hidden, resumes on input.
- The existing world bundle, assets, loader, geometry and HUD were not modified.
  A future integration must test its actual scene budgets on mobile; the isolated
  rendering budget is not a claim that adding this to the map costs nothing.
- No original music or sound. Essential motion has reduced-motion variants.

## Acceptance tests
Use `NODE_PATH=/path/to/node_modules node scripts/studio/verify_quiet_signal.cjs`.
The test starts a local server and uses actual touchscreen taps at the projected
ground marker, or mouse clicks; it does not invoke state transitions directly.
It checks all three stops, reveal, reset, freedom to stay, 320×568, 390×844,
1366×768 and reduced-motion phone, no overflow, 44px assist, idle no redraw,
fallback, and max 65 draws / 42k triangles. Timings are software Chromium,
not physical device FPS.
