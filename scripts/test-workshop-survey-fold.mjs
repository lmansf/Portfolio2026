import assert from 'node:assert/strict';
import * as T from '../assets/world/vendor/three.module.min.js';
import {makeWorkshopSwitchbackGeometry,WS_FORM,WS_OUTLOOK,WS_CENTERS,WS_PATHS,WS_DOCKS,WS_SCENIC} from '../assets/world/workshop-switchback.js';
import {makeHomeTurfSupport} from '../assets/world/home-turf-support.js';
import {nativeRidgeMesh} from '../assets/world/workshop-native-ridge.js';
import {WORKSHOP_STUDY as J} from '../assets/world/workshop-terrain-study-J.js';
assert(['K','L'].includes(WS_FORM));assert.deepEqual(WS_CENTERS,J.centers);assert.deepEqual(WS_DOCKS,J.docks);assert.deepEqual(WS_SCENIC,J.scenic);
for(let i=0;i<J.paths.length;i++)if(i!==8)assert.deepEqual(WS_PATHS[i],J.paths[i]);
const m=makeWorkshopSwitchbackGeometry(),s=makeHomeTurfSupport(m.geometry);
const rock=nativeRidgeMesh(m.native.rock),top=new T.Mesh(m.geometry,new T.MeshBasicMaterial({side:T.DoubleSide})),ray=new T.Raycaster();rock.updateMatrixWorld();top.updateMatrixWorld();
const visibility={tv:0,key:0,mast:0,cat:0};
for(let dx of [-.12,0,.12])for(let dz of [-.12,0,.12])for(const key of Object.keys(visibility)){
 const x=WS_OUTLOOK[0]+dx,z=WS_OUTLOOK[1]+dz,h=s.height(x,z);assert(h!==null);
 const v=WS_CENTERS[key],p=new T.Vector3(x,h+.65,z),q=new T.Vector3(v[0],s.surface(...v)+.8,v[1]),d=q.clone().sub(p);ray.set(p,d.clone().normalize());ray.far=d.length()-.25;visibility[key]+=!ray.intersectObjects([rock,top]).length;
}
assert(Object.values(visibility).every(v=>v===9),'native terrain blocks village sightlines');
const station=[2.39,-10.98],foundation=[];
for(let dx of [-.245,0,.245])for(let dz of [-.21,0,.21]){const h=s.height(station[0]+dx,station[1]+dz);assert(h!==null&&Math.abs(h-2.82)<1e-6);foundation.push(h);}
let clearance=Infinity;for(const line of WS_PATHS)for(let i=1;i<line.length;i++){let a=line[i-1],b=line[i],vx=b[0]-a[0],vz=b[1]-a[1],u=Math.max(0,Math.min(1,((station[0]-a[0])*vx+(station[1]-a[1])*vz)/(vx*vx+vz*vz)));clearance=Math.min(clearance,Math.hypot(station[0]-a[0]-u*vx,station[1]-a[1]-u*vz)-.26);}assert(clearance>.50);
console.log(JSON.stringify({visibility,foundationSamples:foundation.length,stationRouteCenterClearance:clearance,nativeGeometryOnly:true,preservedMainStationsAndDocks:true},null,2));
