import assert from 'node:assert/strict';
import * as THREE from '../assets/world/vendor/three.module.min.js';
import {createAerialCourse, crossedGate, COURSE_POINTS, GATE_RADIUS} from '../assets/world/aerial-course.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const scene=new THREE.Scene(), reduce={matches:false};
const course=createAerialCourse(scene,true,[],reduce);
const c=course.centers[0], n=course.normals[0], from=c.clone().addScaledVector(n,-.45), to=c.clone().addScaledVector(n,.45);
assert.equal(crossedGate(from,to,c,n),1);
assert.equal(crossedGate(to,from,c,n),-1);
assert.equal(crossedGate(from,from,c,n),0);
assert.equal(crossedGate(c,to,c,n),0); // exact-plane endpoint is not a new crossing
const edge=V(GATE_RADIUS+.1,0,0);
assert.equal(crossedGate(from.clone().add(edge),to.clone().add(edge),c,n),0);
const rings=scene.getObjectByName('ScenicFlightGates');
assert.equal(rings.visible,false);
assert.equal(course.update(false,from,to,.03,false,true),false);
assert.equal(rings.visible,true);
course.cullGround(V(0,4,12),V(0,0,5.8));assert.ok(rings.count>0&&rings.count<11);
assert.equal(course.state.passes,0);
assert.equal(course.update(true,from,to,.03,false,true),false); // just launched, no swept pass
assert.equal(rings.count,COURSE_POINTS.length);
assert.equal(course.update(true,to.clone().addScaledVector(n,4),from,.03,true,true),false); // discontinuity
assert.equal(course.update(true,from,to,.03,true,true),true);
assert.equal(course.state.passes,1);
assert.equal(course.state.next,1);
assert.equal(course.state.flare[0],.30);
const col=new THREE.Color(); rings.getColorAt(0,col);
const lit=col.clone(), gold=new THREE.Color('#d9b37a');
assert.ok(lit.r>gold.r||lit.g>gold.g);
assert.equal(course.update(true,to,from,.03,true,true),false); // immediate reverse: locked
for(let i=0;i<30;i++)course.update(true,to,to,.03,true,true);
assert.equal(course.update(true,from,to,.03,true,true),false); // hovering: still locked
const away=c.clone().addScaledVector(n,1.9);
course.update(true,to,away,.03,true,true);
assert.equal(course.update(true,to,from,.03,true,true),true); // departure + reverse
assert.equal(course.state.passes,2);
assert.equal(course.state.next,-1); // reverse exit toward launch rim
course.update(true,away,away,.31,true,true);
rings.getColorAt(0,col); assert.ok(col.distanceTo?col.distanceTo(gold)<1e-5:Math.abs(col.r-gold.r)<1e-5&&Math.abs(col.g-gold.g)<1e-5);
course.hide();assert.equal(rings.visible,false);assert.equal(course.active,false);
assert.equal(course.state.passes,0);
assert.equal(course.update(false,from,to,.03,true,true),false);course.cullGround(V(0,4,12),V(0,0,5.8));assert.ok(rings.count>0&&rings.count<11);
assert.equal(course.update(false,from,to,.03,true,false),false);assert.equal(rings.visible,false);
const disabled=createAerialCourse(new THREE.Scene(),false,[],reduce);
assert.equal(disabled.update(true,from,to,.03,true,true),false);
assert.equal(disabled.visible,false);
// Layout sanity: broad lower rock-silhouette loop (no ground snap), no gate
// near the recovery floor, descent achievable by release/brief forward pauses.
const footprints=[[0,0,8.6],[8.4,17.5,7.1],[18,-5.6,7.3],[-17,7,7.3],[33.55,-16.15,8.3]];
let minLow=Infinity;
for(let i=11;i<COURSE_POINTS.length-1;i++){
 const a=COURSE_POINTS[i],b=COURSE_POINTS[i+1];
 for(let k=0;k<=100;k++){
  const t=k/100,x=a[0]*(1-t)+b[0]*t,y=a[1]*(1-t)+b[1]*t,z=a[2]*(1-t)+b[2]*t;
  if(y>=-0.2)continue;
  for(const [cx,cz,r] of footprints)minLow=Math.min(minLow,Math.hypot(x-cx,z-cz)-r*1.15);
 }
}
assert.ok(minLow>1.5,'Lower route must remain outside inflated island radius');
assert.ok(COURSE_POINTS.every(p=>p[1]>-7));
const descent=Math.atan2(COURSE_POINTS[10][1]-COURSE_POINTS[11][1],Math.hypot(COURSE_POINTS[10][0]-COURSE_POINTS[11][0],COURSE_POINTS[10][2]-COURSE_POINTS[11][2]))*180/Math.PI;
assert.ok(descent>=30&&descent<=45);
console.log('PASS swept gates, aperture, lock/re-entry, fade, ground/map/disabled visibility; lower margin',minLow.toFixed(2),'descent',descent.toFixed(1)+'°; one mesh,',rings.geometry.index.count/3,'triangles per gate');
