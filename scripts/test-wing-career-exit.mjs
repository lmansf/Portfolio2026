import assert from 'node:assert/strict';
globalThis.location={search:'?livingWing=C&homeCareer=chapters'};
const {buildWingTerrain}=await import('../assets/world/home-wing-terrain.js'),{buildWingStation}=await import('../assets/world/home-wing-station.js'),{buildWingRoads}=await import('../assets/world/home-wing-roads.js'),{buildWingShoulders}=await import('../assets/world/home-wing-shoulders.js'),{createWingSupport}=await import('../assets/world/home-wing-support.js');
const t=buildWingTerrain().support,r=buildWingRoads(),s=buildWingStation(t),sh=buildWingShoulders(r,t),w=createWingSupport({terrain:t,roads:r,station:s,shoulders:sh});
location.search='?livingWing=C';const old=buildWingStation(t),baseline=createWingSupport({terrain:t,roads:r,station:old,shoulders:sh});
const stalled=[15.296322972300786,14.478316524995165],next=[15.07,15.29],height=1.2755006671384543;assert.equal(baseline.walk(15.287,14.510,height),null);let n=0,max=0;
function travel(a,b,y,support=w){const length=Math.hypot(b[0]-a[0],b[1]-a[1]),steps=Math.ceil(length/.018);for(let i=0;i<=steps;i++){const u=i/steps,x=a[0]+(b[0]-a[0])*u,z=a[1]+(b[1]-a[1])*u,v=support.walk(x,z,y);assert.notEqual(v,null,JSON.stringify({a,b,x,z,y,layers:support.layers(x,z)}));max=Math.max(max,Math.abs(v-y));n++;y=v;}return y;}
const endpoint=travel(stalled,next,height);travel(next,stalled,endpoint);
for(let x=14.75;x<=15.45;x+=.025){const a=[x,14.44],b=[x,15.52],y=travel(a,b,1.278);travel(b,a,y);}
const road=[];for(const path of Object.values(r.routes))for(let d=0;d<=path.length;d+=.04){const p=path.sample(d);const a=w.layers(p[0],p[2]),b=baseline.layers(p[0],p[2]);assert.deepEqual(a,b);road.push(d);}
let deck=0;for(let x=14.73;x<16.65;x+=.047)for(let z=11.53;z<14.48;z+=.045){assert.deepEqual(w.layers(x,z),baseline.layers(x,z));deck++;}
 // Adjacent retaining wall remains a real blocked drop, and no invented
 // floor appears elsewhere. This boundary is intentionally not a path.
assert.equal(w.walk(15.68,14.51,1.278),null);assert.equal(w.walk(100,100,0),null);
assert(max<.12);
console.log({nativeLayerSteps:n,maxHeightStep:max,exactFailureRetested:true,bidirectionalApron:true,roadLayerSamples:road.length,oldDeckSamples:deck,adjacentRetainingWall:true,addedTriangles:s.top.geometry.index.count/3-old.top.geometry.index.count/3});
