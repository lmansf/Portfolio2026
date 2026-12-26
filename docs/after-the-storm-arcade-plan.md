# After the Storm — reversible whole-island arcade study

**Status:** isolated, unintegrated, unapproved location. Not published. Existing Storm’s Wake / Updraft Crown and old fallback are preserved; no current game source changed. This is a fictional cartoon arcade mode, not a real-world simulation.

## Story and art direction

The normal Hollow Oak is the crow's flight home: wetland entrance, Miami storm/sewer threshold, city climb, skyline, and sanctuary. The hidden switch makes that same island briefly become a haunted after-hours arcade set, with a clearly cartoonish palette shift and paper-cut storm-echo zombies. No gore; no realistic firearm or violence. Normal plants, structures, geography and existing project links stay as they are. On exit the last normal view returns; the hidden challenge should never interrupt a portfolio visitor or change any Easter-egg progression.

One place, two meanings: the Crow tunnel serves as the discovery and trigger, the skyline as open long-lane play, old root relief and reclaimed plants as natural obstacles. The old oak is a landmark for orienting yourself, rather than a blocking prop. The sanctuary is not destroyed and remains ordinary when not playing. The whole island is the playfield; no teleport to a separate arena.

## Native terrain feasibility (provisional Hollow Oak)

Measured using actual Three.js frozen terrain and collider geometry (1402869), 0.2u grid, exact consecutive segment clearance, same terrain support used in normal navigation.

| Metric | Storm | Updraft |
|---|---:|---:|
| Main component | 4057 cells / 162.28u² | 3273 cells / 130.92u² |
| In graph 2-core | 4023 / 99.16% | 3243 / 99.08% |
| Longest sampled contiguous straight lane | 16.08u | 13.92u |
| Widest multi-segment loop lengths | 8.8 + 11.4 + 12.2 + 4.7u | 9.2 + 12.0 + 10.9 + 5.0u |
| Lowest clear lateral center-width across main lanes | 1.2u | 0.8u |
| Worst removal of a single main grid point | isolates 34 edge cells (1.36u²) | isolates 7 edge cells (.28u²) |
| Individually clear spaced spawn anchors outside project radius | 10 | 10 |

Storm is mechanically stronger. This is not a playthrough. Lateral width is a clear-center traversal measure, not absolute visual width. Keep the current walkable perimeter and map; no enemy spawning in isolated pockets, within the hollow entrance, near the owl, or outside the connected principal component. Refine visually narrow paths and any unavoidable dead-ends before mode implementation. Storm's long outer marsh→city→summit→return loop and central alternate via archive approach can support player routing without forced camera. Mark legal edge return points in the mode only. Normal existing home-to-other-island gates remain usable when not playing.

## Round state / control contract

State machine: `normal → offered → active → ended → normal`, with `active → paused` on explicit pause/visibility loss and `paused → active` only by explicit resume. `ended → active` on Restart with fresh round-local state. `offered → normal` on decline. A single `restoreWorld` transaction is used for Exit, Escape, route change, load error, and completion; no latent timers or held keys survive. Hidden switch opens explicit opt-in, not a forced mode. Existing Crow and Owl Park information remains accessible normally.

Activation captures current island, owl placement/orientation, normal input handlers, HUD roles/visibility, camera yaw/pitch, interaction/collision state, visual material/light references, and quest flags without mutating persistent progression. Mode state contains two hearts, magazine 5, reload timer 0, score 0, elapsed 0, pause/glide state, enemies and transient effects. Only round-local mode changes are applied. Exit restores captured controls/HUD/camera/material references, releases captured input, stops all round-local emitters/timers, clears temporary enemy graphics, and restores the valid nearest normal trail point if needed. Never restore stale held keys.

Desktop controls: WASD or arrows movement, Q/E camera, Shift roll, left click arcade action. Space disabled and not shown in bottom-right legend. No reload control: after fifth shot start automatic timed refill with visible magazine indicator. Mobile movement/roll and distinct fire button; tap aim/fire must not activate click-to-move, interact, ring, or camera pan. Explicit Exit/Pause/Restart button remains discoverable and accessible independent of movement; keyboard Escape returns to normal. Repeated key/tap events are gated by state ownership; pointer capture cleared on transition. No shooting outside active mode.

Motion: existing owl waddle 1.4u/s; fictional opponents slightly slower; Shift roll remains existing speed/kinematic profile. Arcade action is imaginary light projectiles; broad cosmetic effect and simple game-only hit detection. Opponents require two game hits, owl two game hits; avoid real-world realism. A single logical action uses one magazine unit, fifth starts automatic refill; no actions during reload and no real weapon simulation. Opponents use bounded nearest-route navigation, not perfect tracking. Spawn telegraph and distance gate; no overlap with player or legitimate exits. Render capped active opponents/shared low-poly mesh/material and simple effects.

No jump or powered flight. Crossing terrain edge uses natural downward glide without altitude gain; after crossing a safe return threshold, fade/return to latest grounded clear point on the same island. This is not a free escape loophole: survive only via movement and roll, no other island travel while active. No indefinite fall, no cross-island landing, no forced teleport unless a fall/exit safeguard needs it. Never spawn or recharge opponents at that return marker during glide; no unfair contact hit during restore transition. If the route is unavailable, offer explicit exit instead of a soft-lock.

Round end freezes round timers and input, shows score and replay/exit. Optional Best score is a single numeric value in local storage only, no network or PII. World exploration and flight immediately resume after leaving.

## Go/no-go before integration and release

1. User confirms provisional island; choose normal landscape candidate before integrating. Whole-island narrative and visual goals scored independently, not inflated because arcade is fun. Layout creative target 9.5, ordinary project art/narrative >9. Never sacrifice existing portfolio access or mobile usability.
2. Repeat full ordinary 390/320 play, both project panels, real hidden Oak + Blackbird/other quests, all eight guided flight legs and callbacks. With gameplay mode active, cover all three main long routes, two independent escape directions, nearest alternate, no input hijack, no firing outside mode, no jump/flight escape, safe glide return, no enemies trapping a player at exits.
3. Play multiple real desktop/touch rounds: shot 1–5, auto-reload/no sixth shot before reload, two-contact loss, score increments once per completed enemy, pause/resume freezes timers, Restart clears mode, Exit restores every normal control/HUD/flight. Verify mode hidden switch can be ignored; no route or quest depends on mode. Compare actual matched phone software frame pacing and cold arrival; real iPhone gate still needed. No publish without user's review approval.
