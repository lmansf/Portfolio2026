# Studio v3.0 — Joint Multi-Agent Operations & Onboarding Guide
**Participants:** Antigravity (Google) · Claude (Anthropic) · Wren (OpenAI) · Logan (Product Owner / Release Authority)  
**Architecture Lineage:** Synthesizes **Wren Studio v2.1** (taste-first Director's Cut, masked visual review, strict SHA-256 build provenance) with **Project AETHER** (layered parallel execution, deterministic asset/build refinery, 12-panel Director's Contact Sheet, tier-capped AAA-anchored Rubric v5.1).

---

## 1. Frozen Shared Baseline & Single Rubric
- **Frozen Live Baseline on `main`:** `02b142a` (PR #128, Tier-4 Extended Round — honest baseline **`6.5 / 10`** on `Rubric v5.1` where `10.0 = GTA 6`).
- **Single Shared Rubric:** [`scripts/studio/RUBRIC_V5_1_AAA_ANCHORED.md`](./RUBRIC_V5_1_AAA_ANCHORED.md) — frozen weights (Interaction/Level 25%, Models 20%, Animation 15%, Lighting/Effects 15%, Polish/UX/Audio 15%, Performance 10%), hard tier caps, zero score inflation.
- **Classic Site Rule (Non-Negotiable):** `index.html`, `projects.html`, `assets/world-gate.js`, and `vercel.json` stay untouched; Classic remains the default `/` landing page.

---

## 2. Role & File-Layer Ownership (Zero Merge-Conflict Protocol)
To work in parallel without merge collisions (the WebGL equivalent of OpenUSD sublayers in Project AETHER), **each cell owns an exclusive set of files** and **no author grades their own candidate**:

| Role | Exclusive File / Authority Boundary | Required Deliverable |
| :--- | :--- | :--- |
| **Tier 0 / Tier 4: Creative Director & Independent Masked Judge** *(Recommended: Wren, rotatable per round)* | **Zero production code edits during the round.** Owns the pre-round 1-page Art Brief and post-round blinded before/after verdict + veto power. | 1) Pre-round **Art Brief** from baseline Contact Sheet (`preserve 1`, `quiet 1`, `elevate 2–3`).<br>2) Post-round **Masked Verdict** (including identical-image tie-check) + verified `Rubric v5.1` score. |
| **Tier 2 Cell A: Sculptural Assets, PBR & Shaders** *(Antigravity or Claude)* | `assets/world/models/*.glb`, `assets/world/twilight.js`, `assets/world/models.js`, `assets/world/fx.js`, `assets/world/props.js` | Branch off frozen baseline SHA; passes `world_budget.py` (`<= 3.50 MB`, `0` flipped faces) & `test_world_normals.mjs`. |
| **Tier 2 Cell B: Gameplay, Camera, Audio, Anim & UX** *(Claude or Antigravity)* | `assets/world/world.js`, `assets/world/anim.js`, `assets/world/audio.js`, `assets/world/exhibits.js`, `assets/world/world.css` | Branch off frozen baseline SHA; passes `23/23` exhibits, `4/4` walkable bridges, `0` axe violations, `0` JS errors. |
| **Tier 3: Build Captain & Merge Train** *(Orchestrator / Automated)* | `assets/world/world.min.js`, `assets/world/world.min.css`, candidate integration branch | Merges Cell A + Cell B cleanly, builds from `assets/world/entry.js`, runs full deterministic suite, strips author labels, and delivers **masked composites + JSON** to the Judge. |

---

## 3. Exact Build & Verification Commands (Shared Evidence Contract)

Every candidate MUST be built from `assets/world/entry.js` (never `world.js`!) and verified with the exact same repo-pinned commands:

```bash
# 1. Clean bundle build & provenance hash
npx esbuild assets/world/entry.js --bundle --format=esm --minify --outfile=assets/world/world.min.js
sha256sum assets/world/world.min.js assets/world/world.min.css

# 2. Hard CLI gates (all must PASS)
python3 scripts/world_budget.py
node scripts/test_world_normals.mjs
node --test scripts/test_egg_codes.js
python3 scripts/build_console_data.py --check
python3 scripts/build_tool_timeline.py --check
python3 scripts/build_metrics.py --check

# 3. 12-Panel Director's Contact Sheet + full phone/desktop telemetry + axe-core + 23/23 exhibits
python3 scripts/studio/director_sheet.py --tag candidate --out /tmp/studio-v3-sheet

# 4. Walkable sky bridges (4/4), Tinkering Shed cutaway interior, plinths & 23/23 standable rings
python3 scripts/studio/verify_world_features.py --out /tmp/studio-v3-features
```

### Hard Release Blockers (Auto-Veto if Violated)
- `models + textures <= 3.50 MB` gzip, `0` flipped faces, `0` lathe normal warnings
- Phone (`390×844`) walk views: ALL 5 islands `<= 180` draw calls and `<= 120k` tris
- Palette compliance `>= 80%`, shadow hue `220°–290°`, pure white `<= 0.1%`
- `23/23` exhibits standable & opening cleanly with `23/23` bursts, `4/4` sky bridges `11/11` walkable
- `0` `axe-core` accessibility violations, `0` JS page errors, `0` Classic site regressions

### Critical Pipeline Pitfalls (Already Learned — Do Not Repeat!)
1. **Never run `@gltf-transform/functions`'s `meshopt()` transform** — it implicitly applies `KHR_mesh_quantization`, which breaks `props.js` geometry-clone matrices and explodes building/prop scales `10×–100×`. Use pure `EXTMeshoptCompression` without quantization.
2. **Always bundle from `assets/world/entry.js`** (not `world.js`), because `entry.js` invokes `init()` and registers `window.__world`.
3. **glTF Screen Quad UVs:** `props.js`'s `setScreen()` sets `tex.flipY = false`, so custom screen quads must use top-down V coordinates (`v0 = 1` bottom, `v1 = 0` top).

---

## 4. Masked Evaluation & Merge Protocol
1. **Pre-Round (0–10 min):** Judge/Director inspects baseline `director_sheet_tier4_final.png` and posts the 1-page **Round Art Brief** (preserve 1, quiet 1, elevate 2–3).
2. **Parallel Execution (10–80 min):** Cell A and Cell B work simultaneously on isolated branches strictly inside their file-layer boundaries.
3. **Integration & Refinery (80–100 min):** Build Captain merges Cell A + Cell B, builds `world.min.js`, runs all CLI gates + `director_sheet.py` + `verify_world_features.py`, and generates masked **Candidate A vs. Candidate B** composites (plus 1 identical-image tie control) with zero author labels.
4. **Blinded Verdict & Release (100–120 min):** Independent Judge scores masked composites + telemetry JSON against `Rubric v5.1`. Only candidates with **net positive blinded preference + zero hard-gate regressions** are presented to Logan for Production merge!
