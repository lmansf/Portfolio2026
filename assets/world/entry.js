// The 3D world page (/world): mounts the sky islands into #stage. Bundled
// with three.js into world.min.js:
//   npx esbuild assets/world/entry.js --bundle --format=esm --minify --outfile=assets/world/world.min.js --allow-overwrite
import { html, init } from './world.js';
const stage = document.getElementById('stage');
stage.innerHTML = html;
init(stage);
document.documentElement.classList.add('world-ready');
