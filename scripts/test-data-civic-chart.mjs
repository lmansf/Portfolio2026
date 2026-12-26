import * as T from '../assets/world/vendor/three.module.min.js';
import {DATA_MORPHOLOGY_MESH_E as b} from '../assets/world/data-morphology-E-mesh.js';
import {DATA_MORPHOLOGY_PLANS as P} from '../assets/world/data-morphology-plan.js';
import {makeHomeTurfSupport} from '../assets/world/home-turf-support.js';
import {civicChartForTriangle,civicChartUv} from '../assets/world/data-civic-chart-uv.js';
import {DATA_CIVIC_CHARTS} from '../assets/world/data-civic-precinct-chart.js';
import {precinctPlantSites,precinctStoneFeet,precinctSource,precinctArtColliders} from '../assets/world/data-civic-landscape.js';
import {headwaterBank} from '../assets/world/data-headwater.js';
const d=(s,C)=>new C(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),v=d(b.positions,Float32Array),ix=d(b.faces,Uint16Array),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(v,3));g.setIndex(new T.BufferAttribute(ix,1));const support=makeHomeTurfSupport(g,{maxSlope:.65}),count={macro:0,city:0,headwater:0};
let errors=[];for(let i=0;i<b.topCount*3;i+=3){const p=[0,1,2].map(j=>new T.Vector3().fromArray(v,ix[i+j]*3)),id=civicChartForTriangle(...p);count[id]++;for(const a of p){const [u,z]=civicChartUv(id,a.x,a.z),r=DATA_CIVIC_CHARTS[id].rect;if(u*1024<r[0]+7||u*1024>r[0]+r[2]-7||(1-z)*1024<r[1]+7||(1-z)*1024>r[1]+r[3]-7)errors.push({id,a,u,z});}}
const sites=precinctPlantSites(P.E,support.surface),bank=headwaterBank(P.E,support.surface),feet=precinctStoneFeet(P.E,support.surface,bank),source=precinctSource(P.E,support.surface);
console.log(JSON.stringify({chartTriangles:count,errors:errors.length,plantSites:sites.length,bedCounts:Object.fromEntries([...new Set(sites.map(s=>s.bed))].map(k=>[k,sites.filter(s=>s.bed===k).length])),retainingFeet:feet.length,source,hardColliders:precinctArtColliders(P.E,support.surface,bank).length},null,2));
if(errors.length||!count.city||!count.headwater||!source||sites.length<15)process.exitCode=1;
