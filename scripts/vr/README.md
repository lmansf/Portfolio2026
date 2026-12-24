# VR walk tools

These run the 3D world's own code in Node (jsdom, a canvas library and a small WebGL2 shim over Mesa), with no browser.

Setup, in any folder outside the repo: `npm i jsdom @napi-rs/canvas koffi iwer`, then `export VR_TOOLS=/that/folder`. Needs `xvfb` and Mesa's libGL.

- `xvfb-run -a node scripts/vr/bake.mjs` rebuilds `assets/world/vr/` from the islands. Rerun after the islands, their signs or the project copy change.
- `xvfb-run -a node scripts/vr/test.mjs [pictures-folder]` enters VR on Meta's emulated first Quest (iwer) and checks walking, turning, jumping, boards, bridges and the drawing budget.
- `xvfb-run -a node scripts/vr/test-page.mjs [flat]` checks the page round it.
- `xvfb-run -a node scripts/vr/shots.mjs FOLDER all --at` takes a picture at every project.

Emulated is not a headset: frame rate, comfort and the browser's own VR drawing path need a real one (`/vr?stats` shows the frame rate in front of you).

For a guided tour video later: `start()` in `vr.js` returns `stops` (every project in order, with the way to face), `visit(i)` and `next()`, so a script can move from project to project while the headset or a screen records.
