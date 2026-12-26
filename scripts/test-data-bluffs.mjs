// J actual generated mesh topology/authority and rooted wet ledges.
import * as T from '../assets/world/vendor/three.module.min.js';
import {DATA_MORPHOLOGY_MESH_G as G} from '../assets/world/data-morphology-G-mesh.js';
import {DATA_MORPHOLOGY_MESH_J as J} from '../assets/world/data-morphology-J-mesh.js';
import {DATA_MORPHOLOGY_PLANS as P} from '../assets/world/data-morphology-plan.js';
import {makeHomeTurfSupport} from '../assets/world/home-turf-support.js';
import {reservoirWetMask,reservoirBedAt} from '../assets/world/data-reservoir.js';
import {wetBankLedges} from '../assets/world/data-bluffs.js';
const dec=(s,C)=>new C(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),gv=dec(G.positions,Float32Array),gi=dec(G.faces,Uint16Array),jv=dec(J.positions,Float32Array),ji=dec(J.faces,Uint16Array),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(jv,3));g.setIndex(new T.BufferAttribute(ji,1));const r=P.G.reservoir,S=makeHomeTurfSupport(g,{maxSlope:.65,firmNativeTop:true,authoritativeTopCount:J.topCount,nonWalkable:reservoirWetMask(r)}),strips=wetBankLedges(P.G,S.surface),edges=new Map();let topChanged=0,nonManifold=0,roots=0,unsupportedLip=0,walkableLip=0,invalid=0;
for(let i=0;i<gi.length&&i<G.topCount*3;i++)for(let j=0;j<3;j++)if(gv[gi[i]*3+j]!==jv[ji[i]*3+j])topChanged++;
for(let i=0;i<ji.length;i+=3)for(let k=0;k<3;k++){const a=ji[i+k],b=ji[i+(k+1)%3],id=a<b?a+':'+b:b+':'+a;edges.set(id,(edges.get(id)||0)+1);}for(const n of edges.values())if(n!==2)nonManifold++;
for(const s of strips)for(const q of s){roots++;const a=reservoirBedAt(q.back[0],q.back[2]),b=reservoirBedAt(q.toe[0],q.toe[2]);if(a==null||b==null||q.back[1]>a+.001||q.toe[1]>b+.001)invalid++;if(S.height(q.lip[0],q.lip[2])===null)unsupportedLip++;else walkableLip++;}
let gMax=0,jMax=0;for(let i=0;i<gv.length;i+=3)gMax=Math.max(gMax,Math.hypot(gv[i],gv[i+2]));for(let i=0;i<jv.length;i+=3)jMax=Math.max(jMax,Math.hypot(jv[i],jv[i+2]));console.log(JSON.stringify({topChanged,nonManifold,topTriangles:J.topCount,addedTriangles:(ji.length-gi.length)/3,gMax,jMax,ledgeStrips:strips.length,roots,unsupportedLip,walkableLip,invalid},null,2));if(topChanged||nonManifold||jMax>gMax+.001||walkableLip||invalid||roots<5)process.exitCode=1;
