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
