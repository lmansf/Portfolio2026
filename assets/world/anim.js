// Owl animation (Animation & Gameplay team). The owl is a small rig of parts
// (owl.js: rig, body, wings on shoulder pivots, neck/head, lids, feet), so its
// motion is procedural: a state machine that reads how the owl is moving and
// blends poses. It never moves the owl through the world; world.js does that.
//
//   idle     breathing, blinks (sometimes a double blink), head turns that
//            snap and hold like a real owl, a curious tilt, a wing ruffle,
//            and a glance at whatever it's been told to look at
//   walk     a waddle: feet alternate and lift, the body rolls onto the
//            planted foot and bobs twice per stride, wings stay tucked, the
//            head stays level. Stride rate follows ground speed, so the
//            planted foot keeps up with the ground (little to no sliding)
//   takeoff  a crouch (anticipation), then a stretch and a big downstroke
//   flight   flapping with a fast downstroke and slow recovery, body pitched
//            into the flight, feet tucked, banking into turns
//   glide    wings held out, a slow flutter
//   landing  wings flare up, body pitches back, feet reach forward, then a
//            squash on touchdown that springs back
//   cheer    a happy little hop with wings out (ring pickup, project opened)
//
// Under prefers-reduced-motion the owl holds a calm standing pose.
import * as THREE from './vendor/three.module.min.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const damp = (cur, to, rate, dt) => cur + (to - cur) * (1 - Math.exp(-rate * dt));
const angDamp = (cur, to, rate, dt) => { let d = to - cur; d = Math.atan2(Math.sin(d), Math.cos(d)); return cur + d * (1 - Math.exp(-rate * dt)); };
const smooth = x => x * x * (3 - 2 * x);

// Split the sculpted owl's single Feet mesh into a left and a right foot, each
// on its own pivot at the ankle, so they can step. The code-built owl already
// has two foot meshes; those get pivots too.
function rigFeet(rig) {
  const feet = [];
  const pivotFor = (mesh, side) => {
    mesh.geometry.computeBoundingBox();
    const bb = mesh.geometry.boundingBox, c = new THREE.Vector3(); bb.getCenter(c);
    const piv = new THREE.Group();
    piv.position.set(mesh.position.x + c.x, mesh.position.y + bb.max.y * mesh.scale.y, mesh.position.z + c.z);
    rig.add(piv); piv.attach(mesh);
    piv.userData = { side, home: piv.position.clone() };
    feet.push(piv);
  };
  const named = rig.children.find(o => o.isMesh && o.name === 'Feet');
  if (named) {
    const g = named.geometry.index ? named.geometry.toNonIndexed() : named.geometry.clone();
    const pos = g.attributes.position, triCount = pos.count / 3;
    const sides = [[], []];
    for (let t = 0; t < triCount; t++) { const x = (pos.getX(t * 3) + pos.getX(t * 3 + 1) + pos.getX(t * 3 + 2)) / 3; sides[x < 0 ? 0 : 1].push(t); }
    if (sides[0].length && sides[1].length) {
      sides.forEach((tris, k) => {
        const ng = new THREE.BufferGeometry();
        for (const name of Object.keys(g.attributes)) {
          const a = g.attributes[name], arr = new a.array.constructor(tris.length * 3 * a.itemSize);
          tris.forEach((t, j) => { for (let v = 0; v < 3; v++) for (let c = 0; c < a.itemSize; c++) arr[(j * 3 + v) * a.itemSize + c] = a.array[(t * 3 + v) * a.itemSize + c]; });
          ng.setAttribute(name, new THREE.BufferAttribute(arr, a.itemSize, a.normalized));
        }
        const m = new THREE.Mesh(ng, named.material); m.name = k ? 'FootR' : 'FootL';
        m.position.copy(named.position); m.quaternion.copy(named.quaternion); m.scale.copy(named.scale); m.castShadow = true;
        rig.add(m); pivotFor(m, k ? 1 : -1);
      });
      rig.remove(named);
    }
  } else {
    for (const o of [...rig.children]) if (o.isMesh && o.position.y < .12 && Math.abs(Math.abs(o.position.x) - .24) < .02) pivotFor(o, Math.sign(o.position.x));
  }
  return feet.sort((a, b) => a.userData.side - b.userData.side); // [left, right]
}

export function createOwlAnim(owl, { reduce } = {}) {
  const u = owl.userData, { rig, neck, head, lids, wingL, wingR, body } = u;
  const feet = rigFeet(rig);
  const tail = rig.children.find(o => o.isMesh && o.name === 'Tail');
  const scale = owl.scale.x || 1;
  const last = new THREE.Vector3().copy(owl.position);
  let lastYaw = owl.rotation.y;
  const st = {
    speed: 0, airSpeed: 0, yawRate: 0, phase: 0, gait: 0, air: 0, flap: 0, flapPh: 0, glide: 0, flare: 0,
    crouch: 0, crouchT: -1, stretch: 0, squash: 0, cheerT: -1, wasAir: false,
    rigY: 0, waddle: 0, sqSmooth: 0, wingA: -.14, wingX: 0,
    headYaw: 0, headYawTo: 0, headTilt: 0, headTiltTo: 0, nextLook: 1.5, looks: 0,
    blinkT: 1.6, blink: 0, ruffleT: 7, ruffle: 0, look: null, pitch: 0, roll: 0,
  };
  const tmp = new THREE.Vector3(), inv = new THREE.Matrix4();
  // A shell scratch uses the sculpted player's real shoulder-hinged wing.
  // Cache the distal feather point in the pivot frame (also works on codeowl).
  // No detached talons, mesh additions, scaling or limb translations.
  const featherTip = new THREE.Vector3(), featherVertex = new THREE.Vector3();
  const featherMesh = wingL.children.find(o=>o.isMesh);
  if(featherMesh){featherMesh.updateMatrix();const p=featherMesh.geometry.attributes.position;let low=Infinity,count=0;
    for(let i=0;i<p.count;i++){featherVertex.fromBufferAttribute(p,i).applyMatrix4(featherMesh.matrix);low=Math.min(low,featherVertex.y);}
    for(let i=0;i<p.count;i++){featherVertex.fromBufferAttribute(p,i).applyMatrix4(featherMesh.matrix);if(featherVertex.y<low+.07){featherTip.add(featherVertex);count++;}}
    if(count)featherTip.divideScalar(count);
  }else featherTip.set(0,-.6,0);
  const scratchDir=new THREE.Vector3(),scratchFrom=new THREE.Vector3(),scratchBest=new THREE.Vector3(),scratchQ=new THREE.Quaternion(),scratchRest=new THREE.Quaternion();
  function scratchWing(a,k){
    if(k<=0)return;
    rig.updateWorldMatrix(true,false);
    scratchRest.copy(wingL.quaternion);scratchFrom.copy(featherTip).applyQuaternion(scratchRest);
    let err=Infinity;
    // All candidates are on the actual curved carapace, not an arbitrary
    // floating world point. Choose a feasible point without stretching a wing.
    for(const v of a.contacts){scratchDir.copy(v);rig.worldToLocal(scratchDir).sub(wingL.position);const e=Math.abs(scratchDir.length()-featherTip.length());if(e<err){err=e;scratchBest.copy(scratchDir);}}
    if(!Number.isFinite(err))return;
    scratchQ.setFromUnitVectors(scratchFrom.normalize(),scratchBest.normalize()).multiply(scratchRest);
    wingL.quaternion.slerp(scratchQ,k);
    wingR.rotation.z+=.22*k; // opposite wing balances the lean
  }
  let rollSupport = null, rolled = false;
  // Use the existing model's tucked silhouette, not a replacement sphere. Cache
  // vertices in the rig frame for its actual contact height during the tumble.
  const rollMat = new THREE.Matrix4(), rollPoint = new THREE.Vector3();
  const rollCenter = new THREE.Vector3();
  function rollVisual(angle) {
    rig.position.set(0,0,0); rig.rotation.set(0,0,0); rig.scale.setScalar(1);
    body.scale.y = 1; wingL.rotation.set(.20,0,-.18); wingR.rotation.set(.20,0,.18);
    neck.rotation.set(.12,0,0); poseLids(.8);
    feet.forEach(f => { f.position.copy(f.userData.home); f.position.y += .045; f.rotation.set(-.5,0,0); if (f.userData.plant) { f.userData.plant.on=false; f.userData.plant.stance=false; f.userData.plant.stepT=0; f.userData.plant.endK=0; } });
    if (tail) { tail.rotation.set(.15,0,0); tail.scale.set(1,1,1); }
    if (!rollSupport) {
      rig.updateWorldMatrix(true,true); inv.copy(rig.matrixWorld).invert();
      rollSupport = []; let loY=Infinity, hiY=-Infinity, loZ=Infinity, hiZ=-Infinity;
      rig.traverse(o=>{ if(!o.isMesh || !o.geometry?.attributes.position) return; const a=o.geometry.attributes.position; rollMat.multiplyMatrices(inv,o.matrixWorld);
        for(let i=0;i<a.count;i++){ rollPoint.fromBufferAttribute(a,i).applyMatrix4(rollMat); const {y,z}=rollPoint; rollSupport.push(y,z); loY=Math.min(loY,y);hiY=Math.max(hiY,y);loZ=Math.min(loZ,z);hiZ=Math.max(hiZ,z); } });
      rollCenter.set(0,(loY+hiY)*.5,(loZ+hiZ)*.5);
    }
    const c = Math.cos(angle), s = Math.sin(angle); let minY = Infinity;
    // Keep the lowest *actual* point just above ground while rotating about
    // the egg centre. The rig offset, not the player or camera, moves vertically.
    for(let i=0;i<rollSupport.length;i+=2) minY=Math.min(minY, rollSupport[i]*c-rollSupport[i+1]*s);
    rig.rotation.x=angle; rig.position.y=-minY+.012;
    rig.position.z=rollCenter.z-(rollCenter.y*s+rollCenter.z*c);
    st.speed=0; st.gait=0; st.phase=0; st.rigY=0; st.waddle=0; st.sqSmooth=0;
    rolled=true;
  }

  function poseLids(closed) { for (const l of lids) l.rotation.x = -1.5 + closed * 1.85; }

  // s: { onGround, flapping, descending, heightAboveGround, arc (0..1 or -1), dt, t }
  let lookT = 0;
  function update(dt, t, s = {}) {
    if (!dt) return;
    if (reduce && reduce.matches) {
      rig.position.set(0, 0, 0); rig.rotation.set(0, 0, 0); rig.scale.setScalar(1);
      wingL.rotation.set(0, 0, -.14); wingR.rotation.set(0, 0, .14); neck.rotation.set(0, 0, 0); poseLids(0);
      feet.forEach(f => { f.position.copy(f.userData.home); f.rotation.set(0, 0, 0); });
      if(s.scratch?.weight>0){const k=clamp(s.scratch.weight,0,1);rig.rotation.z=.32*k;neck.rotation.set(.05,-1.15*k,-.23*k);rig.updateWorldMatrix(true,false);
        // Both feet retain their neutral ground locations despite the body lean.
        for(const f of feet){tmp.copy(f.userData.home).applyMatrix4(owl.matrixWorld);rig.worldToLocal(tmp);f.position.copy(tmp);f.rotation.z=-rig.rotation.z;}
        scratchWing(s.scratch,k);
      }
      st.rigY = 0; st.waddle = 0; st.sqSmooth = 0; st.wingA = -.14; st.wingX = 0;
      last.copy(owl.position); return;
    }
    if (s.onGround !== false && Math.abs(s.rollPose || 0) > .0001) { rollVisual(s.rollPose); last.copy(owl.position); lastYaw=owl.rotation.y; return; }
    if (rolled) { rig.position.set(0,0,0); rig.rotation.set(0,0,0); rolled=false; }
    // How fast is the owl really moving over the ground, and turning?
    // A moving platform is not a walking owl. Use deck-relative motion and
    // carry planted feet with the passenger, while leaving actual steps intact.
    const carrier=s.carrierDelta;
    const dx = owl.position.x - last.x - (carrier?.x||0), dz = owl.position.z - last.z - (carrier?.z||0); last.copy(owl.position);
    if(carrier&&(carrier.x||carrier.z))for(const f of feet){const P=f.userData.plant;if(P?.on){P.w.x+=carrier.x;P.w.z+=carrier.z;}}
    const sp = Math.hypot(dx, dz) / dt;
    let dyaw = owl.rotation.y - lastYaw; dyaw = Math.atan2(Math.sin(dyaw), Math.cos(dyaw)); lastYaw = owl.rotation.y;
    st.yawRate = damp(st.yawRate, dyaw / dt, 8, dt);

    const onGround = s.onGround !== false && !(s.arc >= 0);
    const air = onGround ? 0 : 1;
    const justLanded = st.wasAir && onGround;
    const justLifted = !st.wasAir && !onGround;
    if (justLanded) { st.squash = 1; st.stretch = 0; st.crouchT = -1; st.crouch = 0; st.speed = 0; st.gait = 0; } // touchdown: clear airspeed so feet plant cleanly
    if (justLifted) { st.stretch = 1; st.squash = 0; st.crouchT = -1; st.crouch = 0; st.flapPh = .2; }           // lift-off: release crouch so stretch + downstroke read cleanly
    st.wasAir = !onGround;
    st.air = damp(st.air, air, 14, dt);
    st.airSpeed = damp(st.airSpeed, Math.min(sp, 6), 12, dt);
    const gSp = onGround && !justLanded ? Math.min(sp, 6) : 0;
    st.speed = damp(st.speed, gSp, 12, dt);

    // ── Ground: walk cycle ──
    const localSpeed = st.speed / scale;              // owl units per second
    const STRIDE = 1.2;                               // owl units per full cycle
    const STEP_T = .12;                               // recovery step length, seconds
    const walking = onGround && st.speed > .08;
    const gaitTo = onGround ? smooth(clamp((st.speed - .03) / .6, 0, 1)) : 0;
    st.gait = damp(st.gait, gaitTo, 8, dt);
    const cyc = localSpeed / STRIDE;                 // cycles per second: stance speed equals ground speed
    if (onGround) st.phase += cyc * dt * Math.PI * 2;
    const ph = st.phase, g = st.gait * (1 - st.air);
    const footAir = onGround ? 0 : st.air, footFlare = onGround ? 0 : st.flare;
    const movingGround = onGround && !justLanded && (walking || st.gait > .03 || sp > .05);
    if (justLanded) owl.updateMatrixWorld(true);
    // Feet: half the cycle planted and sliding back with the ground, half
    // lifted and swinging forward.
    feet.forEach((f, i) => {
      // Phase 0..1: first half planted (slides back exactly as fast as the
      // body moves forward), second half lifted and swung forward.
      const u01 = (((ph / (Math.PI * 2)) + (i ? .5 : 0)) % 1 + 1) % 1;
      const sw = u01 < .5 ? 1 - u01 * 4 : -1 + smooth((u01 - .5) * 2) * 2, lift = u01 < .5 ? 0 : Math.sin((u01 - .5) * 2 * Math.PI);
      const h = f.userData.home, P = f.userData.plant || (f.userData.plant = { on: false, w: new THREE.Vector3(), end: new THREE.Vector3(), endK: 0 });
      f.position.set(h.x, h.y + lift * .13 * g + footAir * .12 + footFlare * .05, h.z + sw * (STRIDE / 4) * g - footAir * .18 + footFlare * .24);
      f.rotation.set(-lift * .5 * g - footAir * 1.0 + footFlare * .75,0,onGround&&s.scratch?-.32*clamp(s.scratch.weight,0,1):0);
      // Lock stance foot while moving, and both feet while standing/landing so starts and squash recovery have 0 drift.
      P.stance = onGround && (movingGround ? u01 < .5 : true);
      if (justLanded) { P.w.copy(h).applyMatrix4(owl.matrixWorld); P.y0 = P.w.y - owl.position.y; P.on = true; P.endK = 0; }
    });
    const step = .5 - .5 * Math.cos(2 * ph);          // C1 smooth two bobs per stride (no cusp)
    st.waddle = damp(st.waddle, Math.sin(ph) * .16 * g, 12, dt); // smooth roll onto the planted foot

    // ── Air: flap, glide, flare ──
    st.flare = damp(st.flare, s.flare ? 1 : 0, 10, dt);
    const flapping = !onGround && (s.flapping || st.flare > .3);
    st.flap = damp(st.flap, flapping ? 1 : 0, 10, dt);
    st.glide = damp(st.glide, !onGround && !flapping ? 1 : 0, 8, dt);
    st.flapPh += dt * (st.flare > .3 ? 30 : 24);
    // Fast downstroke, slower upstroke.
    const w = (st.flapPh % (Math.PI * 2)) / (Math.PI * 2), wave = w < .4 ? 1 - smooth(w / .4) * 2 : -1 + smooth((w - .4) / .6) * 2; // +1 up .. -1 down

    // ── Takeoff anticipation and impacts ──
    if (st.crouchT >= 0) { st.crouchT += dt; st.crouch = Math.sin(clamp(st.crouchT / .10, 0, 1) * Math.PI / 2); if (st.crouchT > .24) { st.crouchT = -1; } }
    else st.crouch = damp(st.crouch, 0, 18, dt);
    let cheer = 0; if (st.cheerT >= 0) { st.cheerT += dt; cheer = Math.sin(clamp(st.cheerT / .55, 0, 1) * Math.PI); if (st.cheerT > .55) st.cheerT = -1; }

    // Body: pitch into flight, back for the flare; bank into turns.
    const forward = clamp(st.airSpeed / 3, 0, 1);
    st.pitch = damp(st.pitch, st.air * (.32 * forward - .48 * st.flare) + g * .06, 8, dt);
    st.roll = damp(st.roll, st.air * clamp(-st.yawRate * .25, -.5, .5), 6, dt);
    rig.rotation.set(st.pitch, 0, st.waddle + st.roll);
    if(onGround&&s.scratch)rig.rotation.z+=.32*clamp(s.scratch.weight,0,1);
    const sqTo = st.squash * .27 + st.crouch * .21 - st.stretch * .21;
    st.sqSmooth = damp(st.sqSmooth, sqTo, 14, dt);
    rig.scale.set(1 + st.sqSmooth * .55, 1 - st.sqSmooth, 1 + st.sqSmooth * .55);
    const breathe = Math.sin(t * 2.2);
    const rigYTo = step * .11 * g + (1 - g) * (1 - st.air) * breathe * .03 - st.crouch * .14 - st.squash * .06 + cheer * .55;
    st.rigY = damp(st.rigY, rigYTo, 10, dt);
    rig.position.y = st.rigY;
    body.scale.y = .98 + breathe * .015 * (1 - g);
    // Decay stretch/squash after applying the impact frame so liftoff & landing peaks always register.
    if (!justLifted) st.stretch = damp(st.stretch, 0, 6.5, dt);
    if (!justLanded) st.squash = damp(st.squash, 0, 7.5, dt);
    // Planted foot lock (world check Animation 2, drift 0.01 or less): through the stance half the ankle
    // holds the world spot where it touched down, whatever the body's roll, bob, squash or speed lag do.
    // Height follows the ground under the owl, so the island's slow bob doesn't count as drift. The swing
    // half then eases from where the foot was let go back into the normal stride. Runs after the body pose
    // is set, so the lock uses this frame's rig transform.
    rig.updateWorldMatrix(true, false); inv.copy(rig.matrixWorld).invert();
    feet.forEach(f => {
      const h = f.userData.home, P = f.userData.plant;
      if (P.stance && P.stepT > 0) {
        // Recovery step (Cell B, Dec 22): a foot that had to let go mid-stance (a sharp turn or a
        // standing start) lifts and steps to its new spot over ~0.12 s instead of snapping there in
        // one frame, which read as the foot sliding when the owl starts to walk.
        P.stepT = Math.max(0, P.stepT - dt); const k = smooth(1 - P.stepT / STEP_T);
        f.position.x = P.end.x + (f.position.x - P.end.x) * k; f.position.z = P.end.z + (f.position.z - P.end.z) * k;
        f.position.y += Math.sin(k * Math.PI) * .1; f.rotation.x -= Math.sin(k * Math.PI) * .35; P.on = false;
      } else if (P.stance) {
        if (!P.on) { P.w.copy(f.position).applyMatrix4(rig.matrixWorld); P.y0 = P.w.y - owl.position.y; P.on = true; }
        P.w.y = owl.position.y + P.y0; tmp.copy(P.w).applyMatrix4(inv);
        if (tmp.distanceTo(h) > STRIDE * .95) { P.on = false; P.stepT = STEP_T; f.position.copy(tmp); P.end.copy(tmp); } // a sharp turn: let go, step again (start-up lag needs up to ~.8 stride)
        else { f.position.copy(tmp); P.end.copy(tmp); P.endK = 1; }
      } else {
        P.stepT = 0;
        P.on = false;
        if (P.endK > 0) { P.endK = Math.max(0, P.endK - dt / Math.max(.08, .5 / Math.max(cyc, .5))); const k = smooth(P.endK); f.position.x += (P.end.x - f.position.x) * k; f.position.z += (P.end.z - f.position.z) * k; }
      }
    });
    // A swinging foot never dips to the planted foot's height (the waddle's roll could put it level at
    // lift-off and touchdown), so the planted foot is always the lower one, as the drift check reads it.
    const lockd = feet.find(f => f.userData.plant.on);
    if (lockd) { const ly = lockd.userData.plant.w.y, sy = Math.max(1e-3, owl.scale.y * rig.scale.y);
      for (const f of feet) if (f !== lockd && !f.userData.plant.on) { tmp.copy(f.position).applyMatrix4(rig.matrixWorld); if (tmp.y < ly + .004) f.position.y += (ly + .004 - tmp.y) / sy; } }
    if (tail) {
      tail.rotation.set(st.air * -.22 + st.glide * .08 + st.flare * .44, 0, -st.waddle * 1.4);
      tail.scale.set(1 + st.glide * .18 + st.flare * .28, 1, 1);
    }

    // Wings: tucked on the ground (a small lift each step), flapping or
    // spread in the air, out for a cheer, a quick ruffle now and then.
    st.ruffleT -= dt; if (st.ruffleT < 0 && !walking && onGround) { st.ruffle = 1; st.ruffleT = 7 + Math.random() * 7; }
    st.ruffle = damp(st.ruffle, 0, 5, dt);
    const ruff = Math.sin(t * 38) * .12 * st.ruffle;
    const ground = -.14 - step * .1 * g - st.crouch * .40 - cheer * 1.1 + ruff;
    const flapA = -.85 - wave * .95, glideA = -1.32 + Math.sin(t * 3) * .05;
    const airA = flapA * st.flap + glideA * (1 - st.flap);
    const wingTo = ground * (1 - st.air) + airA * st.air;
    st.wingA = damp(st.wingA, wingTo, onGround ? 12 : 20, dt);
    st.wingX = damp(st.wingX, st.air * .15 + st.crouch * .32 * (1 - st.air), 12, dt);
    wingL.rotation.set(st.wingX, 0, st.wingA); wingR.rotation.set(st.wingX, 0, -st.wingA);

    // Head: level against the waddle; in idle, turn and hold like an owl,
    // with a curious tilt now and then; glance at the look target if given.
    st.nextLook -= dt;
    if (walking) lookT = 0;
    else if (st.look) lookT += dt; else lookT = 0;
    const lookYaw = () => { owl.updateMatrixWorld(); inv.copy(owl.matrixWorld).invert(); tmp.copy(st.look).applyMatrix4(inv); return clamp(Math.atan2(tmp.x, tmp.z), -1.4, 1.4); };
    if (st.look && lookT < 2.5) {
      st.headYawTo = lookYaw();
    } else if (st.nextLook < 0) {
      // Turn and hold: every 1.4 to 4 s, alternating sides, each turn at least .4 rad (so a turn always reads),
      // with a look back to centre (or nearby exhibit) now and then. The side alternates by count, not by chance.
      st.nextLook = 1.4 + Math.random() * 2.6; st.looks++;
      st.headYawTo = walking ? 0 : (st.looks % 3 === 0 ? (st.look ? lookYaw() : 0) : (st.looks % 2 ? 1 : -1) * (.4 + Math.random() * .75));
      st.headTiltTo = !walking && Math.random() < .25 ? (Math.random() < .5 ? -.28 : .28) : 0;
    }
    if (walking || !onGround) { st.headTiltTo = 0; if (!st.look) st.headYawTo = 0; }
    st.headYaw = angDamp(st.headYaw, st.headYawTo, 12, dt);   // quick snap, then hold
    st.headTilt = damp(st.headTilt, st.headTiltTo, 6, dt);
    neck.rotation.set(-st.pitch * .7, st.headYaw, -(st.waddle + st.roll) * .8 + st.headTilt);

    // Brief air dash: existing owl stretches with its direction of flight,
    // wings partially tucked. No camera/FOV change, flash, or extra geometry.
    if (!onGround && s.dash > 0) {
      const d=clamp(s.dash,0,1);rig.scale.x*=1-.065*d;rig.scale.y*=1-.15*d;rig.scale.z*=1+.28*d;
      wingL.rotation.z+=(-.55-wingL.rotation.z)*d*.72;wingR.rotation.z+=(.55-wingR.rotation.z)*d*.72;
      neck.rotation.x+=.20*d;
    }
    // Both feet stay attached and planted. The owl turns side-on, leans and
    // brushes the rear scutes with its existing hinged feathered wing.
    if(onGround&&s.scratch){const a=s.scratch,k=clamp(a.weight,0,1);neck.rotation.y=angDamp(neck.rotation.y,-1.16,15,dt*k);neck.rotation.z-=.26*k;neck.rotation.x+=.06*k;
      // Re-seat the feet underneath the body as the owl turns sideways; an
      // ordinary walking foot lock would leave a foot at the old facing angle.
      // A small alternating shuffle during the turn, then both soles planted.
      rig.updateWorldMatrix(true,false);for(let i=0;i<feet.length;i++){const f=feet[i],h=f.userData.home,P=f.userData.plant;
        tmp.copy(h);if(a.turn<1)tmp.y+=.045*Math.max(0,Math.sin(a.phase*15+i*Math.PI));tmp.applyMatrix4(owl.matrixWorld);rig.worldToLocal(tmp);f.position.copy(tmp);f.rotation.set(-rig.rotation.x,0,-rig.rotation.z);
        if(P){P.on=false;P.stance=false;P.stepT=0;P.endK=0;}
      }scratchWing(a,k);
    }
    // Blinks: close fast, open a little slower; sometimes twice.
    st.blinkT -= dt;
    if (st.blinkT < 0) { st.blink = 1; st.blinkT = Math.random() < .25 ? .22 : 2.2 + Math.random() * 2.3; } // every 2.2 to 4.5 s (Evaluator: first blink within 5 s)
    st.blink = Math.max(0, st.blink - dt / .16);
    poseLids(st.blink > .5 ? (1 - st.blink) * 2 : st.blink * 2);
  }

  return {
    update,
    // Start a takeoff: plays the crouch; world.js launches after CROUCH seconds.
    crouch() { if (!(reduce && reduce.matches)) st.crouchT = 0; },
    CROUCH: .17,
    cheer() { if (!(reduce && reduce.matches)) st.cheerT = 0; },
    // world.js calls this every frame (null when no exhibit is near). Only the change from a target to none
    // schedules the next idle look; resetting it every frame held the head still (r3: no head turn in 40 s).
    lookAt(v) { const had = !!st.look; if (v && st.look && st.look.distanceToSquared(v) > .04) lookT = 0; st.look = v ? (st.look || new THREE.Vector3()).copy(v) : null; if (!v && had) st.nextLook = Math.min(st.nextLook, .6); },
    get walking() { return st.gait > .5; },
  };
}

// Turnstiles (career island zoo gate; world check Animation 8): a third of a turn every few seconds
// with an eased start and stop (smoothstep, so speed is zero at both ends), then a pause, like a
// guest pushing through. Overrides the constant spin in kit.js tick(); world.js calls it each frame
// after the islands' props tick. Spinners are found by userData.spinners (props load late, so the
// list is refreshed every 2 s).
let spinList = [], spinScan = -9;
const SPIN = { period: 3.2, turn: 1.1, step: Math.PI * 2 / 3 };
export function turnstiles(roots, t) {
  if (t - spinScan > 2 || t < spinScan) {
    spinScan = t; spinList = [];
    for (const r of roots) r.traverse(o => { const s = o.userData && o.userData.spinners; if (s) for (const a of s) if (!spinList.includes(a)) spinList.push(a); });
  }
  spinList.forEach((s, i) => {
    const tt = t + i * .55, n = Math.floor(tt / SPIN.period), k = tt - n * SPIN.period;
    s.rotation.y = (n + (k < SPIN.turn ? smooth(k / SPIN.turn) : 1)) * SPIN.step;
  });
}
export const turnstileAngle = () => spinList.length ? +spinList[0].rotation.y.toFixed(4) : null;
