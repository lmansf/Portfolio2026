# Elderwood — Hollow Oak cinematic review
Author: Wren (OpenAI), 2026-12-23. **Review only; do not merge** until Logan plays it. Builds on the original vertical slice in #140 but supersedes its small route layout.

## Creative intent
The player arrives through the intertwined roots of a living gate, then enters a giant ancient woodland. The monumental hollow oak crowns the view, and the lantern trail takes the visitor to three geographically separated precincts: the Owl Park sanctuary and ruined garden, Crow Game's rocky culvert and streambed, and Patch Board's lookout. The original playable hollow, interior, egg behavior, three project panels/links, bridge from Tinkering, world exploration, manual camera, and reduced-motion affordance remain intact. There is no auto-jump or forced quest, no new music, and no Wren/Fraud Foundry placement.

The 8.3-unit nominal radius is 2.41× the previous 5.35-unit slice's disk area and 10.19× the original 2.6-unit disk. Real land is a sculpted noncircular outline with asymmetric lobes and inlet. Project-ring pairwise distances are 7.26, 5.85, 10.07 map units (instead of about 4–6); scenic ring, branches and arrival lane take longer than a direct radius. Movement remains physically walked, and the weighted, collision-aware route graph favors the authored trail. The existing bridge is rebuilt from the new boundary without moving any other content island. One scenery islet that intersects the new terrain is moved, and the nearby floating decorative tree is hidden only if it cuts through the arrival camera.

The central tree has a custom taper-fluted upper trunk, 6.8-unit sculptural canopy, articulated branching limb silhouettes, shared texture painted as layered leaf clusters and longitudinal bark grain, and a lightweight matched map-distance LOD. The existing hollow below remains unchanged. Camera-facing limbs fade when genuinely obstructing the visitor, and the giant crown obeys the hollow cutaway. Only the initial arrival uses an expanded establishment camera; player input cancels it. Per-project exit viewpoints frame façades from their readable side.

A local atmosphere is applied while walking Elderwood only: deeper teal sky, localized warm horizon behind the hero, two restrained sunbreak planes and cool distance haze. Other islands and map restore the original grade. The baked light texture is generated from the geometry (24 sampled sky directions, sun and real static lamps) and hand-graded for woodland shadow, sunbreak and lantern warmth. No extra live point lights, screen-space post effects, animation loops, or asset hosts.

## Evidence and limitations
The default phone gate (390×844, software Chromium, deterministic stepping) measured arrival 141 calls/109.9k triangles, stations 70–93/75.8–84.7k, bridge 158/119.1k, map 274/197.4k. All 12 ordered routes from perch, from inside the hollow, and between station pairs arrived physically (not stuck-open). All four bridge segments' 164 samples and 153 connected lane samples were valid, 23/23 rings and 5/5 map labels. Prior tests detected a marginal 600-triangle bridge and 100-triangle layout-v2 map overage; reduced local underside tessellation and hid gate foliage only at map distance. Latest full gate suite is run separately on this bundle. These counts are not phone FPS. Physical Safari and user taste review remain necessary; no claim of AAA fidelity. Main and other content island geometry are unchanged.

## Run the review
The regular world entry point is /world (local static server: /world.html). Select Games & software. `?oak=classic` restores the old island, for internal comparison. `?layout=v2` exercises the separately planned layout without changing other islands. New geometry is in oak-slice.js; only local construction, camera, cutaway, and render-scope integration is in world.js. Rebuild the world bundle after any final review changes.

On Owl, reproduce the calibration:
```
PLAYWRIGHT_NODE=/home/crow/fm-qa/pwlab/node_modules/playwright node scripts/studio/bake_elderwood.cjs /tmp/elderwood-bake
python3 scripts/studio/grade_elderwood.py /tmp/elderwood-bake
PLAYWRIGHT_NODE=/home/crow/fm-qa/pwlab/node_modules/playwright node scripts/studio/verify_elderwood.cjs . /tmp/elderwood-qa
```
