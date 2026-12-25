import assert from 'node:assert/strict';
import fs from 'node:fs';
const source=fs.readFileSync(new URL('../assets/world/ring-kick.js',import.meta.url),'utf8');
const {RING_KICK_DURATION,RING_KICK_PEAK,ringKickSpeed}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
for(const dt of [1/120,1/60,1/30,.05,.015]){
  let remaining=RING_KICK_DURATION,extra=0,previous=RING_KICK_PEAK;
  while(remaining>1e-10){
    const value=ringKickSpeed(remaining,dt);
    assert(value<=previous+1e-9&&value>=0,'pulse must decay, never accelerate late');
    extra+=value*dt;previous=value;remaining=Math.max(0,remaining-dt);
  }
  assert(Math.abs(extra-.336)<1e-9,'frame-rate independent bounded distance');
  assert(3.4+ringKickSpeed(RING_KICK_DURATION,dt)>5.9,'visible first-frame response');
}
assert.equal(ringKickSpeed(0,1/60),0);
assert.equal(ringKickSpeed(.24,0),0);
assert.equal(ringKickSpeed(-.1,.1),0);
// Check max rather than sum policy: concurrent kick and a full dash do not
// exceed the pre-existing dash's 7.6u/s peak (simulation uses .055u probes).
for(let k=0;k<=100;k++){
 const dashExtra=4.2*Math.sin(Math.PI*k/100);
 const kick=ringKickSpeed(Math.max(0,RING_KICK_DURATION-.003*k),1/30);
 assert(3.4+Math.max(dashExtra,kick)<=7.6+1e-9);
}
console.log('PASS: initial kick, monotonic decay, exact .336u extra distance at 20–120Hz, no extra time or stacking');
