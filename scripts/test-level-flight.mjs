import assert from 'node:assert/strict';
import {createLevelFlight,LEVEL_HOLD_DELAY,LEVEL_FLAP_REPEAT} from '../assets/world/level-flight.js';
const c=createLevelFlight(),dt=1/120;
let y=3,vy=2.6,pulses=0,climbs=0,mode;
function advance(seconds,{held,moving,eligible=true}){
  for(let i=0;i<Math.round(seconds/dt);i++){
    const a=c.step(dt,{held,moving,eligible,y,vy});mode=a.mode;pulses+=+a.pulse;climbs+=+a.climb;
    vy=a.mode==='level'?a.vy:Math.max(a.vy-5*dt,-1.7);y+=vy*dt;
  }
}
const start=y;advance(3,{held:true,moving:false});
assert.equal(mode,'climb');assert(y>start+4.2&&climbs>=8,'stationary hold must keep climbing');
const desired=y,climbsBefore=climbs,pulsesBefore=pulses;
advance(12,{held:true,moving:true});
assert.equal(mode,'level');assert.equal(c.altitude,desired);assert(Math.abs(y-desired)<1e-12);assert.equal(climbs,climbsBefore);
assert(pulses-pulsesBefore>=Math.floor(12/LEVEL_FLAP_REPEAT)&&pulses-pulsesBefore<=Math.ceil(12/LEVEL_FLAP_REPEAT)+1,'periodic visual flaps');
advance(2,{held:true,moving:false});assert.equal(mode,'climb');assert(y>desired+2.5,'release steering resumes straight climb');
const high=y;advance(10,{held:true,moving:true});assert.equal(c.altitude,high);assert(Math.abs(y-high)<1e-12,'new captured altitude drifts');
advance(2,{held:false,moving:true});assert.equal(c.altitude,null);assert(y<high-2.7&&vy===-1.7,'release uses existing descent');
const low=y;vy=2.6;advance(.10,{held:true,moving:true});assert.equal(mode,'tap');assert(c.altitude===null&&y>low+.20);
advance(.08,{held:false,moving:true});assert(vy>0&&c.altitude===null,'short intentional tap still rises');
vy=2.6;advance(LEVEL_HOLD_DELAY+.05,{held:true,moving:true});assert.equal(mode,'level');const captured=y;advance(10.1,{held:true,moving:true});assert(Math.abs(y-captured)<1e-12);
advance(.2,{held:true,moving:true,eligible:false});assert.equal(c.altitude,null);assert.equal(mode,'glide','guided or navigation-controlled flight must be untouched');
c.reset();assert.equal(c.altitude,null);
console.log('PASS: stationary ascent, exact 12/10-second level flight, periodic flap cadence, steering transitions, tap ascent, release glide, guided/target exclusion');
