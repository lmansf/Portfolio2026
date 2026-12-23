// Procedural Web Audio soundscape & tactile foley for Sky Islands.
// Zero external audio files (~0 KB asset load), lazy-unlocked on first gesture,
// soft dynamics limiter so stacked effects never clip, safe no-op in headless/no-audio envs.

export function createAudio({ reduce } = {}) {
  let ctx = null, master = null, comp = null, noiseBuf = null;
  let muted = false, unlocked = false;
  try { muted = localStorage.getItem('lm-world-mute') === '1'; } catch (e) {}
  let curIsle = 'data', stepSide = 0, nextAmbientEvent = 0, nextMusicNote = 0, musicStep = 0;
  let inInterior = false, isFlying = false;
  // Telemetry for the studio's audio check (R2-B1): what the mix is doing, readable from
  // window.__world.audio() under ?debug. Cue log is the last 60 one-shots, with whether they sounded.
  const DEBUG = typeof location !== 'undefined' && /[?&]debug\b/.test(location.search);
  const tel = { cues: [], voices: 0, peakVoices: 0, dropped: 0 }; let analyser = null, anaBuf = null;

  // Ambient voice nodes (one shared filtered wind noise + two soft harmonic beds)
  let amb = null;

  const ISLE_AMB = {
    data:     { windGain: .034, windFreq: 420, padGain: .020, freqs: [146.83, 220.00], padCut: 620, kind: 'pulse',
                scale: [293.66, 369.99, 440.00, 554.37, 659.25, 739.99], bass: [146.83, 164.81, 110.00, 146.83], timbre: 'piano', tempo: 1.45 },
    ai:       { windGain: .030, windFreq: 480, padGain: .022, freqs: [164.81, 246.94], padCut: 740, kind: 'shimmer',
                scale: [329.63, 392.00, 493.88, 587.33, 739.99, 783.99], bass: [164.81, 130.81, 146.83, 123.47], timbre: 'harp', tempo: 1.25 },
    workshop: { windGain: .038, windFreq: 360, padGain: .012, freqs: [130.81, 196.00], padCut: 420, kind: 'cricket',
                scale: [261.63, 293.66, 329.63, 392.00, 440.00, 523.25], bass: [130.81, 174.61, 196.00, 130.81], timbre: 'marimba', tempo: 1.55 },
    oak:      { windGain: .042, windFreq: 320, padGain: .014, freqs: [110.00, 164.81], padCut: 360, kind: 'hearth',
                scale: [220.00, 261.63, 329.63, 392.00, 493.88, 523.25], bass: [110.00, 130.81, 146.83, 110.00], timbre: 'lute', tempo: 1.75 },
    about:    { windGain: .042, windFreq: 440, padGain: .016, freqs: [174.61, 261.63], padCut: 560, kind: 'breeze',
                scale: [349.23, 440.00, 523.25, 659.25, 783.99, 880.00], bass: [174.61, 130.81, 146.83, 196.00], timbre: 'piano', tempo: 1.65 },
  };

  function makeNoiseBuffer(c) {
    const len = c.sampleRate * 3, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    // Pink-ish warm noise (Paul Kellet 3-stage filter)
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = .99765 * b0 + w * .0990460;
      b1 = .96300 * b1 + w * .2965164;
      b2 = .57000 * b2 + w * 1.0526913;
      d[i] = (b0 + b1 + b2 + w * .1848) * .16;
    }
    return buf;
  }

  function ensure() {
    if (ctx) return ctx;
    const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (!AC) return null;
    try {
      ctx = new AC();
      comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16; comp.knee.value = 18; comp.ratio.value = 4;
      comp.attack.value = .005; comp.release.value = .14;
      master = ctx.createGain();
      master.gain.value = muted ? 0 : .78;
      comp.connect(master);
      master.connect(ctx.destination);
      if (DEBUG && ctx.createAnalyser) { analyser = ctx.createAnalyser(); analyser.fftSize = 2048; master.connect(analyser); anaBuf = new Float32Array(analyser.fftSize); }
      noiseBuf = makeNoiseBuffer(ctx);
      startAmbient();
      applyIsland(curIsle, true);
      return ctx;
    } catch (e) { ctx = null; return null; }
  }

  function startAmbient() {
    if (!ctx || amb) return;
    // 1. Looped twilight wind bed
    const windSrc = ctx.createBufferSource();
    windSrc.buffer = noiseBuf; windSrc.loop = true;
    const windFilt = ctx.createBiquadFilter();
    windFilt.type = 'bandpass'; windFilt.frequency.value = 420; windFilt.Q.value = .9;
    const windGain = ctx.createGain(); windGain.gain.value = 0;
    // Slow breeze swell LFO
    const lfo = ctx.createOscillator(), lfoG = ctx.createGain();
    lfo.frequency.value = reduce && reduce.matches ? .04 : .11;
    lfoG.gain.value = 75;
    lfo.connect(lfoG); lfoG.connect(windFilt.frequency);
    windSrc.connect(windFilt); windFilt.connect(windGain); windGain.connect(comp);
    windSrc.start(); lfo.start();

    // 2. Soft harmonic fifth pad (two warm triangle oscillators through lowpass)
    const padFilt = ctx.createBiquadFilter();
    padFilt.type = 'lowpass'; padFilt.frequency.value = 540; padFilt.Q.value = .7;
    const padGain = ctx.createGain(); padGain.gain.value = 0;
    const o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
    o1.type = 'triangle'; o2.type = 'sine';
    o1.frequency.value = 146.83; o2.frequency.value = 220;
    o1.connect(padFilt); o2.connect(padFilt);
    padFilt.connect(padGain); padGain.connect(comp);
    o1.start(); o2.start();

    amb = { windFilt, windGain, padFilt, padGain, o1, o2 };
  }

  function applyIsland(id, snap = false) {
    if (!ctx || !amb) return;
    const cfg = ISLE_AMB[id] || ISLE_AMB.data;
    const now = ctx.currentTime, tau = snap ? .05 : .65;
    const rScale = reduce && reduce.matches ? .55 : 1;
    const intWind = inInterior ? .32 : isFlying ? 1.45 : 1;
    const intPad = inInterior ? .75 : isFlying ? 1.3 : 1;
    amb.windGain.gain.setTargetAtTime(cfg.windGain * rScale * intWind, now, tau);
    amb.windFilt.frequency.setTargetAtTime(inInterior ? cfg.windFreq * .62 : isFlying ? cfg.windFreq * 1.4 : cfg.windFreq, now, tau);
    amb.padGain.gain.setTargetAtTime(cfg.padGain * rScale * intPad, now, tau);
    amb.padFilt.frequency.setTargetAtTime(inInterior ? cfg.padCut * .68 : cfg.padCut, now, tau);
    amb.o1.frequency.setTargetAtTime(cfg.freqs[0], now, tau * .8);
    amb.o2.frequency.setTargetAtTime(cfg.freqs[1], now, tau * .8);
  }

  function unlock() {
    const c = ensure(); if (!c) return;
    unlocked = true;
    if (c.state === 'suspended') c.resume().catch(() => {});
    if (master) master.gain.setTargetAtTime(muted ? 0 : .78, c.currentTime, .08);
  }

  function setMuted(v) {
    muted = !!v;
    try { localStorage.setItem('lm-world-mute', muted ? '1' : '0'); } catch (e) {}
    if (ctx && master) {
      if (!muted && ctx.state === 'suspended') ctx.resume().catch(() => {});
      master.gain.setTargetAtTime(muted ? 0 : .78, ctx.currentTime, .06);
    }
    return muted;
  }

  function voiceOn(node) { tel.voices++; tel.peakVoices = Math.max(tel.peakVoices, tel.voices); node.onended = () => { tel.voices = Math.max(0, tel.voices - 1); }; }
  function rms() { if (!analyser) return null; analyser.getFloatTimeDomainData(anaBuf); let s = 0; for (let i = 0; i < anaBuf.length; i++) s += anaBuf[i] * anaBuf[i]; return +Math.sqrt(s / anaBuf.length).toFixed(5); }
  function telemetry() {
    return { state: ctx ? ctx.state : 'none', unlocked, muted, island: curIsle, interior: inInterior, flying: isFlying,
      master: master ? +master.gain.value.toFixed(3) : null,
      beds: amb ? { wind: +amb.windGain.gain.value.toFixed(4), pad: +amb.padGain.gain.value.toFixed(4), windHz: Math.round(amb.windFilt.frequency.value) } : null,
      voices: tel.voices, peakVoices: tel.peakVoices, dropped: tel.dropped, rms: rms(), cues: tel.cues.slice(-60) };
  }
  function ready() { return !!(unlocked && !muted && ctx && ctx.state === 'running'); }

  // Small synthesis helpers
  function tone(freq, dur, { type = 'sine', gain = .08, attack = .008, delay = 0, freqEnd = null, cut = 2600 } = {}) {
    if (!ready()) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator(), flt = ctx.createBiquadFilter(), g = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t0);
    if (freqEnd !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(25, freqEnd), t0 + dur);
    flt.type = 'lowpass'; flt.frequency.value = cut;
    g.gain.setValueAtTime(.0001, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + attack);
    g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    osc.connect(flt); flt.connect(g); g.connect(comp);
    osc.start(t0); osc.stop(t0 + dur + .02); voiceOn(osc);
  }

  // Warm felt-piano / harp / marimba musical voice for the generative twilight score
  function musicVoice(freq, timbre, gain = .032, delay = 0) {
    if (!ready()) return;
    const cut = inInterior ? 1150 : 1900;
    if (timbre === 'piano') {
      tone(freq, 1.55, { type: 'triangle', gain, attack: .018, delay, cut });
      tone(freq * 2, .75, { type: 'sine', gain: gain * .28, attack: .012, delay, cut: cut * 1.1 });
    } else if (timbre === 'harp') {
      tone(freq, 1.8, { type: 'sine', gain: gain * 1.05, attack: .006, delay, cut: cut * 1.2 });
      tone(freq * 2, .95, { type: 'triangle', gain: gain * .22, attack: .008, delay, cut });
    } else if (timbre === 'marimba') {
      tone(freq, .62, { type: 'sine', gain: gain * 1.15, attack: .005, delay, cut: 1500 });
      tone(freq * 4, .14, { type: 'sine', gain: gain * .16, attack: .003, delay, cut: 2400 });
    } else { // warm cozy lute
      tone(freq, 1.35, { type: 'triangle', gain: gain * .95, attack: .012, delay, cut: 1250 });
      tone(freq * 1.5, .55, { type: 'sine', gain: gain * .18, attack: .02, delay, cut: 1100 });
    }
  }

  function noiseBurst(dur, { freq = 900, freqEnd = 500, q = 1.4, gain = .08, attack = .006, delay = 0, type = 'bandpass' } = {}) {
    if (!ready() || !noiseBuf) return;
    const t0 = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const flt = ctx.createBiquadFilter(), g = ctx.createGain();
    flt.type = type; flt.Q.value = q;
    flt.frequency.setValueAtTime(freq, t0);
    if (freqEnd) flt.frequency.exponentialRampToValueAtTime(Math.max(60, freqEnd), t0 + dur);
    g.gain.setValueAtTime(.0001, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + attack);
    g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    src.connect(flt); flt.connect(g); g.connect(comp);
    src.start(t0, Math.random() * 2.2, dur + .03); voiceOn(src);
  }

  function setIsland(id) {
    if (id === curIsle) return;
    curIsle = id;
    applyIsland(id, false);
  }
  function setInterior(on) {
    const v = !!on; if (v === inInterior) return;
    inInterior = v; applyIsland(curIsle, false);
  }
  function setFlying(on) {
    const v = !!on; if (v === isFlying) return;
    isFlying = v; applyIsland(curIsle, false);
  }

  // Adaptive twilight score scheduler + organic island ambient micro-events
  const PHRASE = [0, 2, 4, 3, 5, 4, 2, 1];
  function tick(t) {
    if (!ready() || (reduce && reduce.matches)) return;
    const cfg = ISLE_AMB[curIsle] || ISLE_AMB.data;
    // 1. Calm generative pentatonic score (breathes with pauses between 4-note phrases!)
    if (t >= nextMusicNote) {
      const idx = musicStep % PHRASE.length;
      const noteIdx = (PHRASE[idx] + ((musicStep >> 3) % 2)) % cfg.scale.length;
      const baseGain = isFlying ? .038 : inInterior ? .024 : .028;
      musicVoice(cfg.scale[noteIdx], cfg.timbre, baseGain, 0);
      if (idx === 0 || idx === 4) {
        const bFreq = cfg.bass[(musicStep >> 2) % cfg.bass.length];
        tone(bFreq, 2.8, { type: 'sine', gain: .022, attack: .14, cut: 620 });
      }
      // Occasional soft upper octave shimmer when flying
      if (isFlying && idx % 2 === 1) musicVoice(cfg.scale[(noteIdx + 2) % cfg.scale.length] * 1.5, 'harp', .018, .18);
      musicStep++;
      const phraseGap = (musicStep % 4 === 0) ? (1.8 + Math.random() * 1.4) : (0.72 + Math.random() * 0.45);
      nextMusicNote = t + cfg.tempo * phraseGap * (isFlying ? .62 : 1);
    }
    // 2. Organic island ambient micro-events (hearth crackle on oak, cricket on workshop)
    if (t < nextAmbientEvent) return;
    if (cfg.kind === 'hearth') {
      noiseBurst(.035, { freq: 2400 + Math.random() * 1400, freqEnd: 900, q: 3.5, gain: inInterior ? .038 : .026, attack: .002 });
      nextAmbientEvent = t + .45 + Math.random() * 1.4;
    } else if (cfg.kind === 'cricket') {
      const f = 3850 + Math.random() * 220;
      for (let k = 0; k < 3; k++) tone(f, .045, { type: 'sine', gain: inInterior ? .005 : .012, attack: .005, delay: k * .065, cut: 4800 });
      nextAmbientEvent = t + 2.8 + Math.random() * 3.8;
    } else {
      nextAmbientEvent = t + 3.0;
    }
  }

  function playStep(surface = 'grass') {
    if (!ready()) return;
    stepSide = 1 - stepSide;
    const pitch = stepSide ? 1.07 : .94;
    if (surface === 'plank') { // sky bridge deck: a hollow wooden knock (Cell B, Dec 22)
      tone(180 * pitch, .07, { type: 'triangle', gain: .04, freqEnd: 120, cut: 1100 });
      noiseBurst(.035, { freq: 1100 * pitch, freqEnd: 520, q: 2.4, gain: .03, attack: .002 });
    } else if (surface === 'stone') {
      noiseBurst(.04, { freq: 1400 * pitch, freqEnd: 620, q: 1.8, gain: .048, attack: .003 });
      tone(210 * pitch, .045, { type: 'triangle', gain: .032, freqEnd: 110, cut: 900 });
    } else {
      noiseBurst(.055, { freq: 820 * pitch, freqEnd: 380, q: 1.2, gain: .042, attack: .006 });
      tone(155 * pitch, .05, { type: 'sine', gain: .026, freqEnd: 88, cut: 600 });
    }
  }

  function playFlap(strong = false) {
    if (!ready()) return;
    noiseBurst(strong ? .22 : .15, { freq: strong ? 340 : 460, freqEnd: strong ? 980 : 780, q: 1.1, gain: strong ? .12 : .075, attack: .02 });
    noiseBurst(strong ? .16 : .11, { freq: 920, freqEnd: 260, q: 1.4, gain: strong ? .07 : .045, attack: .01, delay: .045 });
  }

  function playLand() {
    if (!ready()) return;
    tone(125, .11, { type: 'sine', gain: .075, freqEnd: 58, cut: 420 });
    noiseBurst(.09, { freq: 520, freqEnd: 220, q: 1.0, gain: .06, attack: .004 });
  }

  function playOpen(isle = 'data') {
    if (!ready()) return;
    const cool = isle === 'data' || isle === 'ai';
    const notes = cool ? [587.33, 880.00, 1174.66] : [523.25, 659.25, 783.99];
    notes.forEach((f, i) => tone(f, .34, { type: 'triangle', gain: .068 - i * .012, attack: .008, delay: i * .055, cut: 3200 }));
  }

  function playClose() {
    if (!ready()) return;
    tone(520, .09, { type: 'triangle', gain: .045, freqEnd: 310, cut: 1600 });
  }

  function playPickup() {
    if (!ready()) return;
    [587.33, 783.99, 1046.5, 1318.5].forEach((f, i) =>
      tone(f, .32, { type: 'sine', gain: .075, attack: .006, delay: i * .05, cut: 4200 }));
  }

  function playOwlOS(on = true) {
    if (!ready()) return;
    if (on) {
      [293.66, 440.00, 554.37, 659.25].forEach((f, i) =>
        tone(f, .55, { type: 'triangle', gain: .06, attack: .02, delay: i * .07, cut: 2400 }));
    } else {
      [440.00, 329.63, 220.00].forEach((f, i) =>
        tone(f, .28, { type: 'triangle', gain: .045, attack: .01, delay: i * .06, cut: 1400 }));
    }
  }

  function playCrow() {
    if (!ready()) return;
    for (let k = 0; k < 2; k++) {
      tone(460 - k * 25, .17, { type: 'sawtooth', gain: .05, attack: .012, delay: k * .22, freqEnd: 295, cut: 1350 });
      noiseBurst(.14, { freq: 1150, freqEnd: 780, q: 3.0, gain: .035, delay: k * .22 });
    }
  }

  function playGeese() {
    if (!ready()) return;
    [0, .28, .62].forEach((d, i) => {
      const f = 510 + i * 38;
      tone(f, .22, { type: 'sawtooth', gain: .032, attack: .018, delay: d, freqEnd: f * .76, cut: 1450 });
    });
  }

  function playLantern(on = true) {
    if (!ready()) return;
    tone(on ? 980 : 620, .06, { type: 'triangle', gain: .055, freqEnd: on ? 1320 : 420, cut: 3000 });
    if (on) tone(740, .24, { type: 'sine', gain: .045, attack: .015, delay: .02, cut: 2200 });
  }

  // Stepping onto a sky bridge (rising pair) and off it onto the far island (settling pair).
  function playBridge(on = true) {
    if (!ready()) return;
    const n = on ? [392, 587.33] : [587.33, 440];
    n.forEach((f, i) => tone(f, .22, { type: 'sine', gain: .038, attack: .012, delay: i * .08, cut: 2600 }));
  }

  function playTravel() {
    if (!ready()) return;
    playFlap(true);
    tone(440, .26, { type: 'sine', gain: .042, attack: .02, delay: .06, freqEnd: 659.25, cut: 2400 });
  }

  function playToy(kind) {
    if (!ready()) return;
    if (kind === 'surge') {
      [220, 330, 440, 659.25, 880].forEach((f, i) =>
        tone(f, .42, { type: 'triangle', gain: .062, attack: .015, delay: i * .065, cut: 3600 }));
      noiseBurst(.45, { freq: 360, freqEnd: 1800, q: 1.6, gain: .055, attack: .04 });
    } else if (kind === 'swarm') {
      [784, 988, 1175, 1319].forEach((f, i) =>
        tone(f, .16, { type: 'sine', gain: .055, attack: .005, delay: i * .045, freqEnd: f * 1.12, cut: 3800 }));
    } else if (kind === 'arcade') {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
        tone(f, .11, { type: 'square', gain: .032, attack: .004, delay: i * .055, cut: 2200 }));
    } else if (kind === 'roku') {
      tone(1100, .035, { type: 'triangle', gain: .05, freqEnd: 880, cut: 2600 });
      tone(392, .16, { type: 'triangle', gain: .06, attack: .008, delay: .06, cut: 1800 });
      tone(523.25, .24, { type: 'sine', gain: .065, attack: .008, delay: .13, cut: 2400 });
    } else if (kind === 'turnstile') {
      for (let k = 0; k < 3; k++) {
        tone(280 + k * 25, .045, { type: 'triangle', gain: .055, freqEnd: 160, delay: k * .075, cut: 1200 });
        noiseBurst(.03, { freq: 1600, freqEnd: 900, q: 2.2, gain: .035, delay: k * .075 });
      }
    } else if (kind === 'postbox') {
      tone(340, .08, { type: 'triangle', gain: .06, freqEnd: 640, cut: 2000 });
      tone(783.99, .26, { type: 'sine', gain: .06, attack: .008, delay: .08, cut: 2800 });
      tone(1046.5, .30, { type: 'sine', gain: .055, attack: .008, delay: .15, cut: 3200 });
    }
  }

  const logged = (name, fn) => (...a) => { const ok = ready(); if (!ok) tel.dropped++; tel.cues.push({ cue: name, arg: a[0] === undefined ? undefined : a[0], t: ctx ? +ctx.currentTime.toFixed(2) : 0, sounded: ok }); if (tel.cues.length > 200) tel.cues.splice(0, 100); return fn(...a); };
  return {
    telemetry,
    unlock,
    setMuted,
    toggleMuted: () => setMuted(!muted),
    isMuted: () => muted,
    setIsland,
    setInterior,
    setFlying,
    tick,
    playStep: logged('playStep', playStep),
    playFlap: logged('playFlap', playFlap),
    playLand: logged('playLand', playLand),
    playOpen: logged('playOpen', playOpen),
    playClose: logged('playClose', playClose),
    playPickup: logged('playPickup', playPickup),
    playOwlOS: logged('playOwlOS', playOwlOS),
    playCrow: logged('playCrow', playCrow),
    playGeese: logged('playGeese', playGeese),
    playLantern: logged('playLantern', playLantern),
    playTravel: logged('playTravel', playTravel),
    playBridge: logged('playBridge', playBridge),
    playToy: logged('playToy', playToy),
  };
}
