import * as T from '../assets/world/vendor/three.module.min.js';
import {DATA_MORPHOLOGY_MESH_E as b} from '../assets/world/data-morphology-E-mesh.js';
import {DATA_MORPHOLOGY_PLANS as p} from '../assets/world/data-morphology-plan.js';
import {makeHomeTurfSupport} from '../assets/world/home-turf-support.js';
import {headwaterBank,headwaterSurface} from '../assets/world/data-headwater.js';
const dec=(s,C)=>new C(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(dec(b.positions,Float32Array),3));g.setIndex(new T.BufferAttribute(dec(b.faces,Uint16Array),1));
const support=makeHomeTurfSupport(g,{maxSlope:.65}),bank=headwaterBank(p.E,support.surface),stream=headwaterSurface(p.E,support.surface);
let maxUp=0,down=0,up=0;for(let i=1;i<stream.actual.length;i++){const d=stream.actual[i][1]-stream.actual[i-1][1];maxUp=Math.max(maxUp,d);if(d>.025)up++;else down++;}
console.log(JSON.stringify({bank,waterPositions:Array.from(stream.mesh.geometry.attributes.position.array),waterIndices:Array.from(stream.mesh.geometry.index.array),actual:stream.actual,maxUp,down,up,parkApproach:Math.hypot(p.E.parkRing[0]-p.E.park[0],p.E.parkRing[1]-p.E.park[1])},null,2));
