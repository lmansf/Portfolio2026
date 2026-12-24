// Browserless page environment: jsdom + @napi-rs/canvas + the GLES3 shim. Lets the island's own code run in Node.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
export const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const tools = createRequire(path.join(process.env.VR_TOOLS || process.cwd(), 'x.js')), require = tools; // jsdom, @napi-rs/canvas, koffi, iwer
const { create, WebGL2RenderingContext } = createRequire(import.meta.url)('./gles.cjs');
const { JSDOM, VirtualConsole } = require('jsdom'); const NC = require('@napi-rs/canvas');
for (const [f, n] of [['schibsted-grotesk-latin.woff2', 'Schibsted Grotesk'], ['jetbrains-mono-latin.woff2', 'JetBrains Mono']]) try { NC.GlobalFonts.registerFromPath(path.join(REPO, 'assets/fonts', f), n); } catch (e) { console.warn('font', e.message); }
export function setup({ url = 'https://site.test/world?debug&stepped', w = 1280, h = 800, coarse = false, html = '<div id="stage"></div>', nav = {} } = {}) {
  const vc = new VirtualConsole(); vc.on('jsdomError', e => { if (!/Not implemented/.test(e.message)) console.error('jsdom', e.message); });
  const dom = new JSDOM(`<!doctype html><html><body>${html}</body></html>`, { url, pretendToBeVisual: true, virtualConsole: vc }), W = dom.window;
  Object.defineProperty(W, 'innerWidth', { value: w, configurable: true, writable: true }); Object.defineProperty(W, 'innerHeight', { value: h, configurable: true, writable: true });
  W.matchMedia = q => ({ matches: /coarse/.test(q) ? coarse : false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  class Obs { constructor(cb) { this.cb = cb; } observe() { } unobserve() {} disconnect() {} } W.ResizeObserver = W.IntersectionObserver = Obs;
  const P = W.HTMLCanvasElement.prototype, state = { gls: [] };
  Object.defineProperty(W.HTMLElement.prototype, 'clientWidth', { get() { return w; }, configurable: true }); Object.defineProperty(W.HTMLElement.prototype, 'clientHeight', { get() { return h; }, configurable: true });
  const sync = (c) => { if (c._napi && (c._napi.width !== c.width || c._napi.height !== c.height)) { c._napi.width = c.width; c._napi.height = c.height; } if (c._gl) c._gl.resizeCanvas(c.width, c.height); };
  for (const k of ['width', 'height']) { Object.defineProperty(P, k, { get() { return this['_' + k] ?? (k === 'width' ? 300 : 150); }, set(v) { this['_' + k] = v | 0; if (this._napi) this._napi[k] = v | 0; if (this._gl) sync(this); }, configurable: true }); }
  P.getContext = function (t, a) { if (/^webgl/.test(t)) { if (t !== 'webgl2') return null; if (!this._gl) { this._gl = create(this, this.width, this.height, a); state.gls.push(this._gl); } return this._gl; }
    if (!this._napi) { this._napi = NC.createCanvas(this.width, this.height); this._ctx = this._napi.getContext('2d'); const di = this._ctx.drawImage.bind(this._ctx); this._ctx.drawImage = (s, ...r) => di(s._napi || s, ...r); const cp = this._ctx.createPattern.bind(this._ctx); this._ctx.createPattern = (s, r) => cp(s._napi || s, r); } return this._ctx; };
  P.toDataURL = function (...a) { this.getContext('2d'); return this._napi.toDataURL(...a); };
  const local = u => { u = String(u.url || u); if (u.startsWith('file:')) return fileURLToPath(u.split('?')[0]); const p = new URL(u, url); return p.origin === new URL(url).origin ? path.join(REPO, p.pathname) : null; };
  const blobs = new Map(); let bn = 0; const RealBlob = globalThis.Blob;
  const realFetch = globalThis.fetch;
  const fakeFetch = async (r, o) => { const u = String(r.url || r); if (blobs.has(u)) return new Response(blobs.get(u)); if (u.startsWith('data:')) return realFetch(u, o); const f = local(u); if (!f) throw new TypeError('offline: ' + u); if (!fs.existsSync(f)) return new Response('', { status: 404 }); return new Response(fs.readFileSync(f)); };
  class Img extends W.HTMLImageElement {} // three's ImageLoader path
  const G = { window: W, document: W.document, location: W.location, history: W.history, localStorage: W.localStorage, self: globalThis, innerWidth: w, innerHeight: h, devicePixelRatio: 1, matchMedia: W.matchMedia, ResizeObserver: Obs, IntersectionObserver: Obs, HTMLElement: W.HTMLElement, HTMLCanvasElement: W.HTMLCanvasElement, HTMLImageElement: W.HTMLImageElement, CustomEvent: W.CustomEvent, Event: W.Event, EventTarget: W.EventTarget, getComputedStyle: W.getComputedStyle.bind(W), WebGL2RenderingContext, fetch: fakeFetch,
    addEventListener: W.addEventListener.bind(W), removeEventListener: W.removeEventListener.bind(W), dispatchEvent: W.dispatchEvent.bind(W), requestAnimationFrame: f => setTimeout(() => f(performance.now()), 4), cancelAnimationFrame: clearTimeout, ProgressEvent: W.ProgressEvent, Request: class { constructor(u, o) { this.url = String(u); Object.assign(this, o); } }, ImageBitmap: NC.Image,
    createImageBitmap: async (b, o = {}) => { const im = await NC.loadImage(Buffer.from(await b.arrayBuffer())), c = NC.createCanvas(im.width, im.height), x = c.getContext('2d'); if (o.imageOrientation === 'flipY') { x.translate(0, im.height); x.scale(1, -1); } x.drawImage(im, 0, 0); c.close = () => {}; return c; } };
  for (const k in G) Object.defineProperty(globalThis, k, { value: G[k], configurable: true, writable: true });
  for (const k in nav) Object.defineProperty(W.navigator, k, { value: nav[k], configurable: true }); Object.defineProperty(globalThis, 'navigator', { value: W.navigator, configurable: true, writable: true });
  // <img> loads (TextureLoader): decode from the repo
  Object.defineProperty(W.HTMLImageElement.prototype, 'src', { set(u) { this._src = u; const f = local(u); queueMicrotask(async () => { try { const im = await NC.loadImage(/^data:/.test(u) ? Buffer.from(u.split(',')[1], 'base64') : fs.readFileSync(f)); const c = NC.createCanvas(im.width, im.height); c.getContext('2d').drawImage(im, 0, 0); this._napi = c; for (const k of ['width', 'height']) Object.defineProperty(this, k, { value: im[k], configurable: true }); this.dispatchEvent(new W.Event('load')); } catch (e) { this.dispatchEvent(new W.Event('error')); } }); }, get() { return this._src; } });
  Object.assign(W, { requestAnimationFrame: G.requestAnimationFrame, devicePixelRatio: 1 });
  URL.createObjectURL = b => { const u = 'blob:x' + bn++; b.arrayBuffer().then(a => blobs.set(u, a)); return u; }; URL.revokeObjectURL = () => {};
  return { dom, W, state, NC };
}
export const url = f => pathToFileURL(path.join(REPO, f)).href;
