import assert from 'node:assert/strict';
import * as THREE from '../assets/world/vendor/three.module.min.js';
import {createOwlAnim} from '../assets/world/anim.js';
import {createSafariTruck,planSafariLoop,SAFARI_CAMPFIRE,safariPlatformAt} from '../assets/world/safari-truck.js';
// Static footprint fixture measured from the authored Rosestone scene.
// Runtime still validates the live colliders/docks, not this fixture.
const fixture={"colliders":[[-0.01792968750000057,-0.0034741210937507816,0.4712187499999999],[3.9458718829055037,4.12657257445559,0.147],[3.6664624680480387,4.365291297828957,0.147],[3.387053053190577,4.604010021202324,0.147],[3.58608866410707,4.06107993768595,0.13649999999999998],[3.044011147459887,4.040850851062427,0.10499999999999998],[-0.43735615864850175,5.021556079712834,0.19799999999999995],[-1.813510160330372,4.973580839692879,0.08909999999999997],[-5.217728517308796,1.7314097162353974,0.184],[-5.317362889614724,1.3771541702587626,0.184],[-5.4045429653824115,1.0671805675292063,0.13799999999999998],[-3.979690144805824,-4.292999025581688,0.118],[-3.6999999999999993,-4.51,0.118],[-3.4203098551941746,-4.727000974418312,0.118],[2.5018943004606093,-5.001253885855492,0.156],[4.432606368368649,3.7225592198979385,0.18],[2.912010913362046,5.021708734855036,0.18],[-0.07329401762735799,4.675945464315824,0.18],[-2.467280779074313,4.506159169177742,0.18],[-0.12564479196159972,5.414091382428634,0.18],[-2.519631553408555,5.244305087290552,0.18],[-5.442447346150971,2.5944864497671283,0.18],[-5.983938499987538,0.669184569459329,0.18],[-4.513787709463275,-3.8786129840371135,0.18],[-2.886212290536726,-5.141387015962884,0.18],[-4.72425004811757,-4.63927427791775,0.18],[-3.5707257220822495,-5.5342500481175705,0.18],[-4.331387015962886,-5.323787709463275,0.18],[1.6586400929190273,-5.028573136639777,0.18],[3.158520528134652,-4.471474689273974,0.18],[0,-0.05000000000000071,1.08],[-5.25,-1.8500000000000014,0.29],[-1.0500000000000007,-5.620000000000001,0.29],[4.73,-2.1499999999999986,0.29],[4.02,1.4499999999999993,0.29],[0.08000000000000007,5.379999999999999,0.29],[-3.629999999999999,3.25,0.29],[-2.9000000000000004,-0.05999999999999872,0.29],[0.9199999999999999,1.0199999999999996,0.29],[1.5199999999999996,-0.3999999999999986,0.29],[-0.9199999999999999,-0.879999999999999,0.29],[0.9700000000000006,5.75,0.24],[5.43,3.379999999999999,0.24],[-5.879999999999999,-1.1799999999999997,0.24],[-0.41999999999999993,-5.68,0.24],[4.25,-4.219999999999999,0.24],[3.3835725717001495,4.030084794540988,0.7300498496248725]],"exhibits":[[2.5,3],[-1.2,3.6],[-4,1.15],[-2.8,-3.35],[2,-3.65]],"docks":[[1.6718513545169131,-8.592538356935759],[-9.024902077650067,-4.4464151699641805],[4.4,-0.55]]};
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const shape=a=>1+.096*Math.cos(2*(a+.25))+.075*Math.cos(3*(a-1.18))-.15*Math.exp(-((wrap(a+.96)/.34)**2))-.067*Math.exp(-((wrap(a-2.60)/.40)**2));
const island=new THREE.Group();island.position.set(14,-3.7,18.5);
const reduced={matches:false};
const s=createSafariTruck({island,index:4,radius:11.2,shape,...fixture,groundHeight:()=>-3.68,reduce:reduced});
assert(s.state.enabled&&s.state.smooth);
assert.equal(s.root.children.length,2); // body + wheel batch
assert(s.state.tris<2500&&s.state.roadTris<2000);
for(const q of s.route.points)assert(s.route.valid(q.x,q.z));
const minCamp=Math.min(...s.route.points.map(p=>Math.hypot(p.x-SAFARI_CAMPFIRE[0],p.z-SAFARI_CAMPFIRE[1])));
assert(minCamp>2.0);
let player=s.bedWorld();s.land();const start=s.state.distance,L=s.state.length;let prev=start,travel=0,t=0;
while(travel<L&&t<90){s.tick(1/30,player,true,true);const d=s.state.distance;travel+=(d-prev+L)%L;prev=d;t+=1/30;assert(s.riding);assert(player.distanceTo(s.bedWorld())<1e-6);}
assert(t>=60&&t<=90);s.release();
assert.equal(s.riding,false);assert.equal(s.boarding,false);
s.tick(.05,player,false,false);assert.equal(s.state.speed,0);
// Regression: compare each actual instanced wheel's incremental rotation
// with the truck's real world-space forward travel across a complete loop.
// Mark a virtual top and bottom tread in axle coordinates; the top advances
// in the direction of travel and the bottom moves oppositely relative to axle.
const wheel=s.root.getObjectByName('SafariTruckWheels');
const oldM=new THREE.Matrix4(),newM=new THREE.Matrix4(),oldQ=new THREE.Quaternion(),newQ=new THREE.Quaternion(),deltaQ=new THREE.Quaternion(),truckQ=new THREE.Quaternion();
const top=new THREE.Vector3(),bottom=new THREE.Vector3(),pos=new THREE.Vector3(),last=new THREE.Vector3(),travelVector=new THREE.Vector3(),sectors=new Set();
const R=.143;
player=s.bedWorld();s.land();
const dt=1/30,initialDistance=s.state.distance;let testedDistance=0,previousDistance=initialDistance,wheelFrames=0;
while(testedDistance<L&&wheelFrames<3000){
  s.root.getWorldPosition(last);
  wheel.getMatrixAt(0,oldM);oldQ.setFromRotationMatrix(oldM);
  s.tick(dt,player,true,true);s.root.getWorldPosition(pos);travelVector.subVectors(pos,last);
  const next=s.state.distance,ds=(next-previousDistance+L)%L;testedDistance+=ds;previousDistance=next;
  if(ds<1e-6||travelVector.lengthSq()<1e-10)continue;
  s.root.getWorldQuaternion(truckQ);travelVector.normalize();
  for(let i=0;i<4;i++){
    // Each instance shares the prior spin phase and distinct translation.
    wheel.getMatrixAt(i,newM);newQ.setFromRotationMatrix(newM);
    deltaQ.copy(newQ).multiply(oldQ.clone().invert());
    top.set(0,R,0).applyQuaternion(deltaQ);bottom.set(0,-R,0).applyQuaternion(deltaQ);
    const spinAngle=Math.atan2(top.z,top.y);
    assert(spinAngle>0,'wheel rotates opposite world motion');
    assert(Math.abs(spinAngle-ds/R)<1e-4,'wheel angular increment does not match distance/radius');
    assert(top.applyQuaternion(truckQ).dot(travelVector)>0,'top tread runs backwards along actual travel');
    assert(bottom.applyQuaternion(truckQ).dot(travelVector)<0,'bottom tread runs forwards relative to axle');
  }
  sectors.add(Math.floor(((s.root.rotation.y+Math.PI)/(Math.PI/4)))%8);wheelFrames++;
}
assert(sectors.size>=7&&testedDistance>=L,'wheel regression did not cover the route headings');
s.release();
// Preserve the existing reduced-motion idle behavior: after leaving the
// active island the truck stops, and a reduced-motion tick advances neither
// route distance nor any wheel instance.
s.tick(.05,player,false,false);reduced.matches=true;
const stillDistance=s.state.distance;wheel.getMatrixAt(0,oldM);
for(let i=0;i<30;i++)s.tick(dt,player,true,false);
wheel.getMatrixAt(0,newM);
assert.equal(s.state.distance,stillDistance);
assert(oldM.equals(newM),'reduced-motion idle wheel moved');
console.log('PASS: wheel tread moves with real forward travel across '+sectors.size+' heading sectors, '+wheelFrames+' frames and all 4 wheels');
// The original bed ended at z=.03 and allowed falls through the open cockpit.
// Test exact authored cabin/steering area, rear, both sides, and actual hood top.
reduced.matches=false;
for(const [x,z,zone,y] of [[0,-.43,'bed',.36],[-.15,.13,'cabin',.36],[.18,.13,'cabin',.36],[.27,.13,'cabin',.36],[-.27,-.4,'bed',.36],[0,.44,'hood',.537]]){
  assert.equal(safariPlatformAt(x,z)?.zone,zone);
  const center=s.root.localToWorld(new THREE.Vector3(x,y,z));
  const hit=s.landing(center.x,center.y+.08,center.z,center.x,center.y-.035,center.z);
  assert(hit&&hit.zone===zone&&Math.abs(hit.y-center.y)<1e-6,'visible support missed '+zone);
  const miss=s.landing(center.x,center.y-.10,center.z,center.x,center.y-.20,center.z);assert.equal(miss,null,'boarded from below');
}
assert.equal(safariPlatformAt(.38,.13),null);
const sweepA=s.root.localToWorld(new THREE.Vector3(.25,.405,.12)),sweepB=s.root.localToWorld(new THREE.Vector3(.32,.315,.12));
const swept=s.landing(sweepA.x,sweepA.y,sweepA.z,sweepB.x,sweepB.y,sweepB.z);
assert(swept&&swept.zone==='cabin','swept cabin edge crossing missed');
// Genuine early rear-edge contact while the truck translates this frame.
let far=new THREE.Vector3(100,20,100);for(let i=0;i<50;i++)s.tick(.05,far,true,false);
const oldRear=s.root.localToWorld(new THREE.Vector3(0,.36,-.55));
s.tick(.05,far,true,false);
const rearHit=s.landing(oldRear.x,oldRear.y+.008,oldRear.z,oldRear.x,oldRear.y-.072,oldRear.z);
assert(rearHit&&rearHit.zone==='bed','moving-platform touchdown at genuine early rear-edge contact fell through');
const rearLocal=s.root.worldToLocal(new THREE.Vector3(rearHit.x,rearHit.y,rearHit.z));
assert(rearLocal.z>=-.56&&rearLocal.z<-.54,'early contact must carry naturally from its impact location');
const rearMiss=s.root.localToWorld(new THREE.Vector3(0,.36,-.65));
assert.equal(s.landing(rearMiss.x,rearMiss.y+.008,rearMiss.z,rearMiss.x,rearMiss.y-.072,rearMiss.z),null,'miss outside the moving platform incorrectly boarded');
const p0=s.root.localToWorld(new THREE.Vector3(.55,.02,.1)),p1=s.root.localToWorld(new THREE.Vector3(.45,.02,.1));
assert(s.blocks(p1.x,p1.z,p0.x,p0.z),'body should block walking in');
assert(!s.blocks(p0.x,p0.z,p1.x,p1.z),'walker stuck moving away');
const tap=s.root.localToWorld(new THREE.Vector3(-.14,.56,.185)),near=s.root.localToWorld(new THREE.Vector3(-1,.02,.14));
assert(s.requestBoard(near,tap));const goal=s.root.worldToLocal(s.boardWorld());assert(goal.z>.025&&goal.z<=.115+1e-8,'cockpit tap redirected to rear bed');
s.cancelBoard();
// Test the actual procedural owl animator: both speed and foot locks must use
// deck-relative motion, not world drift. A minimal equivalent rig suffices
// because update() is the same code applied to the real rig in browser QA.
function testRig(){
  const owl=new THREE.Group(),rig=new THREE.Group();owl.add(rig);owl.scale.setScalar(.22);
  const body=new THREE.Group(),neck=new THREE.Group(),head=new THREE.Group(),wingL=new THREE.Group(),wingR=new THREE.Group();rig.add(body,neck,wingL,wingR);neck.add(head);
  for(const x of [-.24,.24]){const m=new THREE.Mesh(new THREE.BoxGeometry(.12,.08,.22));m.position.set(x,.02,.06);rig.add(m);}
  owl.userData={rig,body,neck,head,wingL,wingR,lids:[]};owl.updateMatrixWorld(true);
  return {owl,rig,anim:createOwlAnim(owl,{reduce:{matches:false}})};
}
const {owl,rig,anim}=testRig(),delta=new THREE.Vector3(.72/30,0,0);
let maxWaddle=0;
for(let i=0;i<300;i++){owl.position.add(delta);anim.update(dt,i*dt,{onGround:true,carrierDelta:delta});maxWaddle=Math.max(maxWaddle,Math.abs(rig.rotation.z));assert(!anim.walking,'carrier triggered idle gait');}
assert(maxWaddle<1e-6,'carried owl waddles');
for(let i=0;i<30;i++){owl.position.add(delta);owl.position.z+=1.4*dt;anim.update(dt,10+i*dt,{onGround:true,carrierDelta:delta});}
assert(anim.walking,'actual deck-relative walking was suppressed');
for(let i=0;i<90;i++){owl.position.add(delta);anim.update(dt,11+i*dt,{onGround:true,carrierDelta:delta});}
assert(!anim.walking&&Math.abs(rig.rotation.z)<.001,'stationary rider did not settle');
console.log('PASS: continuous cab/bed/hood support, swept cabin contact, physical miss, touch cockpit target, ground escape, ten-second carrier idle and actual walk/settle');
const impossible=planSafariLoop(2,()=>1,[[0,0,10]]);assert.equal(impossible,null);
console.log('PASS: valid closed lane, scope-safe geometry, passenger carry, lap',t.toFixed(2)+'s, length '+L.toFixed(2)+', campfire '+minCamp.toFixed(2));
