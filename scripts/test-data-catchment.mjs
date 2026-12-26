// Exact H material geometry sanity / root checks, no browser.
import * as T from '../assets/world/vendor/three.module.min.js';
import {DATA_MORPHOLOGY_MESH_G as b} from '../assets/world/data-morphology-G-mesh.js';
import {DATA_MORPHOLOGY_PLANS as P} from '../assets/world/data-morphology-plan.js';
import {makeHomeTurfSupport} from '../assets/world/home-turf-support.js';
import {catchmentRockUv,catchmentWaterUv,civicChartUv,civicChartForTriangle} from '../assets/world/data-civic-chart-uv.js';
import {catchmentPlants} from '../assets/world/data-catchment.js';
import {reservoirBedAt,reservoirWetMask,reservoirWater} from '../assets/world/data-reservoir.js';
const r=P.G.reservoir,dec=(s,C)=>new C(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(dec(b.positions,Float32Array),3));g.setIndex(new T.BufferAttribute(dec(b.faces,Uint16Array),1));const S=makeHomeTurfSupport(g,{maxSlope:.65,firmNativeTop:true,authoritativeTopCount:b.topCount,nonWalkable:reservoirWetMask(r)}),plants=catchmentPlants(P.G,S.surface),W=reservoirWater(P.G);let rootFailures=0,rockFailures=0,waterFailures=0,terrainFailures=0,rockCount=0;
for(const q of plants){const y=q.band<3?reservoirBedAt(q.x,q.z):S.surface(q.x,q.z);if(y==null||Math.abs(y-q.y)>1e-6)rootFailures++;}
const p=g.attributes.position,ix=g.index;for(let i=0;i<ix.count;i+=3){const [a,c,d]=[0,1,2].map(k=>new T.Vector3().fromBufferAttribute(p,ix.getX(i+k))),n=c.clone().sub(a).cross(d.clone().sub(a)).normalize();if(i/3>=b.topCount||n.y<.838443616){for(const v of [a,c,d]){const u=catchmentRockUv(v.x,v.y,v.z,n,a,c,d);rockCount++;if(u[0]<.757||u[0]>.993||u[1]<.256||u[1]>.493)rockFailures++;}}else {const id=civicChartForTriangle(a,c,d);for(const v of [a,c,d]){const u=civicChartUv(id,v.x,v.z);if(!u.every(t=>t>=0&&t<=1)||id==='headwater'&&u[0]>.75)terrainFailures++;}}}
for(let i=0;i<W.mesh.geometry.attributes.position.count;i++){const v=new T.Vector3().fromBufferAttribute(W.mesh.geometry.attributes.position,i),u=catchmentWaterUv(v.x,v.z);if(u[0]<.757||u[0]>.993||u[1]<.006||u[1]>.244)waterFailures++;}
console.log(JSON.stringify({plantSites:plants.length,wetPlantSites:plants.filter(q=>q.band<3).length,dryPlantSites:plants.filter(q=>q.band>=3).length,rootFailures,rockCount,rockFailures,waterFailures,terrainFailures,waterArea:W.area},null,2));if(rootFailures||rockFailures||waterFailures||terrainFailures||plants.length<30)process.exitCode=1;
