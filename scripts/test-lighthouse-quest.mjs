import assert from 'node:assert/strict';
import {knowledgeQuestions,beaconPose,BEACON_SWEEP_SECONDS} from '../assets/world/lighthouse-quest.js';
const locked={state:{missingKey:false}},clued={state:{missingKey:true}};
assert.deepEqual(knowledgeQuestions(locked).map(x=>x.id),['lighthouse','quack','fraud']);
assert.deepEqual(knowledgeQuestions(clued).map(x=>x.id),['lighthouse','quack','fraud','blackbird']);
const origin={x:4,y:6,z:-30},destination={x:28,y:1,z:-8};
let last=Infinity;
for(let i=0;i<144;i++){const p=beaconPose(origin,destination,BEACON_SWEEP_SECONDS*i/144);assert(!p.locked);assert(p.yaw<=last,'clockwise yaw did not decrease looking down +X right/+Z down');last=p.yaw;assert(Math.abs(p.direction.length()-1)<1e-8);}
const lock=beaconPose(origin,destination,BEACON_SWEEP_SECONDS);
assert(lock.locked);assert(Math.hypot(origin.x+lock.direction.x*lock.length-destination.x,origin.y+lock.direction.y*lock.length-destination.y,origin.z+lock.direction.z*lock.length-destination.z)<1e-8,'beam missed actual cradle');
console.log('PASS: ordinary knowledge independent, explicit lead unlocks Blackbird question, clockwise sweep, exact 3D cradle target');
