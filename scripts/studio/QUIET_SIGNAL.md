# The Quiet Signal — Wren character vertical slice

Author: Wren / OpenAI. December 23, 2026.
Review only; no production release until authorized. The same isolated encounter is
playable in the Classic home tile and as a standalone tab.

## Intent
The characters from the intro should have an identity after the loading screen.
This is a short optional encounter, not a second loading animation, tutorial modal,
dialogue tree or AI chatbot. The owl is the existing player rig. Wren carries her swept
manta wings, narrow keel, smoked visor, twin curved mint optics and downward ports
from the original future-crew design; now she has an original three-dimensional mesh.

1. Meet the scout on a real engraved trail mark. The dormant beacon and brass
   map table are already visible ahead, so the walk has a destination.
2. Wren dips, flies to the beacon and looks back. The owl reaches a clear side
   mark (outside its solid base); a mint pulse physically travels from beacon
   to table, activating four lamps along the same short S-shaped trail.
3. Follow the lit trail to a clear map-table mark. Wren reveals five rising
   architectural miniatures: Data towers, AI ring, pitched-roof maker house,
   Elderwood tree and career dome, with their actual chain of connections.
   Standalone visitors choose Explore or Stay; Classic expands the tile into
   the existing loader. Movement remains voluntary, with a keyboard and
   one-tap assist and a direct world skip.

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
- `route.js`: shared physical stop positions, trunk/lamp/pedestal collision circles;
  conservative island footprint, analytic segment checks, visibility-graph detours,
  and short authored assist waypoints. The trail and physical layout share its data.
- `encounter.js`: proximity-based state machine, collision-aware tap/pointer/arrow key navigation,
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
fallback, keyboard movement and Enter assist, actual walker clearance and all
miniature framing bounds, and max 65 draws / 42k triangles. Run
`node scripts/studio/verify_quiet_route.cjs` for deterministic analytic route and
prop shoulder regression. `render_quiet_posters.cjs` regenerates the static
Classic posters from the actual scene without page UI. Timings are software Chromium,
not physical device FPS.
