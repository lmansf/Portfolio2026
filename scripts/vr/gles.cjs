// Minimal WebGL2 context over a native GLES3 context (GLX + Mesa llvmpipe) for headless checks. No browser involved.
const req = require('module').createRequire(require('path').join(process.env.VR_TOOLS || process.cwd(), 'x.js'));
const koffi = req('koffi');
const X = koffi.load('libX11.so.6'), G = koffi.load('libGL.so.1');
const XOpenDisplay = X.func('void* XOpenDisplay(const char*)');
const choose = G.func('void** glXChooseFBConfig(void*, int, const int*, _Out_ int*)');
const pbuf = G.func('unsigned long glXCreatePbuffer(void*, void*, const int*)');
const mkcur = G.func('int glXMakeContextCurrent(void*, unsigned long, unsigned long, void*)');
const gpa = G.func('void* glXGetProcAddressARB(const char*)');
const mkctxT = koffi.proto('void* mkctx(void*, void*, void*, int, const int*)');
function init(w, h) {
  const d = XOpenDisplay(null); if (!d) throw new Error('no X display');
  const n = [0];
  const cfgs = choose(d, 0, new Int32Array([0x8010, 4, 0x8011, 1, 8, 8, 9, 8, 10, 8, 11, 8, 12, 24, 0]), n);
  const cfg = koffi.decode(cfgs, 'void*');
  const mk = koffi.decode(gpa('glXCreateContextAttribsARB'), mkctxT);
  const ctx = mk(d, cfg, null, 1, new Int32Array([0x2091, 3, 0x2092, 0, 0x9126, 4, 0]));
  if (!ctx) throw new Error('no ES3 context');
  const pb = pbuf(d, cfg, new Int32Array([0x8041, w, 0x8040, h, 0]));
  mkcur(d, pb, pb, ctx);
}
let pn = 0;
const F = (name, ret, ...args) => { const p = gpa(name); if (!p) return null; const t = koffi.proto(`${ret} P${pn++}_${name}(${args.join(',') || 'void'})`); return koffi.decode(p, t); };
const I = 'int', U = 'unsigned int', f = 'float', P = 'void*', L = 'long';
const consts = require('./gl-consts.json');
class WebGL2RenderingContext {}
for (const k in consts) { WebGL2RenderingContext[k] = consts[k]; WebGL2RenderingContext.prototype[k] = consts[k]; }
function create(canvas, w, h, attrs = {}) {
  init(4, 4); // everything is drawn into an FBO that stands in for the canvas
  const gl = new WebGL2RenderingContext();
  const c = consts, N = {};
  const simple = { // name: [ret, ...args]
    activeTexture: ['void', U], bindVertexArray0: null, blendColor: ['void', f, f, f, f], blendEquation: ['void', U], blendEquationSeparate: ['void', U, U], blendFunc: ['void', U, U], blendFuncSeparate: ['void', U, U, U, U],
    clear: ['void', U], clearColor: ['void', f, f, f, f], clearDepthf: ['void', f], clearStencil: ['void', I], colorMask: ['void', 'uint8', 'uint8', 'uint8', 'uint8'], cullFace: ['void', U], depthFunc: ['void', U], depthMask: ['void', 'uint8'], depthRangef: ['void', f, f],
    disable: ['void', U], enable: ['void', U], enableVertexAttribArray: ['void', U], disableVertexAttribArray: ['void', U], drawArrays: ['void', U, I, I], drawElements: ['void', U, I, U, L], drawArraysInstanced: ['void', U, I, I, I], drawElementsInstanced: ['void', U, I, U, L, I], drawRangeElements: ['void', U, U, U, I, U, L],
    frontFace: ['void', U], generateMipmap: ['void', U], hint: ['void', U, U], lineWidth: ['void', f], pixelStorei: ['void', U, I], polygonOffset: ['void', f, f], sampleCoverage: ['void', f, 'uint8'], scissor: ['void', I, I, I, I], stencilFunc: ['void', U, I, U], stencilMask: ['void', U], stencilOp: ['void', U, U, U],
    stencilFuncSeparate: ['void', U, U, I, U], stencilMaskSeparate: ['void', U, U], stencilOpSeparate: ['void', U, U, U, U], texParameterf: ['void', U, U, f], texParameteri: ['void', U, U, I], vertexAttribPointer: ['void', U, I, U, 'uint8', I, L], vertexAttribIPointer: ['void', U, I, U, I, L], vertexAttribDivisor: ['void', U, U], viewport: ['void', I, I, I, I],
    vertexAttrib1f: ['void', U, f], vertexAttrib4f: ['void', U, f, f, f, f], getError: [U], flush: ['void'], finish: ['void'], readBuffer: ['void', U], blitFramebuffer: ['void', I, I, I, I, I, I, I, I, U, U], renderbufferStorage: ['void', U, U, I, I], renderbufferStorageMultisample: ['void', U, I, U, I, I],
    texStorage2D: ['void', U, I, U, I, I], texStorage3D: ['void', U, I, U, I, I, I], copyTexImage2D: ['void', U, I, U, I, I, I, I, I], copyTexSubImage2D: ['void', U, I, I, I, I, I, I, I], checkFramebufferStatus: [U, U], isEnabled: ['uint8', U],
    uniform1f: ['void', I, f], uniform2f: ['void', I, f, f], uniform3f: ['void', I, f, f, f], uniform4f: ['void', I, f, f, f, f], uniform1i: ['void', I, I], uniform2i: ['void', I, I, I], uniform3i: ['void', I, I, I, I], uniform4i: ['void', I, I, I, I, I], uniform1ui: ['void', I, U],
  };
  for (const [k, s] of Object.entries(simple)) { if (!s) continue; const fn = F('gl' + k[0].toUpperCase() + k.slice(1), ...s); if (!fn) continue; N[k] = fn;
    const un = k.startsWith('uniform');
    gl[k === 'clearDepthf' ? 'clearDepth' : k === 'depthRangef' ? 'depthRange' : k] = un ? (l, ...a) => { if (l) fn(l.id, ...a.map(Number)); } : (...a) => fn(...a.map(x => typeof x === 'boolean' ? +x : x || 0)); }
  const st = { flip: false, premul: false };
  gl.pixelStorei = (p, v) => { if (p === 0x9240) st.flip = !!v; else if (p === 0x9241) st.premul = !!v; else if (p === 0x9243) {} else N.pixelStorei(p, +v); };
  // canvas stand-in FBO (single-sampled)
  const gen = n => { const fn = F('glGen' + n, 'void', I, '_Out_ unsigned int*'); return () => { const o = [0]; fn(1, o); return o[0]; }; };
  const del = n => { const fn = F('glDelete' + n, 'void', I, 'const unsigned int*'); return o => { if (o) fn(1, new Uint32Array([o.id])); }; };
  const mkObj = (js, nat) => { const g = gen(nat), d = del(nat); gl['create' + js] = () => ({ id: g(), t: js }); gl['delete' + js] = d; };
  mkObj('Buffer', 'Buffers'); mkObj('Framebuffer', 'Framebuffers'); mkObj('Renderbuffer', 'Renderbuffers'); mkObj('Texture', 'Textures'); mkObj('VertexArray', 'VertexArrays'); mkObj('Query', 'Queries');
  const bind = (n, ...a) => F('glBind' + n, 'void', ...a, U), bB = bind('Buffer', U), bR = bind('Renderbuffer', U), bT = bind('Texture', U), bV = bind('VertexArray'), bF = bind('Framebuffer', U);
  gl.bindBuffer = (t, o) => bB(t, o ? o.id : 0); gl.bindRenderbuffer = (t, o) => bR(t, o ? o.id : 0); gl.bindTexture = (t, o) => bT(t, o ? o.id : 0); gl.bindVertexArray = o => bV(o ? o.id : 0);
  let screen = 0, sc = 0, sd = 0, cw = 0, ch = 0;
  gl.bindFramebuffer = (t, o) => bF(t, o ? o.id : screen);
  const fbT = F('glFramebufferTexture2D', 'void', U, U, U, U, I), fbR = F('glFramebufferRenderbuffer', 'void', U, U, U, U), fbL = F('glFramebufferTextureLayer', 'void', U, U, U, I, I);
  gl.framebufferTexture2D = (a, b, d, o, l) => fbT(a, b, d, o ? o.id : 0, l); gl.framebufferRenderbuffer = (a, b, d, o) => fbR(a, b, d, o ? o.id : 0); gl.framebufferTextureLayer = (a, b, o, l, y) => fbL(a, b, o ? o.id : 0, l, y);
  gl.resizeCanvas = (w, h) => { if (w === cw && h === ch) return; cw = w; ch = h; if (!screen) { screen = gen('Framebuffers')(); } sc = gen('Textures')(); sd = gen('Renderbuffers')();
    bT(0x0DE1, sc); N.texStorage2D(0x0DE1, 1, 0x8058, w, h); bT(0x0DE1, 0); bR(0x8D41, sd); N.renderbufferStorage(0x8D41, 0x88F0, w, h); bR(0x8D41, 0);
    bF(0x8D40, screen); fbT(0x8D40, 0x8CE0, 0x0DE1, sc, 0); fbR(0x8D40, 0x821A, 0x8D41, sd); if (N.checkFramebufferStatus(0x8D40) !== 0x8CD5) throw new Error('fbo'); };
  gl.resizeCanvas(w, h);
  // buffers
  const bd = F('glBufferData', 'void', U, L, P, U), bsd = F('glBufferSubData', 'void', U, L, L, P);
  const view = (d, o = 0, l) => { if (d instanceof ArrayBuffer) return new Uint8Array(d); const e = d.BYTES_PER_ELEMENT || 1; return new Uint8Array(d.buffer, d.byteOffset + o * e, l ? l * e : d.byteLength - o * e); };
  gl.bufferData = (t, d, u, o, l) => { if (typeof d === 'number') bd(t, d, null, u); else { const v = view(d, o, l); bd(t, v.byteLength, v, u); } };
  gl.bufferSubData = (t, off, d, o, l) => { const v = view(d, o, l); bsd(t, off, v.byteLength, v); };
  const bbb = F('glBindBufferBase', 'void', U, U, U); gl.bindBufferBase = (t, i, o) => bbb(t, i, o ? o.id : 0);
  const db = F('glDrawBuffers', 'void', I, 'const unsigned int*'); let curScreen = false;
  gl.drawBuffers = a => db(a.length, new Uint32Array(a.map(x => x === 0x0405 ? 0x8CE0 : x)));
  const inv = F('glInvalidateFramebuffer', 'void', U, I, 'const unsigned int*'); gl.invalidateFramebuffer = (t, a) => { };
  // shaders
  const cs = F('glCreateShader', U, U), ss = F('glShaderSource', 'void', U, I, 'const char**', 'const int*'), comp = F('glCompileShader', 'void', U), gsiv = F('glGetShaderiv', 'void', U, U, '_Out_ int*'), gsl = F('glGetShaderInfoLog', 'void', U, I, P, 'char*');
  gl.createShader = t => ({ id: cs(t), t }); gl.shaderSource = (s, src) => { s.src = src; const v = [src]; ss(s.id, 1, v, null); }; gl.compileShader = s => comp(s.id);
  const iv = (fn, id, p) => { const o = [0]; fn(id, p, o); return o[0]; };
  gl.getShaderParameter = (s, p) => { const v = iv(gsiv, s.id, p); return p === 0x8B81 ? !!v : v; }; const log = (fn, id) => { const b = Buffer.alloc(8192); fn(id, 8192, null, b); return b.toString('utf8', 0, b.indexOf(0)); };
  gl.getShaderInfoLog = s => log(gsl, s.id); gl.getShaderSource = s => s.src; const ds = F('glDeleteShader', 'void', U); gl.deleteShader = s => ds(s.id); gl.getShaderPrecisionFormat = () => ({ precision: 23, rangeMin: 127, rangeMax: 127 });
  const cp = F('glCreateProgram', U), as = F('glAttachShader', 'void', U, U), lp = F('glLinkProgram', 'void', U), up = F('glUseProgram', 'void', U), gpiv = F('glGetProgramiv', 'void', U, U, '_Out_ int*'), gpl = F('glGetProgramInfoLog', 'void', U, I, P, 'char*'), dp = F('glDeleteProgram', 'void', U), bal = F('glBindAttribLocation', 'void', U, U, 'const char*');
  gl.createProgram = () => ({ id: cp() }); gl.attachShader = (p, s) => as(p.id, s.id); gl.detachShader = () => {}; gl.linkProgram = p => lp(p.id); gl.useProgram = p => up(p ? p.id : 0); gl.getProgramParameter = (p, q) => { const v = iv(gpiv, p.id, q); return q === 0x8B82 || q === 0x8B83 ? !!v : v; }; gl.getProgramInfoLog = p => log(gpl, p.id); gl.deleteProgram = p => dp(p.id); gl.bindAttribLocation = (p, i, n) => bal(p.id, i, n); gl.validateProgram = () => {};
  const ga = n => { const fn = F(n, 'void', U, U, I, P, '_Out_ int*', '_Out_ unsigned int*', 'char*'); return (p, i) => { const s = [0], t = [0], b = Buffer.alloc(256); fn(p.id, i, 256, null, s, t, b); return { size: s[0], type: t[0], name: b.toString('utf8', 0, b.indexOf(0)) }; }; };
  gl.getActiveUniform = ga('glGetActiveUniform'); gl.getActiveAttrib = ga('glGetActiveAttrib');
  const gul = F('glGetUniformLocation', I, U, 'const char*'), gal = F('glGetAttribLocation', I, U, 'const char*'); gl.getUniformLocation = (p, n) => { const l = gul(p.id, n); return l < 0 ? null : { id: l }; }; gl.getAttribLocation = (p, n) => gal(p.id, n);
  const gubi = F('glGetUniformBlockIndex', U, U, 'const char*'), ubb = F('glUniformBlockBinding', 'void', U, U, U); gl.getUniformBlockIndex = (p, n) => gubi(p.id, n); gl.uniformBlockBinding = (p, a, b) => ubb(p.id, a, b);
  for (const n of [1, 2, 3, 4]) { for (const [s, T, A] of [['f', 'const float*', Float32Array], ['i', 'const int*', Int32Array], ['ui', 'const unsigned int*', Uint32Array]]) { const fn = F(`glUniform${n}${s}v`, 'void', I, I, T); gl[`uniform${n}${s}v`] = (l, v) => { if (!l) return; const a = v instanceof A ? v : new A(v); fn(l.id, a.length / n | 0, a); }; } }
  for (const n of [2, 3, 4]) { const fn = F(`glUniformMatrix${n}fv`, 'void', I, I, 'uint8', 'const float*'); gl[`uniformMatrix${n}fv`] = (l, tr, v) => { if (!l) return; const a = v instanceof Float32Array ? v : new Float32Array(v); fn(l.id, a.length / (n * n) | 0, +tr, a); }; }
  // textures
  const ti2 = F('glTexImage2D', 'void', U, I, I, I, I, I, U, U, P), tsi2 = F('glTexSubImage2D', 'void', U, I, I, I, I, I, U, U, P), ti3 = F('glTexImage3D', 'void', U, I, I, I, I, I, I, U, U, P), tsi3 = F('glTexSubImage3D', 'void', U, I, I, I, I, I, I, I, U, U, P);
  const { createCanvas } = req('@napi-rs/canvas');
  const srcPx = src => { let s = src && src._napi || src; const w = s.width, h = s.height; let cv = s; if (!s.getContext) { cv = createCanvas(w, h); cv.getContext('2d').drawImage(s, 0, 0); } const d = cv.getContext('2d').getImageData(0, 0, w, h).data; const o = new Uint8Array(d.length);
    for (let y = 0; y < h; y++) o.set(d.subarray(y * w * 4, y * w * 4 + w * 4), (st.flip ? h - 1 - y : y) * w * 4); if (st.premul) for (let i = 0; i < o.length; i += 4) { const a = o[i + 3] / 255; o[i] *= a; o[i + 1] *= a; o[i + 2] *= a; } return { w, h, d: o }; };
  const conv = (px, fmt, type) => { if (type !== 0x1401) throw new Error('image upload type ' + type.toString(16)); if (fmt === 0x1908) return px.d; const n = { 0x1907: 3, 0x8227: 2, 0x1903: 1 }[fmt]; const o = new Uint8Array(px.w * px.h * n); for (let i = 0, j = 0; i < px.d.length; i += 4) for (let k = 0; k < n; k++) o[j++] = px.d[i + k]; N.pixelStorei(0x0CF5, 1); return o; };
  const flipArr = (v, w, h) => { if (!st.flip || !v) return v; const b = view(v), r = b.length / h, o = new Uint8Array(b.length); for (let y = 0; y < h; y++) o.set(b.subarray(y * r, y * r + r), (h - 1 - y) * r); return o; };
  gl.texImage2D = (...a) => { if (a.length === 6) { const px = srcPx(a[5]); ti2(a[0], a[1], a[2], px.w, px.h, 0, a[3], a[4], conv(px, a[3], a[4])); } else if (a[8] && !ArrayBuffer.isView(a[8])) { const px = srcPx(a[8]); ti2(a[0], a[1], a[2], a[3], a[4], 0, a[6], a[7], conv(px, a[6], a[7])); } else ti2(a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7], a[8] ? flipArr(view(a[8]), a[3], a[4]) : null); };
  gl.texSubImage2D = (...a) => { if (a.length === 7) { const px = srcPx(a[6]); tsi2(a[0], a[1], a[2], a[3], px.w, px.h, a[4], a[5], conv(px, a[4], a[5])); } else if (a[8] && !ArrayBuffer.isView(a[8])) { const px = srcPx(a[8]); tsi2(a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7], conv(px, a[6], a[7])); } else tsi2(a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7], a[8] ? flipArr(view(a[8]), a[4], a[5]) : null); };
  gl.texImage3D = (...a) => ti3(...a.slice(0, 9), a[9] ? view(a[9]) : null); gl.texSubImage3D = (...a) => tsi3(...a.slice(0, 10), a[10] ? view(a[10]) : null);
  const rp = F('glReadPixels', 'void', I, I, I, I, U, U, P); gl.readPixels = (x, y, w, h, fm, t, o) => rp(x, y, w, h, fm, t, o); gl.readPixelsAsync = null;
  const giv = F('glGetIntegerv', 'void', U, '_Out_ int*'), giv4 = F('glGetIntegerv', 'void', U, 'int*');
  gl.getParameter = p => { if (p === c.VERSION) return 'WebGL 2.0 (Mesa GLES3)'; if (p === c.SHADING_LANGUAGE_VERSION) return 'WebGL GLSL ES 3.00'; if (p === c.VENDOR || p === c.RENDERER || p === 0x9245 || p === 0x9246) return 'Mesa llvmpipe'; if (p === c.SCISSOR_BOX || p === c.VIEWPORT) { const o = new Int32Array(4); giv4(p, o); return o; } if (p === 0x8CA6 || p === 0x8069) return null; const o = [0]; giv(p, o); return o[0]; };
  gl.getContextAttributes = () => ({ alpha: true, antialias: false, depth: true, stencil: false, premultipliedAlpha: true, preserveDrawingBuffer: true, xrCompatible: true, ...attrs });
  gl.getExtension = n => { if (['EXT_color_buffer_float', 'OES_texture_float_linear', 'EXT_color_buffer_half_float'].includes(n)) return {}; if (n === 'WEBGL_lose_context') return { loseContext() {}, restoreContext() {} }; return null; };
  gl.getSupportedExtensions = () => ['EXT_color_buffer_float', 'OES_texture_float_linear']; gl.isContextLost = () => false; gl.makeXRCompatible = async () => {};
  gl.fenceSync = () => ({}); gl.clientWaitSync = () => 0x911A; gl.deleteSync = () => {}; gl.getSyncParameter = () => 0x9119;
  Object.defineProperty(gl, 'drawingBufferWidth', { get: () => cw }); Object.defineProperty(gl, 'drawingBufferHeight', { get: () => ch });
  gl.canvas = canvas; gl.bindFramebuffer(0x8D40, null); N.viewport(0, 0, w, h);
  gl.snapshot = (x = 0, y = 0, w = cw, h = ch) => { bF(0x8CA8, screen); const b = new Uint8Array(w * h * 4); rp(x, y, w, h, 0x1908, 0x1401, b); const cv = createCanvas(w, h), g = cv.getContext('2d'), im = g.createImageData(w, h); for (let r = 0; r < h; r++) im.data.set(b.subarray(r * w * 4, r * w * 4 + w * 4), (h - 1 - r) * w * 4); for (let i = 3; i < im.data.length; i += 4) im.data[i] = 255; g.putImageData(im, 0, 0); return cv.toBuffer('image/png'); };
  // draw counters
  const S = gl.stats = { calls: 0, tris: 0, reset() { S.calls = S.tris = 0; } }, tri = (m, n) => m === 4 ? n / 3 : m === 5 || m === 6 ? Math.max(0, n - 2) : 0;
  for (const [n, ci, ii] of [['drawArrays', 2, -1], ['drawElements', 1, -1], ['drawArraysInstanced', 2, 3], ['drawElementsInstanced', 1, 4], ['drawRangeElements', 3, -1]]) { const o = gl[n]; gl[n] = (...a) => { S.calls++; S.tris += tri(a[0], a[ci]) * (ii >= 0 ? a[ii] : 1); return o(...a); }; }
  return new Proxy(gl, { get(t, k) { if (k in t || typeof k === 'symbol') return t[k]; if (/^[a-z]/.test(k)) { if (!t.__m) t.__m = {}; if (!t.__m[k]) { t.__m[k] = 1; console.warn('[gles] missing', k); } return undefined; } return undefined; } });
}
module.exports = { create, WebGL2RenderingContext };
