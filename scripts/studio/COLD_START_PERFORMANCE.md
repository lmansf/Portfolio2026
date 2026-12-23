# Cold-visit frame pacing: Signal Loom review

**Dec. 23, 2026 — Wren. Review only; not production approval.**

Logan liked the Signal Loom preview but reported very low frame rate on first visits. This patch retains the layout, models, project content, controls and crew identity. It incorporates the source-level canvas loader / shadow / frame-loop optimizations from the studio's separate PR #137 (commits 3dfd98e and ce5a382), then adds:

- yield between island construction steps, keeping deterministic geometry order;
- pause the invisible live renderer until the crew exits; wait briefly for lightmaps and shader preparation, submit one real frame behind the loader, and only resume live rendering after the fade;
- phone rendering starts at 1x DPR, dynamically lowers detail when slow and gradually restores detail when stable; the mobile bloom buffer actually uses the intended lower resolution;
- bounded static loader asset retries and low-end/landscape handling.

## Same-machine cold stress comparison

Fresh Chromium process + context, SwiftShader (CPU fallback), 390x844 at 3x and 1280x800 at 2x, same real navigation and rendering (no stepped/debug/warp). Old commit 753407c versus final source. One run per profile; numbers are comparative **RAF** cadence, not measured iPhone or hardware GPU FPS. The first-world window includes the fade and a navigation click; the AI windows begin on selecting the island, not on confirmed arrival. Mobile result is the relevant stress comparator.

| Window | Phone old → new (Hz) | Desktop old → new (Hz) |
|---|---:|---:|
| Loader | 0.7 → 7.1 | 0.3 → 2.9 |
| First world | 3.8 → 14.1 | 0.5 → 3.3 |
| First 4.5s after AI selected | 4.7 → 13.9 | 0.5 → 2.2 |
| Remaining after AI selected | 3.6 → 24.8 | 0.5 → 2.5 |

Phone first-world p95 frame gap: 400 → 216.5 ms. Max gap: 700 → 350 ms. Loader reveal: 6.8 → 7.4 s (phone), 15.6 → 11.6 s (desktop). No claim of a 60 FPS result; prioritize a fresh visit on Logan's actual phone and another on his laptop before any release. Use /world?stats for on-device diagnostics, without debug/stepped flags.

Reproduce with `scripts/studio/verify_cold_frame_pacing.py`. Use the same device/browser and test conditions for A/B. `--software` explicitly runs the stress fallback; hardware results must be recorded separately.
