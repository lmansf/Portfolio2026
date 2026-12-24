// Optional scenic flight: one sparse loop in the expanded archipelago.
// No objects in gameplay collision lists; only distant upper gates appear while walking.
import * as THREE from './vendor/three.module.min.js';

// World coordinates of the expanded archipelago. Launch from Data's southern
// rim, rise across eastern islands, make the high figure-eight around Data and
// About, dive away from AI, wrap the rock silhouettes below their decks, and
// climb back to Data. The lower route is OUTSIDE rock footprints: native rock
// tips reach below the existing y=-9 recovery boundary, so a true underneath
// crossover cannot be made safely with this flight engine.
export const COURSE_POINTS = [
  [0,3.4,10.5], [19,9,10], [38,12,-7], [34,12,-28], [12,11,-16],
  [3,10,0], [-18,10,18], [-31,9,-3], [-13,10,-12], [8,10,6],
  [25,8,29], [44,-5.2,37], [49,-5.4,9], [48,-5.4,-25],
  [25,-5.4,-30], [2,-5.4,-22], [-23,-5.4,-13], [-31,-5.4,10],
  [-17,-5.2,23], [-5,2.2,10],
];
export const GATE_RADIUS = 1.18;
const APERTURE = GATE_RADIUS - .16;

export function crossedGate(from, to, center, normal, radius=APERTURE) {
  const a = (from.x-center.x)*normal.x+(from.y-center.y)*normal.y+(from.z-center.z)*normal.z;
  const b = (to.x-center.x)*normal.x+(to.y-center.y)*normal.y+(to.z-center.z)*normal.z;
  // Half-open intervals: beginning on the plane is NOT a fresh crossing.
  // Thus a pause, an exact-plane endpoint, or merely a nearby owl cannot hit.
  if (!((a < 0 && b >= 0) || (a > 0 && b <= 0))) return 0;
  const t=a/(a-b);
  const x=from.x+(to.x-from.x)*t-center.x;
  const y=from.y+(to.y-from.y)*t-center.y;
  const z=from.z+(to.z-from.z)*t-center.z;
  return x*x+y*y+z*z <= radius*radius ? (b>a?1:-1) : 0;
}

export function createAerialCourse(scene, enabled, islandCenters, reducedMotion) {
  const centers = COURSE_POINTS.map(p=>new THREE.Vector3(...p));
  const n=centers.length, normals=centers.map((p,i)=>
    i===0?new THREE.Vector3(0,.2,1).normalize():
    i===n-1?new THREE.Vector3(.4,.12,-1).normalize():
    centers[i+1].clone().sub(centers[i-1]).normalize());
  // A single inexpensive faceted ring batch. Gold paint, no scene light.
  const geo=new THREE.TorusGeometry(GATE_RADIUS,.058,4,20);
  const mat=new THREE.MeshBasicMaterial({color:0xffffff, toneMapped:false});
  const rings=new THREE.InstancedMesh(geo,mat,n);
  rings.name='ScenicFlightGates'; rings.visible=false;
  rings.raycast=()=>{}; rings.userData.noCollide=true;
  const normalZ=new THREE.Vector3(0,0,1), q=new THREE.Quaternion();
  const m=new THREE.Matrix4(), scale=new THREE.Vector3(1,1,1);
  const gold=new THREE.Color('#d9b37a'), flash=new THREE.Color('#fff2c3');
  const color=gold.clone(), cooldown=Array(n).fill(0), flare=Array(n).fill(0);
  for(let i=0;i<n;i++){
    q.setFromUnitVectors(normalZ,normals[i]);
    m.compose(centers[i],q,scale); rings.setMatrixAt(i,m); rings.setColorAt(i,gold);
  }
  rings.instanceMatrix.needsUpdate=true; rings.instanceColor.needsUpdate=true; rings.computeBoundingSphere();
  if(enabled)scene.add(rings);
  let next=-1, passes=0, active=false, current=-1;
  const groundGateCount=11;
  let packedGroundMask=-1;
  function setGate(slot,i){
    q.setFromUnitVectors(normalZ,normals[i]);
    m.compose(centers[i],q,scale);rings.setMatrixAt(slot,m);
  }
  function showAllFlightGates(){
    for(let i=0;i<n;i++){setGate(i,i);rings.setColorAt(i,gold);}
    rings.count=n; rings.instanceMatrix.needsUpdate=true; rings.instanceColor.needsUpdate=true;
    packedGroundMask=-1;
  }
  function cullGround(cameraPos,playerPos){
    if(!rings.visible||active)return;
    // A gate near the orbit camera becomes a giant foreground hoop. Restrict
    // discovery to genuinely distant sky rings; cull against the actual camera
    // AFTER orbit/clipping, not the owl, so looking around cannot obscure scenery.
    // At most 11 upper rings. Camera movement repacks only if membership changes.
    const minD=Math.max(15.5,cameraPos.distanceTo(playerPos)*1.8), minD2=minD*minD;
    let mask=0;
    for(let i=0;i<groundGateCount;i++)if(cameraPos.distanceToSquared(centers[i])>=minD2)mask|=1<<i;
    if(mask===packedGroundMask)return;
    let slot=0;
    for(let i=0;i<groundGateCount;i++)if(mask&(1<<i)){setGate(slot,i);rings.setColorAt(slot++,gold);}
    rings.count=slot;packedGroundMask=mask;
    rings.instanceMatrix.needsUpdate=true;rings.instanceColor.needsUpdate=true;
  }
  const hint=new THREE.Vector3(), tmp=new THREE.Vector3();
  function resetFlight(){
    if(!active)return;
    active=false; next=-1; current=-1; passes=0;
    for(let i=0;i<n;i++){
      cooldown[i]=0;flare[i]=0;rings.setColorAt(i,gold);
    }
    rings.instanceColor.needsUpdate=true;
  }
  function hide(){resetFlight();rings.visible=false;}
  function update(inFlight,from,to,dt,wasInFlight=true,display=inFlight){
    if(!enabled||!display){hide();return false;}
    rings.visible=true;
    // Ground camera packs the distant upper subset just before rendering.
    if(!inFlight){resetFlight();if(packedGroundMask<0)rings.count=0;return false;}
    if(!active)showAllFlightGates();
    active=true;
    let hit=false, colorDirty=false;
    // Only a small bounded, genuine flight step is eligible. A reset,
    // land/relaunch, map transition or other discontinuity can't earn a pass.
    const swept=wasInFlight&&from.distanceToSquared(to)<4;
    for(let i=0;i<n;i++){
      const old=flare[i];
      flare[i]=Math.max(0,flare[i]-dt);
      // Release lock only after both the timer AND spatial departure.
      if(cooldown[i]>0){cooldown[i]=Math.max(.001,cooldown[i]-dt);
        if(cooldown[i]<=.001&&to.distanceToSquared(centers[i])>(GATE_RADIUS+.45)**2)cooldown[i]=0;
      }
      const dir=swept&&!hit&&!cooldown[i]?crossedGate(from,to,centers[i],normals[i]):0;
      if(dir){
        cooldown[i]=.55; flare[i]=.30;
        hit=true; passes++; current=i; next=(i===n-1&&dir>0)||(i===0&&dir<0)?-1:(i+dir+n)%n;
      }
      if(old>0||flare[i]>0){
        // Brief small color flare only, never a light or screen flash.
        const t=reducedMotion.matches ? (flare[i]>0?.3:0) : .78*(flare[i]/.30);
        rings.setColorAt(i,color.copy(gold).lerp(flash,t)); colorDirty=true;
      }
    }
    if(colorDirty)rings.instanceColor.needsUpdate=true;
    return hit;
  }
  // Camera framing only: the actual orbit yaw used by WASD remains untouched.
  // Slightly favor the next gate and island, leaving drag and reduced motion alone.
  function bias(target,position){
    if(!active||reducedMotion.matches||next<0)return;
    const delta=hint.copy(centers[next]).sub(position), d=delta.length();
    if(d<.7||d>26)return;
    delta.normalize();
    let nearest=null,best=Infinity;
    for(const c of islandCenters){
      const dx=c.x-position.x,dz=c.z-position.z,dd=dx*dx+dz*dz;
      if(dd<best){best=dd;nearest=c;}
    }
    if(nearest&&best<400){
      tmp.copy(nearest).sub(position);tmp.y*=.35;
      if(tmp.lengthSq()>.1)delta.addScaledVector(tmp.normalize(),.24);
    }
    delta.multiplyScalar(.65);
    delta.y=Math.max(-.32,Math.min(.52,delta.y));
    target.add(delta);
  }
  return {update, hide, bias, cullGround, get visible(){return rings.visible;}, get active(){return active;},
    get state(){return {active,passes,current,next,flare:flare.slice()};}, centers,normals};
}
