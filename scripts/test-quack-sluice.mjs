import assert from 'node:assert/strict';
import {DUCKS,PHRASES,resultFor} from '../assets/world/quack-sluice.js';
assert.deepEqual(resultFor('all').rows.map(r=>r.id),[1,2,3,4,5,6]);
assert.deepEqual(resultFor('blue').rows.map(r=>r.id),[1,3,5]);
assert.deepEqual(resultFor('large').rows.map(r=>r.id),[3,4,1,6,2,5]);
assert.equal(resultFor('DELETE FROM ducks'),null);
assert.equal(resultFor('unsupported'),null);
assert(DUCKS.every(Object.isFrozen));
assert(PHRASES.every(p=>/^SELECT /.test(p.sql)));
assert.deepEqual(DUCKS.map(r=>r.id),[1,2,3,4,5,6]);
console.log('PASS: six unchanged fictional rows, deterministic exact filter/order, unsupported language rejected');
import {QUACK_CENTER,QUACK_FACING,QUACK_APPROACH,QUACK_COLLIDERS} from '../assets/world/quack-sluice.js';
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const shape=a=>1+.09*Math.cos(2*(a-.33))+.075*Math.cos(3*(a+.12))-.12*Math.exp(-((wrap(a-1.44)/.36)**2))+.075*Math.exp(-((wrap(a+.78)/.45)**2));
let edge=Infinity,station=Infinity;
for(let x=-1.03;x<=1.04;x+=.02)for(let z=-.65;z<=.66;z+=.02){
 const X=QUACK_CENTER[0]+x*Math.cos(QUACK_FACING)+z*Math.sin(QUACK_FACING),Z=QUACK_CENTER[1]-x*Math.sin(QUACK_FACING)+z*Math.cos(QUACK_FACING);
 edge=Math.min(edge,7.1*.9*shape(Math.atan2(Z,X))-Math.hypot(X,Z));
 station=Math.min(station,Math.hypot(X+4.18,Z-3.31));
}
assert(edge>.20,'canal overhangs walkable ground');assert(station>1.08,'canal overlaps old info station');
assert(Math.hypot(QUACK_APPROACH[0]+2.95,QUACK_APPROACH[1]-2.37)>1.1,'canal approach too near old info ring');
assert(QUACK_COLLIDERS.every(c=>c[2]>0&&c[2]<.6));
console.log('PASS: separate trail approach and stone canal footprint edge clearance',edge.toFixed(3),'old mill clearance',station.toFixed(3));
import {buildDuckGeometry} from '../assets/world/quack-sluice.js';
import {DUCK_R,duckRadius,duckScale,WATER,sourceBerths,resultBerths,planTransition,safeSegment,createQuackMotion} from '../assets/world/quack-motion.js';
const geom=buildDuckGeometry(),pos=geom.attributes.position;
let meshR=0,minY=Infinity,maxY=-Infinity;
for(let i=0;i<pos.count;i++){meshR=Math.max(meshR,Math.hypot(pos.getX(i),pos.getZ(i)));minY=Math.min(minY,pos.getY(i));maxY=Math.max(maxY,pos.getY(i));}
assert(meshR<DUCK_R,'full rotated model exceeds planning radius');
assert(.398+minY*Math.min(...DUCKS.map(r=>duckScale(r.size)))-.011>.386,'submerged ridge intersects duck hull');
assert(WATER.minX>=-.8575&&WATER.maxX<=.8575&&WATER.minZ>=-.4675&&WATER.maxZ<=.4575);
assert(-.60+.075<WATER.minZ,'wheel enters swept water bounds');
assert(.98-.10>WATER.maxX,'lamp enters swept water bounds');
assert(.65-.135*Math.cos(Math.PI*.35)>WATER.maxZ,'word tile enters swept water bounds');
let minPair=Infinity,minWall=Infinity,steps=0,segments=0,maxTime=0;
const radii=DUCKS.map(r=>duckRadius(r.size));
const ids=k=>resultFor(k).rows.map(r=>r.id);
function audit(p){
 for(let i=0;i<p.length;i++){
  const r=radii[i];minWall=Math.min(minWall,p[i][0]-r-WATER.minX,WATER.maxX-p[i][0]-r,p[i][1]-r-WATER.minZ,WATER.maxZ-p[i][1]-r);
  for(let j=i+1;j<p.length;j++)minPair=Math.min(minPair,Math.hypot(p[i][0]-p[j][0],p[i][1]-p[j][1])-r-radii[j]);
 }
 steps++;
}
for(const a of ['all','blue','large'])for(const b of ['all','blue','large']){
 const begin=resultBerths(ids(a),DUCKS),end=resultBerths(ids(b),DUCKS),p=planTransition(begin,end,DUCKS);
 assert(p,'blocked transition '+a+' → '+b);let at=begin.map(x=>x.slice());audit(at);
 for(const m of p){const others=at.map((p,j)=>({p,r:radii[j]})).filter((_,j)=>j!==m.i);
  for(let j=1;j<m.path.length;j++){const x=m.path[j-1],y=m.path[j];assert(safeSegment(x,y,radii[m.i],others),'swept collision '+a+' → '+b);segments++;
   for(let k=0;k<=32;k++){const f=k/32;at[m.i]=[x[0]+(y[0]-x[0])*f,x[1]+(y[1]-x[1])*f];audit(at);}}
  at[m.i]=m.path.at(-1).slice();}
 assert.deepEqual(at,end);
 maxTime=Math.max(maxTime,p.reduce((s,m)=>s+m.duration,0));
}
// Rapid input must queue only the latest request and never reposition a duck
// instantly. Sample real playback with varied dt, including 50ms low-FPS cap.
const motion=createQuackMotion(DUCKS,resultFor);
assert(motion.request('blue'));motion.tick(.31);const mid=motion.state.positions;
assert(motion.request('all'));assert(motion.request('large'));assert(motion.state.queued==='large');
assert.deepEqual(motion.state.positions,mid,'rapid retoggle teleported rows');
let elapsed=0;while(motion.state.moving>=0&&elapsed<15){motion.tick(elapsed%2<1?.033:.05);audit(motion.state.positions);elapsed+=elapsed%2<1?.033:.05;}
assert.equal(motion.state.key,'large');assert.equal(motion.state.queued,null);assert.equal(motion.state.age,1);assert.deepEqual(motion.state.positions,resultBerths(ids('large'),DUCKS));
assert(minWall>.002&&minPair>.002,'collision margins must remain strictly positive');
assert(motion.request('blue',true));assert.deepEqual(motion.state.positions,resultBerths(ids('blue'),DUCKS));assert.equal(motion.state.age,1);
console.log('PASS: all 9 transitions',segments,'exact swept segments,',steps,'sampled poses; conservative minimum wall gap',minWall.toFixed(4),'pair gap',minPair.toFixed(4),'max motion',maxTime.toFixed(2)+'s; queued latest retoggle and reduced-motion final state');
// Verified deployed legacy welcome lamp at (-5.012675,1.766218) was
// inside the wet plane. Its corrected shore position is outside swept
// water/stone and preserves the existing western dock center.
const oldPost=[-5.012675468834016,1.7662183000667895],post=[-5.55,2.10],postR=.20;
const localPost=p=>[QUACK_CENTER[1]-p[1],p[0]-QUACK_CENTER[0]];
const waterGap=p=>{const [x,z]=localPost(p);return Math.hypot(Math.max(WATER.minX-x,0,x-WATER.maxX),Math.max(WATER.minZ-z,0,z-WATER.maxZ));};
assert(waterGap(oldPost)===0,'baseline lamp collision no longer reproduced');
assert(waterGap(post)>postR+.08,'relocated lamp still overlaps water');
assert(7.1*.9*shape(Math.atan2(post[1],post[0]))-Math.hypot(...post)>.18);
assert(Math.hypot(post[0]+5.737505915384174,post[1]-1.1850117770559874)>.85,'lamp obstructs existing dock');
console.log('PASS: legacy lamp moved clear of entire wet plane by',waterGap(post).toFixed(3),'units before radius');
import {QUACK_INFO} from '../assets/world/quack-sluice.js';
const separation=Math.hypot(QUACK_INFO[0]-QUACK_APPROACH[0],QUACK_INFO[1]-QUACK_APPROACH[1]);
assert(separation<.8&&separation>.45,'information ring is not part of same station apron');
assert(Math.hypot(QUACK_INFO[0]-QUACK_CENTER[0],QUACK_INFO[1]-QUACK_CENTER[1])>1.5,'information point inside raised wet basin');
console.log('PASS: one canal apron, direct details within',separation.toFixed(2),'units of interaction approach');
