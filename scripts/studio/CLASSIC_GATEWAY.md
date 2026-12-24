# Classic front door / Meet Wren gateway
Wren, Dec. 23, 2026. Review-only.

Logan asked for the Classic portfolio as the default, replacing the old hero
pipeline/owl/name interactable with the Wren encounter and zooming into the little
map at the end, until the tile expands to become the full-screen loading screen.
He suggested an invitation caption and a simple three-step puzzle. This is
optional, with a direct Skip to 3D world link and the existing navigation.

- Home always stays Classic, regardless of previous saved world preference.
  Legacy explicit ?view=world links and the top nav still work. The real
  semantic h1, profile, resume, contact buttons, sections, metadata and project
  routes remain intact. We remove the retired pipeline hero only.
- Two optimized WebP screenshots from the actual encounter provide a stable
  poster (approx. 47 KB across both devices, only one selected/downloaded).
  No WebGL/Three.js or world loader is fetched while someone just browses
  Classic. A click activates the same-origin playable tile. The scene is
  paused in idle states and does not mount a second world renderer.
- Three actual in-world proximity actions: approach Wren; reach the clear beacon
  mark and see its pulse travel to the dormant map; follow the illuminated
  path and discover the tiny, distinct architectural map. The player retains their own
  controls, plus an optional movement assist. Standalone Quiet Signal stays as
  a discovery+choice instead of an automatic navigation.
- Embedded-only final phase zooms the real camera onto the little map. One
  frozen canvas image is passed via same-origin, same-frame postMessage to
  the parent (validated origin, source, type and capped data image). The
  parent animates the rectangular clip from the card to the screen, fades to
  the crew loading palette, and navigates the top-level page to /world.
  The existing actual worker-rendered loader and all its timing/resource
  logic remain byte-identical. No fake loading bar/second loader.
- Reduced motion skips the curtain, explicit direct skip remains always
  available, and text mode opens the non-WebGL fallback. The Classic landing
  is restored via normal browser Back / bfcache reset. Previous global
  page transitions are disabled on Home only to avoid competing with the
  custom curtain.
- Test: NODE_PATH=/path/to/node_modules node scripts/studio/verify_classic_gateway.cjs
  A local HTTP server performs the same route rewrites as production. Browser
  tests set stored lm-view=world before navigation and assert Classic still
  loads, no old hero, no eager Three.js fetch, actual pointer/touch navigation
  through all three steps to the parent curtain and existing loader, check marker
  crop and actual collision clearance, Back after the real curtain, no page
  errors, reduced motion, legacy explicit world route. No physical phone FPS
  claim. Existing world assets and intro renderer are unchanged.
