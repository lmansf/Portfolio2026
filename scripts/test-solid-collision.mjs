import assert from 'node:assert/strict';
import {blocksSweep,recoverSolid,penetration} from '../assets/world/solid-collision.js';
const solid=[[0,0,.3]],land=()=>true;
assert(blocksSweep(solid,-.5,0,.5,0)); // both ends outside
assert(blocksSweep(solid,-.5,.38,.5,.38)); // grazing chord
assert(!blocksSweep(solid,-.5,.42,.5,.42)); // clear path
assert(!blocksSweep(solid,0,0,.2,.1)); // exact centre escape
assert(blocksSweep(solid,.3,0,.1,0)); // never move deeper
const cases=[
 {name:'center',cs:solid,start:[0,0],land},
 {name:'double overlap',cs:[[-.17,0,.42],[.18,0,.42]],start:[0,0],land},
 {name:'triple overlap',cs:[[-.24,0,.43],[.14,.25,.43],[.14,-.25,.43]],start:[.015,.015],land},
 {name:'rim',cs:[[.95,0,.3]],start:[.94,0],land:(x,z)=>x*x+z*z<1},
 {name:'rim overlap',cs:[[.89,.15,.32],[.89,-.15,.32]],start:[.94,0],land:(x,z)=>x*x+z*z<1},
 {name:'adjacent obstacle',cs:[[0,0,.32],[.68,0,.32]],start:[.02,0],land},
 {name:'exact tangent',cs:[[0,0,.2]],start:[.299,0],land},
];
for(const {name,cs,start,land} of cases){let [x,z]=start,p=penetration(cs,x,z),frames=0,travel=0;const outside=cs.filter(c=>Math.hypot(x-c[0],z-c[1])>=c[2]+.1);
 while(p>.001&&frames++<160){const q=recoverSolid(cs,x,z,2.5/30,land);assert(q,name+' no safe recovery '+p);assert(land(...q),name+' cliff');assert(!blocksSweep(outside,x,z,...q),name+' new obstacle');const n=penetration(cs,...q);if(name!=='rim overlap')assert(n<p+1e-7,name+' deeper');const d=Math.hypot(x-q[0],z-q[1]);assert(d<=2.5/30+1e-6,name+' teleport');travel+=d;[x,z]=q;p=n;}
 assert(p<.001,name+' unsettled '+p);console.log(name,{frames,travel:+travel.toFixed(4),remaining:p});}
assert.equal(recoverSolid(solid,2,2,.05,land),null);
const tiled=Array.from({length:7},(_,i)=>Array.from({length:5},(_,j)=>[(i-3)*.28,(j-2)*.28,.22])).flat();
for(const start of [[0,0],[.12,.09],[-.24,-.19]]){let [x,z]=start,n=0;const separate=[1.45,0,.18];const all=[...tiled,separate];while(penetration(all,x,z)>.001&&n++<90){const q=recoverSolid(all,x,z,2.5/30,land);assert(q,'tiled union trapped');assert(Math.hypot(x-q[0],z-q[1])<.084);assert(!blocksSweep([separate],x,z,...q),'entered separate obstacle');[x,z]=q;}assert(penetration(all,x,z)<.001,'tile union not clear');console.log('tiled union',start,{frames:n,end:[x,z]});}

const rimTile=Array.from({length:4},(_,i)=>Array.from({length:5},(_,j)=>[.4+i*.18,(j-2)*.24,.19])).flat(),rimLand=(x,z)=>x*x+z*z<1;
for(const start of [[.91,0],[.82,.15],[.74,-.12]]){let [x,z]=start,n=0;while(penetration(rimTile,x,z)>.001&&n++<90){const q=recoverSolid(rimTile,x,z,2.5/30,rimLand);assert(q,'rim tiled union trapped');assert(rimLand(...q),'unsupported rim step');assert(Math.hypot(x-q[0],z-q[1])<.084);[x,z]=q;}assert(penetration(rimTile,x,z)<.001,'rim tile union not clear');console.log('rim tiled union',start,{frames:n,end:[x,z]});}
const dense=Array.from({length:209},(_,j)=>[j%20,Math.floor(j/20),.20]);let t=performance.now();for(let i=0;i<1e5;i++){recoverSolid(dense,0,-1,.05,land);blocksSweep(dense,0,-1,.04,-1);}
console.log('PASS: swept contacts, exact-centre/multiple/rim recovery; 100k combined clear-frame checks with 209 circles in',Math.round(performance.now()-t),'ms');
