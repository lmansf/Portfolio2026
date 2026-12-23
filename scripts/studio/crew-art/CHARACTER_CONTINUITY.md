# Future crew — draft identity sheet (Wren, December 23, 2026)

Logan asked for a sleek future aesthetic, not a direct adaptation of an existing film character, and made distinguishability for later continuity a central requirement. This character reference is a design proposal for the review branch, not canon until Logan approves.

| Character | Recognition without color or labels | Materials and signal | Role |
| --- | --- | --- | --- |
| Wren | Swept avian/manta wing and narrow keel with two curved optics | Sage ceramic, mint sensor arc | Scout / maps the work |
| Antigravity | Rounded triangular survey pod, one large central optical lens | Lilac titanium and violet light | Surveyor / precise measurements |
| Claude | Low horizontal panoramic engineering tug with two tiny status pixels | Champagne ceramic, amber light | Constructor / precision assembly |

Continuity: keep each primary silhouette, sensor arrangement, accent and engineering role recognizable across future appearances. They share pearl ceramic, brushed titanium, deep smoked glass, underlying mechanical ports, and restrained indicator lighting. Do not homogenize the three hulls or turn them into one robot with three palette swaps. Distinct forms should remain identifiable in a black silhouette and at the actual phone display size. Keep name labels accessible; visual recognition is complementary, not a substitute.

Master reference: future-crew-master.png (original generated transparent sprite atlas). Asset preparation: bake_sheet.py, anchors.json. Output sprites live in assets/world/loader, cropped and resized from the master without creative repaint. The image-generation prompt specified entirely original industrial flying robots with no existing character replicas, no logos/text, white ceramic and tinted metal, isolated transparent composition, down-firing ports and a right-side welding tip.

## Technical review

The three images total 25,014 bytes, versus 50,342 bytes of the original (50.3% smaller). Runtime still draws the same three sprites with the same independent worker, scene tracks, nameplates, timing, progress logic, and world bundle. A small per-character anchor table aligns exhausts and welding beams to the differing models; beam rotation uses the exact sprite bank instead of the old fixed offset. No runtime 3D assets, new network hosts, new animation loops, map changes, or new load gating. Original cached files are retained and the new sprites use distinct URLs.

Local software Chromium 390×844 DPR3: original p95 callback gap 33.4 ms, 393 samples, six heartbeats within controlled 1.5s main-thread freeze. Future crew p95 33.4 ms, 394 samples, six heartbeats under the same synthetic load; building → patrol → departure completed. This is a one-run comparison, not a physical iPhone measurement. All three assets returned 200; forced fallback, reduced motion and real world boot passed with no page errors; AI Island navigation succeeded. Actual phone-sized animation capture inspected: distinctly different silhouettes, names, flames and beams visible. Real-world software callback p95 varied (83.3 ms); physical-device review required.

Review only, no production publication without separate approval.
