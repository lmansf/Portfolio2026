// The 3D world page (/world): mounts the sky islands into #stage. Bundled
// with three.js into world.min.js:
//   npx esbuild assets/world/entry.js --bundle --format=esm --minify --outfile=assets/world/world.min.js --allow-overwrite
import { html, init } from './world.js';
const stage = document.getElementById('stage');
stage.innerHTML = html;
async function boot() {
  try {
    stage.inert = true;
    await init(stage);
    stage.inert = false;
    document.documentElement.classList.add('world-ready');
    // Fade the loading screen once the first frames are on screen (or trigger its jetpack exit beat).
    const ld = document.getElementById('tw-loading');
    if (ld) requestAnimationFrame(() => requestAnimationFrame(() => {
      if (typeof window.__twFinishLoad === 'function') window.__twFinishLoad();
      else { ld.classList.add('done'); setTimeout(() => ld.remove(), 450); }
    }));
  } catch (e) {
    // No working WebGL (switched off, or no GPU): the islands can't draw, so
    // open the classic site rather than leave an empty sky.
    console.error(e);
    location.replace('/?view=classic');
  }
}
if (window.__twLoaderOpaque) setTimeout(boot, 160);
else boot();
