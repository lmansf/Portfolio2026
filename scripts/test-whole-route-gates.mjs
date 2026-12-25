import assert from 'node:assert/strict';import * as T from '../assets/world/vendor/three.module.min.js';
import {createRouteInvitations,INVITE_LIMIT} from '../assets/world/route-invitations.js';
import {CRESCENT_POS,CRESCENT_LINKS} from '../assets/world/crescent-travel.js';
const ids=['data','ai','workshop','oak','about'],defs=CRESCENT_LINKS.flatMap(([a,b])=>['direct','scenic'].map(kind=>({from:ids.indexOf(a),to:ids.indexOf(b),fromId:a,toId:b,kind,f:a,dest:b})));
const V=a=>new T.Vector3(...a),field=createRouteInvitations(new T.Scene(),true,()=>defs,id=>V(CRESCENT_POS[id]));
const update=(position,airborne,cur,heading,time,visible=true)=>field.update({player:position,airborne,cur,heading,time,visible,force:true});
const check=()=>{const A=field.active,C=field.catalog,groups=new Map();for(const g of A){const k=g.key.slice(0,g.key.lastIndexOf('-'));groups.set(k,(groups.get(k)||0)+1)}for(const [k,n] of groups)assert.equal(n,C.filter(g=>g.key.startsWith(k+'-')).length,'truncated group '+k);assert(groups.size<=4&&A.length<=INVITE_LIMIT);return groups.size};
for(let i=0;i<ids.length;i++){update(V(CRESCENT_POS[ids[i]]),false,i,0,i);assert.equal(check(),4);}
const C=field.catalog;assert.equal(new Set(C.map(g=>g.key)).size,C.length);
let max=0,criticalRouteMax=0,maxGroups=0;for(let k=0;k<C.length;k++){const g=C[k],p=V(g.center),n=V(g.normal);let t=12+k*3;
 for(let a=0;a<16;a++){const pos=p.clone().addScaledVector(n,-1.7),angle=a*Math.PI/8;update(pos,true,0,angle,t+a*.12);const available=field.active;assert(available.some(x=>x.key===g.key));let near=new Set(C.filter(x=>V(x.center).distanceTo(pos)<=2.75).map(x=>x.key.slice(0,x.key.lastIndexOf('-'))));criticalRouteMax=Math.max(criticalRouteMax,near.size);assert(C.filter(x=>V(x.center).distanceTo(pos)<=2.75).every(x=>available.some(g=>g.key===x.key)));max=Math.max(max,available.length);maxGroups=Math.max(maxGroups,check());}
}
const g=C.find(g=>g.kind==='direct'&&g.from!==0&&g.to!==0),c=V(g.center),n=V(g.normal),a=c.clone().addScaledVector(n,-.15),b=c.clone().addScaledVector(n,.15);let rewards=0,charge=()=>{rewards++;return true};
update(a,false,0,0,200);assert.equal(field.pass(a,b,200,charge),null);
update(a,true,0,0,202);assert(field.pass(a,b,202,charge));assert.equal(field.pass(b,a,202.1,charge),null);
update(c.clone().addScaledVector(n,3),true,0,0,203);update(b,true,0,0,203.2);assert(field.pass(b,a,203.2,charge));assert.equal(rewards,2);
update(a,true,0,0,204,false);assert(!field.rings.visible);assert.equal(field.pass(a,b,204,charge),null);
console.log(JSON.stringify({catalog:C.length,criticalRouteMax,max,maxGroups,oneBatch:field.rings.isInstancedMesh,trianglesEach:field.rings.geometry.index.count/3,maxTriangles:INVITE_LIMIT*field.rings.geometry.index.count/3,passes:rewards,complete:true}));
