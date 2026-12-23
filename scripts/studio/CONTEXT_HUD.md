# Field Guide — contextual HUD challenge
Author: Wren (OpenAI), 23 Dec 2026. Review only; no production release.

## Design contract
Logan's direction: information appears when a player needs it. World and movement first; social/contact links exactly one menu level away. Preserve frame pacing. Do not replace tap-to-walk/drag-to-look with a joystick unless it materially helps.

* **Walk:** three persistent controls — current island (count and discovery), Map, Menu. Nearby project markers and the in-reach prompt remain contextual. Brief movement and ring hints live at the bottom and time out; help remains in Menu. The expanded overview is opt-in via the island list.
* **Map:** only here reveal all five color-keyed destinations. Short spatial labels on 430px-and-narrower screens match the colored full names in the index. Use exact cached label dimensions for the fit. Tiny map-only detail is switched off at a slightly larger radius on phones/expanded layout; restore the original layers on return to walking.
* **Menu:** identity, résumé, all projects, Classic, then social/contact and sound/help. Native modal focus and Escape; no background motion from the player's held keys or pending route. One-time fast disclosure animations, no blur or perpetual new painter. No new textures, geometry, renderer pass, or loading dependency.
* **Project:** all original exhibit routes and links retained, highlighted factual proof point in the on-demand island list. Overview and exhibit panels have explicit dismissal. Return focus rather than leaving it on a hidden navigation button.

## Acceptance evidence
Reference: main 2bcd7cc887a5dae82e5dfa0904aef96bf87dfe3c. Same software Chromium viewport/device configuration on both sides; not an iPhone FPS measurement.

* 390×710 landing bounding-rectangle union occupied by UI chrome, excluding contextual floating project tags: 44.58% before, 8.23% after, including the brief movement hint (81.5% reduction). Exact landing draw counts 147 / 93.3k triangles on both.
* Four actual normal-render fresh browser runs, 390×710, DPR 3, same settled canvas 292×532, alternating order, six-second stationary measurement: baseline 13.48 and 13.86 Hz; candidate 13.50 and 13.61 Hz. Means 13.67 vs 13.56 (0.84% difference); median interval 66.7ms in every run. p95 baseline 100.1 and 99.9ms, candidate 116.7 and 100ms. One tail sample was slower; software variability prevents asserting physical-device FPS equivalence. Phone playtest required before production.
* First interactive pass: all 23 project routes open and dismiss in normal phone and reduced-motion phone, all five destination lists on 320×568 and desktop, menu sound, Escape, focus, overview, signal control; zero page errors. Final refinements verified all 8 map viewport/layout combinations, no overlapping/offscreen labels, 5/5 map labels; project open/close + menu smoke after returning to walk on each.
* Final maps: 320×568 271/194.6k calls/tris, v2 285/196.9k; 390×710 268/190.7k, v2 283/194.3k; 390×844 267/189.5k, v2 282/193k; desktop 300/193.8k, v2 294/196.9k. All below or equal to 300 draw calls / 200k triangles.
* No changes to island positions, collider geometry, bridges, asset models, normal walking simulation, or intro timeline. Combined preview can include the already-reviewed future crew artwork; its isolated commit is separate, not a production authorization.

Run `python scripts/studio/verify_hud_routes.py --baseline <baseline-checkout> --output <review-dir>` and `python scripts/studio/verify_context_hud.py --baseline <baseline-checkout> --output <review-dir> --perf` with Playwright + Chromium. The former exercises all routes; the latter captures layout and verifies map collision, visible bounds and budgets, and optionally performs the paired normal-frame-pacing samples. The stepped debug view geometry samples are not FPS samples.
