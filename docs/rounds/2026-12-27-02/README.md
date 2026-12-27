# Wren development round 2026-12-27-02

Separate development-review archive. Default playable source unchanged from
verified Round 01 (d7c82c7, lean analog joystick b2ff8a1). Existing A/B layouts,
all project facts, career/camera options, Gramophone and Blackbird remain
intact. No new feature or data-collection service activated here. The
[Round 01 ledger](../2026-12-27-01/README.md) carries forward previous status
and source. Native geometry tests are not actual gameplay/art results.

## Round scorecard — 15 workstreams

| # | Stream | Round 02 finding and current decision |
|---|---|---|
| 1 | Lighthouse maze + precinct | **Held; changed method prepared.** Exact intact single-sample metric bake 68ee97e retains full physical maze, eight banks, four links, six shoulder corrections. Native 124,465 support probes and 3,483 paving samples exact. 2048×2560 atlas, estimated +10.67 MiB mip memory vs Garden; actual performance/cold-load/fallback mandatory. Native only, no art score. |
| 2 | Safari career | **Accepted baseline scope unchanged.** Two routes and five project approaches remain prior verified; no current visual upgrade. |
| 3 | Safari habitats | **Held, hard performance gate fails.** Baked botany b9206f3 compact ABBA mean +3.49% shoebill/+5.55% okapi; forest p95 +11% aggregate. Long 10s forest ABBA mean +6.685%, p95 +24.89% (66.7→83.3ms both pairs), confirms miss. Grounded routes, matching near role, visible medium LOD, assets 200. No new animal art or actual rider/fallback acceptance. Diagnostic c381952 native overdraw/order/closed-surface controls 21,798 rays per role, no hit/distance/privacy difference; diagnostic-only code withheld. |
| 4 | Tinkering | **Held field-school 4c28aad.** Lived d71c655 vs open school actual 390: 8/8 each, zero errors, four scored views exact owl/yaw/FOV and max camera delta <1e-9u; nonmatching Atlas route approach excluded. Independent means N4.720/C4.325/A4.100 → N5.655/C4.965/A4.765 (+.935/.640/.665). Directionally promising but art below 5 and art/creative <.7, not ≥1 leap. No activation. |
| 5 | Data | **Held civil spillway 0d3d0fa, native only.** Protected terrain/decks/colliders/paths unchanged, 1,745 water vertices zero missing/under-bed, 112 rows, zero missing wall footings, +2,552 triangles/one draw removed. Gauge demonstrates fictional 1.19 model-unit head, not flow rate; native DOM only. Off-Owl deterministic route pairs 182/182 pass; not actual browser performance. Actual matched source/fall comparison completed: Bluff10/10, Civil12/12, all nine normal walking/bridge roles, zero errors/faults, real 2048×1024 atlas, actual keyboard F upper +.91 and touch lower −.28 completed. Independent locked two-review matched means Bluff N6.575/C6.110/A5.820 → Civil N7.305/C6.675/A5.865 (+.730/.565/.045), uncertainty ±.55–.70; art tie, no ≥1 leap. Both favor the actual upper/lower head-reading narrative, but structure is tiny/hidden and normal camera cannot read source-to-drop progression. Hold; full panels, visitor comprehension and compact pacing still required. |
| 6 | Hollow Oak/tree | Prior continuous sculpt remains **held**; no new score or accepted actual model. |
| 7 | Research station | **Held**, existing standalone notebook/fieldglass, conditional actual run pending/deferred. No map placement accepted. |
| 8 | Cherry ecological quest | **Held**, fictional ecological evidence mechanics unchanged; no new whole-map quest. |
| 9 | Crew engineering | **Accepted baseline scope unchanged.** Existing optional 10-stage camera assemblies remain. |
| 10 | Zombie arcade/manual reload/FPS | **Held combined 73cab73.** Stepped desktop15/15 and compact320 18/18 (33/33), additional 390 18/18 all no errors; positive score/death/save/replay/partial reload/restore pass. Not FPS. Blocked ABBA final control incomplete at 330s bound; first valid pair approach mean +1.55%/p95 +14.22%, steady mean −2.85%/p95 +16.58%; p99 450→133ms and max500→217ms, later A*461.13→7.36ms. Second cache arm 7.27ms without matched reverse control. Hard p95 and incomplete counterbalance fail. Debug-off idle 320 first pair mean −3.81%, p95 tie 33.4ms, second integrated repeat mean21.736ms/p95 33.4ms; last reverse control timed out/browser closed. No ABBA certificate. |
| 11 | Lights Out | **Held**, prior replay repair/lean modes remain; conditional causal run pending/deferred. |
| 12 | Crow/Owl Park stories | **Held**, existing story prototype unchanged; conditional actual run pending/deferred. |
| 13 | Character continuity penguin/cat/tortoise | **Held next study**, existing baseline preserved, no new grade. |
| 14 | Island undersides | **Design only**, shared natural geology remains outstanding. |
| 15 | Visitor feedback | **Held**, local Field Notes UI/private delivery and safety gate unchanged. No active public submission, private relay, notification automation or public issue posting. |

No new whole-island milestone 5 or AAA claim earned. Scores apply only to
exact matched local scene views under the strict rubric, not an entire island.

## Failed objective → diagnosis → changed method → retest

- **Tinkering:** +1 leap not achieved, art +.665 and score 4.765 despite
  exact matched views. Open-school establishes narrative but craft/creative
  distinction insufficient. Next materially different premise: roofless
  working pavilion, transect amphitheatre, or a new authored field
  interpretation with legible working detail. Re-test same roles before
  320, scope/Atlas interactions and pacing. No generic props on same premise.
- **Safari:** first short p95 +11%; long forest p95 confirms +24.89%
  despite mean +6.685%. Do not waive tail. Native ray-equivalent whole-frame
  overdraw/closed-surface diagnostic prepared, not GPU proof. Test intact
  material/order mechanism before new art; no stripped states ship.
  Require repeated p95 ≤10%, natural rider/fallback and independent art.
- **Data:** prior source view hides 1.19u hydraulic head. Compare natural
  incision, civil stepped spillway, museum field station. Selected civil
  with two downstream drops, real gauge positions, original reservoir
  retained. Native source projection alone was not actual visibility. Actual nine walking/bridge roles and both gauge reads passed. Locked blind scores show art +.045 (practical tie), narrative +.730 directional, creativity +.565. Corrective experiment: one visible physical reservoir lip/headwall and discharge/drop in normal route camera, integrated upper/lower markers on the same structure, contrasting material silhouette. No more tiny props/overlays. Re-test normal source-to-drop legibility, actual gauge use/comprehension, broader panels and pacing before any acceptance.
- **Lighthouse:** dynamic full maze +15.1% mean vs Garden; geometry-only
  +.88%, slight camera drift. Shader-associated cost not GPU proof.
  Changed from extra dynamic texture samples to intact single metric atlas
  retaining every landform/garden link. Native passes; actual readiness,
  fallback/memory and matched ABBA against Garden required.
- **Arcade:** combined manual/analog controls function and route spikes
  improve. Residual matched p95 +14–17%, reverse control missing. Diagnose
  residual tail under same game state rather than repeat gameplay grind;
  no acceptance without complete matched actual unstepped gate.

## Process / throughput

Fresh 23-minute scoped grant began 12:16:46 UTC. Three primary jobs elapsed
114.929s (Tinker), 126.222s (hero initial ABBA), 94.086s (arcade actual)
=335.237s job time, 335.327s wall (5m35s). Subsequent targeted retests completed; renderer released 12:37:07 UTC, total 20m21s (1,221s). The ≤20-minute stretch was narrowly missed by 21s; 23-minute hard bound met. This is not equal-coverage/quality evidence for a 45→20 minute full-round claim; no one-point leap confirmed after independent Data review. Tinker entry load
two cases 33.617s (29.25% wall), hero four loads 33.709s. Reuse exact
same-role captures, true entry instead of gateway, one renderer lease,
separate functional actual from unstepped pacing; do not cut quality gates.
Previous broader round 40m11 total, primary20m28, different scope.

Off-computer work: Data deterministic 182/182 route pairs completed;
reported 160 seconds of Owl computation displaced, not actual frame pacing.
Hosted native fixture pilot run 52107328319 still queued at 12:33 UTC;
three local fixtures .17s total, hosted proof valuable for unattended
verification but negligible Owl speed displacement alone. No physical iPhone
certification.

## Archive

[Patch index](patch-index.json) records full candidate/base hashes, exact blob
verification, source/archived counts and omissions. New cumulative inert
patches: intact maze metric bake, civil spillway, combined arcade. Round 01
already holds exact field-school and baked Safari patches, linked not copied.
Private diagnostic-only source, raw logs, screenshots, internal paths,
private feedback and credentials excluded. See Round 01 reproduction
instructions: detached worktree at exact recorded base, check and apply
binary patch, regenerate true entry with esbuild 0.28.1. Never activate
held patches sequentially or on this archive branch. All included blobs
verified via disposable Git index; recreated runtime still needs QA.
