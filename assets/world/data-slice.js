import {oxbowRadius,oxbowWet,oxbowWater} from './data-oxbow-terrain.js';
// Signal Harbour / Data island — Wren, 24 Dec 2026.
// A city core retained from the original world, with six inhabited precincts
// in a landscaped island. The same path network describes both the paving and
// the walk graph. All detail is authored geometry; nothing external is loaded.
import { THREE } from './kit.js';
import { gltfLoader } from './gltf.js';
import { paintLit, coolShadow } from './models.js';
import { mergeGeometries } from './vendor/jsm/BufferGeometryUtils.js';
import { DATA_RADIUS, DATA_PARK, DATA_PARK_RADIUS, DATA_CITY_KEEP, DATA_CITY_ROOTS } from './data-layout.js';
import { chapterPaths, watershedTerrain } from './data-watershed.js';
import {dataEstuary} from './data-estuary-plan.js';
import {dataEstuaryTerrain} from './data-estuary-terrain.js';
import {patchBoard} from './oak-slice.js';
import {headwaterBank,headwaterSurface} from './data-headwater.js';
import {waterworksWater,waterworksDetails} from './data-waterworks.js';
import {reservoirWater,reservoirRails,reservoirWetMask,reservoirBedAt,reservoirSpring,reservoirHeadwall} from './data-reservoir.js';
import {catchmentPlants,estuaryBroadleaves,estuaryRimSites} from './data-catchment.js';
import {wetBankLedges} from './data-bluffs.js';
import {municipalSluice,municipalRail,municipalCypress} from './data-municipal.js';
import {dataHeadwaterArt,dataPrecinctArt,dataWaterworksArt,dataReservoirArt,dataCatchmentArt,dataEstuaryArt,dataBluffsArt,dataMunicipalArt} from './data-art-mode.js';
import {civicTrees,civicSedges,civicStone,sourceStones,civicArtColliders,precinctPlantSites,precinctStoneFeet,precinctSource,precinctArtColliders,nativeFirmCurbs} from './data-civic-landscape.js';

const R=DATA_RADIUS, BAKE=dataEstuary?.nativeExpansion?R+1:12.2, TAU=Math.PI*2;
const shape=a=>dataEstuary?.nativeExpansion?oxbowRadius(a):1+.075*Math.cos(2*(a+.31))+.04*Math.cos(3*(a-.65))+.028*Math.sin(5*a-.3)-.10*Math.exp(-((Math.atan2(Math.sin(a+1.62),Math.cos(a+1.62))/.24)**2));
const perch=dataEstuary?dataEstuary.perch.slice(0,2):[.20,7.25];
const spots=dataEstuary?Object.fromEntries([['fraud',dataEstuary.fraud.slice(0,2)],...dataEstuary.stations.map(s=>[s.id,s.ring.slice(0,2)])]):{
  fraud:[.35,-.25], attendance:[6.05,1.80], rfm:[-5.15,1.80],
  usl:[4.50,-4.20], nowcast:[-6.45,-.65], 'roll-call':[2.80,5.60],
  'owl-park-pipeline':[-2.30,6.20]
};
// A crescent of legible districts, no two stations share a silhouette. Local
// +Z of every precinct looks down its short approach toward the visitor.
const precincts=[
 {id:'attendance',c:[7.62,2.02],radius:1.05,title:'FORECAST',subtitle:'ATTENDANCE',kind:'observatory'},
 {id:'rfm',c:[-6.75,2.10],radius:1.03,title:'MEMBER MOSAIC',subtitle:'SEGMENTATION',kind:'mosaic'},
 {id:'usl',c:[5.70,-5.20],radius:.96,title:'MATCH DAY',subtitle:'USL · DEMAND',kind:'arena'},
 {id:'nowcast',c:[-7.96,-.93],radius:1.00,title:'NOWCAST',subtitle:'SIGNAL OBSERVATORY',kind:'gauge'},
 {id:'roll-call',c:[4.20,5.45],radius:1.00,title:'BLUE SPRING',subtitle:'ROLL CALL',kind:'spring'},
 {id:'owl-park-pipeline',c:[-3.70,5.65],radius:.97,title:'DATA ARCHITECTURE',subtitle:'OWL PARK · MEDALLION',kind:'medallion'}
];
if(dataEstuary){for(const v of precincts){const q=dataEstuary.stations.find(s=>s.id===v.id);v.c=q.pos.slice(0,2);v.radius=q.r;}const p=dataEstuary.stations.find(s=>s.id==='patch-board');precincts.push({id:p.id,c:p.pos.slice(0,2),radius:p.r,title:'PATCH BOARD',subtitle:'WATCH BEACON',kind:'patch'});}
// A civic network rather than a perimeter promenade: the principal north
// boulevard terminates at HQ. A generous cross-court branches west through
// the market and east toward the arena; service alleys lead to the two rear
// precincts and the HQ signal cut joins the forecast district. No closed
// circumferential street, and the bypass is a short intentional city block.
const docks=dataEstuary?Object.fromEntries(Object.entries(dataEstuary.docks).map(([k,p])=>[k,p.slice(0,2)])):{oak:[-4.679562862474429,-6.88398503735908],about:[8.419572218464577,4.148179483243524]};
const scenicDocks=dataEstuary?Object.fromEntries(Object.entries(dataEstuary.scenicDocks).map(([k,p])=>[k,p.slice(0,2)])):{oak:[-8.077299870210588,5.490748788176859],about:[-4.954526971452658,6.9727262164057455]};
const dockSites=[...Object.values(docks),...Object.values(scenicDocks)];
const court=[.20,3.66],westJ=[-3.56,3.66],westFork=[-5.74,1.22],
      eastJ=[3.15,3.66],signalJ=[4.40,.35],parkApproach=[5.97,-.53];
const streets=[
 {kind:'boulevard',line:[perch,[.20,6.16],[.20,5.18],court,[.35,1.58],spots.fraud]},
 {kind:'court',line:[court,[-1.53,3.66],westJ,spots.rfm]},
 {kind:'court',line:[court,[1.63,3.66],eastJ,spots.usl]},
 {kind:'promenade',line:[eastJ,[4.65,3.40],spots.attendance]},
 {kind:'market',line:[westJ,[-4.93,2.55],westFork,spots.nowcast]},
 {kind:'alley',line:[westFork,[-6.12,-1.90],[-6.00,-3.86],spots['owl-park-pipeline']]},
 {kind:'signal',line:[spots.fraud,[1.58,.30],[2.86,.46],signalJ,spots.attendance]},
 {kind:'promenade',line:[signalJ,[5.08,-.15],parkApproach]},
 {kind:'garden',line:[signalJ,[4.25,-1.56],[4.16,-3.20],spots['roll-call']]},
 {kind:'alley',line:[spots.rfm,[-5.82,3.83],[-7.65,3.82],[-8.28,4.45],scenicDocks.oak]},
 {kind:'alley',line:[spots.rfm,[-4.62,5.70],scenicDocks.about]}
];
const civicNodes=streets.flatMap(s=>s.line).filter((p,i,all)=>all.findIndex(q=>q[0]===p[0]&&q[1]===p[1])===i);
const stationCircles=precincts.map(p=>[...p.c,p.radius]);
// Three deliberately placed low water gardens, visible in the ordinary arrival
// and Forecast camera foregrounds. The east court stays open above .20u.
const civicGardens=[
 {c:[3.30,1.98],w:1.65,d:.60,yaw:.04,basin:true},
 {c:[-2.13,5.83],w:.94,d:.38,yaw:Math.PI*.48,basin:false},
 {c:[2.44,5.75],w:.83,d:.34,yaw:Math.PI*.52,basin:false}
];
const gardenKeep=civicGardens.map(p=>[...p.c,Math.hypot(p.w/2,p.d/2)]);
const solidSites=[...stationCircles,...DATA_CITY_KEEP,...gardenKeep,[...DATA_PARK,DATA_PARK_RADIUS],[-1.17,5.18,.25],[1.53,5.18,.25]];
const norm=(x,z)=>Math.hypot(x,z);
const distanceSeg=(p,a,b)=>{const x=b[0]-a[0],z=b[1]-a[1],k=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*z)/Math.max(1e-8,x*x+z*z)));return norm(p[0]-a[0]-x*k,p[1]-a[1]-z*k)};
const safe=(a,b)=>{
  for(const c of solidSites)if(distanceSeg(c,a,b)<c[2]+.61)return false;
  for(let k=0;k<=20;k++){const t=k/20,x=a[0]*(1-t)+b[0]*t,z=a[1]*(1-t)+b[1]*t;if(norm(x,z)>R*shape(Math.atan2(z,x))*.956)return false}
  return true;
};
function linkEntrance(a){
 const radius=R*shape(a),r=radius*.93,ent=[Math.cos(a)*r,Math.sin(a)*r];
 // Stay aligned with the bridge until the centre of the lane reaches solid
 // ground. Turning at the outer .93 shoulder leaves the walk off the deck.
 const nr=radius*.865,neck=[Math.cos(a)*nr,Math.sin(a)*nr];
 let best=null,len=Infinity;
 for(const b of civicNodes){if(safe(neck,b)){const L=norm(neck[0]-b[0],neck[1]-b[1]);if(L<len){best=[ent,neck,b];len=L}}}
 for(const delta of [-.26,.26,-.43,.43,-.58,.58,-.78,.78]){
  const k=a+delta,rr=R*shape(k)*.83,v=[Math.cos(k)*rr,Math.sin(k)*rr];
  if(!safe(neck,v)) continue;
  for(const b of civicNodes)if(safe(v,b)){
   const L=norm(neck[0]-v[0],neck[1]-v[1])+norm(v[0]-b[0],v[1]-b[1]);if(L<len){best=[ent,neck,v,b];len=L}
  }
 }
 return best||[ent,neck,[...civicNodes].sort((b,c)=>norm(neck[0]-b[0],neck[1]-b[1])-norm(neck[0]-c[0],neck[1]-c[1]))[0]];
}
function streetSpecs(angles=[]){return [...streets,...angles.map(a=>({kind:'bridge',line:linkEntrance(a)}))]}
function paths(angles=[]){return dataEstuary?dataEstuary.routes.map(r=>r.p.map(p=>p.slice(0,2))):chapterPaths()}
function clearings(angles=[]){
 const out=[[...perch,1.35],...solidSites.map(c=>[c[0],c[1],c[2]+.28]),...dockSites.map(p=>[...p,1.05])];
 for(const line of paths(angles))for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],n=Math.ceil(norm(b[0]-a[0],b[1]-a[1])/.28);for(let k=0;k<=n;k++){const t=k/n;out.push([a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t,.72])}}
 return out;
}
const P={slate:'#404b60',shade:'#222b3a',dark:'#303947',stone:'#879296',edge:'#a2acb0',silver:'#c8d1cf',bronze:'#a88c65',brass:'#d9bd83',patina:'#4c8b83',glass:'#456879',cyan:'#76dadd',warm:'#ffe1a6',plum:'#776c8f',moss:'#456e64',leaf:'#72936e',forest:'#34585b',sand:'#b6ad93',water:'#438b92'};
const C=k=>P[k]||k;
function rng(seed=91741){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
const solid=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.76,metalness:.10,emissive:0x29313b,emissiveIntensity:.12});
paintLit(solid,.15);coolShadow(solid,.016,.075,.36);
const glow=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});
// One padded eight-family civic material atlas, all albedo only. Its tones
// are intentionally close to neutral; material identity is in the mark-making
// and trim, not making eight different objects look uniformly teal.
let stoneGrain=null;
const TILE=256, PAD=9, COLS=4, ROWS=2;
const families={dark:0,shade:0,slate:0,stone:1,edge:1,bronze:2,brass:2,patina:3,glass:4,leaf:5,forest:5,moss:5,sand:1,plum:0,water:6,warm:7,cyan:7,silver:7};
function materialFamily(col){
 if(col in families)return families[col];
 const Cc=new THREE.Color(C(col));let hsl={};Cc.getHSL(hsl);
 if(hsl.h>.25&&hsl.h<.51&&hsl.s>.12)return 5;
 if(hsl.h>.51&&hsl.h<.62&&hsl.l>.22)return 7;
 if(hsl.h>.045&&hsl.h<.17&&hsl.s>.2)return 2;
 return 1;
}
function architecturalTexture(){
 if(stoneGrain)return stoneGrain;
 const c=document.createElement('canvas');c.width=TILE*COLS;c.height=TILE*ROWS;
 const q=c.getContext('2d'),S=TILE-2*PAD;
 for(let f=0;f<8;f++){
   const r=rng(3431+f*971),tile=document.createElement('canvas');tile.width=tile.height=S;const p=tile.getContext('2d');
   const base=['#d1d5d7','#e0ddd1','#ead9bd','#d0e0d9','#d0e2e6','#ebefde','#dceced','#f4f1e7'][f];p.fillStyle=base;p.fillRect(0,0,S,S);
   if(f===0){ // graphite ceramic shingles, shallow courses, offset joints
     for(let row=0;row<7;row++)for(let j=-1;j<3;j++){
       const x=j*S/2+(row%2)*S/4,y=row*S/7,w=S/2,h=S/7;
       p.fillStyle=['#bec5c8','#d0d5d6','#dadbd8','#c9ced0'][(row+j+5)%4];p.fillRect(x+1,y+1,w-1,h-1);
       p.fillStyle='#808a94';p.fillRect(x,y+h-1,w,1.2);p.fillRect(x,y,1.3,h);p.fillStyle='#f8f5e8';p.fillRect(x+1,y+2,w-2,.9);
     }
   }else if(f===1){ // honed limestone, irregular mineral inclusions and restrained tooling
     for(let i=0;i<43;i++){let x=r()*S,y=r()*S,rr=8+r()*39,g=p.createRadialGradient(x,y,0,x,y,rr);g.addColorStop(0,i%2?'#8d867337':'#fff5d96f');g.addColorStop(1,'#c2b9a000');p.fillStyle=g;p.fillRect(x-rr,y-rr,rr*2,rr*2)}
     for(let i=0;i<550;i++){p.fillStyle=i%4?'#8d8a8141':'#fffbe698';p.fillRect(r()*S,r()*S,.65+r()*1.8,.5+r()*1.3)}
   }else if(f===2){ // brushed bronze: directional fine tooling, soft banded lustre
     const g=p.createLinearGradient(0,0,S,S);g.addColorStop(0,'#897b6d');g.addColorStop(.2,'#dfc6a4');g.addColorStop(.48,'#f7ecd0');g.addColorStop(.68,'#cbb797');g.addColorStop(1,'#9b8873');p.fillStyle=g;p.fillRect(0,0,S,S);
     for(let y=0;y<S;y+=1.2){p.fillStyle=y%3?'#fff8dd20':'#62554632';p.fillRect(r()*18,y,S-r()*30,.45+r()*.8)}
   }else if(f===3){ // copper weathering, quieter teal and warm oxidised fleck
     for(let i=0;i<75;i++){const x=r()*S,y=r()*S,rad=5+r()*30,g=p.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,i%3?'#829a8866':'#e9ce9d77');g.addColorStop(1,'#829a8800');p.fillStyle=g;p.fillRect(x-rad,y-rad,rad*2,rad*2)}
     p.fillStyle='#91a2a0';for(let y=20;y<S;y+=49)p.fillRect(0,y,S,.9);
   }else if(f===4){ // glass: broad diagonal reflected sky, no fictitious live lights
     const g=p.createLinearGradient(0,S,S,0);g.addColorStop(0,'#8ca9b9');g.addColorStop(.32,'#c1d5df');g.addColorStop(.50,'#f0f3eb');g.addColorStop(.62,'#c9dfe4');g.addColorStop(1,'#90aab8');p.fillStyle=g;p.fillRect(0,0,S,S);
     p.strokeStyle='#ffffff38';p.lineWidth=4;p.beginPath();p.moveTo(-30,S*.75);p.lineTo(S*.75,-30);p.stroke();
   }else if(f===5){ // foliage reads through silhouette and vertex hues; avoid grain confetti
     const g=p.createLinearGradient(0,S,0,0);g.addColorStop(0,'#a7b6a0');g.addColorStop(.45,'#e4e9d4');g.addColorStop(1,'#f3f0d4');p.fillStyle=g;p.fillRect(0,0,S,S);
   }else if(f===6){ // still spring water, faint engraved ripple motif
     for(let i=0;i<8;i++){let x=r()*S,y=r()*S;p.strokeStyle='#9cbec247';p.lineWidth=1.1;p.beginPath();p.ellipse(x,y,16+r()*28,4+r()*9,0,0,TAU);p.stroke();}
   }else{ // alabaster/silver trim and soft sculptural finish
     const g=p.createLinearGradient(0,0,S,S);g.addColorStop(0,'#c1c8c4');g.addColorStop(.48,'#fbf3e3');g.addColorStop(1,'#d6d9d0');p.fillStyle=g;p.fillRect(0,0,S,S);
   }
   const X=(f%COLS)*TILE,Y=Math.floor(f/COLS)*TILE;
   q.drawImage(tile,X+PAD,Y+PAD); // duplicate edges into padding for safe mips
   q.drawImage(tile,0,0,1,S,X,Y+PAD,PAD,S);q.drawImage(tile,S-1,0,1,S,X+TILE-PAD,Y+PAD,PAD,S);
   q.drawImage(tile,0,0,S,1,X+PAD,Y,S,PAD);q.drawImage(tile,0,S-1,S,1,X+PAD,Y+TILE-PAD,S,PAD);
   for(const [tx,ty,dx,dy] of [[0,0,0,0],[S-1,0,TILE-PAD,0],[0,S-1,0,TILE-PAD],[S-1,S-1,TILE-PAD,TILE-PAD]])q.drawImage(tile,tx,ty,1,1,X+dx,Y+dy,PAD,PAD);
 }
 stoneGrain=new THREE.CanvasTexture(c);stoneGrain.colorSpace=THREE.SRGBColorSpace;stoneGrain.anisotropy=2;solid.map=stoneGrain;solid.bumpMap=null;solid.needsUpdate=true;return stoneGrain;
}
// A real chamfer, never a fake bevel texture. Every face is wound outward.
// Only architecture-sized boxes use it; small dense trim stays simple.
function beveledBox(w,h,d,ch){
 const b=Math.min(ch,w*.16,h*.16,d*.16),X=w*.5,Z=d*.5,Y=h*.5;
 const pts=[],ix=[],addRing=(x,z,y,c)=>pts.push(-x+c,y,-z,x-c,y,-z,x,y,-z+c,x,y,z-c,x-c,y,z,-x+c,y,z,-x,y,z-c,-x,y,-z+c);
 addRing(X-b,Z-b,-Y,b*.5);addRing(X,Z,-Y+b,b);addRing(X,Z,Y-b,b);addRing(X-b,Z-b,Y,b*.5);
 for(let j=0;j<3;j++)for(let i=0;i<8;i++){let a=j*8+i,c=j*8+(i+1)%8;ix.push(a,a+8,c,a+8,c+8,c)}
 for(let i=1;i<7;i++){ix.push(0,i,i+1,24,24+i+1,24+i)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));g.setIndex(ix);g.computeVertexNormals();return g;
}

// Dedicated ground texture: mottled sage meadow, worn earth and granite grit.
// Natural painted texture (not radial stretching). It is compatible with the
// integration's light map; UVs are in world-local units rather than lathe UVs.
let meadowMap=null;
function terrainMaterial(base){
 if(!meadowMap){
   const c=document.createElement('canvas');c.width=c.height=768;const q=c.getContext('2d'),r=rng(72293),W=c.width,K=BAKE,U=W/(K*2),X=x=>(x+K)*U,Y=z=>(K-z)*U;
   q.fillStyle='#939c7d';q.fillRect(0,0,W,W);
   // A planted civic green, quiet ochre along high banks with deep shady
   // greens near the urban core, brushed at a much broader scale than grass.
   function wash(x,z,rx,rz,a,col){q.save();q.translate(X(x),Y(z));q.rotate(a);q.scale(rx*U,rz*U);const g=q.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');q.fillStyle=g;q.fillRect(-1,-1,2,2);q.restore()}
   for(let i=0;i<65;i++)wash((r()-.5)*23,(r()-.5)*23,.65+r()*2.15,.18+r()*1.0,r()*TAU,['#b6b57fbb','#658065a8','#a8926bad','#5c796797','#c6b47aaa'][i%5]);
   for(const p of precincts)wash(p.c[0],p.c[1],p.radius*1.45,p.radius*1.26,0,'#40595bc7');
   wash(.2,7.25,1.55,1.55,0,'#5a696fa8');wash(-1.17,5.18,.44,.59,.4,'#405453ac');wash(1.53,5.18,.44,.59,.4,'#405453ac');
   wash(DATA_PARK[0],DATA_PARK[1],1.6,1.4,0,'#81967aa8');for(const [x,z,r] of DATA_CITY_KEEP)wash(x,z,r*1.8,r*1.8,0,'#40595ba0');
   for(const {kind,line} of streets){const width=STREET_STYLE[kind].w||.9;q.strokeStyle='#596b5898';q.lineWidth=(width+.15)*U;q.lineCap='round';q.lineJoin='round';q.beginPath();for(const [i,p] of line.entries())i?q.lineTo(X(p[0]),Y(p[1])):q.moveTo(X(p[0]),Y(p[1]));q.stroke();}
   for(let k=0;k<6500;k++){const x=r()*W,y=r()*W;q.strokeStyle=k%4?'#4f63575c':'#d5cda67b';q.lineWidth=.45+r()*.55;q.beginPath();q.moveTo(x,y);q.lineTo(x+1+r()*2.5,y-1-r()*2);q.stroke();}
   for(let k=0;k<800;k++){q.fillStyle=k%3?'#4f594c2e':'#d4bf9469';q.fillRect(r()*W,r()*W,.7+r()*1.5,.6+r()*1.3)}
   meadowMap=new THREE.CanvasTexture(c);meadowMap.colorSpace=THREE.SRGBColorSpace;meadowMap.anisotropy=2;
 }
 base.traverse(o=>{if(o.isInstancedMesh&&o.name==='OuterGrass'){o.count=0;return;}if(!o.isMesh||!o.userData.ground)return;const p=o.geometry.attributes.position,uv=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){uv[i*2]=(p.getX(i)+BAKE)/(BAKE*2);uv[i*2+1]=(p.getZ(i)+BAKE)/(BAKE*2);}
  o.geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2));o.material=new THREE.MeshStandardMaterial({map:meadowMap,vertexColors:!!o.geometry.attributes.color,roughness:.93});
 });
}
let pavementMat;
function pavement(){
 if(pavementMat)return pavementMat;
 const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d'),r=rng(72237);q.fillStyle='#a4a8a5';q.fillRect(0,0,256,256);
 const colors=['#c8cdca','#d2d1c9','#c1c8c8','#d8d6cb','#c7ccca','#c7c8c0'];
 for(let row=0;row<5;row++)for(let col=-1;col<4;col++){
   const y=row*51.2,x=col*85.333+(row%2)*42.666,w=85.333,h=51.2;q.fillStyle=colors[(row*2+col+6)%colors.length];q.fillRect(x+1,y+1,w-2,h-2);
   q.fillStyle='#e8e5d7';q.fillRect(x+2,y+1.5,w-4,.8);q.fillRect(x+1,y+2,.8,h-4);q.fillStyle='#98a09e';q.fillRect(x+w-2,y+2,1.0,h-4);q.fillRect(x+2,y+h-2,w-4,.9);
 }
 for(let k=0;k<2200;k++){q.fillStyle=k%4?'#76827c23':'#fff7d73c';q.fillRect(r()*256,r()*256,.5+r()*1.5,.5+r()*1.1)}
 const tex=new THREE.CanvasTexture(c);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=2;
 pavementMat=new THREE.MeshStandardMaterial({vertexColors:true,map:tex,roughness:.93,metalness:0,emissive:0x3a444c,emissiveIntensity:.08});paintLit(pavementMat,.24);return pavementMat;
}
class Batch{
 constructor(name,mat=solid,uv=mat===solid){this.name=name;this.mat=mat;this.uv=uv;this.arr=[];}
 geo(g,col,xyz=[0,0,0],rot=[0,0,0],scale=[1,1,1],world=null){
   if(g.index){const indexed=g;g=indexed.toNonIndexed();indexed.dispose();}
   g.scale(...scale);g.rotateX(rot[0]);g.rotateY(rot[1]);g.rotateZ(rot[2]);g.translate(...xyz);
   if(world){g.rotateY(world.yaw);g.translate(world.c[0],world.y||0,world.c[1]);}
   for(const k of Object.keys(g.attributes))if(!['position','normal'].includes(k))g.deleteAttribute(k);
   if(!g.attributes.normal)g.computeVertexNormals();
   const p=g.attributes.position,n=g.attributes.normal,cols=new Float32Array(p.count*3),uv=this.uv?new Float32Array(p.count*2):null,b=new THREE.Color(C(col)),tmp=new THREE.Color();
   if(this.mat===solid)g.computeBoundingBox();const mid=this.mat===solid?g.boundingBox.getCenter(new THREE.Vector3()):null,fam=this.mat===solid?materialFamily(col):0,X=(fam%COLS)*TILE,Y=Math.floor(fam/COLS)*TILE;
   const atlas=(u,v)=>[(X+PAD+3+THREE.MathUtils.clamp(.5+u*.265,0,1)*(TILE-2*PAD-6))/(TILE*COLS),1-(Y+PAD+3+THREE.MathUtils.clamp(.5-v*.265,0,1)*(TILE-2*PAD-6))/(TILE*ROWS)];
   for(let i=0;i<p.count;i++){let v=this.mat===glow?1:(.92+Math.max(0,n.getY(i))*.12-Math.max(0,-n.getY(i))*.18)*(1+Math.sin(p.getX(i)*19+p.getY(i)*12+p.getZ(i)*8)*.035);tmp.copy(b).multiplyScalar(v).toArray(cols,i*3);if(uv){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));let u,v;if(ay>=ax&&ay>=az){u=p.getX(i);v=p.getZ(i)}else if(ax>=az){u=p.getZ(i);v=p.getY(i)}else{u=p.getX(i);v=p.getY(i)}if(this.mat===solid){const uq=ay>=ax&&ay>=az?mid.x:ax>=az?mid.z:mid.x,vq=ay>=ax&&ay>=az?mid.z:mid.y;const a=atlas(u-uq,v-vq);uv[i*2]=a[0];uv[i*2+1]=a[1]}else{uv[i*2]=u*.82;uv[i*2+1]=v*.82}}}
   g.setAttribute('color',new THREE.BufferAttribute(cols,3));if(uv)g.setAttribute('uv',new THREE.BufferAttribute(uv,2));this.arr.push(g);return this;
 }
 box(w,h,d,c,x,y,z,ry=0,rz=0,rx=0,pose=null){return this.geo(Math.min(w,h,d)>.16&&this.name!=='DataSliceFar'?beveledBox(w,h,d,.032):new THREE.BoxGeometry(w,h,d),c,[x,y,z],[rx,ry,rz],[1,1,1],pose)}
 cyl(rt,rb,h,c,x,y,z,n=10,rx=0,ry=0,rz=0,pose=null){return this.geo(new THREE.CylinderGeometry(rt,rb,h,n),c,[x,y,z],[rx,ry,rz],[1,1,1],pose)}
 lathe(pts,n,c,x=0,y=0,z=0,pose=null){return this.geo(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),n),c,[x,y,z],[0,0,0],[1,1,1],pose)}
 sphere(r,c,x,y,z,sc=[1,1,1],detail=1,pose=null){return this.geo(new THREE.IcosahedronGeometry(r,detail),c,[x,y,z],[0,0,0],sc,pose)}
 torus(r,t,c,x,y,z,rx=0,ry=0,rz=0,arc=TAU,n=18,pose=null){return this.geo(new THREE.TorusGeometry(r,t,5,n,arc),c,[x,y,z],[rx,ry,rz],[1,1,1],pose)}
 tube(points,r,c,n=14,sides=6,pose=null){let curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));return this.geo(new THREE.TubeGeometry(curve,n,r,sides),c,[0,0,0],[0,0,0],[1,1,1],pose)}
 beam(a,b,w,c,round=false,pose=null){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),D=B.clone().sub(A),m=A.clone().lerp(B,.5),g=round?new THREE.CylinderGeometry(w*.45,w*.56,D.length(),7):new THREE.BoxGeometry(w,D.length(),w);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),D.normalize()));return this.geo(g,c,m.toArray(),[0,0,0],[1,1,1],pose)}
 finish(parent){if(!this.arr.length)return null;const g=mergeGeometries(this.arr);this.arr.forEach(x=>x.dispose());if(!g)throw Error('Data geometry merge failed '+this.name);g.computeBoundingSphere();const m=new THREE.Mesh(g,this.mat);m.name=this.name;m.userData.noCollide=true;m.castShadow=false;m.receiveShadow=false;parent.add(m);return m;}
}
let activeHeightAt=null;
function pose(p){const s=spots[p.id];return {c:p.c,y:(activeHeightAt?.(...p.c)??.02)-.02,yaw:Math.atan2(s[0]-p.c[0],s[1]-p.c[1])}}
function local(B,p){
 const S=p;
 return {box:(w,h,d,c,x,y,z,ry=0,rz=0,rx=0)=>B.box(w,h,d,c,x,y,z,ry,rz,rx,S),
 cyl:(rt,rb,h,c,x,y,z,n=10,rx=0,ry=0,rz=0)=>B.cyl(rt,rb,h,c,x,y,z,n,rx,ry,rz,S),
 lathe:(pts,n,c,x=0,y=0,z=0)=>B.lathe(pts,n,c,x,y,z,S),
 sphere:(r,c,x,y,z,sc=[1,1,1],detail=1)=>B.sphere(r,c,x,y,z,sc,detail,S),
 torus:(r,t,c,x,y,z,rx=0,ry=0,rz=0,arc=TAU,n=18)=>B.torus(r,t,c,x,y,z,rx,ry,rz,arc,n,S),
 beam:(a,b,w,c,round=false)=>B.beam(a,b,w,c,round,S),
 tube:(pts,r,c,n=14,sides=6)=>B.tube(pts,r,c,n,sides,S),
 geo:(g,c,xyz=[0,0,0],rot=[0,0,0],scale=[1,1,1])=>B.geo(g,c,xyz,rot,scale,S)};
}
// Pavement is a connected, locally coloured boulevard, not a single vast
// asphalt sheet. Mitred ribbons avoid gaps at turns and keep path width > .9.
function strip(batch,line,width,color,y,offset=0){
 let pos=[],idx=[];
 line.forEach((p,i)=>{
   const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=norm(dx,dz)||1,nx=-dz/l,nz=dx/l;
   for(let side of [-1,1])pos.push(p[0]+nx*(offset+side*width/2),y,p[1]+nz*(offset+side*width/2));
   if(i){const j=i*2;idx.push(j-2,j-1,j,j-1,j+1,j)}
 });
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();if(g.attributes.normal.getY(0)<0){for(let i=0;i<idx.length;i+=3)[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]];g.setIndex(idx);g.computeVertexNormals()}
 batch.geo(g,color);
}
function flatDisk(b,r,c,x,z,y=.033,n=24){
 const g=new THREE.CircleGeometry(r,n);g.rotateX(-Math.PI/2);b.geo(g,c,[x,y,z]);
}
// Polygon, not a disc, so the former core ring reads as a district of
// contiguous civic city blocks. Angled corners align to the older towers.
function flatPoly(B,pts,c,y){
 const sh=new THREE.Shape(pts.map(([x,z])=>new THREE.Vector2(x,-z)));sh.closePath();
 const g=new THREE.ShapeGeometry(sh,1);g.rotateX(-Math.PI/2);B.geo(g,c,[0,y,0]);
}
function outset(pts,k,c=[0,0]){return pts.map(([x,z])=>[c[0]+(x-c[0])*k,c[1]+(z-c[1])*k])}
function clipCourt(x,z,rx,rz,yaw=0){
 let a=[[-rx*.73,-rz],[rx*.73,-rz],[rx,-rz*.66],[rx,rz*.66],[rx*.73,rz],[-rx*.73,rz],[-rx,rz*.66],[-rx,-rz*.66]];
 const C=Math.cos(yaw),S=Math.sin(yaw);return a.map(([u,v])=>[x+u*C-v*S,z+u*S+v*C]);
}
const STREET_STYLE={
 // Outer margin, deck, shoulders. Only the principal axis and signal cut
 // have brass/cyan inlay; courtyards and side alleys are quieter stone.
 boulevard:{w:1.48,edge:'#aaa899',deck:'#7b8387',rail:'brass',joint:.72},
 court:{w:1.46,edge:'#969d93',deck:'#7f8783',joint:.63},
 promenade:{w:1.44,edge:'#8e9e99',deck:'#607580',joint:.61},
 market:{w:1.28,edge:'#a8a48e',deck:'#7d8279',joint:.56},
 alley:{w:1.20,edge:'#929a91',deck:'#637875',joint:.70},
 signal:{w:1.40,edge:'#8a98a1',deck:'#526a7d',rail:'cyan',joint:.59},
 garden:{w:1.24,edge:'#9ca79a',deck:'#6a7f79',joint:.72},
 bridge:{w:1.30,edge:'#a4ada4',deck:'#5b727a',joint:.62}
};
// Keep road markings clear of actual junctions, forecourts and other
// traversable street ribbons. The route graph remains byte-for-byte unchanged.
// Exclusion is only a visual marking rule, not a collision or ground rule.
function streetMarkingClear(p,own,specs,width=0){
 const margin=.10+width;
 if(norm(p[0]-perch[0],p[1]-perch[1])<1.34+margin)return false;
 if(precincts.some(q=>norm(p[0]-q.c[0],p[1]-q.c[1])<1.25+margin)||Object.values(spots).some(q=>norm(p[0]-q[0],p[1]-q[1])<.52+margin)||dockSites.some(q=>norm(p[0]-q[0],p[1]-q[1])<.55+margin))return false;
 if(norm((p[0]-court[0])/1.55,(p[1]-court[1])/.84)<1+margin)return false;
 for(const [i,s] of specs.entries()){
   if(i===own)continue;
   const w=STREET_STYLE[s.kind].w*.5+margin;
   for(let j=1;j<s.line.length;j++)if(distanceSeg(p,s.line[j-1],s.line[j])<w)return false;
 }
 return true;
}
// Hard-edged decorative inlay begins only after a junction has opened up.
// Draw contiguous safe intervals, not layers through crossing street decks.
function streetRail(B,line,kind,own,specs,side,tint,y){
 const deck=STREET_STYLE[kind].w-.14,off=side*(deck*.48-.02);
 for(let i=1;i<line.length;i++){
  const a=line[i-1],b=line[i],dx=b[0]-a[0],dz=b[1]-a[1],L=norm(dx,dz);
  if(L<.52)continue;
  const N=Math.ceil(L/.045),nx=-dz/L,nz=dx/L;
  let start=null,last=null;
  const flush=()=>{if(start&&last&&norm(last[0]-start[0],last[1]-start[1])>.095)strip(B,[start,last],.023,tint,y);start=last=null};
  for(let k=0;k<=N;k++){
    const t=k/N,p=[a[0]+dx*t+nx*off,a[1]+dz*t+nz*off];
    if(t*L<.17||(1-t)*L<.17||!streetMarkingClear(p,own,specs,.04)){flush();continue;}
    if(!start)start=p;last=p;
  }
  flush();
 }
}
function paving(B,ang){
 const block=[[-5.12,-.52],[-5.35,-3.70],[-3.92,-4.45],[-2.65,-5.68],[-.35,-5.65],[.43,-4.18],[1.15,-2.55],[1.28,-.80],[.52,1.15],[-1.74,2.12],[-3.80,2.14],[-4.72,.48]];
 flatPoly(B,block,'#535a66',.029);
 flatPoly(B,outset(block,.978),'#8a9390',.030);
 flatPoly(B,outset(block,.955),'#657582',.031);
 // Individual civic foundation courts clarify which structure owns which
 // space. Flush inlays deliberately sit BELOW the ordinary circulation deck.
 for(const [name,p] of Object.entries(DATA_CITY_ROOTS)){
   if(name==='CityHQ')continue;const [x,z]=p.to,rx=p.half[0]+.14,rz=p.half[1]+.14;
   const pad=clipCourt(x,z,rx,rz,0);flatPoly(B,pad,'#a19a87',.0320);flatPoly(B,outset(pad,.90,p.to),'#536b72',.0330);
 }
 // A restrained network of recessed enamel and brass runs through the
 // western district, pointing from the fixed HQ to subordinate buildings.
 // The wide paths, ring clearances and signal court win overlap by height.
 const circuit=[
   [[.20,-1.20],[-.25,-.78],[-2.30,-.78],[-4.30,-.78],[-4.30,-1.25]],
   [[-2.30,-.78],[-2.30,-2.82],[-3.23,-3.10],[-3.23,-3.65]],
   [[-2.30,-2.82],[-2.30,-4.70],[-2.08,-5.12]],
   [[-2.30,-2.82],[-.54,-2.82],[-.54,-3.43]],
   [[-.54,-3.43],[-.93,-4.48],[-.93,-5.02]],
   [[-3.23,-3.10],[-4.60,-3.14]]
 ];
 for(const line of circuit){strip(B,line,.095,'#3d4d55',.0337);strip(B,line,.035,'#75a7a7',.0340);}
 for(const [x,z] of [[-.25,-.78],[-2.30,-.78],[-2.30,-2.82],[-3.23,-3.10],[-.54,-3.43]]){flatDisk(B,.095,'#b9a270',x,z,.0343,6);flatDisk(B,.052,'#416c77',x,z,.0345,6);}
 for(const p of civicGardens){const pad=clipCourt(p.c[0],p.c[1],p.w*.55,p.d*.67,p.yaw);flatPoly(B,pad,'#9ba58c',.0307);flatPoly(B,outset(pad,.90,p.c),'#56736c',.0310);}
 // Open bronze-bound forecast terrace, green between the two instruments.
 // Low horizontal edges highlight the field without any camera-blocking walls.
 const plaza=clipCourt(DATA_PARK[0]-.16,DATA_PARK[1],1.65,1.25,-.12);
 flatPoly(B,plaza,'#a2a79a',.033);flatPoly(B,outset(plaza,.93,[DATA_PARK[0]-.16,DATA_PARK[1]]),'#758184',.035);
 const terraceEdge=outset(plaza,.96,[DATA_PARK[0]-.16,DATA_PARK[1]]);strip(B,[...terraceEdge,terraceEdge[0]],.026,'#baa77d',.0362);
 // The central civic court is an octagonal square, not a radial ring.
 const courtPad=clipCourt(court[0],court[1],1.52,.78,-.035);
 flatPoly(B,courtPad,'#a5aaa0',.035);
 flatPoly(B,outset(courtPad,.90,court),'#7f8889',.036);
 const specs=streetSpecs(ang);
 specs.forEach(({line,kind},i)=>{
   // All roadway deck surfaces are over the entire shoulder layer. This
   // removes the old alternating edge/deck stripes where routes intersect.
   const style=STREET_STYLE[kind],w=style.w,deck=w-.14;
   strip(B,line,w,style.edge,.037+i*.00013);
   strip(B,line,deck,'#6d7980',.039+i*.00013);
   if(style.rail){
    const tint=style.rail==='brass'?'#c6b481':'#508d97';
    for(const side of [-1,1])streetRail(B,line,kind,i,specs,side,tint,.043);
   }
 });
 precincts.forEach(p=>{
   const at=spots[p.id],v=[p.c[0]+(at[0]-p.c[0])*.5,p.c[1]+(at[1]-p.c[1])*.5],T=pose(p);
   let g;
   if(['mosaic','medallion'].includes(p.kind)){g=new THREE.CircleGeometry(1.22,4,Math.PI/4);g.scale(1.19,.99,1);}
   else if(p.kind==='arena'){g=new THREE.CircleGeometry(1.23,16);g.scale(1.04,.85,1);}
   else g=new THREE.CircleGeometry(1.19,p.kind==='gauge'?8:24);
   g.rotateX(-Math.PI/2);B.geo(g.clone(),'#9daba8',[0,.034,0],[0,0,0],[1,1,1],T);
   B.geo(g,'#697782',[0,.036,0],[0,0,0],[.91,1,.91],T);
   // The approach overlaps the same deck family, not another strip of curb.
   strip(B,[at,v],.92,'#6d7980',.041);
 });
 // Small clipped-stone crossings, with broader courts near the gateway,
 // markets and arena. These are asymmetric civic blocks, never circular
 // waiting pads that repeat the landing medallion.
 const joins=[
   {p:court,x:1.48,z:.72,yaw:-.035},
   {p:westJ,x:.66,z:.51,yaw:.20},
   {p:eastJ,x:.65,z:.53,yaw:-.30},
   {p:westFork,x:.47,z:.53,yaw:.10},
   {p:signalJ,x:.44,z:.48,yaw:-.16},
   ...ang.map(a=>({p:linkEntrance(a).at(-1),x:.46,z:.47,yaw:a}))
 ];
 for(const {p,x,z,yaw} of joins){
   if(norm(p[0]-perch[0],p[1]-perch[1])<1.34)continue;
   const pad=clipCourt(p[0],p[1],x,z,yaw);
   flatPoly(B,pad,'#6d7980',.048);
 }
 // Signal Exchange concourse. The actual landing ring remains visible,
 // while the geometric coastal quay connects it to the civic boulevard.
 const [lx,lz]=perch,apron=[[-1.47,8.30],[1.74,8.30],[1.91,7.84],[1.91,6.90],[1.57,6.30],[.96,5.69],[-.59,5.69],[-1.30,6.30],[-1.57,6.90],[-1.68,7.84]];
 flatPoly(B,apron,'#a7aa9d',.0415);
 flatPoly(B,outset(apron,.955,perch),'#415962',.0420);
 flatPoly(B,outset(apron,.910,perch),'#899995',.0424);
 flatPoly(B,outset(apron,.866,perch),'#657985',.0430);
 // A clipped central platform in warm mineral slate, flush, with a true
 // readable edge framing the arrival ring rather than another circle.
 const dais=clipCourt(lx,lz,1.13,.91,0);flatPoly(B,dais,'#b2a58d',.044);flatPoly(B,outset(dais,.94,perch),'#4d6972',.0445);flatPoly(B,outset(dais,.87,perch),'#73888b',.0450);
 // Bronze rails follow the two designed shoulders and turn toward the gate.
 // Continuous stone grain spans crossings, and the feathered enamel traces
 // end outside the active landing orb.
 const rail=outset(apron,.93,perch);strip(B,[...rail,rail[0]],.026,'#c1a972',.046);
 for(const side of [-1,1]){
   const x=lx+side*.83;strip(B,[[x,8.10],[x,7.99]],.040,'#bba77a',.0465);
   strip(B,[[x,6.42],[lx+side*.67,6.17],[lx+side*.67,5.85]],.049,'#bca77c',.0465);
   strip(B,[[lx+side*.72,6.40],[lx+side*.57,6.15],[lx+side*.57,5.84]],.022,'#7da7a6',.0467);
 }
 // Wide hand-laid pale slabs at the quay's two ends, not a new obstacle.
 for(let i=0;i<4;i++){
   const x=lx+(i-1.5)*.43,front=clipCourt(x,8.04,.19,.105,0),back=clipCourt(x,6.26,.19,.085,0);
   flatPoly(B,front,i%2?'#9aada9':'#849c9b',.0461);flatPoly(B,back,i%2?'#9aada9':'#849c9b',.0461);
 }
 // Three quieter bronze stone inserts frame the junction's axial sightline.
 for(const x of [-1.02,1.02]){
   const bar=new THREE.PlaneGeometry(.10,1.10);bar.rotateX(-Math.PI/2);
   B.geo(bar,'#b8a67c',[court[0]+x,.051,court[1]]);
 }

}
// Shared custom-sign atlas (one draw for six labels plus main gateway).
const signDefs=[];
function plaque(title,sub,x,y,z,w,h,yaw){signDefs.push({title,sub,x,y,z,w,h,yaw})}
function plaqueLocal(title,sub,p,x,y,z,w,h){const cos=Math.cos(p.yaw),sin=Math.sin(p.yaw);plaque(title,sub,p.c[0]+x*cos+z*sin,y+(p.y||0),p.c[1]-x*sin+z*cos,w,h,p.yaw)}
function signage(parent){
 if(!signDefs.length)return;
 const cols=2,rows=Math.ceil(signDefs.length/cols),CW=384,CH=102,c=document.createElement('canvas');c.width=CW*cols;c.height=CH*rows;const q=c.getContext('2d'),geos=[];
 signDefs.forEach((s,i)=>{
  const X=(i%cols)*CW,Y=Math.floor(i/cols)*CH;
  q.fillStyle='#202d39';q.fillRect(X,Y,CW,CH);q.strokeStyle='#ba9865';q.lineWidth=4;q.strokeRect(X+5,Y+5,CW-10,CH-10);
  q.textAlign='center';q.fillStyle='#eddfb9';q.font='700 29px Georgia,serif';q.fillText(s.title,X+CW/2,Y+41,CW-32);
  q.fillStyle='#9fd2d1';q.font='600 17px system-ui,sans-serif';q.fillText(s.sub,X+CW/2,Y+71,CW-28);
  q.fillStyle='#c2a878';q.fillRect(X+25,Y+82,CW-50,1.6);
  const g=new THREE.PlaneGeometry(s.w,s.h);const uv=g.attributes.uv;
  for(let k=0;k<uv.count;k++)uv.setXY(k,(X+uv.getX(k)*CW)/c.width,1-(Y+(1-uv.getY(k))*CH)/c.height);
  g.rotateY(s.yaw);g.translate(s.x,s.y,s.z);geos.push(g)
 });
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=2;
 const m=new THREE.Mesh(mergeGeometries(geos),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));geos.forEach(g=>g.dispose());m.name='DataSliceDetailSigns';m.userData.noCollide=true;parent.add(m);
}
function platform(L,r=.94,depth=.14,kind='round'){
 if(kind==='rect'){L.box(1.68,.09,1.16,'shade',0,.073,0);L.box(1.62,.06,1.10,'stone',0,.148,0);L.box(1.54,.025,1.04,'bronze',0,.19,0);return;}
 const n=kind==='oct'?8:kind==='stadium'?18:16;
 if(kind==='stadium'){L.geo(new THREE.CylinderGeometry(r*.96,r,.08,n),'shade',[0,.072,0],[0,0,0],[1,1,.82]);L.geo(new THREE.CylinderGeometry(r*.92,r*.96,.052,n),'stone',[0,.14,0],[0,0,0],[1,1,.82]);return}
 L.cyl(r*.95,r,depth,'shade',0,depth*.5+.03,0,n);
 L.cyl(r*.91,r*.96,.060,'stone',0,depth+.055,0,n);
 L.cyl(r*.88,r*.92,.016,'bronze',0,depth+.094,0,n);
}
function lamp(B,x,z,y=.45,pose=null){
 B.cyl(.08,.13,.05,'shade',x,.05,z,6,0,0,0,pose);
 B.cyl(.022,.038,y-.05,'dark',x,(y-.05)/2+.08,z,6,0,0,0,pose);
 B.cyl(.07,.07,.02,'bronze',x,y,z,6,0,0,0,pose);
 B.cyl(.066,.066,.13,'warm',x,y+.075,z,6,0,0,0,pose);
 B.cyl(0,.087,.06,'shade',x,y+.17,z,6,0,0,0,pose);
}
function fin(L,x,y,z,h,c){L.box(.085,h,.09,c,x,y,z);L.box(.12,.045,.12,'brass',x,y+h/2,z)}
// ARC-02 Forecast Observatory. The authored split-shutter dome with real
// instrument forks replaces only this station; original procedural builder
// remains the warm, reliable fallback when models are disabled or unavailable.
let forecastArt=null;
if (!/[?&]nomodels\b/.test(location.search)) {
 try {
  const glb=await gltfLoader().loadAsync(new URL('./models/forecast-observatory.glb',import.meta.url).href);
  const m=glb.scene.getObjectByName('ForecastObservatoryArt');
  if(!m?.isMesh||!m.material?.map)throw new Error('Missing forecast material or mesh');
  m.material.roughness=.86;m.material.metalness=0;m.material.side=THREE.FrontSide;
  m.material.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * .30;');};
  m.material.customProgramCacheKey=()=> 'forecastObservatoryPaintedFill';
  m.name='DataSliceDetailForecastObservatoryArt';m.castShadow=false;m.receiveShadow=true;m.userData.noCollide=true;
  forecastArt=m;
 } catch(e) { console.warn('Forecast Observatory unavailable; retaining original station',e); }
}
function forecastModel(pose){
 if(!forecastArt)return null;
 const m=forecastArt.clone();m.rotation.y=pose.yaw;m.position.set(pose.c[0],pose.y||0,pose.c[1]);return m;
}
function observatory(A,D,G){
 platform(A,.92,.12);
 // Art-deco weather observatory: broad stepped drum, copper-topped dome,
 // graceful crescent instrument and disciplined dark glazing.
 A.cyl(.58,.67,.65,'stone',0,.51,0,12);
 A.lathe([[.64,0],[.635,.07],[.60,.11],[.59,.15],[.50,.31],[.30,.44],[.09,.50],[0,.50]],12,'patina',0,.845,0);
 A.cyl(.095,.19,.18,'bronze',0,1.43,0,8);
 A.cyl(.024,.024,.45,'brass',0,1.67,0,6);
 A.torus(.35,.058,'bronze',0,1.80,0,.00,0,-.34,TAU,12);
 A.sphere(.095,'cyan',0,1.80,0,[1,1,1],0);
 D.cyl(.62,.62,.045,'brass',0,.83,0,20);
 D.cyl(.67,.67,.035,'bronze',0,.24,0,20);
 // Inset window bays, a bronze sill, stepped doorway and little weather dial.
 for(let i=0;i<10;i++){let a=i*TAU/10,X=.620*Math.sin(a),Z=.620*Math.cos(a);D.box(.235,.31,.036,'bronze',X,.55,Z,a);D.box(.175,.236,.040,'glass',X,.55,Z+.005*Math.cos(a),a);G.box(.16,.012,.044,'cyan',X,.48,Z+.009*Math.cos(a),a);D.box(.047,.45,.060,'edge',.626*Math.sin(a+.24),.55,.626*Math.cos(a+.24),a+.24)}
 D.box(.42,.10,.24,'edge',0,.10,.84);D.box(.34,.082,.16,'silver',0,.191,.76);
 for(let j=0;j<3;j++)D.cyl(.58-j*.14,.58-j*.14,.014,'bronze',0,.93+j*.13,0,18);
 for(let j=0;j<8;j++){const a=j*TAU/8;D.tube([[Math.cos(a)*.59,.94,Math.sin(a)*.59],[Math.cos(a)*.48,1.14,Math.sin(a)*.48],[Math.cos(a)*.27,1.305,Math.sin(a)*.27],[Math.cos(a)*.08,1.37,Math.sin(a)*.08]],.019,'bronze',10,5)}
 D.torus(.30,.016,'silver',0,1.80,.026,0,0,-.34,TAU,24);
 D.torus(.25,.024,'patina',0,1.80,.028,.54,Math.PI*.41,-.27,TAU,18);
 D.cyl(.06,.10,.065,'brass',0,1.455,0,12);
 for(let j=0;j<4;j++)D.box(.024,.09,.027,'brass',-.27+j*.18,.69,.619);
 G.beam([-.25,1.91,.02],[.23,1.63,.02],.018,'cyan');
 D.box(.58,.19,.05,'shade',0,.43,.675); // plaque just forward of façade
}
function mosaic(A,D,G){
 platform(A,.92,.09,'rect');
 // A three-tier membership mosaic rather than another tower.
 A.box(1.45,.31,.96,'dark',0,.32,-.07);
 for(let i=0;i<3;i++){let x=(i-1)*.45,h=[.72,1.16,.91][i];A.box(.40,h,.74,['patina','plum','#89735c'][i],x,.47+h/2,-.14);A.box(.46,.10,.80,'stone',x,.49+h,-.14)}
 A.box(1.58,.15,.20,'stone',0,.23,.52);
 for(let j=0;j<3;j++){
   const x=(j-1)*.45,h=[.72,1.16,.91][j],color=['#89c9bc','#bba8d4','#ebc78b'][j];
   D.box(.34,.054,.79,'brass',x,.51+h,-.14);
   D.box(.45,.065,.83,'shade',x,.47+h+.11,-.14);
   for(let k=0;k<2;k++){D.box(.055,h*.84,.062,'bronze',x+(k?1:-1)*.147,.47+h*.48,.263);D.box(.055,h*.85,.062,'edge',x+(k?1:-1)*.147,.46+h*.48,-.536)}
   for(let k=0;k<3;k++)D.box(.39,.022,.77,'edge',x,.51+h*.19+k*h*.26,-.14);
   for(let row=0;row<3;row++)for(let col=0;col<2;col++){let y=.63+row*h*.23;D.box(.13,.10,.032,'shade',x+(col-.5)*.16,y,.241);G.box(.092,.066,.036,color,x+(col-.5)*.16,y,.264)}
   D.box(.04,h,.04,'edge',x-.19,.47+h/2,.24);D.box(.04,h,.04,'edge',x+.19,.47+h/2,.24);
 }
 for(const X of [-.65,.65]){D.cyl(.12,.15,.12,'bronze',X,.31,.49,8);D.sphere(.18,'leaf',X,.46,.49,[1,.8,1],1)}
 D.box(.86,.045,.64,'silver',0,.105,.70);
 D.box(.62,.16,.04,'shade',0,.41,.45);
}
// True pitched stadium canopy shell. Independent outward top, bottom,
// radial faces and end caps. Unlike RingGeometry, this overhead roof is
// closed and opaque from every visitor direction, including under/behind.
function arenaRoof(n=18){
 const P=[],I=[],inner=.64,outer=.90,ellipse=.82;
 function p(r,y,a){return [r*Math.cos(a),y,-r*Math.sin(a)*ellipse]}
 function quad(a,b,c,d){const k=P.length/3;P.push(...a,...b,...c,...d);I.push(k,k+1,k+2,k,k+2,k+3)}
 for(let i=0;i<n;i++){
   const a=i*Math.PI/n,b=(i+1)*Math.PI/n;
   const it=p(inner,.958,a),iu=p(inner,.958,b),ot=p(outer,.892,a),ou=p(outer,.892,b),
         ib=p(inner,.913,a),iv=p(inner,.913,b),ob=p(outer,.843,a),ov=p(outer,.843,b);
   quad(it,ot,ou,iu); // top points above the roof
   quad(ib,iv,ov,ob); // bottom points into the arena
   quad(ot,ob,ov,ou); // outer fascia
   quad(it,iu,iv,ib); // inner fascia, facing the pitch
   if(i===0)quad(it,ib,ob,ot);
   if(i===n-1)quad(iu,ou,ov,iv);
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setIndex(I);geo.computeVertexNormals();return geo;
}
function arena(A,D,G){
 platform(A,.91,.06,'stadium');
 // An elliptical, stepped bowl, open toward the ring so the pitch reads
 // from the normal player camera. No made-up score or teams.
 const ell=(r,y,c)=>A.geo(new THREE.CylinderGeometry(r,r,.095,18),c,[0,y,0],[0,0,0],[1,1,.77]);
 ell(.82,.172,'shade');ell(.70,.227,'patina');ell(.59,.278,'moss');
 for(let j=0;j<3;j++){
  const rt=.61+j*.085,Y=.31+j*.105;
  const g=new THREE.RingGeometry(rt-.065,rt,12,1,.17*Math.PI,1.44*Math.PI);g.scale(1,.78,1);
  // Seat treads face upward with an opening toward the visitor; risers are real geometry.
  g.rotateX(-Math.PI/2);D.geo(g,'stone',[0,Y,0],[0,0,0]);
  const riser=new THREE.CylinderGeometry(rt-.065,rt-.065,.055,12,1,true,.17*Math.PI,1.44*Math.PI);
  D.geo(riser,'shade',[0,Y-.025,0],[0,Math.PI/2,0],[1,1,.78]);
  for(let k=0;k<9;k++){const a=.18*Math.PI+k*1.44*Math.PI/8;const X=Math.cos(a)*rt,Z=-Math.sin(a)*rt*.78;D.box(.11,.058,.09,k%3===0?'brass':'edge',X,Y+.025,Z,-a)}
 }
 const pitchY=.337;
 D.box(.66,.011,.46,'#5d9179',0,pitchY,0);
 G.box(.56,.012,.012,'silver',0,pitchY+.008,.18);G.box(.56,.012,.012,'silver',0,pitchY+.008,-.18);
 for(const x of [-.285,.285,0])G.box(.012,.012,.37,'silver',x,pitchY+.008,0);
 G.torus(.061,.008,'silver',0,pitchY+.012,0,Math.PI/2,0,0,TAU,12);
 // Sculpted stadium roof canopy/corner floodlights; strong ring silhouette.
 for(let i=0;i<7;i++){
   const a=i*Math.PI/6,xx=.79*Math.cos(a),zz=-.79*Math.sin(a)*.82;
   D.beam([xx,.39,zz],[xx,.871,zz],.047,'bronze');
   D.beam([xx,.871,zz],[.65*Math.cos(a),.914,-.65*Math.sin(a)*.82],.051,'silver');
 }
 D.geo(arenaRoof(18),'dark');
 const fascia=Array.from({length:19},(_,i)=>{const a=i*Math.PI/18;return [.904*Math.cos(a),.867,-.904*Math.sin(a)*.82]});
 D.tube(fascia,.016,'bronze',18,5);
 A.box(.77,.30,.15,'stone',0,.66,-.74);
 D.box(.67,.22,.025,'shade',0,.66,-.651);
 D.torus(.83,.016,'bronze',0,.40,0,Math.PI/2,0,0,TAU,24);
 for(let i=0;i<8;i++){const a=Math.PI+i*Math.PI/7,x=Math.cos(a)*.78,z=Math.sin(a)*.63;D.box(.13,.19,.075,'patina',x,.64,z,-a);D.box(.10,.025,.08,'brass',x,.75,z,-a)}
 for(const x of [-.48,.48]){D.box(.08,.32,.08,'bronze',x,.32,.39);D.box(.18,.045,.095,'stone',x,.50,.39)}
 for(const x of [-.65,.65]){D.beam([x,.15,-.45],[x,1.10,-.45],.065,'bronze');D.box(.19,.08,.09,'shade',x,1.10,-.39);G.box(.15,.04,.021,'warm',x,1.11,-.333)}
}
function gauge(A,D,G){
 platform(A,.84,.10,'oct');
 // The Nowcast beacon combines a visible, mechanical gauge with nested
 // confidence arcs and a stylised trace. It is architecture, not a result.
 A.cyl(.50,.61,.30,'dark',0,.36,0,10);
 A.cyl(.27,.40,.71,'stone',0,.86,-.035,8);
 A.torus(.51,.075,'bronze',0,1.29,0,0,0,0,TAU,14);
 A.cyl(.47,.47,.07,'glass',0,1.29,-.042,14,Math.PI/2);
 for(const s of [-1,1])A.geo(new THREE.ConeGeometry(.11,.50,5),'patina',[s*.42,.71,0],[0,0,s*.36],[1,1,.70]);
 D.torus(.415,.030,'silver',0,1.29,.02,0,0,0,TAU,28);
 D.torus(.34,.012,'bronze',0,1.29,.037,0,0,0,TAU,22);
 for(let k=0;k<12;k++){const a=k*TAU/12;D.beam([Math.sin(a)*.37,1.29+Math.cos(a)*.37,.055],[Math.sin(a)*.41,1.29+Math.cos(a)*.41,.055],.019,k%3===0?'brass':'edge')}
 G.beam([0,1.29,.068],[.23,1.50,.068],.025,'cyan');D.sphere(.048,'brass',0,1.29,.07,[1,1,.45],1);
 const samples=[[-.29,1.25,.071],[-.18,1.21,.071],[-.09,1.34,.071],[.01,1.30,.071],[.09,1.40,.071],[.21,1.36,.071]];
 for(let j=1;j<samples.length;j++)G.beam(samples[j-1],samples[j],.012,'warm');
 for(const side of [-1,1]){
   D.beam([side*.27,.43,0],[side*.44,.99,0],.095,'bronze');
   D.beam([side*.44,.99,0],[side*.31,1.14,0],.06,'edge');
   D.box(.105,.05,.22,'stone',side*.29,.52,0);
 }
 D.cyl(.36,.45,.03,'brass',0,.53,-.035,12);
 D.torus(.49,.01,'silver',0,1.29,.05,0,0,0,TAU,24);
 D.box(.57,.15,.04,'shade',0,.76,.278);
}
function spring(A,D,G){
 platform(A,.90,.065);
 // Spring water and a stylised manatee sculpture, a field observatory
 // distinct from any of the technical stations. No simulated model outputs.
 A.geo(new THREE.CylinderGeometry(.79,.83,.11,16),'stone',[0,.21,0],[0,0,0],[1,1,.79]);
 A.geo(new THREE.CylinderGeometry(.68,.68,.018,16),'water',[0,.277,0],[0,0,0],[1,1,.79]);
 A.geo(new THREE.TorusGeometry(.74,.08,5,18),'patina',[0,.285,0],[Math.PI/2,0,0],[1,.79,1]);
 A.geo(new THREE.SphereGeometry(1,16,12),'#a4b6b4',[0,.42,-.05],[0,.22,.0],[.48,.23,.27]);
 A.geo(new THREE.SphereGeometry(1,14,10),'#aebeba',[.36,.44,.04],[0,.2,0],[.20,.16,.21]);
 A.geo(new THREE.SphereGeometry(1,10,6),'#859d9f',[-.49,.39,-.04],[0,-.23,0],[.29,.06,.22]);
 D.sphere(.15,'#8ba9a8',.38,.40,.16,[1,.66,.57],1);
 D.sphere(.027,'shade',.43,.53,.179,[1,1,.7],1);
 D.sphere(.010,'warm',.431,.539,.192,[1,1,.5],0);
 D.geo(new THREE.SphereGeometry(1,12,8),'#8ea2a5',[.47,.424,.105],[0,.2,0],[.104,.075,.121]);
 for(let j=0;j<3;j++){D.sphere(.009,'shade',.52,.444-j*.017,.171-j*.007,[.9,.9,.9],0)}
 D.tube([[.443,.405,.179],[.478,.398,.206],[.515,.405,.181]],.008,'#607b84',7,4);
 D.geo(new THREE.SphereGeometry(1,12,8),'#78969a',[-.08,.32,.23],[.08,-.21,-.2],[.27,.065,.11]);
 D.geo(new THREE.SphereGeometry(1,12,8),'#78969a',[-.10,.32,-.26],[-.14,.3,-.23],[.25,.065,.11]);
 // A curved field-station arch frames the spring and suggests a bridge.
 for(const x of [-.68,.68]){A.box(.16,.78,.18,'stone',x,.50,-.45);D.box(.222,.07,.21,'bronze',x,.91,-.45);}
 A.torus(.68,.075,'stone',0,.90,-.45,0,0,0,Math.PI,10);
 D.torus(.59,.018,'brass',0,.90,-.31,0,0,0,Math.PI,16);
 for(let j=0;j<7;j++){const a=(j+.5)*Math.PI/7;D.box(.15,.085,.11,'stone',.68*Math.cos(a),.90+.68*Math.sin(a),-.45,0,a);D.box(.09,.042,.032,'bronze',.68*Math.cos(a),.90+.68*Math.sin(a),-.37,0,a)}
 for(const x of [-.58,.58])D.box(.13,.07,.30,'edge',x,.35,.12);
 for(let j=0;j<3;j++){const z=.15-j*.18;D.geo(new THREE.TorusGeometry(.29+j*.05,.014,4,16,Math.PI*.8),'#b1c4bf',[-.14,.299,z],[Math.PI/2,0,j*.60],[1,.72,1]);}
 G.box(.40,.016,.014,'cyan',0,.37,.58);
 D.box(.64,.19,.05,'shade',0,.51,.58);
}
function medallion(A,D,G){
 platform(A,.91,.075,'rect');
 // Three ascending, material-coded vaults with separate raised medallions.
 // This is the architectural idea of bronze, silver, and gold layers.
 const cols=['#957050','#a4b4bb','#caa866'];
 for(let i=0;i<3;i++){
  const x=(i-1)*.48,h=.55+i*.28,z=-.13-i*.09;
  A.box(.38,h,.60,cols[i],x,.25+h/2,z);
  A.box(.45,.07,.68,'stone',x,.28+h,z);
  A.geo(new THREE.CylinderGeometry(.15,.15,.07,10),cols[i],[x,.39+h,z],[Math.PI/2,0,0]);
  D.box(.31,h*.57,.027,'shade',x,.27+h*.44,z+.313);D.box(.28,.035,.044,'brass',x,.27+h*.73,z+.332);
  for(let j=0;j<3;j++)G.box(.21,.024,.041,i===0?'warm':i===1?'cyan':'warm',x,.31+j*.085,z+.34);
  D.box(.055,h,.063,'bronze',x-.176,.25+h/2,z+.30);D.box(.055,h,.063,'edge',x+.176,.25+h/2,z+.30);
  D.torus(.115,.012,'shade',x,.39+h,z+.05,0,0,0,TAU,16);
  D.torus(.07,.010,'edge',x,.39+h,z+.085,0,0,0,TAU,14);
  D.box(.44,.022,.66,'brass',x,.31+h,z);
  for(let k=0;k<3;k++)D.box(.38,.021,.60,cols[i],x,.29+h*.23+k*h*.22,z);
  D.box(.16,.088,.036,'brass',x,.24+h*.80,z+.333);
 }
 for(let i=0;i<2;i++){
  const x=(i-1)*.48,y=.83+i*.28,z=-.13-i*.09;
  D.beam([x+.18,y,z],[x+.30,y+.18,z-.05],.038,'bronze');G.beam([x+.21,y+.026,z],[x+.29,y+.16,z-.05],.012,'cyan');
 }
 D.box(.80,.14,.04,'shade',0,.44,.50);
}
const art={observatory,mosaic,arena,gauge,spring,medallion};
function plantedGarden(mass,detail,x,z,s=1,variant=0){
 mass.cyl(.23*s,.27*s,.10*s,'stone',x,.05*s+.03,z,8);
 mass.cyl(.20*s,.20*s,.035*s,'bronze',x,.118*s+.03,z,8);
 detail.cyl(.035*s,.051*s,.78*s,'#655b53',x,.51*s,z,7);
 for(let k=0;k<3;k++){let a=(k*TAU/3)+variant*.37,l=.20*s;detail.beam([x,.60*s,z],[x+Math.sin(a)*l,.93*s,z+Math.cos(a)*l],.041*s,'#655b53',true)}
 const col=variant%2?'#688263':'#82946c';
 detail.sphere(.36*s,col,x,.97*s,z,[.97,1.25,.88],1);
 for(let k=0;k<3;k++){let a=k*TAU/3+variant*.6;detail.sphere(.22*s,k===1?'#a0aa79':'#607d62',x+Math.sin(a)*.25*s,.80*s,z+Math.cos(a)*.23*s,[1.1,.75,.95],0)}
}
function parkDressing(legacy,mass,D,G,ang,cs){
 const rs=rng(1123),lines=paths(ang),centers=[],treeSites=[];
 // Keep the existing seeded landscape sequence and all remote dock choices.
 // Only remove a complete decoration if its own footprint touches Tomorrow Park.
 const parkOverlap=(x,z,r)=>norm(x-DATA_PARK[0],z-DATA_PARK[1])<DATA_PARK_RADIUS+r+.15;
 const checkpoint=()=>[mass.arr.length,D.arr.length,G.arr.length,cs.length];
 const drop=mark=>{for(let i=0;i<3;i++)[mass,D,G][i].arr.splice(mark[i]).forEach(g=>g.dispose());cs.splice(mark[3]);};
 const ok=(x,z,r)=>{
  if(norm(x,z)>R*shape(Math.atan2(z,x))*.89-r||norm(x-perch[0],z-perch[1])<1.5+r)return false;
  if(solidSites.some(c=>norm(x-c[0],z-c[1])<c[2]+r+.16)||dockSites.some(p=>norm(x-p[0],z-p[1])<1.03+r))return false;
  if(streetSpecs(ang).some(({line,kind})=>line.slice(1).some((p,i)=>distanceSeg([x,z],line[i],p)<r+STREET_STYLE[kind].w*.5+.12)))return false;
  if(centers.some(c=>norm(x-c[0],z-c[1])<c[2]+r+.30))return false;return true;
 };
 // Sculptural cypresses and planters around the edge, never in a route.
 const candidates=[[-8.2,2.0],[-7.2,-3.5],[-3.1,-7.1],[1.6,-7.2],[7.0,5.0],[5.9,7.1],[-1.65,8.2],[-7.5,4.0],[-.2,-7.75],[-7.8,1.5],[6.9,-4.4],[8.45,-2.9]];
 for(const [x,z] of candidates){if(!ok(x,z,.38)||x>1.6&&z> -2.1&&z<3.2)continue;const mark=checkpoint();centers.push([x,z,.3]);const s=.82+rs()*.34;cs.push([x,z,.27*s]);plantedGarden(mass,D,x,z,s,centers.length);if(parkOverlap(x,z,.38*s))drop(mark);else treeSites.push([x,z,s]);if(centers.length>=8)break}
 // Fill the remaining landscaped coves with loose shrub groves on irregular
 // ellipses rather than repetition of the same circular tree stand.
 function bed(x,z,s,rot){
   const g=new THREE.CircleGeometry(.58*s,14);g.scale(1,.52,1);g.rotateX(-Math.PI/2);g.rotateY(rot);
   D.geo(g,'#556c5b',[x,.028,z]); 
   for(let k=0;k<5;k++){let a=k*TAU/5+rot,l=.19+.12*(k%2);D.sphere((.13+rs()*.065)*s,k%3===0?'#9fa67a':k%3===1?'#59775b':'#7c936c',x+Math.cos(a)*l*s,.14*s,z+Math.sin(a)*l*.62*s,[1.3,.62,1],0)}
   // A few copper-bright flowers and rough stones at the bed's edge.
   for(let k=0;k<3;k++){let a=k*TAU/3+rot+.5,xx=x+Math.cos(a)*.44*s,zz=z+Math.sin(a)*.25*s;D.sphere(.057*s,k%2?'sand':'edge',xx,.054,zz,[1.3,.45,1],0);D.beam([xx,.035,zz],[xx+.035,.19*s,zz+.018],.015,'leaf',true);D.sphere(.025*s,k%2?'warm':'#d6a66d',xx+.035,.19*s,zz+.018,[1.2,.60,1],0)}
 }
 let extra=0;
 for(let k=0;k<260&&extra<8;k++){
   const a=rs()*TAU,r=4.85+rs()*3.85,x=Math.cos(a)*r,z=Math.sin(a)*r;
   const sz=.70+rs()*.42,rr=.56*sz;
   if(!ok(x,z,rr))continue;
   const mark=checkpoint();centers.push([x,z,rr]);cs.push([x,z,.46*sz]);bed(x,z,sz,rs()*TAU);if(parkOverlap(x,z,.58*sz))drop(mark);extra++;
 }
 // Asymmetric low turf berms with unlit stone benches along the edges of
 // districts, not walkable route geometry.
 const benches=[[-2.5,6.62],[2.25,6.72],[-7.2,1.75],[7.35,3.30],[3.0,-5.25],[-1.1,-6.95],[6.30,-2.5]];
 for(const [x,z] of benches){if(!ok(x,z,.34))continue;const mark=checkpoint();centers.push([x,z,.34]);cs.push([x,z,.31]);let aim=[0,0],dist=Infinity;for(const line of lines)for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1))),q=[a[0]+t*dx,a[1]+t*dz],d=Math.hypot(q[0]-x,q[1]-z);if(d<dist){aim=q;dist=d;}}const yaw=Math.atan2(aim[0]-x,aim[1]-z),T={c:[x,z],yaw},d=local(D,T);d.box(.55,.046,.22,'stone',0,.25,0);d.box(.52,.07,.04,'bronze',0,.315,-.095);for(const side of [-1,1]){d.box(.06,.22,.20,'shade',side*.21,.13,0);d.box(.055,.18,.045,'bronze',side*.23,.32,-.11)}if(parkOverlap(x,z,.34))drop(mark)}

 // Small garden beds, ivy-like shrubs and sculpted granite seating in quiet coves.
 const beds=[[-2.0,7.55],[8.20,3.6],[-7.0,2.70],[-1.3,-7.1],[2.0,-6.8],[6.7,-2.9],[-6.95,-2.7],[3.0,7.25]];
 for(const [x,z] of beds){if(!ok(x,z,.40))continue;const mark=checkpoint();centers.push([x,z,.40]);cs.push([x,z,.36]);mass.cyl(.35,.40,.16,'shade',x,.11,z,8);D.cyl(.355,.355,.048,'edge',x,.205,z,8);
  for(let j=0;j<5;j++){let a=j*TAU/5;D.sphere(.16,j%2?'#6f9481':'#426b66',x+Math.sin(a)*.15,.29+rs()*.055,z+Math.cos(a)*.15,[1.2,.66,1.1],0)}if(parkOverlap(x,z,.40))drop(mark);
 }
 // Warm lamps illuminate junctions without adding live lights. Place adjacent
 // to the promenade, always outside the walking width.
 const lamps=[];
 for(let j=0;j<civicNodes.length;j+=2){const [x,z]=civicNodes[j],l=norm(x,z),xx=x+(x/l)*.76,zz=z+(z/l)*.76;
  if(!ok(xx,zz,.13)||xx>1.6&&zz>-2.1&&zz<3.2)continue;const mark=checkpoint();centers.push([xx,zz,.14]);cs.push([xx,zz,.12]);lamp(D,xx,zz,.57);G.cyl(.058,.058,.095,'warm',xx,.645,zz,6);if(parkOverlap(xx,zz,.13))drop(mark);else lamps.push([xx,zz])
 }
 return treeSites;
}
function pavementJoints(parent,ang){
 const B=new Batch('DataSliceDetailPavingJoints',pavement(),true),G=new Batch('DataSliceDetailPathInlays',glow);
 const specs=streetSpecs(ang);
 for(const [own,{line,kind}] of specs.entries()){
   const style=STREET_STYLE[kind],spacing=style.joint,deck=style.w-.14;let segCursor=0;
   for(let i=1;i<line.length;i++){
     const a=line[i-1],b=line[i],dx=b[0]-a[0],dz=b[1]-a[1],L=norm(dx,dz),yaw=Math.atan2(dx,dz);
     for(let k=1;k<Math.ceil(L/spacing);k++){
       const t=k/(Math.ceil(L/spacing)),x=a[0]+dx*t,z=a[1]+dz*t;
       if(t*L<.32||(1-t)*L<.32)continue;
       const nx=dz/L,nz=-dx/L,half=(deck-.09)*.5;
       // A seam must fit completely inside one uninterrupted roadway; it
       // may never cut over a junction, ring plaza or another painted lane.
       if(![-half,-half*.5,0,half*.5,half].every(off=>streetMarkingClear([x+nx*off,z+nz*off],own,specs,.03)))continue;
       // The pavement itself stays one perfectly flat collision-free ribbon.
       const g=new THREE.PlaneGeometry(Math.max(.35,deck-.09),.009);g.rotateX(-Math.PI/2);g.rotateY(yaw);
       B.geo(g,'#66757a',[x,.051,z]);
       if(style.rail&&(segCursor+k)%3===0){const nx=dz/L,nz=-dx/L,o=deck*.37;for(const side of [-1,1]){
         G.box(.036,.008,.079,'#67a1a7',x+nx*side*o,.054,z+nz*side*o,yaw);
       }}
     }segCursor+=Math.ceil(L/spacing);
   }
 }
 B.finish(parent);G.finish(parent);
}

function authoredCivicGarden(D,cs){
 const r=rng(22713);
 for(const p of civicGardens){const L=local(D,p),{w,d}=p;
   // Brushed stone edging, bronze joinery and a continuous quiet enamel
   // channel between planting beds. The entire raised shape is <.20 high.
   L.box(w,.065,d,'shade',0,.053,0);L.box(w*.98,.027,d*.98,'stone',0,.097,0);
   L.box(w*.92,.020,d*.79,p.basin?'#4c7479':'forest',0,.120,0);
   const inner=w*.42;if(p.basin){
     L.box(w*.87,.010,d*.07,'bronze',0,.133,0);
     for(const e of [-1,1])L.box(w*.88,.018,d*.22,'#536f5a',0,.133,e*d*.27);
   }
   for(let i=0;i<(p.basin?8:4);i++){
     const x=((i%4)-1.5)*inner*.50,z=(p.basin?i<4?-1:1:i%2?1:-1)*d*.25;
     const rad=.046+r()*.025;L.sphere(rad,i%3===0?'#afac78':i%3===1?'#678b71':'#809a78',x,.145,z,[1.24,.63,1],0);
     if(i%3===0)L.sphere(.026,'#d8bd79',x+.028,.175,z-.018,[1,.7,1],0);
   }
   // Tight circles along the long axis cover the low plinth, not the whole
   // visual garden pocket. This preserves an honest solid/walkable boundary.
   const rr=d*.50,N=Math.max(2,Math.ceil((w-d)/rr)+1);
   for(let i=0;i<N;i++){const edge=w/2-rr*.8,x=-edge+i*2*edge/(N-1);cs.push([p.c[0]+Math.cos(p.yaw)*x,p.c[1]-Math.sin(p.yaw)*x,rr]);}
 }
}
function landingGarden(D,cs){
 // Low civic planting pocket, designed to frame the arrival compass and
 // visual axis without adding a collider or obstructing the bridge necks.
 const r=rng(71822);
 for(const [x,z,w,d,yaw] of [[-1.58,7.56,.64,.36,.25],[-1.06,8.07,.44,.29,-.31],[1.48,7.91,.59,.36,-.27]]){
   const T={c:[x,z],yaw},L=local(D,T);
   for(const off of [-w*.25,w*.25])cs.push([x+Math.cos(yaw)*off,z-Math.sin(yaw)*off,Math.max(.15,d*.55)]);
   L.box(w,.05,d,'shade',0,.045,0);L.box(w*.97,.03,d*.94,'stone',0,.083,0);L.box(w*.84,.012,d*.76,'forest',0,.104,0);
   for(let k=0;k<4;k++){const x0=(k-1.5)*w*.19,z0=(k%2-.5)*d*.29;L.sphere(.075+r()*.028,k%2?'#a4a97a':'#688564',x0,.14+r()*.04,z0,[1.08,.76,.86],0)}
   for(let k=0;k<2;k++){const x0=(k-.5)*w*.42,z0=d*.21;L.cyl(.006,.008,.064,'leaf',x0,.14,z0,5);L.sphere(.025,k?'#ece2bb':'warm',x0,.18,z0,[1.22,.68,1.1],0)}
 }
}

// An original stepped transit arch, a continuous carved silhouette rather
// than the former pair of posts and three thin bent beams. Both lower piers
// stay on the exact old collider footprint and all decoration is attached.
function archRibbon(B,cx,z,c,depth=.22,outer=1,inner=.80){
 const top=[[-1.35,1.57],[-1.35,1.76],[-1.13,1.99],[-.84,2.22],[-.43,2.39],[0,2.44],[.43,2.39],[.84,2.22],[1.13,1.99],[1.35,1.76],[1.35,1.57]];
 const lower=[[-1.16,1.57],[-1.16,1.70],[-.97,1.89],[-.72,2.08],[-.36,2.23],[0,2.27],[.36,2.23],[.72,2.08],[.97,1.89],[1.16,1.70],[1.16,1.57]];
 // Layered inset bands reuse the same silhouette and fixed spring points.
 const contour=top.map(([x,y],i)=>new THREE.Vector2(cx+(lower[i][0]+(x-lower[i][0])*outer),lower[i][1]+(y-lower[i][1])*outer));
 for(let i=lower.length-1;i>=0;i--){const [x,y]=lower[i],o=top[i];const k=inner;contour.push(new THREE.Vector2(cx+x+(o[0]-x)*k,y+(o[1]-y)*k));}
 const sh=new THREE.Shape(contour);sh.closePath();const g=new THREE.ExtrudeGeometry(sh,{depth,bevelEnabled:false,curveSegments:1,steps:1});B.geo(g,c,[0,0,z-depth*.5]);
}
function gateway(mass,D,G){
 const z=5.18,cx=.18;
 for(const side of [-1,1]){const x=cx+side*1.35;
   mass.box(.34,.11,.42,'shade',x,.077,z);D.box(.32,.045,.39,'bronze',x,.154,z);mass.box(.30,.20,.34,'dark',x,.276,z);
   mass.box(.27,1.18,.30,'stone',x,.925,z);D.box(.29,.08,.32,'bronze',x,1.55,z);D.box(.32,.065,.32,'brass',x,1.63,z);
   // Fitted fluted front and side panels, visibly layered slate and brass.
   D.box(.21,.98,.034,'dark',x,.915,z+.164);D.box(.155,.90,.041,'glass',x,.925,z+.188);
   for(const k of [-1,1]){D.box(.025,1.08,.036,'bronze',x+k*.117,.934,z+.179);D.box(.018,.77,.040,'brass',x+k*.062,.935,z+.211);}
   G.box(.020,.65,.022,'#73c2c0',x,.93,z+.214);
   for(const y of [.47,1.34]){D.box(.25,.037,.31,'bronze',x,y,z);D.box(.13,.055,.046,'brass',x,y+.025,z+.189);}
   // A warm glass band crowns each pier without a separate light/shader.
   D.box(.20,.075,.055,'glass',x,1.66,z+.170);G.box(.105,.028,.021,'warm',x,1.66,z+.201);
 }
 archRibbon(mass,cx,z,'shade',.25,1,0);archRibbon(D,cx,z+.143,'stone',.042,.96,.15);archRibbon(D,cx,z+.172,'bronze',.034,.96,.72);archRibbon(D,cx,z-.144,'bronze',.028,.95,.70);archRibbon(G,cx,z+.194,'#71c2c0',.014,.42,.28);
 // Central pendant sits under the carved crown, leaving a generous opening
 // beneath it and a readable label at both normal visitor scales.
 D.box(1.44,.26,.10,'bronze',cx,1.965,z+.117);D.box(1.35,.205,.047,'dark',cx,1.965,z+.181);
 G.box(1.19,.017,.018,'#83c2bb',cx,1.840,z+.208);
 for(const side of [-1,1]){D.beam([cx+side*.56,2.22,z+.06],[cx+side*.56,2.095,z+.15],.037,'brass');}
 // Compact stepped crest instead of an unrelated floating ring.
 for(let i=0;i<3;i++)D.box(.30-i*.078,.024,.045,i===1?'bronze':'brass',cx,2.315+i*.035,z+.166);
 plaque('SIGNAL HARBOUR','DATA · THE CENTRAL CITY',cx,1.965,z+.210,1.26,.186,0);plaque('SIGNAL HARBOUR','DATA · THE CENTRAL CITY',cx,1.965,z+.059,1.26,.186,Math.PI);
}
function farArchitecture(parent,trees=[]){
 const F=new Batch('DataSliceFar');
 for(const p of precincts){
  const FB=dataEstuary?.nativeExpansion?new Batch('DataSliceFarDistrict-'+p.id):F;const q=local(FB,pose(p));
  const c=p.kind;
  if(c==='observatory'){
   q.cyl(.82,.90,.15,'stone',0,.11,0,8);
   if(forecastArt){q.cyl(.64,.76,.74,'#b9ad94',0,.56,0,8);q.cyl(.686,.686,.07,'bronze',0,.99,0,8);
     // Lightweight true split shoulders with clear notch and optical ring at
     // map distance; no detailed texture / added draw in the far shell.
     for(const side of [-1,1]){let g=new THREE.SphereGeometry(.52,6,4,side===1?Math.PI/2:-Math.PI/2,Math.PI,0,Math.PI*.5);q.geo(g,'patina',[side*.17,1.015,0],[0,0,0],[1,1.31,1]);}
     q.cyl(.115,.17,.22,'bronze',0,1.17,.25,6);q.torus(.293,.036,'bronze',0,1.695,.25,0,0,0,TAU,12);q.cyl(.08,.08,.052,'#9ac6b6',0,1.695,.305,8,Math.PI/2);
   }else{q.cyl(.58,.67,.65,'stone',0,.51,0,8);q.lathe([[.59,0],[.57,.14],[.44,.33],[.15,.48],[0,.50]],8,'patina',0,.845,0);q.cyl(.024,.024,.47,'bronze',0,1.67,0,5);q.torus(.35,.052,'bronze',0,1.80,0,0,0,-.34,TAU,9);}
  }
  else if(c==='mosaic'){q.box(1.65,.19,1.10,'stone',0,.13,0);for(let i=0;i<3;i++){let x=(i-1)*.45,h=[.72,1.16,.91][i];q.box(.40,h+.23,.77,['patina','plum','#89735c'][i],x,.36+h/2,-.14);q.box(.46,.1,.80,'stone',x,.49+h,-.14)}}
  else if(c==='arena'){q.geo(new THREE.CylinderGeometry(.85,.9,.16,10),'stone',[0,.13,0],[0,0,0],[1,1,.82]);q.geo(new THREE.CylinderGeometry(.69,.73,.12,10),'patina',[0,.27,0],[0,0,0],[1,1,.78]);q.box(.77,.30,.18,'stone',0,.66,-.74);q.geo(arenaRoof(8),'dark');for(const x of [-.65,.65]){q.box(.06,.9,.06,'bronze',x,.64,-.45);q.box(.18,.10,.11,'warm',x,1.1,-.42)}}
  else if(c==='gauge'){q.cyl(.7,.82,.20,'stone',0,.125,0,8);q.cyl(.27,.42,.80,'stone',0,.79,0,6);q.torus(.51,.075,'bronze',0,1.29,0,0,0,0,TAU,10);q.cyl(.44,.44,.07,'glass',0,1.29,-.042,9,Math.PI/2)}
  else if(c==='spring'){q.geo(new THREE.CylinderGeometry(.79,.83,.18,12),'stone',[0,.18,0],[0,0,0],[1,1,.8]);q.geo(new THREE.CylinderGeometry(.68,.68,.026,12),'water',[0,.282,0],[0,0,0],[1,1,.8]);q.sphere(.44,'#a4b6b4',0,.42,0,[1.2,.50,.70],0);q.sphere(.20,'#aebeba',.36,.44,.04,[1,.8,.92],0);q.box(.16,.78,.18,'stone',-.68,.50,-.45);q.box(.16,.78,.18,'stone',.68,.50,-.45);q.torus(.68,.075,'stone',0,.90,-.45,0,0,0,Math.PI,7)}
  else if(c==='patch'){q.cyl(.87,.97,.14,'stone',0,.10,0,8);q.box(.84,1.05,.19,'patina',0,1.15,-.08);q.box(.72,.83,.07,'dark',0,1.15,.05);q.torus(.36,.04,'bronze',0,2.0,-.08,0,0,0,TAU,12);}
  else{q.box(1.64,.19,1.08,'stone',0,.13,0);for(let i=0;i<3;i++){let x=(i-1)*.48,h=.55+i*.28,z=-.13-i*.09,co=['#957050','#a4b4bb','#caa866'][i];q.box(.38,h,.60,co,x,.25+h/2,z);q.box(.45,.075,.68,'stone',x,.28+h,z);q.cyl(.15,.15,.07,co,x,.39+h,z,6,Math.PI/2)}}
  if(dataEstuary?.nativeExpansion){const m=FB.finish(parent);if(m){m.userData.districtFar=true;m.userData.districtId=p.id;m.userData.districtCenter=p.c.slice();m.visible=false;}}
 }
 for(const side of [-1,1]){const x=.18+side*1.35;F.box(.32,1.65,.31,'stone',x,.85,5.18);F.box(.17,.92,.026,'glass',x,.92,5.35);}
 archRibbon(F,.18,5.18,'shade',.22,1,0);archRibbon(F,.18,5.32,'bronze',.03,.96,.70);F.box(1.44,.26,.10,'bronze',.18,1.965,5.29);F.box(1.35,.205,.047,'dark',.18,1.965,5.35);
 for(const [x,z,s] of trees){const y=dataHeadwaterArt?(activeHeightAt?.(x,z)??.02):0;F.cyl(.022*s,.035*s,.82*s,'#655b53',x,y+.50*s,z,5);F.sphere(.38*s,'#638d80',x,y+.93*s,z,[.97,1.2,.9],0)}
 const m=F.finish(parent);if(m)m.visible=false;
}

function civicSkyline(city){
 if(!city)return;
 city.traverse(o=>{
   if(!o.isMesh||!o.geometry.attributes.color||o.material?.customProgramCacheKey?.()!=='wren-city-facade-v1')return;
   // City facade meshes are merged by material; tint only their own copy of
   // colour data. Imported screens, emitters, HQ moving refs are untouched.
   const g=o.geometry.clone(),a=g.attributes.color,n=g.attributes.normal,p=g.attributes.position;
   const v=new THREE.Color(),to=new THREE.Color(),metal=new THREE.Color('#888d9b'),warm=new THREE.Color('#b2a18d');
   for(let i=0;i<a.count;i++){
     v.setRGB(a.getX(i),a.getY(i),a.getZ(i));const l=.2126*v.r+.7152*v.g+.0722*v.b;
     const baseMix=.09+Math.max(0,n?.getY(i)||0)*.045, tint=to.copy(metal).lerp(warm,Math.max(0,Math.sin(p.getX(i)*1.1+p.getZ(i)*.8))*.43);
     v.multiplyScalar(1.06).lerp(tint,baseMix*(.72+Math.min(1,l*3)));a.setXYZ(i,v.r,v.g,v.b);
   }
   a.needsUpdate=true;o.geometry=g;
 });
}

// Art H: riparian tree silhouettes, layered broad leaves and rooted
// reed colonies. All foliage batches share the existing material/draw.
function catchmentTree(B,x,y,z,s,i){const bark=['#938570','#7d7869','#a2957d'][i%3],dark='#655d50',leaf=['#577d52','#74905e','#436d4f','#819964'],lean=(i%2?.13:-.11)*s;
 B.beam([x,y-.025,z],[x+lean*.30,y+.82*s,z+.02*s],.095*s,bark,true);B.beam([x+lean*.30,y+.71*s,z],[x+lean,y+1.32*s,z-.04*s],.064*s,bark,true);for(let j=0;j<5;j++){const a=j*TAU/5+i*.46;B.beam([x,y+.12*s,z],[x+Math.cos(a)*.18*s,y-.012,z+Math.sin(a)*.18*s],.047*s,dark,true);}
 for(let j=0;j<5;j++){const a=j*2.4+i*.45,h=(.59+j*.13)*s,r=(.30-.018*j)*s,xx=x+lean*h/s+Math.cos(a)*r,zz=z+Math.sin(a)*r*.87;B.beam([x+lean*.35,y+h,z],[xx,y+h+.25*s,zz],.037*s,bark,true);B.sphere(.23*s,leaf[(i+j)%4],xx,y+h+.28*s,zz,[1.25,.64,1.02],j===1||j===3?1:0);B.sphere(.18*s,leaf[(i+j+1)%4],xx+.09*s*Math.cos(a),y+h+.41*s,zz+.06*s*Math.sin(a),[1.11,.67,.94],0);}
 B.sphere(.21*s,leaf[(i+2)%4],x+lean,y+1.43*s,z-.04*s,[.94,.84,1.09],1);
}
function catchmentReeds(B,sites){const palette=['#617d4f','#87935e','#526f4e','#9a9e67'],pos=[[],[],[],[]];for(const [i,q]of sites.entries()){const h0=(q.reed?.42:.25)*q.scale;for(let j=0;j<(q.reed?6:5);j++){const a=i*1.91+j*1.32,dx=Math.cos(a),dz=Math.sin(a),x=q.x+dx*.025,z=q.z+dz*.025,h=h0*(.61+.31*Math.sin(j*1.7+i*.7)+.25),w=(q.reed?.015:.027)*q.scale;const A=[x-dz*w,q.y,z+dx*w],C=[x+dz*w,q.y,z-dx*w],M=[x+dx*h*.25-dz*w*.72,q.y+h*.5,z+dz*h*.25+dx*w*.72],N=[x+dx*h*.25+dz*w*.72,q.y+h*.5,z+dz*h*.25-dx*w*.72],D=[x+dx*h*.55,q.y+h,z+dz*h*.55];pos[(i+j)%4].push(...A,...C,...M,...C,...N,...M,...M,...N,...D,...M,...C,...A,...M,...N,...C,...D,...N,...M);}
 if(q.cattail){const h=.49*q.scale;B.cyl(.009,.012,h,'#738052',q.x,q.y+h*.5,q.z,5);B.cyl(.018,.017,.084*q.scale,'#87623f',q.x,q.y+h-.01,q.z,6);}}
 for(let i=0;i<4;i++)if(pos[i].length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos[i],3));g.computeVertexNormals();B.geo(g,palette[i]);}
}
// I: distinctive broadleaf freshwater-marsh forms. Leaves face upward
// and spread above the actual water line; stems are planted in measured silt.
function estuaryLeaves(B,sites){const cols=['#638359','#7b9664','#4f7655','#8ca06b'],p=[[],[],[],[]];for(const [i,q]of sites.entries()){const s=q.scale;for(let j=0;j<3;j++){const a=i*1.7+j*2.12,dx=Math.cos(a),dz=Math.sin(a),l=(q.arrow?.17:.15)*s,w=(q.arrow?.08:.064)*s,xx=q.x+dx*.075*s,zz=q.z+dz*.075*s,yy=q.water+(.13+.055*j)*s;B.beam([q.x,q.y,q.z],[xx,yy,zz],.012*s,'#6c8558',true);const A=[xx,yy,zz],M=[xx+dx*l*.45-dz*w,yy+.025*s,zz+dz*l*.45+dx*w],N=[xx+dx*l,yy+.065*s,zz+dz*l],R=[xx+dx*l*.45+dz*w,yy+.025*s,zz+dz*l*.45-dx*w],L=q.arrow?[xx-dx*l*.18-dz*w*.72,yy-.012,zz-dz*l*.18+dx*w*.72]:A,K=q.arrow?[xx-dx*l*.18+dz*w*.72,yy-.012,zz-dz*l*.18-dx*w*.72]:A;const c=p[(i+j)%4];c.push(...A,...L,...M,...A,...M,...N,...A,...N,...R,...A,...R,...K,...M,...L,...A,...N,...M,...A,...R,...N,...A,...K,...R,...A);}
 if(q.flower&&!q.arrow){const h=q.water+.31*s;B.beam([q.x,q.y,q.z],[q.x,h,q.z],.013*s,'#617d54',true);for(let j=0;j<3;j++)B.sphere(.028*s,['#938eaf','#79769f','#a396b3'][j],q.x+.012*s*Math.sin(j*2),h-.032*j*s,q.z,[.72,1.2,.78],0);}}
 for(let i=0;i<4;i++)if(p[i].length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p[i],3));g.computeVertexNormals();B.geo(g,cols[i]);}}
// J wet bank: integrated, narrow sediment relief shelves. Actual root and
// front toe are native measurements, not a slab placed over walkable turf.
function authoredWetBank(B,strips){for(const [i,s]of strips.entries()){const face=[],shelf=[],base=[];const quad=(a,b,c,d,p)=>p.push(...a,...b,...c,...a,...c,...d,...c,...b,...a,...d,...c,...a);for(let j=1;j<s.length;j++){const a=s[j-1],b=s[j];quad(a.back,b.back,b.lip,a.lip,shelf);quad(a.lip,b.lip,b.toe,a.toe,face);quad(a.toe,b.toe,b.base,a.base,base);}for(const [p,col]of [[shelf,'#a2987b'],[face,i%2?'#837e65':'#91866a'],[base,'#6d7665']])if(p.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();B.geo(g,col);}for(let j=1;j<s.length-1;j+=3){const q=s[j],p=q.back;B.sphere(.055,'#6c8155',p[0],p[1]+.025,p[2],[1.8,.42,1.2],0);}}}
function catchmentMasonry(B,S){const stone=['#8a8b78','#a19a80','#94917e','#b1a58c'];for(const [k,s]of S.sites.entries()){const h=S.spring-s.y-.015,n=Math.max(2,Math.ceil(h/.11));for(let i=0;i<n;i++){const hh=(h+.055)/n;B.geo(beveledBox(.17+(i===0?.035:0),hh-.006,.23+(i===0?.04:0),.009),stone[(i+k)%4],[s.x,s.y-.045+hh*(i+.5),s.z],[0,(i%2?.03:-.02),0]);}B.geo(beveledBox(.205,.038,.25,.008),'#b4a891',[s.x,S.spring-.028,s.z]);}
 // Actual open semicircular stone sluice, thin individual voussoirs.
 const inR=.17,outR=.245,centerY=S.spring-.012,depth=.22;for(let i=0;i<9;i++){const a=i*Math.PI/9+.014,b=(i+1)*Math.PI/9-.014,v=[];for(const side of [-1,1])for(const [r,t]of [[inR,a],[outR,a],[outR,b],[inR,b]])v.push(S.x+Math.cos(t)*r,centerY+Math.sin(t)*r,S.z-.035+side*depth*.5);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex([0,2,1,0,3,2,4,5,6,4,6,7,0,5,4,0,1,5,1,6,5,1,2,6,2,7,6,2,3,7,3,4,7,3,0,4]);g.computeVertexNormals();B.geo(g,stone[i%4]);}
 // One functional brass gauge and a side feed pipe toward the dome.
 B.cyl(.028,.036,.14,'bronze',S.x+.22,S.spring+.045,S.z-.035,8);B.torus(.058,.010,'bronze',S.x+.22,S.spring+.13,S.z-.035,Math.PI/2,0,0,TAU,12);B.beam([S.x+.22,S.spring+.013,S.z-.12],[S.x+.22,S.spring+.013,S.z-.29],.033,'patina',true);
}
// Signature watershed planting: windswept bald-cypress silhouettes, flared
// trunks and shallow wetland sedges. All rooted at the actual heightfield.
function civicLandscape(B,heightAt){
 const rng0=rng(62177);
 for(let i=0;i<civicTrees.length;i++){
  const [x,z,s]=civicTrees[i],y=heightAt(x,z);if(y==null)continue;
  if(dataCatchmentArt){catchmentTree(B,x,y,z,s,i);continue;}
  const lean=(i%2?-.13:.11)*s,wood=['#766451','#665e50','#776958'][i%3],leaf=['#57795a','#688661','#789366','#3e6756'];
  B.cyl(.047*s,.13*s,.71*s,wood,x,y+.34*s,z,7,0,0,-lean*.35);
  for(let j=0;j<4;j++){const a=j*TAU/4+.3*i;B.beam([x,y+.15*s,z],[x+Math.cos(a)*.19*s,y-.023,z+Math.sin(a)*.19*s],.065*s,wood,false);}
  for(let j=0;j<3;j++){const a=j*TAU/3+i*.73,xx=x+Math.cos(a)*.20*s+lean*(j+1)*.5,zz=z+Math.sin(a)*.22*s;
   B.beam([x+lean*.25,y+(.48+j*.15)*s,z],[xx,y+(.73+j*.15)*s,zz],.038*s,wood,true);
   B.sphere(.30*s,leaf[(i+j)%4],xx,y+(.84+j*.15)*s,zz,[1.14,.72,1.0],0);
   B.sphere(.24*s,leaf[(i+j+1)%4],xx+.08*s,y+(.98+j*.13)*s,zz-.05*s,[.85,.83,.86],0);
  }
  B.sphere(.24*s,leaf[(i+2)%4],x+lean,y+1.35*s,z,[.86,1.12,.88],0);
 }
 for(let i=0;i<civicSedges.length;i++){
  const [x,z,s]=civicSedges[i],y=heightAt(x,z);if(y==null)continue;
  const pos=[],co=['#75895a','#b0ac70','#5f7d62'][i%3];
  for(let j=0;j<7;j++){const a=rng0()*TAU,h=s*(.28+rng0()*.40),w=s*.045,dx=Math.cos(a),dz=Math.sin(a),r=s*(.04+rng0()*.15),xx=x+dx*r,zz=z+dz*r;
   pos.push(xx-dz*w,y,zz+dx*w,xx+dz*w,y,zz-dx*w,xx+dx*h*.48,y+h,zz+dz*h*.48,xx+dz*w,y,zz-dx*w,xx-dz*w,y,zz+dx*w,xx+dx*h*.48,y+h,zz+dz*h*.48);
  }
  const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));gg.computeVertexNormals();B.geo(gg,co);
 }
 for(let i=0;i<civicStone.length;i++){const [x,z,r]=civicStone[i],y=heightAt(x,z);if(y==null)continue;B.sphere(r,['#838677','#a19c87','#727e71'][i%3],x,y+r*.30,z,[1.26,.67,.85],0);}
 // A real spring headwall beneath the observatory terrace. Its open
 // downstream mouth feeds the solved rill; stone rim has actual proxies.
 if(!dataPrecinctArt)for(let i=0;i<sourceStones.length;i++){const [x,z,r]=sourceStones[i],y=heightAt(x,z);if(y==null)continue;B.geo(beveledBox(.19,.13,.17,.017),'#a4a38f',[x,y+.035,z],[0,i*.32,0]);B.geo(beveledBox(.20,.055,.18,.012),'#c1b8a0',[x,y+.119,z],[0,i*.32,0]);}
 // A small shut sluice gauge at the upstream stone lip is a functional
 // architectural cue, not an additional clickable project.
 const [gx,gz]=[4.24,-4.60],gy=heightAt(gx,gz);
 if(gy!=null&&!dataReservoirArt){B.cyl(.037,.05,.24,'bronze',gx,gy+.23,gz,8);B.torus(.086,.018,'bronze',gx,gy+.375,gz,Math.PI/2,0,0,TAU,9);B.cyl(.025,.034,.045,'patina',gx,gy+.09,gz,7);}
}
// Cohesive designed wet/dry planting groups, actual treads and stone
// springhouse. One merged ground mass; no new light, extra repeated textures,
// billboard or extra render layer.
function civicPrecinct(B,heightAt,plan,bank){
 const sites=dataWaterworksArt?precinctPlantSites(plan,heightAt).filter(p=>p.bed===3||p.bed===4):precinctPlantSites(plan,heightAt),rnd0=rng(61603),palette=['#789268','#9eaa79','#587d61','#6b855d'];
 for(let i=0;i<sites.length;i++){
  const p=sites[i],s=p.scale;
  if(p.hard){B.sphere(.11*s,'#667c63',p.x,p.y+.062*s,p.z,[1.35,.81,1.15],0);B.sphere(.09*s,palette[i%4],p.x-.07*s,p.y+.12*s,p.z+.025*s,[1.22,.82,1.09],0);B.sphere(.075*s,palette[(i+1)%4],p.x+.06*s,p.y+.13*s,p.z,[1.19,1.0,1.03],0);}
  else{
   const pos=[],col=palette[(p.bed+i)%palette.length];
   for(let j=0;j<6;j++){const a=rnd0()*TAU,h=s*(.12+rnd0()*.16),w=.018*s,dx=Math.cos(a),dz=Math.sin(a),r=.055+rnd0()*.045,xx=p.x+dx*r,zz=p.z+dz*r;
    const A=[xx-dz*w,p.y,zz+dx*w],C=[xx+dz*w,p.y,zz-dx*w],D=[xx+dx*h*.72,p.y+h,zz+dz*h*.72];pos.push(...A,...C,...D,...C,...A,...D);}
   const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));gg.computeVertexNormals();B.geo(gg,col);
   if(p.bed===0||p.bed===5){B.cyl(.011,.016,.11*s,'#807454',p.x,p.y+.045*s,p.z,5);B.cyl(.019,.014,.036*s,'#b09b66',p.x,p.y+.12*s,p.z,5);}
  }
 }
 // Load-bearing retaining toe beneath the existing curb. The stones
 // actually meet terrain along the wet-facing bank, not suspended trim.
 for(const [i,b] of precinctStoneFeet(plan,heightAt,bank).entries()){
  const h=Math.max(.09,b.top-b.y+.10);B.geo(beveledBox(b.len+.012,h,.22,.018),i%2?'#777e71':'#868978',[b.x,b.y+h*.5-.08,b.z],[0,b.yaw,0]);
 }
 const s=dataReservoirArt?null:precinctSource(plan,heightAt);
 if(s){
  // A true open arch: jambs founded at different actual bank elevations,
  // clearly visible springline and individual voussoir wedges; water flows
  // through the unobstructed opening. No collision pretending it is ground.
  const [x,z]=[s.x,s.z];
  for(const side of [-1,1]){const base=s.base[side<0?0:1],height=s.spring-base+.065;B.geo(beveledBox(.115,height,.17,.012),'#858a79',[x+side*.18,(s.spring+base)/2-.03,z],[0,0,0]);B.geo(beveledBox(.145,.042,.20,.009),'#b2aa94',[x+side*.18,s.spring-.012,z],[0,0,0]);}
  for(let i=0;i<7;i++){let a=i*Math.PI/7+.012,b=(i+1)*Math.PI/7-.012,verts=[],idx=[0,1,2,0,2,3,4,6,5,4,7,6,0,4,5,0,5,1,1,5,6,1,6,2,2,6,7,2,7,3,3,7,4,3,4,0];
   for(let side of [-1,1])for(const [r,ang] of [[s.inner,a],[s.outer,a],[s.outer,b],[s.inner,b]])verts.push(x+Math.cos(ang)*r,s.spring+Math.sin(ang)*r,z+side*s.depth*.5);
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.setIndex(idx.flatMap((v,i)=>i%3===0?[v,idx[i+2],idx[i+1]]:[]));g.computeVertexNormals();B.geo(g,['#a9a590','#b4ad96','#979b88'][i%3]);}
  // Narrow stone apron at actual upstream grade plus two small brazen
  // gauges share the visual language of the forecasting instruments.
  for(const side of [1]){const x0=x+side*.19,z0=z-.08,y=heightAt(x0,z0);if(y!=null)B.cyl(.028,.037,.14,'bronze',x0,y+.065,z0,7);}
 }
}
// Visible connected stone retaining beds and grouped rushes; batched into
// the same existing static mass, one material and no additional shader.
function watershedWorks(B,W){
 const stone=['#8e9180','#9e9984','#858a77','#aaa28a'],greens=['#74875e','#9c9f63','#547b5f','#82956a'];
 for(const [i,b] of W.blocks.entries()){const h=b.top-b.y,cap=Math.min(.045,h*.35);B.box(b.w,h-cap,b.d,stone[(i+b.j)%4],b.x,b.y+(h-cap)/2,b.z,b.yaw);B.box(b.w+.009,cap,b.d+.012,'#b4ad92',b.x,b.top-cap*.5,b.z,b.yaw);}
 const by=[[],[],[],[]];for(const [i,q]of W.plants.entries()){const s=q.scale;for(let j=0;j<(q.wet?5:4);j++){const a=i*2.4+j*1.61,dx=Math.cos(a),dz=Math.sin(a),h=(q.wet?.24:.15)*s*(.75+.24*Math.sin(j*1.5+i)),w=(q.wet?.013:.028)*s,x=q.x+dx*.035,z=q.z+dz*.035;const A=[x-dz*w,q.y,z+dx*w],C=[x+dz*w,q.y,z-dx*w],D=[x+dx*h*.65,q.y+h,z+dz*h*.65];by[(i+j+q.bed)%4].push(...A,...C,...D,...C,...A,...D);}}
 for(let j=0;j<4;j++)if(by[j].length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(by[j],3));g.computeVertexNormals();B.geo(g,greens[j]);}
}
function build(legacyDress,ang=[],{phone=false,heightAt=null}={}){
 activeHeightAt=heightAt;signDefs.length=0;architecturalTexture();
 // Keep every live city screen, HQ crow and drone. Remove redundant old
 // central vegetation after the enlargement; near/far city objects retain
 // their existing references, animation and collision metadata.
 const u=legacyDress.userData,city=u.city;civicSkyline(city);const ox=dataEstuary?.nativeExpansion,cityTx=dataEstuary?.cityTransform,hqPos=ox?dataEstuary.cityWorld.CityHQ.to:[.50,-1.35],hqHeight=(heightAt?.(...hqPos)??.02)-.02;u.dataHQHeight=hqHeight;if(city){city.position.y+=hqHeight;if(ox){city.position.x=cityTx.x;city.position.z=cityTx.z;city.rotation.y=cityTx.yaw;}}else for(const o of legacyDress.children)if(/^(CityHQFallback|DataFallbackBuilding)$/.test(o.name)){o.position.y+=hqHeight;if(ox){o.position.applyAxisAngle(new THREE.Vector3(0,1,0),cityTx.yaw);o.position.x+=cityTx.x;o.position.z+=cityTx.z;o.rotation.y+=cityTx.yaw;}}if(!ox){if(u.hqCrow)u.hqCrow.position.y+=hqHeight;if(u.drone?.userData.flight)u.drone.userData.flight={...u.drone.userData.flight,y:u.drone.userData.flight.y+hqHeight};}
 for(const c of [...legacyDress.children])if(c.name==='LegacyDataLanes'||city&&c!==city&&c!==u.hqCrow&&c!==u.drone&&!c.userData.noCollide||!city&&!/^(CityHQFallback|DataFallbackBuilding)$/.test(c.name))legacyDress.remove(c);
 if(ox&&city){if(u.hqCrow)city.add(u.hqCrow);if(u.drone)city.add(u.drone);}
 const mass=new Batch('DataSliceDetailMass'),details=[],G=new Batch('DataSliceDetailGlow',glow),park=new Batch('DataSliceDetailPark');
 // Greybox: all route colour is baked into the actual terrain, no planar
 // paving meshes to float, z-fight or overdraw the sloping surface.
 const cs=[];
 for(const p of precincts){
   const T=pose(p),D=new Batch('DataSliceDetail'+p.kind),district=ox?new THREE.Group():legacyDress,DM=ox?new Batch('DataSliceDetailMass'):mass,DG=ox?new Batch('DataSliceDetailGlow',glow):G,A=local(DM,T),d=local(D,T),g=local(DG,T);if(ox){district.name='DataSliceDetailDistrict-'+p.id;district.userData.districtNear=true;district.userData.districtId=p.id;district.userData.districtCenter=p.c.slice();legacyDress.add(district);}
   const authored=p.kind==='observatory'?forecastModel(T):p.kind==='patch'?patchBoard():null;
   if(p.kind==='patch'){authored.position.set(T.c[0],T.y,T.c[1]);authored.rotation.y=T.yaw;authored.scale.setScalar(1.17);}
   if(authored)district.add(authored);else art[p.kind](A,d,g);
   const signs={
      observatory:forecastArt?[0,.873,.720,.51,.105]:[0,.43,.706,.55,.157],mosaic:[0,.41,.477,.61,.15],arena:[0,.66,-.635,.65,.20],
      gauge:[0,.76,.303,.55,.14],spring:[0,.51,.613,.62,.172],medallion:[0,.44,.527,.77,.127]
   };
   if(p.kind!=='patch')plaqueLocal(p.title,p.subtitle,T,...signs[p.kind]);
   cs.push([...p.c,p.radius*.96]);
   if(ox){DM.finish(district);D.finish(district);DG.finish(district);}else details.push(D);
 }
 gateway(mass,park,G);cs.push([-1.17,5.18,.25],[1.53,5.18,.25]);
 if(dataEstuary?.overlook){
   const bank=dataReservoirArt?[]:headwaterBank(dataEstuary,heightAt);
   for(let i=0;i<bank.length;i++){
    const b=bank[i],h=b.top-b.base;
    // Tapered, anchored stone courses follow actual terrain rather than
    // floating on the grade. Low framing preserves the free camera.
    if(dataHeadwaterArt){
     const colors=['#919080','#a09b88','#7d8676','#b0a88e'],dx=Math.cos(b.yaw),dz=-Math.sin(b.yaw);
     for(let j=0;j<2;j++){const o=(j-.5)*b.len*.48;mass.geo(beveledBox(b.len*.50+.012,h*.62,.185,.018),colors[(i+j)%4],[b.x+dx*o,b.base+h*.31,b.z+dz*o],[0,b.yaw+(j?-.09:.07),0]);}
     mass.geo(beveledBox(b.len+.012,h*.34,.205,.021),colors[(i+1)%4],[b.x,b.base+h*.79,b.z],[0,b.yaw+.025*Math.sin(i),0]);
    }else{
    mass.box(b.len+.012,h*.69,.19,['#8d9281','#8b8d80','#9d9988'][i%3],b.x,b.base+h*.345,b.z,b.yaw);
    mass.box(b.len+.018,h*.34,.23,['#b2aa94','#a9a391','#bcb5a0'][i%3],b.x,b.base+h*.83,b.z,b.yaw);
    }
    cs.push([b.x,b.z,b.r]);
   }
   if(dataReservoirArt){reservoirWater(dataEstuary,legacyDress);reservoirSpring(dataEstuary,legacyDress);if(dataCatchmentArt)catchmentReeds(mass,catchmentPlants(dataEstuary,heightAt));if(dataBluffsArt)authoredWetBank(mass,wetBankLedges(dataEstuary,heightAt));if(dataEstuaryArt){estuaryLeaves(mass,estuaryBroadleaves(dataEstuary,heightAt));for(const q of estuaryRimSites(dataEstuary,heightAt)){const s=q.scale,col=['#506f4c','#72845c','#66815b','#83936a'];mass.sphere(.105*s,col[q.color],q.x,q.y+.065*s,q.z,[1.50,.85,1.02],0);mass.sphere(.078*s,col[(q.color+1)%4],q.x+.055*s,q.y+.128*s,q.z-.024*s,[1.15,.91,1.10],0);mass.sphere(.073*s,col[(q.color+2)%4],q.x-.075*s,q.y+.093*s,q.z+.031*s,[1.20,.81,1.05],0);}}const S=reservoirHeadwall(dataEstuary,heightAt);if(S){if(dataCatchmentArt){if(dataMunicipalArt)municipalSluice(mass,S);else catchmentMasonry(mass,S);cs.push(...S.sites.map(s=>[s.x,s.z,.13]));}else {for(const s of S.sites){const h=S.spring-s.y;mass.box(.17,h+.075,.23,'#888e7d',s.x,s.y+(h-.075)*.5,s.z);mass.box(.21,.045,.26,'#b5ad93',s.x,S.spring-.022,s.z);cs.push([s.x,s.z,.13]);}mass.box(.61,.09,.23,'#a8a28f',S.x,S.spring+.045,S.z-.035);mass.box(.64,.045,.26,'#c3b89f',S.x,S.spring+.105,S.z-.035);mass.cyl(.035,.047,.17,'bronze',S.x+.22,S.spring+.16,S.z-.035,8);mass.torus(.067,.012,'bronze',S.x+.22,S.spring+.25,S.z-.035,Math.PI/2,0,0,TAU,10);}}headwaterSurface({...dataEstuary,stream:dataEstuary.reservoir.outlet},reservoirBedAt,legacyDress);if(dataMunicipalArt)municipalCypress(mass,dataEstuary);for(const c of reservoirRails(dataEstuary)){if(dataMunicipalArt){municipalRail(mass,c);}else if(dataCatchmentArt){const h=.14,dx=Math.cos(c.yaw),dz=-Math.sin(c.yaw),p=['#8c8f7b','#a19b82','#96957e'];for(let j=0;j<2;j++){const off=(j-.5)*c.len*.48;mass.box(c.len*.48,h,.105,p[(c.i+j)%3],c.x+dx*off,c.y+.067,c.z+dz*off,c.yaw);}mass.geo(beveledBox(c.len-.007,.045,.138,.009),'#b4a88e',[c.x,c.y+.16,c.z],[0,c.yaw,0]);}else{mass.box(c.len,.14,.105,'#9d9c8d',c.x,c.y+.065,c.z,c.yaw);mass.box(c.len+.01,.045,.14,'#c0b59c',c.x,c.y+.16,c.z,c.yaw);}cs.push([c.x,c.z,c.r]);}}else if(dataWaterworksArt){waterworksWater(dataEstuary,heightAt,legacyDress);const W=waterworksDetails(dataEstuary,heightAt);watershedWorks(mass,W);cs.push(...W.blocks.map(q=>[q.x,q.z,q.r]));}else headwaterSurface(dataEstuary,heightAt,legacyDress);
   if(dataHeadwaterArt){civicLandscape(mass,heightAt);cs.push(...civicArtColliders(heightAt,dataPrecinctArt));if(dataPrecinctArt){civicPrecinct(mass,heightAt,dataEstuary,bank);cs.push(...precinctArtColliders(dataEstuary,heightAt,bank));}if(dataEstuary.firmNativeTerrain){for(const [i,c] of nativeFirmCurbs(dataEstuary,heightAt).entries()){mass.geo(beveledBox(c.len,.15,.12,.017),i%2?'#9b9680':'#a9a38b',[c.x,c.y+.047,c.z],[0,c.yaw,0]);mass.geo(beveledBox(c.len+.008,.045,.145,.012),'#b4ad95',[c.x,c.y+.137,c.z],[0,c.yaw,0]);cs.push([c.x,c.z,c.r]);}}}
 }
 if(ox){oxbowWater(legacyDress);
  // New actual route bridge has anchored stone/brass handrails. Narrow
  // side proxy circles cover the rail continuously, not the route center.
  const a=[-9,23,.10],b=[-5,14,.35],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,nx=-uz,nz=ux,cx=-5.833333333,cz=15.875,half=1.86;
  for(const side of [-1,1]){
    const P=t=>{const o=-half+2*half*t,x=cx+ux*o+side*nx*.79,z=cz+uz*o+side*nz*.79,y=heightAt?.(x,z);return [x,y??.1,z];};
    for(let i=0;i<=24;i++){const q=P(i/24);cs.push([q[0],q[2],.095]);if(i%4===0)mass.box(.075,.16,.075,'stone',q[0],q[1]+.08,q[2]);if(i<24){const r=P((i+1)/24);mass.beam([q[0],q[1]+.19,q[2]],[r[0],r[1]+.19,r[2]],.022,'brass',true);}}
  }
 }
 const trees=dataHeadwaterArt?civicTrees:[];cs.push([DATA_PARK[0]-.027,DATA_PARK[1]-.22,.72],[...DATA_PARK,.72],[DATA_PARK[0]+.027,DATA_PARK[1]+.22,.72]);
 // Retain six authored precincts, the original gateway, HQ screens/crow,
 // and Tomorrow Park. Deferred landscape furniture and fine materials
 // deliberately leave the novel terrain/roads readable during greybox review.
 mass.finish(legacyDress);for(const D of details)D.finish(legacyDress);park.finish(legacyDress);G.finish(legacyDress);signage(legacyDress);farArchitecture(legacyDress,trees);
 // Keep authored atlas colours and actual bevels at phone size.
 // Atlas albedo is the same across profiles: no normal/bump perturbation.
 if(phone)for(const m of [solid]){m.bumpMap=null;m.needsUpdate=true;} // albedo only on both profiles; preserves phone shader budget
 const collider=new THREE.Group();collider.name='DataSliceColliders';collider.userData.colliders=cs;legacyDress.add(collider);
}
const views=Object.fromEntries([['fraud',.22],...precincts.map(p=>[p.id,pose(p).yaw])]);
export const DATA_SLICE={id:'data',radius:R,shape,perch,spots,paths,clearings,build,bakeR:BAKE,views,terrainMaterial:base=>dataEstuary?dataEstuaryTerrain(base):watershedTerrain(base,{radius:R,shape,city:DATA_CITY_ROOTS}),docks,scenicDocks,turfSupport:true,heightAware:true,firmNativeTerrain:!!dataEstuary?.firmNativeTerrain,nonWalkableTerrain:dataEstuary?.reservoir?(dataEstuary.nativeExpansion?((x,z,y)=>reservoirWetMask(dataEstuary.reservoir)(x,z,y)||oxbowWet(x,z,y)):reservoirWetMask(dataEstuary.reservoir)):null,arrivalYaw:-.15,cameraSolidNames:['CityStatic','DataSliceDetailForecastObservatoryArt','DataSliceDetailMass']};
