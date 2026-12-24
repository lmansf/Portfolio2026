// Pure numeric regression of the exact encounter footprints and input paths.
const fs=require('fs'),path=require('path'),assert=require('assert');
(async()=>{
 const src=fs.readFileSync(path.resolve(__dirname,'../../assets/exhibits/quiet-signal/route.js'),'utf8');
 const R=await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'));
 const {positions:P,trail,blockers,walkable,segmentClear,walkPath,guidedPath,clearance,floorPoint}=R;
 let samples=0,min=Infinity;
 function check(a,b){assert(segmentClear(a,b),`blocked segment ${a} → ${b}`);for(let i=0;i<=40;i++){const t=i/40,p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];assert(walkable(p));min=Math.min(min,clearance(p));samples++}}
 for(let i=1;i<trail.length;i++)check(trail[i-1],trail[i]);
 for(const [stage,start,end] of [[0,P.start,P.meet],[2,P.meet,P.relayStop],[4,P.relayStop,P.outlookStop]]){let at=start;const route=guidedPath(at,stage);assert(route.length);for(const p of route){check(at,p);at=p;}assert(Math.hypot(at[0]-end[0],at[1]-end[1])<.001)}
 // Click precisely on a solid and test free detours from each interaction pad.
 let paths=0;
 for(const [x,z,r] of blockers){const p=floorPoint([x,z]);assert(p&&walkable(p),`no safe shoulder for ${x},${z}`);for(const target of [P.meet,P.relayStop,P.outlookStop]){let at=target;const route=walkPath(at,p);assert(route.length);for(const q of route){check(at,q);at=q;}paths++}}
 // Sample the physical island, including clipped click points near cliff edges.
 let seed=1704;const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
 for(let i=0;i<90;i++){const a=floorPoint([(rand()-.5)*8,(rand()-.5)*10]);if(!a)continue;assert(walkable(a));let at=a;const route=walkPath(at,P.relayStop);assert(route.length,`no detour from ${at}`);for(const q of route){check(at,q);at=q;}paths++}
 console.log(JSON.stringify({status:'PASS',paths,samples,minClearance:min,stops:[P.meet,P.relayStop,P.outlookStop].map(p=>({p,clearance:clearance(p)}))}));
})().catch(e=>{console.error(e);process.exitCode=1});
