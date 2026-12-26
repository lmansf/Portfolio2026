import {dataOxbowTerrain} from './data-oxbow-terrain.js';
// Original Data Island landscape blockout. One exact closed offline terrain;
// physically sampled support is attached by terrain-integration. No stacked
// paving, duplicated walls or hidden collision floor.
import * as T from './vendor/three.module.min.js';
import {mergeVertices} from './vendor/jsm/BufferGeometryUtils.js';
import {dataHeadwaterArt,dataPrecinctArt,dataCatchmentArt,dataEstuaryArt,dataBluffsArt} from './data-art-mode.js';
import {civicChartForTriangle,civicChartUv,catchmentRockUv,estuaryRockUv} from './data-civic-chart-uv.js';
import {paintCivicWatershed} from './data-civic-art.js';
import {dataEstuary,dataEstuaryId,DATA_ESTUARY_PLANS} from './data-estuary-plan.js';
import {DATA_ESTUARY_MESH_A} from './data-estuary-A-mesh.js';
import {DATA_ESTUARY_MESH_B} from './data-estuary-B-mesh.js';
import {DATA_MORPHOLOGY_MESH_D} from './data-morphology-D-mesh.js';
import {DATA_MORPHOLOGY_MESH_L} from './data-morphology-L-mesh.js';
import {DATA_MORPHOLOGY_MESH_E} from './data-morphology-E-mesh.js';
import {DATA_MORPHOLOGY_MESH_F} from './data-morphology-F-mesh.js';
import {DATA_MORPHOLOGY_MESH_G} from './data-morphology-G-mesh.js';
import {DATA_MORPHOLOGY_MESH_J} from './data-morphology-J-mesh.js';
const terrainVariants={G:DATA_MORPHOLOGY_MESH_G,F:DATA_MORPHOLOGY_MESH_F,E:DATA_MORPHOLOGY_MESH_E,A:DATA_ESTUARY_MESH_A,B:DATA_ESTUARY_MESH_B,D:DATA_MORPHOLOGY_MESH_D,L:DATA_MORPHOLOGY_MESH_L};
const E=12.2,MAP=1008,S=1024;
const dec=(s,C)=>new C(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
let tex=null,precinctTexture=null;
if(dataPrecinctArt&&typeof location!=='undefined'&&!/[?&]nomodels\b/.test(location.search)){
 try{precinctTexture=await new T.TextureLoader().loadAsync(new URL(dataBluffsArt?'./data-bluffs-atlas.webp':dataEstuaryArt?'./data-estuary-atlas.webp':dataCatchmentArt?'./data-catchment-atlas.webp':dataEstuaryId==='G'?'./data-reservoir-atlas.webp':'./data-civic-precinct-atlas.webp',import.meta.url).href);precinctTexture.colorSpace=T.SRGBColorSpace;precinctTexture.anisotropy=3;}
 catch(e){console.warn('Data civic chart unavailable; retaining prior terrain art',e);}
}
// Continuous world-space path union. Base geometry and art remain distinct;
// one palette for ecological intake, working city and observation campus.
export function surfaceAtlas(){
 if(precinctTexture)return precinctTexture;
 if(tex)return tex;
 const c=document.createElement('canvas');c.width=c.height=S;const q=c.getContext('2d'),X=x=>4+MAP*(x+E)/(2*E),Y=z=>4+MAP*(E-z)/(2*E),U=x=>MAP*x/(2*E);
 if(dataHeadwaterArt){paintCivicWatershed(dataEstuary.nativeExpansion?DATA_ESTUARY_PLANS.G:dataEstuary,c);tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;return tex;}
 q.fillStyle='#ffffff';q.fillRect(0,0,S,S);q.fillStyle='#718169';q.fillRect(0,0,1016,1016);
 const poly=(pp,col)=>{q.fillStyle=col;q.beginPath();pp.forEach(([x,z],i)=>i?q.lineTo(X(x),Y(z)):q.moveTo(X(x),Y(z)));q.closePath();q.fill()};
 const paintPath=(line,w,c)=>{q.strokeStyle=c;q.lineWidth=U(w);q.lineCap='round';q.lineJoin='round';q.beginPath();line.forEach(([x,z],i)=>i?q.lineTo(X(x),Y(z)):q.moveTo(X(x),Y(z)));q.stroke()};
 if(dataEstuary.stream){paintPath(dataEstuary.stream,.70,'#516e61');paintPath(dataEstuary.stream,.40,'#667d69');}
 for(const a of dataEstuary.shelves)poly(a.poly,'#69816c');
 for(const a of dataEstuary.courts)poly(a.poly,a.id==='forecast-campus'?'#b1ab8a':a.id==='processing-city'||a.id==='analyst-quarter'?'#95978a':'#82998c');
 if(dataEstuary.stream){paintPath(dataEstuary.stream,.51,'#59756a');paintPath(dataEstuary.stream,.26,'#4d6c63');}
 const pad=(x,z,r,col)=>{q.fillStyle=col;q.beginPath();q.arc(X(x),Y(z),U(r),0,Math.PI*2);q.fill()};
 // Pads are material precincts, not freestanding decorative rings.
 for(const a of dataEstuary.stations){const p=a.pos;pad(p[0],p[1],a.r+0.13,p[2]>.85?'#bdb08d':p[2]>.2?'#a0a08f':'#96a69a');}
 pad(...dataEstuary.park.slice(0,2),1.18,'#c2b38e');pad(...dataEstuary.perch.slice(0,2),.85,'#9fa99b');
 for(const v of [...Object.values(dataEstuary.docks),...Object.values(dataEstuary.scenicDocks)])pad(v[0],v[1],.82,'#93a89e');
 for(const r of dataEstuary.routes)paintPath(r.p,r.kind==='main'?1.64:r.kind==='dock'?1.20:1.28,'#647869');
 for(const r of dataEstuary.routes.filter(x=>x.kind!=='main'))paintPath(r.p,r.kind==='dock'?1.10:1.16,'#b4b9a4');
 for(const r of dataEstuary.routes.filter(x=>x.kind==='main'))paintPath(r.p,1.46,'#d0c2a7');
 if(dataEstuary.overlook){
  const pp=dataEstuary.overlook.trail;
  // Retaining stone is actual anchored geometry; deck material follows same
  // solved surface, narrow cross-joints are baked rather than z-fighting planes.
  paintPath(pp,1.46,'#b1b2a2');paintPath(pp,1.34,'#c2bca7');
  for(let j=1;j<pp.length;j++){
   const a=pp[j-1],b=pp[j],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),nx=-dz/L,nz=dx/L,N=Math.floor(L/.28);
   for(let i=0;i<=N;i++){
    const t=i/N,x=a[0]+dx*t,z=a[1]+dz*t;paintPath([[x-nx*.64,z-nz*.64],[x+nx*.64,z+nz*.64]],.017,'#8f9287');
   }
  }
 }
 // Central signal trace stops at real operational court and resumes up
 // the continuous main path. It is a subtle line, not a floating tube.
 for(const r of dataEstuary.routes.filter(x=>x.kind==='main'))paintPath(r.p,.036,'#a28e65');
 // Clip lane paint around existing solid bodies using pad hue, not a new draw.
 for(const s of dataEstuary.stations)pad(s.pos[0],s.pos[1],s.r*.93,s.pos[2]>.85?'#bdb08d':s.pos[2]>.2?'#a0a08f':'#96a69a');
 for(const v of Object.values(dataEstuary.city))pad(...v.to,Math.max(v.r,Math.hypot(...v.half)*.85),'#a0a08f');
 pad(...dataEstuary.park.slice(0,2),.94,'#bdb08d');
 tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;return tex;
}
export function dataEstuaryTerrain(base){
 if(dataEstuary?.nativeExpansion)return dataOxbowTerrain(base,surfaceAtlas());
 const D=dataBluffsArt?DATA_MORPHOLOGY_MESH_J:terrainVariants[dataEstuaryId],v=dec(D.positions,Float32Array),ix=dec(D.faces,Uint16Array),bake=D.bluffShade?dec(D.bluffShade,Float32Array):null;
 const p=new Float32Array(ix.length*3),col=new Float32Array(p.length),uv=new Float32Array(ix.length*2);
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),u=new T.Vector3(),w=new T.Vector3(),n=new T.Vector3(),light=new T.Vector3(-.6,.88,.50).normalize(),rock=new T.Color('#617476'),tmp=new T.Color(),silt=new T.Color('#93836a'),slate=new T.Color('#9b9591'),moss=new T.Color('#626c5b'),cliffA=new T.Color('#505f5c'),cliffB=new T.Color('#96816a');
 const rockNormals=dataEstuaryArt?new Float32Array(v.length):null,bridgeSideStart=dataEstuaryId==='G'?ix.length/3-(D.reservoirBridgeFaces/64*196):Infinity;
 if(rockNormals){for(let j=0;j<bridgeSideStart*3;j+=3){a.fromArray(v,ix[j]*3);b.fromArray(v,ix[j+1]*3);c.fromArray(v,ix[j+2]*3);n.crossVectors(u.subVectors(b,a),w.subVectors(c,a));if(j/3<D.topCount&&n.y/Math.max(n.length(),1e-9)>=.838443616&&Math.min(a.y,b.y,c.y)>=-.045)continue;if(j/3>=D.reservoirBridgeStart&&j/3<D.topCount)continue;for(let k=0;k<3;k++){const t=ix[j+k]*3;rockNormals[t]+=n.x;rockNormals[t+1]+=n.y;rockNormals[t+2]+=n.z;}}}
 for(let j=0;j<ix.length;j+=3){a.fromArray(v,ix[j]*3);b.fromArray(v,ix[j+1]*3);c.fromArray(v,ix[j+2]*3);n.crossVectors(u.subVectors(b,a),w.subVectors(c,a)).normalize();const top=j/3<D.topCount,deck=dataEstuaryId==='G'&&j/3>=D.reservoirBridgeStart&&j/3<D.topCount,cliffTop=['F','G'].includes(dataEstuaryId)&&top&&(n.y<.838443616||Math.min(a.y,b.y,c.y)<-.045),chart=top&&!cliffTop&&precinctTexture?civicChartForTriangle(a,b,c):null,shade=.69+.31*Math.max(0,n.dot(light));
  for(let k=0;k<3;k++){const i=ix[j+k]*3,x=v[i],y=v[i+1],z=v[i+2];p.set(v.subarray(i,i+3),(j+k)*3);if(deck){tmp.setScalar(shade);uv.set(chart?civicChartUv(chart,x,z):[(4+MAP*(x+E)/(2*E))/S,1-(4+MAP*(E-z)/(2*E))/S],(j+k)*2);}else if(top&&!cliffTop){tmp.setScalar(shade);if(dataHeadwaterArt){const cliff=Math.max(0,(.72-n.y)/.72);tmp.lerp(moss,cliff*.36);}uv.set(chart?civicChartUv(chart,x,z):[(4+MAP*(x+E)/(2*E))/S,1-(4+MAP*(E-z)/(2*E))/S],(j+k)*2);}else if(dataEstuaryArt&&precinctTexture){if(j/3>=bridgeSideStart){tmp.set('#a29a82').multiplyScalar(.86+.14*Math.max(0,n.dot(light)));uv.set([.998,.002],(j+k)*2);}else{const rn=new T.Vector3().fromArray(rockNormals,i).normalize(),smoothShade=.82+.18*Math.max(0,rn.dot(light)),weather=.95+.045*Math.sin(.52*x+.73*z+.33*y);tmp.setScalar(smoothShade*weather*(bake?bake[ix[j+k]]:1));uv.set(estuaryRockUv(x,y,z),(j+k)*2);}}else if(dataCatchmentArt&&precinctTexture){tmp.setScalar(shade*(.91+.08*Math.sin(y*3+x*.4+z*.2)));uv.set(catchmentRockUv(x,y,z,n,a,b,c),(j+k)*2);}else{tmp.copy(rock).multiplyScalar(shade*(.78+.22*Math.sin(2.0*x+.8*z+.9*y)**2));if(dataEstuaryId==='D'||dataEstuaryId==='E'||dataEstuaryId==='F'||dataEstuaryId==='G'){const strata=.5+.5*Math.sin(y*7.0+.32*x+.46*z);tmp.set('#5c6b67').lerp(silt,strata*.72).multiplyScalar(shade);if(dataHeadwaterArt){const bands=.5+.5*Math.sin(y*6.5+.40*x+.27*z+.12*Math.sin(x*1.7));tmp.copy(cliffA).lerp(cliffB,Math.pow(bands,2)*.64).multiplyScalar(shade*(.85+.10*Math.max(0,Math.sin(z*.9+x*.7))));}}else if(dataEstuaryId==='L'){const strata=.5+.5*Math.sin(4.8*y+.73*x-.26*z);tmp.set('#555e67').lerp(slate,strata*.5).multiplyScalar(shade);}uv.set(precinctTexture?[.998,.002]:[.997,.003],(j+k)*2);}tmp.toArray(col,(j+k)*3);}
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(col,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.computeVertexNormals();const old=g;g=mergeVertices(g,1e-6);old.dispose();g.computeBoundingSphere();g.userData.authoritativeTopCount=D.topCount;
 const top=base.children.find(o=>o.isMesh&&o.userData.ground);if(!top)throw Error('Data estuary terrain missing');
 top.geometry.dispose();top.geometry=g;top.name='DataEstuaryTerrain';top.material=new T.MeshBasicMaterial({vertexColors:true,map:surfaceAtlas(),color:'#ffffff'});top.castShadow=false;top.receiveShadow=false;top.userData.coastOwnBake=true;
 for(const ch of [...base.children])if(ch!==top)base.remove(ch);base.userData.underLod=null;
 return top;
}
