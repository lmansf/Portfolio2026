# Studio Rubric v5.1 — True AAA-Anchored Edition (`10.0 = GTA 6`)

> [!IMPORTANT]
> **Why v5.1 replaces v4.4/v5.0's uncapped checklist:** In v4.4/v5.0, passing all automated engineering checks (`<= 180` phone draw calls, `>= 80%` palette, `0` lap walk-throughs, `0` `axe-core` issues) allowed an area to sum to `8.0–10.0` even when the underlying visual, audio, and gameplay craft remained at a browser vertical-slice level. **Rubric v5.1 fixes checklist inflation permanently via Hard Tier Ceilings.**

---

## 1. Global Anchor Scale (`10.0 = Flagship AAA`)

Every area is scored `0.0–10.0` (one decimal) against **real shipped games**, never against "pretty good for a portfolio":

| Score Band | Tier Name | Real-World Reference Anchor | What Defines This Tier |
| :---: | :--- | :--- | :--- |
| **0.0–3.0** | **Tier 1: Prototype / Game Jam** | 48-hour WebGL/Unity jam build | Primitive shapes, raw lighting, broken collisions/framing, no audio, unoptimized. |
| **3.1–4.9** | **Tier 2: Playable Vertical Slice ("40% of AAA")** | Polished stylized web diorama *(current baseline: `4.5`)* | Cohesive palette & mood, clean budget/a11y/collisions, working navigation, but kitbashed props, flat diffuse materials, rigid procedural rigs, flat arenas, silent world. |
| **5.0–6.4** | **Tier 3: Commercial Indie 3D** | *A Short Hike*, *Lil Gator Game*, *Alba*, *Tunic* | Full ambient + foley soundscape, bespoke hero models (zero placeholder kitbashing), PBR normal/roughness surface depth, accurate AO/lightmaps, terrain verticality & tactile per-island interactivity, reactive foliage/particles, camera/movement juice, clean HUD & framing. |
| **6.5–7.9** | **Tier 4: AA / First-Party Stylized** | *Zelda: Link's Awakening*, *Kena: Bridge of Spirits*, *Mario Odyssey* | Skinned skeletal deformation + IK, volumetric/dynamic sky & weather, real-time dynamic shadows + SSAO/SSR, multi-room/multi-elevation interconnected traversal, authored orchestral/dynamic score & systemic puzzles. |
| **8.0–10.0** | **Tier 5: Flagship AAA** | *GTA 6*, *Red Dead Redemption 2*, *Cyberpunk 2077* | Cinema-grade mocap & facial animation, dense living AI crowds & systemic physics simulation, path-traced/RTGI lighting + nanite/photogrammetry micro-detail, hundreds of hours of authored systems. |

> [!NOTE]
> **Honest Hardware Ceiling:** Under a hard `<= 3.5 MB` first-load web portfolio budget (Three.js + WebGL2 + phone `<= 180` draw calls), **Tier 5 (`8.0–10.0`) is physically unreachable** and **Tier 4 (`6.5–7.9`) is only reachable on Performance & selectively Lighting/UX**. A realistic peak for this architecture before diminishing returns is **`~6.2–6.7 / 10`** (strong Commercial Indie 3D).

---

## 2. Area Weights & Hard Tier Cap Formula

Final World Score = `0.20 × Models + 0.15 × Animation + 0.15 × Lighting + 0.25 × Interaction + 0.15 × Polish/Audio + 0.10 × Performance`.

**Anti-Inflation Rule (Hard Tier Cap):**
- Each area computes its score as `min(checklist_score, tier_ceiling)`.
- **No amount of binary engineering passes can push an area above `4.9` (Tier 2 ceiling)** unless EVERY Tier 3 structural gate for that area passes, or above **`6.4` (Tier 3 ceiling)** unless EVERY Tier 4 gate passes.
- **Hard Regression Floor:** Any broken hard budget (`> 3.5 MB` models+tex, `> 180` phone walk draw calls, `> 120k` phone walk tris, flipped faces `> 0`, `axe-core > 0`, lap walk-throughs `> 0`, broken Classic fallback, or JS console errors) caps the affected area at `<= 3.5`.

---

## 3. Six-Area Criteria & Structural Tier Gates

### A. Models & Environment Craft (`20%` weight)
- **Tier 2 (`<= 4.9`):** Cohesive stylized silhouettes, `0` flipped faces, `0` flat untextured meshes, LODs on heavy meshes, clean normals.
- **Tier 3 Gates (unlocks `5.0–6.4`):**
  1. **Zero kitbashed placeholders:** Every hero exhibit station across all 5 islands has bespoke, recognizable silhouette geometry matching its subject (no reused retail checkout counters on AI/Tinkering).
  2. **PBR micro-surface depth:** Primary architecture, wood, metal, bark, and stone carry **normal maps + roughness variation** (not flat diffuse-only textures) so grazing sunset light reveals grain, bevels, and sheen.
  3. **Hand-crafted terrain & rims:** Island cliff undersides show layered geological strata, hanging moss/roots, and varied organic silhouettes (not smooth featureless cones).
- **Tier 4 Gates (unlocks `6.5–7.9`):** High-poly sculpted hero assets with baked normal/cavity/AO maps, bespoke modular architecture kits, varied biome foliage cards with sub-surface scatter feel.

### B. Animation & Living World (`15%` weight)
- **Tier 2 (`<= 4.9`):** Smooth walk cadence (`< 2x` velocity jump), 4-stage flight arc + landing squash, exhibit `lookAt`, idle breathing/blink, animated critters.
- **Tier 3 Gates (unlocks `5.0–6.4`):**
  1. **World reactivity to player:** Foliage/grass physically parts around the owl & cat via shader displacement; footsteps spawn subtle ground dust puffs; landing triggers a tactile dust/petal ripple; flight produces subtle wingtip air trails.
  2. **Secondary motion & expressive anticipation:** Subtle squash-and-stretch / banking into turns while walking & gliding; expressive idle micro-behaviors (head tilts, ear-tuft twitch, tail/wing settle); interactive critters respond visibly to player actions.
- **Tier 4 Gates (unlocks `6.5–7.9`):** Skeletal bone skinning with smooth vertex deformation, real-time foot IK on uneven ground/stairs, emergent multi-agent AI crowd behaviors.

### C. Lighting, Atmosphere & VFX (`15%` weight)
- **Tier 2 (`<= 4.9`):** `>= 80%` sky-masked palette match, shadow hue `220°–290°`, `< 2%` pure white, distinct per-island mood, selective bloom, drifting motes.
- **Tier 3 Gates (unlocks `5.0–6.4`):**
  1. **Physically grounded per-island baked AO & lightmaps:** Every island (including AI & Tinkering) has accurate prop-footprint ambient occlusion + warm/cyan emissive bounce baked to its ground, with sharp soft-contact shadows.
  2. **Atmospheric sky & depth:** Sky dome features sun-disc horizon glow, twinkling zenith twilight stars, layered backlit cloud shading (warm sunset underside + cool lavender crest), and gentle atmospheric depth/pollen drift.
  3. **Character grounding & rim separation:** Soft dual-ring contact shadow + subtle sunset Fresnel rim lighting on the owl/critters so characters pop cleanly against dark twilight turf.
- **Tier 4 Gates (unlocks `6.5–7.9`):** Real-time dynamic shadow casting onto terrain, SSAO/GTAO, volumetric clouds & god rays, dynamic time-of-day / weather transitions.

### D. Interaction & Level Design (`25%` weight)
- **Tier 2 (`<= 4.9`):** `100%` exhibit access across keyboard/mouse/touch, `< 15s` findability, `0` lap walk-throughs, hollow oak cutaway, one interactive sequence (Tinkering ring).
- **Tier 3 Gates (unlocks `5.0–6.4`):**
  1. **Tactile per-island interactivity (all 5 islands):** Every island—not just Tinkering—has a signature in-world interactive toy or micro-discovery (Data Hub surge console pulsing all streams, AI Island swarm dispatch launching multi-agent drones, Hollow Oak interactive retro arcade cycling screens, Career Island spinning turnstile & pop-flag postbox, Tinkering Oura ring → Owl OS → crow → geese + clickable Roku remote).
  2. **Architectural verticality & landmarks:** Islands break the "flat disc + perimeter rings" feel with raised stone/deck plinths, focal terraces, framed sightlines, and distinct spatial zoning.
  3. **Clean 5-island map framing:** Desktop and phone map views frame all 5 islands and all 5 labels cleanly with zero HUD card clipping and zero tower occlusion.
- **Tier 4 Gates (unlocks `6.5–7.9`):** Multi-level walkable terrain with ramps/stairs/walkable inter-island bridges, multiple enterable interiors, physics toys & mini-games embedded directly in the 3D scene.

### E. Polish, Audio & UX (`15%` weight)
- **Tier 2 (`<= 4.9`):** `0` `axe-core` violations, keyboard focus trap & `Esc`, Classic view default intact, clean responsive cards, `0` console errors.
- **Tier 3 Gates (unlocks `5.0–6.4`):**
  1. **Complete soundscape & foley (mandatory for `>= 5.0`):** Island-specific crossfading ambient audio beds + tactile foley for footsteps, wing flaps, landings, exhibit open chimes, lantern clicks, ring pickup, Owl OS boot, crow/geese, surge/swarm/arcade/Roku/postbox toys — with a clean accessible mute toggle and zero audio bloat.
  2. **Camera & transition juice:** Smooth arrival camera fly-in on load, subtle flight FOV kick & landing settle, unobtrusive coach hint that doesn't block center composition.
  3. **Cohesive twilight HUD:** Glassmorphic twilight-accented UI cards & controls harmonized with the 3D scene while preserving strict WCAG AA contrast (`0` `axe-core` violations).
- **Tier 4 Gates (unlocks `6.5–7.9`):** Authored adaptive musical score, diegetic in-world UI, haptic/gamepad support, full cinematic intro/outro sequences.

### F. Performance & Engineering (`10%` weight)
- **Tier 2 (`<= 4.9`):** Loads cleanly without errors; passes rough asset caps.
- **Tier 3 (`5.0–6.4`):** `<= 2.0 MB` gzip first load, `<= 180` phone walk draw calls & `<= 120k` tris on all 5 islands, meshopt + WebP, LODs, Classic fallback.
- **Tier 4 (`6.5–7.9`):** `<= 1.6 MB` gzip first load, `<= 150` phone walk draw calls & `<= 100k` tris across all 5 islands, desktop draw calls `<= 220` via cross-island culling/instancing, zero shader compilation hitches, zero runtime errors.
- **Tier 5 (`8.0–10.0`):** Real-device 60–120 FPS profiled with dynamic resolution scaling, GPU-driven culling/streaming, zero GC frame spikes.

---

## 4. Baseline & ROI Leap Tracker (Starting at `994afe2`)

| Snapshot | Models (20%) | Anim (15%) | Light (15%) | Level (25%) | Polish/Audio (15%) | Perf (10%) | **Weighted Total** | Delta |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Baseline (`994afe2`)** | `3.4` | `3.8` | `4.5` | `4.8` | `4.6` | `7.0` | **`4.5`** | — |
| **Live (`61e8fef`, PR #127 + Wren `7f86796`)** | `5.3` | `5.1` | `5.7` | `5.8` | `6.0` | `7.2` | **`5.8`** | **`+1.3`** |
| **Live (PR #128, Tier-4 Extended Round)** | `5.9` | `5.7` | `6.5` | `7.0` | `6.9` | `7.5` | **`6.5`** | **`+0.7` (`+2.0` vs baseline)** |
