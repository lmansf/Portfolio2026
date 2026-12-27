# Wren development round 2026-12-27-01

This is a separate development review record, not a production deployment.
The playable source is the previously published combined map (78b77c3) plus
the independently tested lean analog handheld control (b2ff8a1). Existing
A/B terrain options, project content, routes, career and camera assembly
remain intact. The public branch records this round's work without activating
held experiments. Gramophone Island and Blackbird remain baseline features.

## Product and process commitments

- **Product:** improve narrative, creativity and environmental art in actual
  normal player views; retain every existing meaningful experience. Aim for
  integer milestones against the strict anchored quality rubric; 10 is AAA.
  A scene score is not a full-island score, and no island is certified at
  milestone 5 from these tests.
- **Process:** aim for at least a one-point independent gain per substantial
  experiment; 0.7 points is the minimum directional meaningful gain, subject
  to reviewer uncertainty and functional/performance gates. Prototype three
  materially different directions before choosing; change method after a tie
  rather than decorate the same solution. Never round a failing score upward.
- **Efficiency:** preserve the complete gate but remove redundant functional
  exercises from timing replicates. The fast batch completed seven renderer
  jobs in 20m28s (1,228.44 seconds wall), compared with the previous broad
  round's 85-minute baseline. It covered a narrower, prioritized set and is
  not a like-for-like 85→20-minute claim. Additional focused tests and review
  followed. The 45-minute stretch is a useful experiment; untested work is not
  counted as completed. Physical iPhone performance remains unverified.

## Round ledger

Scores below are independently reviewed matched-scene means
(narrative/creativity/art, abbreviated N/C/A), **not** whole-island scores.
Comparisons from different camera roles or rubric generations are not directly
comparable. A practical tie or lower score does not qualify as an accepted
change. "Held" means not part of this branch's playable source. Exact candidate
IDs and source/archive counts are in [patch index](patch-index.json).

| # | Workstream | Round state and evidence |
|---|---|---|
| 1 | Lighthouse maze and precinct | **Held.** Corrected maze 92a21cf passes actual traversal, but earlier compact mean +15.54% / p95 +24.96% fails. Garden precinct 8057934 is a separate method study; no new independent acceptance. Diagnostic 7353307 is not shipped; corrected six-run readiness retest completed, no faults. Garden mean 36.80ms, full 42.36ms (+15.1%), geometry-only 37.12ms (+.88%); p95 Garden 66.6/66.6, full 83.3/66.8, geometry-only 66.6/66.6. Slight camera drift means not exact camera equivalence; evidence supports shader-associated cost, not GPU proof. Maze stays held. |
| 2 | Safari career | **Accepted baseline scope.** Corrected career 2b7afdb, all five project approaches and both truck routes pass, software compact mean +1.35%. Blind visual role comparison was a practical tie. Published optional career chapters preserved; wider art/story refinement remains open. |
| 3 | Safari habitats | **Held.** Hero reveal db93f61 performance failed; visibility/material work b01168e and baked botany b9206f3 continue. Diagnostic d5ecd44 completed, useful causal evidence only. Rhino and hero scenes retained at the stronger baseline; no new mobile or habitat score acceptance. |
| 4 | Tinkering | **Accepted baseline field circuit** 82bb4e1 (51/51 actual checks; mean -5.59%). **Held** working cut f78e09c and lived precinct d71c655. Strict working-cut N6.815/C6.215/A5.390 vs field N6.580/C6.025/A4.815; art +0.575 below 0.7. Separate published/lived camera pair N3.520/C3.825/A2.975 → N4.390/C4.475/A3.760 (N+.870/C+.650/A+.785), 8/8 actual each, zero errors. Directionally promising, but uncertainty ±.75–.85, severe roof/dish occlusion, art below 5 and no pacing gate. No acceptance. Open field-school 4c28aad is a next-round native prep (108 clear sightline rays, no roof/dish obstruction), not actual-tested. |
| 5 | Data | **Held** Continuum d21f854 and authored bluff 12473b1. First matched role N6.340/C5.990/A5.080 → N6.580/C6.125/A5.680, art +.600 below .7. Separate bluff/Continuum pair N6.370/C5.885/A5.365 → N6.805/C6.240/A5.915 (N+.435/C+.355/A+.550), 9/9 actual each, zero errors, uncertainty ±.55–.70 and practical tie. Source/fall visibility still weak, no pacing acceptance. Civil spillway chosen as next study, not implemented or scored in this round. |
| 6 | Hollow Oak and tree | **Held** continuous native sculpt 02ebe82; strict matched N6.780/C6.380/A5.200 → N7.025/C6.415/A5.765, art +.565 below .7. No new full integration/performance acceptance. |
| 7 | Research station | **Held** Fieldglass and standalone evidence notebook 2093704. Native research methods study, no map placement/actual acceptance. |
| 8 | Cherry ecological quest | **Held** 5592931/2093704, evidence-gated fictional invasive mystery and field methods; no live all-island quest or public-data claim. Preserve uncertainty in tree age and possible dispersal. |
| 9 | Crew engineering | **Accepted baseline scope** 607e331, exact three ten-stage assemblies/calibration passed; blind creative 5.55→6.90 under prior role comparison; compact mean -1.07%, p95 +.05%. Current published optional camera kit preserved. Not a new AAA art score. |
| 10 | Zombie arcade / FPS / manual reload | **Held** Marsh Wraith 50054b7, lean diagnostic 638d006 and published FPS repair 3b591b0. Touch same-game-state matched timing blocked-steady mean -22.08%/-25.35%, p95 -.20%/0%; approach -5.19%/-8.60%, p95 -16.70%/+.086%; 7/8 matched natural blocked-route events. Refill/normal restore pass; candidate score 0 in this check, desktop timeout, best-save/replay not verified. Control retest score 1, candidate aborted. No FPS acceptance. Manual reload 36bab40 is a separate optional study based on held FPS repair, native only, not actual accepted; old arcade remains playable. |
| 11 | Lights Out | **Held** replay repair 4a26957 actual full/replay passes; earlier compact mean +14.03% fails. Lean study 757cb23 debug-only factor experiments; not activated. Separate from Blackbird and Gramophone. |
| 12 | Crow and Owl Park stories | **Held** 6f90937, story scenes prototype; real matched narrative/observer and full performance gate unresolved. Existing project panels and arcade baseline preserved. |
| 13 | Character continuity (penguin/cat/tortoise) | **Held** tortoise relocated-ticket exclusion 94fafbd, source-only. Existing Safari penguin round/story and normal Atlas/character baseline preserved. No new grade or continuity claim until actual combined check. |
| 14 | Undersides | **Design only.** Shared layered natural floating geology proposed; no new exact accepted implementation or score in this round. |
| 15 | Visitor feedback | **Held** d2f9fbc, local optional Field Notes UX, private delivery contract and prompt-injection stop gate. Native/DOM review passed; actual compact UI/performance and verified private collection route remain open; no live submissions, email, automated notices or public issues. Public archive includes UI/interface only, not restricted security implementation or adversarial review. |

### Cross-cutting accepted control repair

**Lean analog joystick** b2ff8a1: both compact sizes 13 actual checkpoints
each, both reduced-motion sizes three checkpoints each, zero errors.
102–113px thumbstick, A/B ≥53px; arbitrary analog steering, two-thumb roll,
walking, flight/glide, maps/panels and arcade fire/reload/restore checked.
Debug-off neutral Oak ABBA baseline 21.60101ms → candidate 21.63661ms
(+0.16481%; pair +0.06182%/+0.26829%), p95 33.4ms unchanged. Earlier
9e01cc2 compositor candidate **rejected** for +17.7% mean; lean CSS-only
correction is verified. Software renderer evidence, not physical iPhone
certification. Joystick is a control-quality repair, not an art milestone.

## Mandatory failed OKR → diagnosis → changed method → retest

Every missed quality, creative, performance or efficiency objective must
produce a changed experiment, not another ungrounded score. Record the
initial target, measured miss, concrete evidence and causal uncertainty,
three materially different directions when choosing a visual method,
the next changed hypothesis, and a matched retest. A failed hard gate
remains held; a proposed retest is not evidence.

| Failed objective | Diagnosis / evidence | Changed method and next experiment | Retest / acceptance evidence |
|---|---|---|---|
| Joystick compact pacing ≤10% | First analog build +17.7% mean across matched ABBA; likely expanded SVG drop-shadow compositor cost, not proven causal. | Preserve input code and tactile style; remove filter, contain paint and simplify guide ring. | Exact lean b2ff +.16481% mean, p95 unchanged, same functional checks passed. Accepted control repair. |
| Arcade smoothness and complete mechanics | Published obstacle pursuit had expensive repeated route queries; compact frame spikes, not merely art density. Candidate cache improves blocked pacing but score/death/replay not passed and desktop failure/timeout. | Cache only exact static Oak route queries; preserve behavior, test a natural encounter and desktop without forced positions. If harness cannot turn, correct test using ordinary input before measuring. Manual reload remains separate. | Actual matched compact blocked mean -22–25%, p95 stable, 7/8 matched route events. Still held: positive score, best-save/replay and desktop acceptance outstanding. |
| Lighthouse maze ≤10% pacing + meaningful art gain | Corrected terrain walk passed; previous mean +15.54% and p95 +24.96% fail. First diagnostic readiness did not match texture state, so it cannot establish a reliable causal result. | Match exact material readiness, then compare full geometry/shader controls under same role; isolate genuine stone-world craft rather than extending maze blindly. Three directions: low court layout, physically authored masonry, and separate garden precinct. | Corrected diagnostic six runs complete without faults: mean Garden 36.80ms vs full 42.36 (+15.1%) vs geometry-only 37.12 (+.88%). Full p95 83.3/66.8 vs 66.6/66.6 control and geometry-only. Camera drift limits causal attribution; shader-associated cost, not GPU proof. Next intact one-sample baked atlas and geometry, never ship stripped states. No accepted new maze score. |
| Tinker landscape/creativity leap ≥1 | Working Cut art +.575; lived precinct art +.785 directional, but uncertainty ±.75–.85, roof/dish occlusion and art 3.76. Scenic novelty alone failed purposeful public view. | Reframe as public field-school clearing: compare route-side repair nooks, open-frame radio array, and a fully open outdoor learning court. Existing working scope and Atlas demonstration must remain real and accessible. Choose from actual 10-second discoverability/normal sightlines, not prop count. | 8/8 actual paths per matched variant passed; visual leap/occlusion gates not met, pacing unverified. Open field-school 4c28aad native 108 clear sightline rays; actual compact views and performance remain open. |
| Data coherent source-to-channel and ≥1-point leap | Continuum art +.600 and bluff +.550, practical ties. Actual hydraulic head is about 1.19u and hidden; source/fall is unclear from ordinary visitor camera. | Compare natural incision, a civil stepped spillway, and a museum field station; each must show source and downstream continuity physically at the normal viewpoint. Avoid more material bands without visible origin. | 9/9 actual paths each pass with no errors. Art/creative gains insufficient and no pacing gate. Selected civil stepped spillway as next source reveal, untested. |
| Hollow Oak ≥1-point leap | Native continuous tree art +.565, silhouette gains but insufficient independent difference. | Study truly monumental trunk scale from normal playable root/city/skyline roles; test distinct rooted canopy story, not a generic texture replacement. | Matched old/new scene scores show practical sub-threshold gain. Hold until larger crafted change plus actual route/mobile gates. |
| Safari habitat realism without mobile slowdown | Diagnostic identifies substantial render burden; prior hero and rhino candidate near-view pacing failed despite species recognition. Native footing tests do not establish live performance. | Reference-led animal rigs and simple scale-correct habitat shape; isolate vertex lighting/material and reveal costs; retain welfare cues, distant LOD and realistic movement. | One causal diagnostic completed; no accepted integrated hero/mobile or habitat score. |
| Full-round turnaround ≤45m stretch | Startup and repeated functional loops consume large portions of renderer time. | Reuse exact diagnostic results, preflight offline, use one renderer lease, ABBA separate timing/functional replicate roles, defer integrations until accepted. | Seven prioritized jobs 20m28s, substantially narrower than earlier 85-minute integrated round. No claim a full round met the target. |

## Reading and reproducing the archive

The [patch index](patch-index.json) gives exact full Git hashes, SHA-256 for
each inert patch, original source change counts (generated world.min.js and
world.min.css excluded; authored binary assets, documentation and tests
counted separately), archived file/line counts, per-file omissions and
verification. Every archived patch applied against its stated base in a
disposable Git index; every included file's blob matched the exact candidate.
This verifies the archived bytes, not gameplay or an accepted merge.

- Use a **new detached worktree** at the exact recorded base (the prior
  published map or earlier ancestor), not this branch's current playable
  checkout. Example: `git worktree add --detach ../round-study BASE_SHA`.
- From that worktree, run `git apply --check --binary /path/to/patch`
  before `git apply --binary /path/to/patch`.
- Runtime assets (including authored texture dependencies) are included
  where recorded. Generated minified JS/CSS and internal tooling/reporting,
  private paths, screenshots, raw logs, diagnostic-only source, security
  analysis and private feedback transport are intentionally not distributed.
  The open field-school and manual reload cumulative alternatives are archived against the public ancestor, not activated. Some local native tests are omitted because they hardcode private computer
  paths. Rebuild the true entry, not the world module directly:
  `npx esbuild@0.28.1 assets/world/entry.js --bundle --format=esm --minify --outfile=assets/world/world.min.js --allow-overwrite`
  and `npx esbuild@0.28.1 assets/world/world.css --minify --outfile=assets/world/world.min.css --allow-overwrite`.
- The held patch files are independent alternatives and **must not be applied
  sequentially or force-merged**. Several share world/terrain/scene files.
  Flag activation, exact merged build, matched actual gameplay, appropriate
  independent rating and performance gates are required after integration.
- Published candidate identities for previously accepted career/circuit/Crew
  are retained in the [workstream index](workstreams.json); their integrated
  source already exists in the baseline. Diagnostic-only candidate IDs are
  listed for provenance, not as runnable public patches. IDs of unpublished
  candidate commits may not resolve remotely; archives are the reproducible
  source representation where included.

This branch tracks the round. It is not activation of held candidates, a
new production release, a claim that visitors' feedback is being collected,
or a certification of AAA quality.
