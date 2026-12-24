// The /vr page: loads the walk, works out whether this browser can do VR, and says so plainly.
const $ = id => document.getElementById(id), say = t => { $('say').textContent = t; }, xr = navigator.xr;
const m = /OculusBrowser\/([\d.]+)/.exec(navigator.userAgent), ch = /Chrome\/(\d+)/.exec(navigator.userAgent);
$('info').textContent = m ? `Headset browser ${m[1]}${ch ? ', Chromium ' + ch[1] : ''}.` : '';
let walk = null;
const canVR = xr && xr.isSessionSupported ? xr.isSessionSupported('immersive-vr').catch(() => false) : Promise.resolve(false);
try {
  const { start } = await import('./vr.js'), yes = await canVR;
  $('vr').hidden = !yes; $('how-vr').hidden = !yes; $('how-flat').hidden = yes;
  walk = await start({ canvas: $('view'), progress: k => { $('load').firstElementChild.style.width = Math.round(k * 100) + '%'; } });
  $('load').hidden = true; $('vr').disabled = $('flat').disabled = false; if (!yes) $('flat').classList.remove('quiet');
  say(yes ? 'Put your controllers in hand and press Enter VR. You start at the city gate.' : m ? 'This headset\'s browser says it can\'t open VR pages, so here is the walk on a flat screen.' : 'You are at the city gate, at eye level. Open this page in a headset\'s browser to walk it in VR.');
  if (new URLSearchParams(location.search).has('debug')) window.__walk = walk;
} catch (e) { console.error(e); $('load').hidden = true; say('The islands couldn\'t start here: ' + (e && e.message || e)); }
const show = on => { $('start').hidden = !on; $('bar').hidden = on; };
$('vr').addEventListener('click', async () => { $('vr').disabled = true; try { const s = await walk.enter(); show(false); s.addEventListener('end', () => show(true)); } catch (e) { console.error(e); say('VR didn\'t open: ' + (e && e.message || e)); } $('vr').disabled = false; });
$('flat').addEventListener('click', () => { show(false); $('next').focus({ preventScroll: true }); });
$('next').addEventListener('click', () => walk.next()); $('menu').addEventListener('click', () => show(true));
