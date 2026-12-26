import {spacingMode} from './signal-village-spacing.js';
// AI & agents — Atlas of Ideas. Four authored precincts around the existing
// animated Signal Loom; the original live screens, relay, toy, and content
// remain intact. The silhouette batch is always visible; finer craft is
// suppressed off-island by the shared AiSliceDetail layer.
import { THREE } from './kit.js';
import { radius,shape,perch,stations,spots,paths,clearings,docks,scenicDocks,gardenTrees,gardenBeds,benches,dockLamps,arrivalLamp } from './ai-terrace-layout.js';
import { paintLit } from './models.js';
import {keeperAssetLod} from './keeper-asset-lod.js';
import {keeperStoryLight,keeperTheme,applyKeeperNativeExterior} from './keeper-story-surfaces.js';
import {villageCourts,villageRoutes} from './signal-village-geometry.js';
import { AI_SOLID_COLS,AI_V3_SHADOW_PROXIES } from './ai-solid-footprints.js';
import { paths as signalPaths,greyTerrain } from './signal-ascent.js';
import { gltfLoader } from './gltf.js';
import { mergeGeometries } from './vendor/jsm/BufferGeometryUtils.js';
import {installKeeperSpatialDraw,keeperSpatialEnabled} from './keeper-spatial-draw.js';
import {coastStudy,coastArt,coastHarbor} from './coast-greybox.js';
import {spatialLayout} from './spatial-village-layout.js';
import {addSpatialRooms} from './spatial-room-massing.js';
import {ridgeFinish} from './ridge-finish.js';
import {buildSignalShipwright} from './signal-shipwright.js';
import {morphologyEnabled} from './signal-morphology-layout.js';
import {nautilusArt,keeperBeaconArt,signalRidgewatchArt,signalEmberstoneArt} from './nautilus-art-mode.js';
import {buildKeeperBeacon} from './signal-keeper-beacon.js';
import {addNautilusEnvironment} from './nautilus-environment.js';
const spatialStudy=()=>new URLSearchParams(location.search).has('spatial');
import {harborPerch,harborPaths} from './coast-harbor-layout.js';
import {addCoastCampus} from './coast-campus.js';

const P={ink:'#202c38', slate:'#485862', stone:'#74858a', limestone:'#c5c5aa', ivory:'#d8d3b5', bronze:'#a17d53', brass:'#d6b477', cyan:'#75b6b9', aqua:'#a4e3dd', glass:'#487986', teal:'#294f56', maroon:'#925c56', lavender:'#9c8ba8', terracotta:'#946955', ash:'#52656b', gold:'#d2a35d', warm:'#f4d3a0', reed:'#7d937c'};
const hex=c=>P[c]||c;
// Research-campus craft atlas, nine distinct padded 256px swatches. Gray-scale
// relief is tinted by authored vertex colors; all old batches stay in one
// material. No normal/bump map, transparency, or extra real-time lighting.
const AT=768,CELL=256,PAD=18,W=CELL-2*PAD,F={brass:0,slate:1,stucco:2,ceramic:3,glass:4,iron:5,wood:6,stone:7,leaf:8};
let craftMap,turfMap;
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function canvas(w){const c=document.createElement('canvas');c.width=c.height=w;return c}
function texture(c){const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=2;return t}
const gray=v=>'rgb('+Array(3).fill(Math.max(0,Math.min(255,Math.round(v)))).join(',')+')';
function line(q,pts,c,w=1){q.strokeStyle=c;q.lineWidth=w;q.beginPath();pts.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.stroke();}
function wash(q,x,y,r,c,t='rgba(180,180,180,0)'){const g=q.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,t);q.fillStyle=g;q.fillRect(x-r,y-r,2*r,2*r)}
function makeCraft(){
 const c=canvas(AT),a=c.getContext('2d');
 for(const [kind,n] of Object.entries(F)){
   const tile=canvas(W),q=tile.getContext('2d'),r=rng(7182+n*7193);
   const fill=(x,y,w,h,v)=>{q.fillStyle=gray(v);q.fillRect(x,y,w,h)};
   fill(0,0,W,W,239);
   if(kind==='brass'){
     // Brushed alloy, patinated corners, a softly worn central highlight.
     const g=q.createLinearGradient(0,0,W,0);g.addColorStop(0,'#a8a49a');g.addColorStop(.16,'#d7d5ca');g.addColorStop(.44,'#faf9e9');g.addColorStop(.66,'#e6e2d3');g.addColorStop(1,'#b8aea0');q.fillStyle=g;q.fillRect(0,0,W,W);
     for(let i=0;i<32;i++){let y=r()*W;line(q,[[r()*20,y],[W-10,y+r()*.8]],gray(209+r()*35),.45)}
     for(let i=0;i<9;i++)wash(q,i%2?r()*35:W-r()*35,r()*W,9+r()*19,'#8eae9d3d');
   }else if(kind==='slate'){
     // Large split-mineral slabs with thin worked edges and occasional veins.
     fill(0,0,W,W,232);fill(0,0,W,1.6,247);fill(0,W-2,W,2,201);
     for(let i=0;i<11;i++){let x=r()*W,y=r()*W,rr=28+r()*41;wash(q,x,y,rr,'#9dabc13d');line(q,[[x-18,y-3],[x,y],[x+19,y+5],[x+45,y+1]],'#cad1ce95',.8);}
   }else if(kind==='stucco'){
     // Mottled limewash, restrained plaster settling along the lowest edge.
     for(let i=0;i<28;i++)wash(q,r()*W,r()*W,12+r()*36,i%3?'#d7d2c636':'#a9aa9545');
     for(let i=0;i<52;i++)fill(r()*W,r()*W,1+r()*1.2,.6+r()*.8,201+r()*22);
     for(let j=0;j<3;j++){let y=W-13-j*19,x=12+j*24;line(q,[[x,y],[x+22,y-2],[x+54,y]],'#bbc0ae70',1.1);line(q,[[x+22,y],[x+20,y+9]],'#b9beac65',.9)}
   }else if(kind==='ceramic'){
     // Glazed panel: soft, broad highlight, crisp edge and quiet crazing.
     const g=q.createLinearGradient(0,W,W,0);g.addColorStop(0,'#bcc5b9');g.addColorStop(.28,'#dce4da');g.addColorStop(.60,'#f6fff2');g.addColorStop(1,'#cbd6cf');q.fillStyle=g;q.fillRect(0,0,W,W);
     q.strokeStyle='#b2c2bd';q.lineWidth=2.4;q.strokeRect(2,2,W-4,W-4);q.strokeStyle='#f3ffff';q.lineWidth=.8;q.strokeRect(5,5,W-10,W-10);
     for(let k=0;k<4;k++){let x=r()*W,y=r()*W;line(q,[[x,y],[x+19,y+9],[x+15,y+31]],'#b2c3be55',.65)}
   }else if(kind==='glass'){
     // Not transparent: a painted optical read with specular-looking diagonal reflection.
     const g=q.createLinearGradient(0,0,W,W);g.addColorStop(0,'#7d929b');g.addColorStop(.29,'#cde2de');g.addColorStop(.34,'#edf6ee');g.addColorStop(.42,'#c1ded7');g.addColorStop(.63,'#8fa6ae');g.addColorStop(.76,'#d6efdf');g.addColorStop(1,'#879fa5');q.fillStyle=g;q.fillRect(0,0,W,W);
     line(q,[[12,W-7],[W-7,12]],'#efffe995',5);line(q,[[25,W-5],[W-4,25]],'#edf9ef55',1.8);
   }else if(kind==='iron'){
     fill(0,0,W,W,224);fill(0,0,5,W,249);fill(W-6,0,6,W,163);fill(0,W-6,W,6,182);
     for(let i=0;i<12;i++){let x=r()*W,y=r()*W;line(q,[[x,y],[x+r()*45,y+.4]],'#aab5b985',.9)}
     // Engraved index tick marks near the face edge, only visible close.
     for(let j=0;j<9;j++)fill(8,12+j*22,j%4?4:8,1.3,172);
   }else if(kind==='wood'){
     for(let i=0;i<19;i++){let x=i*W/19+r()*5;line(q,Array.from({length:18},(_,j)=>[x+Math.sin(j*.37+i)*2.5,j*W/17]),gray(177+r()*55),.7+r()*1.2)}
     for(let j=0;j<2;j++){let x=22+r()*130,y=35+r()*150;for(let k=1;k<4;k++){q.strokeStyle='#afaca381';q.lineWidth=.9;q.beginPath();q.ellipse(x,y,k*2.7,k*6.8,.1,0,Math.PI*2);q.stroke()}}
   }else if(kind==='stone'){
     // Veined pale granite / limestone. Macro patches instead of generic grain.
     for(let i=0;i<13;i++){let x=r()*W,y=r()*W;wash(q,x,y,21+r()*36,'#b1b3a65a');line(q,[[x-25,y-10],[x-4,y],[x+21,y-2],[x+37,y+9]],'#c3c8bf99',1.1)}
     fill(0,0,W,2,249);fill(0,W-3,W,3,170);
   }else{
     // Soft color variation only: leaves should never read as stipple.
     for(let i=0;i<8;i++)wash(q,r()*W,r()*W,25+r()*49,'#bac7aa40');
   }
   const x=n%3*CELL,y=Math.floor(n/3)*CELL;
   a.drawImage(tile,x+PAD,y+PAD);
   a.drawImage(tile,0,0,1,W,x,y+PAD,PAD,W);a.drawImage(tile,W-1,0,1,W,x+PAD+W,y+PAD,PAD,W);
   a.drawImage(tile,0,0,W,1,x+PAD,y,W,PAD);a.drawImage(tile,0,W-1,W,1,x+PAD,y+PAD+W,W,PAD);
   for(const [sx,sy,dx,dy] of [[0,0,x,y],[W-1,0,x+PAD+W,y],[0,W-1,x,y+PAD+W],[W-1,W-1,x+PAD+W,y+PAD+W]])a.drawImage(tile,sx,sy,1,1,dx,dy,PAD,PAD);
 }
 return texture(c);
}
function family(c,group){
 if(group==='AiResearchTrail'||group==='AiTrailMap')return 'slate';
 if(['brass','bronze','gold','terracotta'].includes(c))return 'brass';
 if(['teal','maroon','lavender','cyan'].includes(c))return 'ceramic';
 if(['glass','aqua'].includes(c))return 'glass';
 if(['ink','ash','slate'].includes(c))return 'iron';
 if(['ivory','limestone'].includes(c))return 'stucco';
 if(c==='reed')return 'leaf';
 if(c==='warm'||['#7f6e5b','#a67e4c','#896741','#b69b68','#75634a'].includes(c))return 'wood';
 if(c==='stone')return 'stone';
 const v=new THREE.Color(hex(c));
 if(v.g>v.r*1.06&&v.g>v.b*1.05)return 'leaf';
 return 'stone';
}
// Project flat surfaces in primitive-local coordinates before rotation. Native
// UVs are retained for curved stock (no seam across unrelated atlas cells).
function atlasUV(geo,f){
 const p=geo.attributes.position,n=geo.attributes.normal,old=geo.attributes.uv,
  curved=/Cylinder|Torus|Lathe|Icosahedron|Sphere|Tube/.test(geo.type),mn=[Infinity,Infinity,Infinity],mx=[-Infinity,-Infinity,-Infinity],uv=new Float32Array(p.count*2);
 for(let i=0;i<p.count;i++){const v=[p.getX(i),p.getY(i),p.getZ(i)];for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],v[k]);mx[k]=Math.max(mx[k],v[k])}}
 const slot=F[f]??F.stone,sz=mx.map((v,k)=>v-mn[k]);
 for(let i=0;i<p.count;i++){const v=[p.getX(i),p.getY(i),p.getZ(i)],N=[Math.abs(n.getX(i)),Math.abs(n.getY(i)),Math.abs(n.getZ(i))],axis=N.indexOf(Math.max(...N)),[a,b]=[0,1,2].filter(k=>k!==axis);
  const u=curved&&old?old.getX(i):(v[a]-mn[a])/Math.max(.0001,sz[a]),vv=curved&&old?old.getY(i):(v[b]-mn[b])/Math.max(.0001,sz[b]);
  const clamp=t=>Math.min(1,Math.max(0,t));uv[i*2]=(slot%3*CELL+PAD+W*(.025+.95*clamp(u)))/AT;uv[i*2+1]=1-(Math.floor(slot/3)*CELL+PAD+W*(.025+.95*(1-clamp(vv))))/AT;
 }
 geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));
}
const bakedOpaque=new THREE.MeshBasicMaterial({vertexColors:true,color:'#ffffff'});
bakedOpaque.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n#ifdef USE_COLOR\ndiffuseColor.rgb=mix(diffuseColor.rgb,vColor.rgb*.87,.16);\n#endif');};bakedOpaque.customProgramCacheKey=()=> 'AiStaticNativePaint';
const opaque=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.07,roughness:.86,emissive:'#41545b',emissiveIntensity:.24});paintLit(opaque,.43);
function setupSurface(){if(!opaque.map){opaque.map=craftMap=makeCraft();opaque.needsUpdate=true;bakedOpaque.map=craftMap;bakedOpaque.needsUpdate=true}}
// A single world-aligned albedo sheet anchors piers and precincts in a
// landscaped campus. Soft shade and worn route verges are painted, no shadows.
function terrainMaterial(base){
 if(!turfMap){
  const S=768,E=radius*1.20,c=canvas(S),q=c.getContext('2d'),r=rng(44193),X=x=>S*(x+E)/(2*E),Y=z=>S*(E-z)/(2*E),px=u=>u*S/(2*E);
  // Pale mineral on sage: retain the muted living palette, but give each
  // surface an unmistakable material and scale. Paths are one raster union
  // on the surveyed turf; no floating slabs or overlapping z-fighting.
  q.fillStyle='#a0b99b';q.fillRect(0,0,S,S);
  for(let k=0;k<36;k++){const x=r()*S,y=r()*S;wash(q,x,y,22+r()*74,['#7e9e8490','#c4cba2a1','#8eac9080'][k%3],'#a0b99b00');}
  for(const [x,z] of gardenTrees){wash(q,X(x),Y(z),px(.57),'#6e8c7270','#a0b99b00');}
  // Meadow detail is hand-brush-like, very fine and low contrast. Painting
  // pavement after it means no grass scribbles can encroach onto routes.
  for(let i=0;i<130;i++){const x=r()*S,y=r()*S;for(let j=0;j<8;j++){const xx=x+(r()-.5)*13,yy=y+(r()-.5)*10;line(q,[[xx,yy],[xx+(r()-.5)*3,yy-1-r()*3]],['#75997550','#c2ce9e70','#91b18e68'][i%3],.8);}}
  const lines=paths([]);
  function lane(ctx,p){
    // Rounded transitions are bounded .13u from the validated centerline.
    // Long straight segments remain true to their physical planner lanes.
    const P=p.map(([x,z])=>[X(x),Y(z)]);ctx.beginPath();ctx.moveTo(...P[0]);
    for(let i=1;i<P.length-1;i++){const A=P[i-1],B=P[i],C=P[i+1],L=Math.hypot(B[0]-A[0],B[1]-A[1])||1,R=Math.hypot(C[0]-B[0],C[1]-B[1])||1,t=Math.min(px(.13),L*.3,R*.3);ctx.lineTo(B[0]+(A[0]-B[0])*t/L,B[1]+(A[1]-B[1])*t/L);ctx.quadraticCurveTo(B[0],B[1],B[0]+(C[0]-B[0])*t/R,B[1]+(C[1]-B[1])*t/R);}
    ctx.lineTo(...P.at(-1));ctx.stroke();
  }
  const courts=stations.map((st,i)=>({st,rx:[.98,.95,.94,.96][i],rz:[.78,.91,.85,.95][i],tone:['#ced6cc','#e0dac7','#c8d6d1','#ded6c2'][i]}));
  const court=(ctx,x,z,rx,rz,tone,bleed=0)=>{ctx.beginPath();ctx.ellipse(X(x),Y(z),px(rx+bleed),px(rz+bleed),0,0,Math.PI*2);ctx.fillStyle=tone;ctx.fill();};
  function union(ctx,fill,width,bleed){
    ctx.strokeStyle=fill;ctx.lineWidth=px(width);ctx.lineCap='round';ctx.lineJoin='round';lines.forEach(p=>lane(ctx,p));
    for(const {st,rx,rz}of courts)court(ctx,...st.ring,rx,rz,fill,bleed);
    court(ctx,...perch,.94,.84,fill,bleed);
  }
  union(q,'#748f8e',1.42,.075); // narrow dark-cut stone shoulder
  const pav=canvas(S),v=pav.getContext('2d'),mask=canvas(S),m=mask.getContext('2d');
  v.fillStyle='#c3d1cb';v.fillRect(0,0,S,S);
  // Irregular staggered limestone flags, softly worn edges, not a repeated
  // chequerboard. Low-contrast joint lines remain crisp even at owl height.
  let y=0,row=0;const hues=['#bacbc3','#ccd8d1','#c3d1cc','#b5c8c9','#d2ddd2','#bbcfcd'];
  while(y<S){const h=px(.27+r()*.17);let x=-(row%2)*px(.36);
    while(x<S){const w=px(.44+r()*.35);v.fillStyle=hues[Math.floor(r()*hues.length)];v.fillRect(x+.36,y+.36,w-.72,h-.72);v.strokeStyle='#91a9a5';v.lineWidth=.64;v.beginPath();v.moveTo(x,y+h);v.lineTo(x+w,y+h);v.lineTo(x+w,y);v.stroke();if((Math.round(x+y)%5)===0){v.strokeStyle='#e2e7d640';v.lineWidth=.52;v.beginPath();v.moveTo(x+w*.26,y+h*.28);v.lineTo(x+w*.62,y+h*.45);v.lineTo(x+w*.83,y+h*.42);v.stroke();}x+=w;}y+=h;row++;}
  // The chosen threshold stones shift subtly with precinct palette. No
  // seams between court and path: color is blended on the same slab field.
  for(const {st,rx,rz,tone}of courts){const [x,z]=st.ring;v.globalAlpha=.62;court(v,x,z,rx,rz,tone);v.globalAlpha=1;}
  v.globalAlpha=.56;court(v,...perch,.94,.84,'#e4dcc5');v.globalAlpha=1;
  v.globalAlpha=.50;v.strokeStyle='#759e9d';v.lineWidth=px(.035);v.lineCap='round';v.lineJoin='round';lane(v,lines[0]);v.globalAlpha=1;
  union(m,'#fff',1.23,0);v.globalCompositeOperation='destination-in';v.drawImage(mask,0,0);q.drawImage(pav,0,0);
  // The low-profile physical chart inlay is batched with garden furniture
  // below. This court keeps its base stone visible between brass lines.
  // Three unmistakably different subtle engravings identify courts without
  // clutter: factory parallel index marks, archive open book, beacon rays,
  // canal ripple. They sit outside the .32u project ring, not under controls.
  for(const [i,{st}]of courts.entries()){const [x,z]=st.ring,cx=X(x),cy=Y(z),u=px(.1);q.strokeStyle=['#9b9c83','#b29f79','#8baaa5','#ae956b'][i];q.lineWidth=1.25;q.beginPath();
    if(i===0){for(let k=-1;k<=1;k++){q.moveTo(cx+k*2*u,cy+4*u);q.lineTo(cx+k*2*u,cy+5.8*u);}}
    if(i===1){q.moveTo(cx-2*u,cy+4*u);q.lineTo(cx,cy+5*u);q.lineTo(cx+2*u,cy+4*u);q.moveTo(cx,cy+5*u);q.lineTo(cx,cy+6*u);}
    if(i===2){for(let k=0;k<3;k++){q.moveTo(cx-2*u,cy+(4+k*.65)*u);q.quadraticCurveTo(cx,cy+(3.6+k*.65)*u,cx+2*u,cy+(4+k*.65)*u);}}
    if(i===3){for(let k=-1;k<=1;k++){q.moveTo(cx,cy+4*u);q.lineTo(cx+k*1.7*u,cy+5.6*u);}}q.stroke();}
  turfMap=texture(c);
 }
 base.traverse(o=>{if(!o.isMesh)return;
  // Native crossed cyan grass cards look like neon Xs at the approach.
  // The authored ground brushwork and grove replace them at lower overdraw.
  if(o.name==='OuterGrass'&&o.isInstancedMesh){o.count=0;o.name='ArchipelagoDetailOuterGrass';return;}
  if(o.userData.ground){const p=o.geometry.attributes.position,uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){uv[i*2]=.5+p.getX(i)/(radius*2.40);uv[i*2+1]=.5+p.getZ(i)/(radius*2.40);}o.geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2));o.material=new THREE.MeshStandardMaterial({map:turfMap,color:'#d5dfcf',emissive:'#a1b39c',emissiveMap:turfMap,emissiveIntensity:.44,vertexColors:!!o.geometry.attributes.color,roughness:.99});}
 });
}

const emission=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});
class Batch{
 constructor(name){this.group=new THREE.Group();this.group.name=name;this.solid=[];this.detail=[];this.light=[];}
 geom(src,c,x=0,y=0,z=0,rot=[0,0,0],scale=[1,1,1],kind='solid'){
   if(![x,y,z,...rot,...scale].every(Number.isFinite))throw Error('Invalid authored mesh transform: '+this.group.name);
   src.scale(...scale);if(!src.attributes.normal)src.computeVertexNormals();atlasUV(src,family(c,this.group.name));const geo=src.index?src.toNonIndexed():src;if(geo!==src)src.dispose();geo.rotateX(rot[0]);geo.rotateY(rot[1]);geo.rotateZ(rot[2]);geo.translate(x,y,z);
   for(const k of Object.keys(geo.attributes))if(!['position','normal','uv'].includes(k))geo.deleteAttribute(k);if(!geo.attributes.normal)geo.computeVertexNormals();
   const p=geo.attributes.position,n=geo.attributes.normal,col=new Float32Array(p.count*3),base=new THREE.Color(hex(c)),v=new THREE.Color();
   for(let i=0;i<p.count;i++){
     const ny=n.getY(i),grain=1+.018*Math.sin(p.getX(i)*3.5+p.getY(i)*2.7+p.getZ(i)*4.1);
     const f=kind==='light'?1:(.88+Math.max(ny,0)*.18-Math.max(-ny,0)*.12)*grain;v.copy(base).multiplyScalar(f).toArray(col,i*3);
   }
   geo.setAttribute('color',new THREE.BufferAttribute(col,3));this[kind].push(geo);return this;
 }
 b(w,h,d,c,x,y,z,kind='solid',rot=[0,0,0]){return this.geom(new THREE.BoxGeometry(w,h,d),c,x,y,z,rot,[1,1,1],kind)}
 cy(rt,rb,h,c,x,y,z,n=10,kind='solid',rot=[0,0,0]){return this.geom(new THREE.CylinderGeometry(rt,rb,h,n),c,x,y,z,rot,[1,1,1],kind)}
 ico(r,c,x,y,z,sc=[1,1,1],kind='solid',n=1,rot=[0,0,0]){return this.geom(new THREE.IcosahedronGeometry(r,n),c,x,y,z,rot,sc,kind)}
 sp(r,c,x,y,z,sc=[1,1,1],kind='solid',n=10,rot=[0,0,0]){return this.geom(new THREE.SphereGeometry(r,n,kind==='detail'?6:7),c,x,y,z,rot,sc,kind)}
 tor(r,t,c,x,y,z,rot=[0,0,0],kind='detail',segments=24){return this.geom(new THREE.TorusGeometry(r,t,kind==='solid'?5:4,segments),c,x,y,z,rot,[1,1,1],kind)}
 beam(a,b,w,c,kind='solid',round=false){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize()),g=round?new THREE.CylinderGeometry(w*.5,w*.5,d.length(),6):new THREE.BoxGeometry(w,d.length(),w);g.applyQuaternion(q);const p=A.add(B).multiplyScalar(.5);return this.geom(g,c,p.x,p.y,p.z,[0,0,0],[1,1,1],kind);}
 arch(cx,cy,rx,ry,z,depth,c,kind='solid',seg=8,thick=.16){ // arched masonry ring; outward faces curve, open interior stays legible.
   const sh=new THREE.Shape();for(let i=0;i<=seg;i++){const a=i*Math.PI/seg,x=cx+(rx+thick)*Math.cos(a),y=cy+(ry+thick)*Math.sin(a);if(!i)sh.moveTo(x,y);else sh.lineTo(x,y);}
   for(let i=seg;i>=0;i--){const a=i*Math.PI/seg;sh.lineTo(cx+rx*Math.cos(a),cy+ry*Math.sin(a));}sh.closePath();
   const g=new THREE.ExtrudeGeometry(sh,{depth,bevelEnabled:kind==='detail',bevelSegments:1,bevelSize:.018,bevelThickness:.018,steps:1,curveSegments:2});
   return this.geom(g,c,0,0,z,[0,0,0],[1,1,1],kind);
 }
 finish(colliders=[]){
   for(const [kind,mat] of [['solid',opaque],['detail',opaque],['light',emission]]){
     const arr=this[kind];if(!arr.length)continue;
     const geo=mergeGeometries(arr);arr.forEach(g=>g.dispose());geo.computeBoundingSphere();
     const m=new THREE.Mesh(geo,mat);m.name=kind==='solid'?this.group.name+'Silhouette':'AiSliceDetail'+this.group.name+kind;
     m.castShadow=false;m.receiveShadow=true;this.group.add(m);
   }
   this.group.userData.colliders=colliders;return this.group;
 }
}
function plinthShape(w,d,h,chamfer){
 const x=w/2,z=d/2,s=new THREE.Shape(),c=Math.min(chamfer,x*.3,z*.3);
 s.moveTo(-x+c,-z);s.lineTo(x-c,-z);s.lineTo(x,-z+c);s.lineTo(x,z-c);s.lineTo(x-c,z);s.lineTo(-x+c,z);s.lineTo(-x,z-c);s.lineTo(-x,-z+c);s.closePath();
 const geo=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,steps:1});geo.rotateX(-Math.PI/2);geo.translate(0,-h/2,0);return geo;
}
function keeperCraftBlock(w,h,d,bevel=.035){
 const P=[],I=[],ring=(x,z,y,c)=>[[-x+c,-z],[x-c,-z],[x,-z+c],[x,z-c],[x-c,z],[-x+c,z],[-x,z-c],[-x,-z+c]].map(([u,v])=>[u,y,v]);
 const e=Math.min(bevel,w*.13,d*.13,h*.19),h0=h*.5,x=w*.5,z=d*.5;
 // Grounded blocks need a worked upper bevel, not hidden lower bevel
 // geometry. Three real octagonal rings keep the same visible silhouette.
 for(const a of [ring(x,z,-h0,e),ring(x,z,h0-e,e),ring(x-e,z-e,h0,e*.65)])P.push(...a.flat());
 for(let j=0;j<2;j++)for(let i=0;i<8;i++){const n=(i+1)%8,a=j*8+i,b=j*8+n,c=(j+1)*8+n,d=(j+1)*8+i;I.push(a,d,c,a,c,b);}
 for(let i=1;i<7;i++){I.push(0,i,i+1);I.push(16,16+i+1,16+i);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g;
}
// Purpose-built closed arch-sector mesh. Low angular tessellation respects
// the real stone blocks; only prominent voussoirs have a visible bevel.
// Avoid the general extruder's numerous unseen inset/cap vertices.
function keeperArchSector(inner,outer,a,b,depth,bevel=.012){
 const N=Math.max(2,Math.ceil((b-a)*5)),P=[],I=[];
 const profile=(inset)=>{const aa=a+inset/(outer+inner),bb=b-inset/(outer+inner),Q=[];for(let i=0;i<=N;i++){const t=aa+(bb-aa)*i/N;Q.push([Math.cos(t)*(outer-inset),Math.sin(t)*(outer-inset)]);}for(let i=N;i>=0;i--){const t=aa+(bb-aa)*i/N;Q.push([Math.cos(t)*(inner+inset),Math.sin(t)*(inner+inset)]);}return Q;};
 const Q0=profile(0),M=Q0.length,E=Math.min(bevel,(outer-inner)*.23,depth*.18),layers=E>0?[[-depth*.5,E],[-depth*.5+E,0],[depth*.5-E,0],[depth*.5,E]]:[[-depth*.5,0],[depth*.5,0]];
 let area=0;for(let i=0;i<M;i++){const [x,y]=Q0[i],[u,v]=Q0[(i+1)%M];area+=x*v-y*u;}
 const ccw=area>0;
 for(const [z,e]of layers)for(const [x,y]of profile(e))P.push(x,y,z);
 for(let k=0;k<layers.length-1;k++)for(let i=0;i<M;i++){const n=(i+1)%M,a=k*M+i,b=k*M+n,c=(k+1)*M+n,d=(k+1)*M+i;if(ccw)I.push(a,b,c,a,c,d);else I.push(a,c,b,a,d,c);}
 const ends=profile(E),tri=THREE.ShapeUtils.triangulateShape(ends.map(q=>new THREE.Vector2(...q)),[]),back=(layers.length-1)*M;
 for(let [i,j,k] of tri){const a=ends[i],b=ends[j],c=ends[k],z=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(z<0)[j,k]=[k,j];I.push(i,k,j,back+i,back+j,back+k);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g;
}
function pedestal(b,w,d){
 b.geom(plinthShape(w,d,.09,.13),'ink',0,.045,0).geom(plinthShape(w-.08,d-.08,.09,.12),'stone',0,.135,0)
  .geom(plinthShape(w-.22,d-.22,.045,.12),'slate',0,.202,0);
 // Fine edge bead and front stair treads.
 b.b(w-.20,.035,.035,'brass',0,.225,d/2-.13,'detail');
 for(let i=0;i<3;i++)b.b(w*.55-i*.10,.035,.14,'limestone',0,.035+i*.052,d/2+.04-i*.09,'detail');
}
function postLamp(b,x,z,height=.64){
 b.cy(.055,.082,.075,'bronze',x,.04,z,6,'detail').cy(.028,.038,height-.13,'ink',x,(height-.13)/2+.08,z,6,'detail');
 b.b(.13,.12,.13,'warm',x,height,z,'light').cy(.025,.105,.09,'bronze',x,height+.09,z,5,'detail');
 for(const sx of [-1,1])for(const sz of [-1,1])b.b(.019,.15,.019,'bronze',x+sx*.067,height,z+sz*.067,'detail');
}
// FABRICATION LINE — a compact open-bay assembly hall. The input cassette
// at left becomes a joined module under the tooling head and leaves as a
// completed assembly at right. Static architecture; the live relay remains
// separate, real, and untouched. Each load path meets a continuous support.
function factory(){
 if(morphologyEnabled()||(ridgeFinish()&&spatialStudy()))return buildSignalShipwright({THREE,Batch,plinthShape,keeperCraftBlock,AI_SOLID_COLS});
 const b=new Batch('AiFactoryFoundry');pedestal(b,2.24,1.48);
 const X=.86,Z=.49,steel='#425d63',mill='#456b70',oxid='#7e7463',rib='#829392',copper='#c29a65',edge='#d5c3a0';
 // I-section columns on anchored concrete saddles, thin flanges around a
 // darker web; a wider rear/side brace directs forces into all four feet.
 for(const x of [-X,X])for(const z of [-Z,Z]){
   b.b(.255,.10,.27,'stone',x,.267,z).b(.218,.047,.225,'ink',x,.34,z)
    .b(.098,1.65,.16,steel,x,1.185,z)
    .b(.185,1.65,.033,'ink',x,1.185,z-.068)
    .b(.185,1.65,.033,mill,x,1.185,z+.068)
    .b(.212,.10,.215,'bronze',x,2.03,z);
   for(const dz of [-.083,.083])b.cy(.025,.025,.023,'brass',x,.374,z+dz,6,'detail');
   b.b(.137,.08,.019,rib,x,1.79,z+.087,'detail');
 }
 // Twin continuous rails carry a traversing bridge, each held by a portal
 // girder and load-bearing brackets. No disconnected decorative rail.
 for(const z of [-Z,Z]){
   b.b(2.06,.175,.18,steel,0,2.13,z)
    .b(2.16,.045,.235,'ink',0,2.24,z)
    .b(2.14,.04,.082,'brass',0,2.286,z)
    .b(2.02,.033,.212,oxid,0,2.032,z,'detail');
   for(const x of [-X,X]){
     b.beam([x,1.72,z],[x-Math.sign(x)*.32,2.032,z],.072,mill);
     b.b(.095,.10,.03,copper,x,2.12,z+.10,'detail');
   }
 }
 // Two independent side-braces tie front/back portal legs. Low profile
 // crossmember is outside the open bay: the station reads as a hall,
 // not a picture frame.
 for(const x of [-X,X]){
   b.b(.15,.16,1.13,steel,x,2.08,0)
    .beam([x,1.15,-Z],[x,1.83,Z],.058,mill)
    .b(.12,.07,.98,'ink',x,.48,0);
 }
 b.beam([-X,1.23,-Z],[X,1.88,-Z],.07,steel,'detail');
 // Crane bridge at center; its paired end trucks sit on the rails. A
 // copper worm drive and two rollers on each truck communicate motion.
 b.b(.21,.14,1.14,'ink',.07,2.208,0)
  .b(.30,.045,1.15,'bronze',.07,2.305,0)
  .b(.31,.14,.23,mill,.07,2.235,-Z)
  .b(.31,.14,.23,mill,.07,2.235,Z);
 for(const z of [-Z,Z])for(const x of [-.035,.175])
   b.cy(.05,.05,.028,'brass',x,2.19,z+.119,10,'detail',[Math.PI/2,0,0]);
 // Tool saddle, enclosed motor, guide shafts and powered two-jaw clamp.
 b.b(.43,.14,.36,'ink',.07,2.03,.02)
  .b(.32,.055,.29,'brass',.07,1.94,.02)
  .cy(.15,.15,.24,mill,.07,1.78,.02,10)
  .cy(.16,.16,.034,'bronze',.07,1.65,.02,10,'detail')
  .cy(.057,.057,.27,rib,.07,1.50,.02,10)
  .b(.38,.13,.27,'ink',.07,1.31,.02)
  .b(.32,.035,.20,copper,.07,1.229,.02,'detail');
 for(const x of [-.085,.225]){
   b.cy(.023,.023,.40,rib,x,1.74,.02,8,'detail');
   // Engaging slide and heel: two short jointed jaws touch the assembly's tabs.
   const d=Math.sign(x-.07);
   b.b(.069,.18,.13,mill,x+d*.019,1.15,.02)
    .beam([x+d*.019,1.08,.02],[x-d*.013,1.025,.02],.074,'bronze','detail');
 }
 b.beam([.22,1.90,-.045],[.38,1.81,-.22],.045,'ink','detail',true)
  .beam([.38,1.81,-.22],[.38,2.09,-.43],.045,'ink','detail',true);
 // Raised bed — a deliberate three-step production line rather than
 // unrelated stacked server props. Chamfered side apron & machinery feet.
 for(const x of [-.63,0,.63]){
   b.b(.50,.37,.43,steel,x,.445,.045)
    .b(.52,.055,.46,'ink',x,.262,.045)
    .b(.55,.09,.47,'bronze',x,.68,.045);
 }
 b.b(1.84,.08,.42,'ink',0,.752,.045)
  .b(1.86,.05,.055,'brass',0,.778,.265,'detail')
  .b(1.86,.05,.055,rib,0,.778,-.175,'detail');
 for(const x of [-.84,-.73,-.62,-.51,-.40,.42,.53,.64,.75,.86])
   b.cy(.041,.041,.365,rib,x,.795,.045,8,'detail',[Math.PI/2,0,0]);
 // Input: stock magazine, two unfinished pale plates held between guide
 // cheeks. Central workpiece: visible fixture and contact points.
 b.b(.34,.055,.27,'limestone',-.65,.854,.045)
  .b(.29,.040,.23,edge,-.65,.908,.045,'detail')
  .b(.055,.18,.31,'bronze',-.846,.86,.045)
  .b(.055,.18,.31,'bronze',-.454,.86,.045);
 b.b(.48,.095,.39,steel,.07,.848,.045)
  .b(.35,.095,.28,'ivory',.07,.943,.045)
  .b(.28,.050,.27,'bronze',.07,1.014,.045)
  .b(.16,.024,.12,'aqua',.07,1.048,.10,'light');
 for(const x of [-.12,.26])b.b(.045,.14,.16,copper,x,.94,.045,'detail');
 // Completed module: distinct ceramic shell and signal stripe. It sits
 // on the outfeed rollers instead of floating independently.
 b.b(.29,.13,.27,'teal',.65,.902,.045)
  .b(.30,.038,.29,'bronze',.65,.986,.045)
  .b(.19,.043,.15,'ivory',.65,1.026,.045,'detail')
  .b(.21,.025,.025,'aqua',.65,.967,.183,'light');
 // Rear electricity and inspection cabinet: one coherent anchored machine
 // service core. Visible conduit rises to rail's fixed power feed.
 b.b(.43,.82,.23,steel,-.61,.69,-.405)
  .b(.38,.045,.25,'bronze',-.61,1.12,-.405)
  .b(.35,.59,.025,'ink',-.61,.70,-.275,'detail');
 for(let i=0;i<4;i++){
    b.b(.29,.075,.019,mill,-.61,.46+i*.13,-.257,'detail');
    b.b(.045,.016,.025,i<3?'aqua':'warm',-.505,.468+i*.13,-.239,'light');
 }
 b.b(.021,.085,.03,'brass',-.72,.87,-.237,'detail');
 b.beam([-.64,1.14,-.405],[-.64,1.84,-.405],.045,'ink','detail',true)
  .beam([-.64,1.84,-.405],[-.82,2.03,-Z],.045,'ink','detail',true);
 // Controller console right rear: a real console pedestal with a sloped
 // instrument top, and restraint rail below, visible through the open bay.
 b.b(.26,.47,.27,steel,.70,.47,-.39)
  .b(.36,.13,.32,'ink',.70,.79,-.39,'solid',[-.20,0,0])
  .b(.23,.023,.16,'glass',.70,.865,-.393,'detail',[-.20,0,0])
  .b(.15,.025,.032,'aqua',.70,.878,-.356,'light',[-.20,0,0]);
 // Small purposeful base-level lamp indicators and engraved chevrons;
 // painted emission only; no scene lighting.
 for(const x of [-.86,.86]){
   b.b(.09,.10,.095,'ink',x,1.405,.581,'detail')
    .b(.068,.058,.025,'warm',x,1.405,.637,'light');
 }
 for(const x of [-.62,0,.62])for(const j of [-1,1])
   b.b(.084,.018,.033,edge,x+j*.030,.802,.281,'detail',[0,0,j*.60]);
 // Keeper's foundry: the retained mechanical gantry is now an occupied
 // masonry workshop, not a freestanding steel toy. All additions fit inside
 // the exact original solid foundation footprint (ring stays clear).
 if(new URLSearchParams(location.search).get('keeperDirection')!=='legacy'){
  const stone=['#9e9078','#b3a184','#a99a81','#8e826e'];
  for(const side of [-1,1]){
   for(const zz of [-.49,.49]){
    b.geom(keeperCraftBlock(.35,.15,.34,.025),stone[1],side*.86,.305,zz);
    b.geom(keeperCraftBlock(.29,.29,.29,.022),stone[2],side*.86,.48,zz);
   }
   b.geom(keeperCraftBlock(.19,.62,.48,.020),stone[0],side*1.0,.56,-.34);
   b.geom(keeperCraftBlock(.22,.08,.51,.023),stone[1],side*1.0,.91,-.34);
   b.beam([side*1.02,.44,-.55],[side*1.02,.92,-.55],.043,'bronze','detail',true);
  }
  // One continuous masonry support behind the actual gantry. The front
  // remains open, and material logic is the same as the gate/working room.
  b.geom(keeperCraftBlock(1.98,.24,.18,.018),stone[2],0,.37,-.65);
  b.geom(keeperCraftBlock(1.98,.075,.20,.022),stone[1],0,.515,-.65);
  for(const x of [-.69,.68])b.geom(keeperCraftBlock(.26,.55,.19,.018),stone[0],x,.80,-.65);
  b.geom(keeperCraftBlock(1.65,.08,.26,.018),'#789081',0,1.16,-.63);
  // Authored tool tray: distinct metal spool, clamped pale stock and
  // assembled dark ceramic cover, each seated in its own recess.
  b.geom(keeperCraftBlock(.48,.09,.24,.018),'#7d6d56',-.66,.31,.62);
  b.b(.12,.065,.15,'bronze',-.80,.39,.62);b.cy(.061,.061,.10,'brass',-.80,.49,.62,8,'detail',[Math.PI/2,0,0]);
  b.b(.14,.055,.12,'ivory',-.66,.39,.62);b.b(.11,.065,.14,'teal',-.51,.40,.62);
 }
 // The new courtyard's actual main fabrication building, not another
 // detached roof: a fitted rear slate monitor canopy is integrated into
 // the real I-section gantry. Its front crane/production aperture is
 // entirely open and footprint/collider unchanged.
 if(ridgeFinish()){
  const roof='#456e73',wood='#807059',ridge='#ac8b55';
  for(const x of [-.88,.88]){
   b.beam([x,2.28,-.49],[x,2.37,-.49],.12,'ink');
   b.beam([x,2.37,-.75],[x,2.57,-.36],.095,wood);
   b.beam([x,2.57,-.36],[x,2.37,.02],.095,wood);
   b.beam([x,2.37,-.75],[x,2.37,.02],.09,wood);
  }
  b.b(2.15,.055,.46,roof,0,2.47,-.57,'solid',[-.40,0,0]);
  b.b(2.15,.055,.46,roof,0,2.47,-.16,'solid',[.40,0,0]);
  b.b(2.19,.06,.065,ridge,0,2.575,-.365);
  b.b(2.18,.07,.065,wood,0,2.365,-.796);
  b.b(2.18,.07,.065,wood,0,2.365,.066);
  for(const x of [-.96,-.51,-.06,.39,.84]){b.beam([x,2.385,-.795],[x,2.575,-.365],.024,ridge,'detail');b.beam([x,2.575,-.365],[x,2.385,.065],.024,ridge,'detail');}
 }
 return b.finish(AI_SOLID_COLS.factory);
}
// ARC-06 Lantern Scriptorium: authored sculpt with high-to-low pigment and
// ambient-occlusion bake. Runtime mesh shares the station's exact footprint,
// ring, and collider contract; original procedural archive remains fallback.
let archiveArt=null;
if (!/[?&]nomodels\b/.test(location.search)) {
 try {
  const glb=await gltfLoader().loadAsync(new URL('./models/learning-archive.glb',import.meta.url).href);
  const solid=glb.scene.getObjectByName('LearningArchiveOpaque');
  if(!solid?.isMesh||!solid.material?.map)throw new Error('Missing archive mesh or baked atlas');
  solid.material.side=THREE.FrontSide;solid.material.metalness=0;solid.material.roughness=.88;
  // Pigment-preserving twilight fill, not a scene light or extra texture lookup.
  solid.material.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * .48;');};
  solid.material.customProgramCacheKey=()=> 'learningArchivePaintedFill';
  solid.castShadow=false;solid.receiveShadow=true;solid.userData.noCollide=true;
  solid.name='AiSliceLearningArchiveArt';archiveArt=solid;
 } catch(e) { console.warn('Learning Archive unavailable; preserving original landmark',e); }
}
// THE ARCHIVE: asymmetric ridged hall, layered shingle edge, carved pilasters,
// book stacks visible behind the open front. Two roof sections give a strong
// silhouette and unmistakable "library", not another science instrument.
function library(phone=false){
 if(archiveArt){const g=new THREE.Group();g.name='AiLearningArchive';g.userData.colliders=AI_SOLID_COLS.library;g.add(phone?keeperAssetLod(archiveArt,{name:'AiVillageFarArchive',cell:.105,omit:.11,distance:13.0}):archiveArt.clone());return g;}
 const b=new Batch('AiLearningArchive');pedestal(b,2.10,1.65);
 for(const x of [-.79,.79]){
  b.b(.26,.95,.24,'stone',x,.70,.52).b(.30,.10,.28,'bronze',x,1.22,.52)
   .b(.19,.88,.20,'slate',x,.70,-.55);
 }
 b.b(1.72,1.08,.11,'ink',0,.78,-.68);
 b.b(.17,1.04,1.18,'slate',-.85,.77,-.02).b(.17,.75,1.18,'slate',.85,.64,-.02);
 // Roof elevation is derived from a single positive rake, never from
 // independently offset triangles: ridge y=2.035, eaves y=1.375. Two
 // continuous hipped gable sheets, real soffit and supported rear pediment.
 const ridge=2.035,eave=1.375,run=1.20,rake=Math.atan2(ridge-eave,run),slope=Math.hypot(run,ridge-eave),roofY=(ridge+eave)/2;
 for(const side of [-1,1]){
   const rot=[0,0,-side*rake];
   b.b(slope,.090,1.94,'teal',side*run/2,roofY,-.02,'solid',rot);
   // Continuous standing seams sit on actual top normal of roof and align
   // with the edge, rather than repeating dozens of intersecting boxes.
   for(let k=0;k<7;k++){
     const z=-.84+k*.275,dx=side*Math.sin(rake)*.051,dy=Math.cos(rake)*.051;
     b.b(slope-.06,.023,.019,k%3?'#718f8b':'#a0aa92',side*run/2+dx,roofY+dy,z,'detail',rot);
   }
   // Brass fascia at front/back edge, timber eave soffit beneath both sheets.
   for(const z of [-.99,.95]){
      b.b(slope+.025,.075,.055,'bronze',side*run/2,roofY,z,'detail',rot);
      b.b(slope+.02,.018,.058,'brass',side*run/2,roofY+.043,z+.003,'detail',rot);
   }
   b.b(.12,.105,1.95,'ink',side*(run-.055),eave-.019,-.02,'solid');
   b.b(.16,.026,1.98,'brass',side*(run-.055),eave+.043,-.02,'detail');
 }
 // The far pediment is closed and correctly rooted into the wall. The front
 // remains open under a high arched opening, framed by two bracing struts.
 const rear=new THREE.Shape();rear.moveTo(-1.06,1.315);rear.lineTo(1.06,1.315);rear.lineTo(0,1.95);rear.closePath();
 b.geom(new THREE.ExtrudeGeometry(rear,{depth:.12,bevelEnabled:false,steps:1}),'slate',0,0,-.77);
 b.b(2.08,.09,.18,'ink',0,1.34,-.73);
 // A real front pediment follows the arched aperture; the dark void between
 // fanlight and roof is clad, while the book hall stays open below.
 const front=new THREE.Shape(),base=1.315,theta=Math.asin((base-1.25)/.47);
 front.moveTo(-1.06,base);front.lineTo(0,1.95);front.lineTo(1.06,base);
 for(let i=0;i<=16;i++){const a=theta+(Math.PI-2*theta)*i/16;front.lineTo(.66*Math.cos(a),1.25+.47*Math.sin(a));}
 front.closePath();
 b.geom(new THREE.ExtrudeGeometry(front,{depth:.10,bevelEnabled:false,steps:1}),'#7d9691',0,0,.46);
 // Set back side closures and narrow cornices under eaves, not extra roofs.
 for(const side of [-1,1]){
   b.b(.16,.30,1.39,'#718783',side*.86,1.27,-.08,'solid');
   b.b(.19,.06,1.51,'bronze',side*.86,1.43,-.08,'detail');
   b.b(.095,.055,1.52,'limestone',side*.978,1.37,-.08,'detail');
 }
 b.b(1.64,.66,.11,'#617e7f',0,.98,-.746,'solid');

 b.beam([-1.03,1.37,.71],[0,1.95,.71],.055,'bronze','solid');
 b.beam([1.03,1.37,.71],[0,1.95,.71],.055,'bronze','solid');
 b.b(.15,.09,2.02,'bronze',0,ridge+.015,-.02).b(.10,.036,2.03,'brass',0,ridge+.08,-.02,'detail');
 // Aperture over the front opens around a fanlight, no one-note box buildings.
 b.arch(0,1.25,.66,.47,.57,.10,'limestone','solid',10,.12);
 b.arch(0,1.25,.61,.42,.67,.04,'brass','detail',11,.035);
 b.ico(.15,'cyan',0,1.61,.57,[1,.65,.33],'light',0);
 for(const side of [-1,1]){
  b.b(.68,.73,.22,'stone',side*.43,.63,-.46);
  for(let row=0;row<3;row++){
    const Y=.36+row*.23;
    b.b(.62,.052,.29,'bronze',side*.43,Y,-.31,'detail');
    for(let i=0;i<5;i++){
      const ht=.11+((i+row)%3)*.036;
      b.b(.095,ht,.20,['maroon','teal','ivory','lavender','gold'][((i+row*2)%5)],side*.43-.25+i*.124,Y+.045+ht/2,-.28,'detail');
    }
  }
 }
 b.b(.51,.14,.43,'bronze',0,.43,.20).b(.43,.06,.36,'ivory',0,.53,.20);
 // A bronze open book, page relief: recognizable from the landing lane.
 for(const s of [-1,1]){
   b.b(.33,.035,.30,'ivory',s*.17,.59,.20,'detail',[0,0,s*.18]);
   for(let i=0;i<4;i++)b.b(.22,.01,.012,'bronze',s*.17,.627,.08+i*.065,'detail',[0,0,s*.18]);
 }
 for(const side of [-1,1]){
   b.b(.20,.09,.28,'bronze',side*.79,.25,.52,'detail');
   b.b(.18,.05,.25,'brass',side*.79,.32,.52,'detail');
   for(let j=0;j<5;j++)b.b(.12,.042,.033,'limestone',side*.79,.48+j*.133,.661,'detail');
   b.ico(.075,'brass',side*.79,1.28,.53,[1,1,1],'detail',1);
 }
 for(let j=0;j<7;j++){const a=(j+.45)*Math.PI/7;b.b(.08,.055,.035,'limestone',Math.cos(a)*.69,1.25+Math.sin(a)*.50,.69,'detail',[0,0,a]);}
 postLamp(b,-.91,.49,.62);postLamp(b,.91,.49,.62);
 return b.finish(AI_SOLID_COLS.library);
}
// Original concept-first Knowledge Beacon: actual high-source sculpt,
// purpose-built game topology, one painted atlas and one vertex-colored
// prism group. Preserve the old station as a load-failure fallback.
let beaconArt=null;
if (!/[?&]nomodels\b/.test(location.search)) {
 try {
  const ember=signalEmberstoneArt();
  let glb;
  if(ember){try{glb=await gltfLoader().loadAsync(new URL('./models/emberstone-beacon.glb',import.meta.url).href);}catch(e){console.warn('Emberstone unavailable; using original Knowledge Beacon',e);}}
  if(!glb)glb=await gltfLoader().loadAsync(new URL('./models/knowledge-beacon.glb',import.meta.url).href);
  const solid=glb.scene.getObjectByName('BeaconOpaque'),lens=glb.scene.getObjectByName('BeaconGlow');
  if(!solid?.isMesh||!lens?.isMesh||!lens.geometry.attributes.color)throw new Error('Missing beacon meshes');
  solid.material.side=THREE.FrontSide;solid.material.metalness=0;solid.material.roughness=.87;if(ember&&solid.material.map)solid.material.map.anisotropy=2;
  solid.material.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * .38;');};
  solid.material.customProgramCacheKey=()=> 'knowledgeBeaconPaintedFill';
  solid.castShadow=false;solid.receiveShadow=true;solid.userData.noCollide=true;
  solid.name='AiSliceKnowledgeBeaconArt';
  const ge=lens.geometry.index?lens.geometry.toNonIndexed():lens.geometry.clone();
  for(const k of Object.keys(ge.attributes))if(!['position','normal','uv','color'].includes(k))ge.deleteAttribute(k);
  const prism=new THREE.Mesh(ge,emission);prism.name='AiSliceDetailBeaconlight';prism.userData.noCollide=true;prism.castShadow=false;
  beaconArt={solid,prism};
 } catch(e) { console.warn('Knowledge Beacon unavailable; preserving original landmark',e); }
}
// LIGHTHOUSE: tapered segmented stone tower with luminous prismatic gallery,
// elegant copper collar and fins. Unlike the data-city spires, an unmistakable
// cream lighthouse with open lantern and reading desk at a broad overlook.
function light(phone=false){
 if(keeperBeaconArt())return buildKeeperBeacon();
 if(beaconArt){const g=new THREE.Group();g.name='AiKnowledgeBeacon';g.userData.colliders=AI_SOLID_COLS.lighthouse;if(signalEmberstoneArt())g.userData.beaconOpticLocal=[0,2.98,-.25];
  // At the intentional high-ridge sightline retain authored textured Beacon
  // while its projected mobile silhouette is about one fifth of the screen.
  // Capped screen-space estimate; distant off-island use retains far proxy.
  const inspect=phone&&signalRidgewatchArt()&&new URLSearchParams(location.search).get('beaconDetail')==='on',a=Math.max(.2,innerWidth/Math.max(1,innerHeight)),fov=Math.min(60,Math.max(40,2*Math.atan(Math.tan(Math.PI/12)/a)*180/Math.PI));
  const projected=3.802*1.23/(2*Math.tan(fov*Math.PI/360)*.21),distance=inspect?THREE.MathUtils.clamp(projected,14,21):14;
  g.add(phone?keeperAssetLod(beaconArt.solid,{name:'AiVillageFarBeacon',cell:.105,omit:.11,distance}):beaconArt.solid.clone(),beaconArt.prism.clone());return g;}
 const b=new Batch('AiKnowledgeBeacon');pedestal(b,1.96,1.67);
 b.cy(.60,.66,.22,'stone',0,.335,-.25,12).cy(.49,.55,.10,'bronze',0,.49,-.25,12);
 b.cy(.29,.47,1.92,'ivory',0,1.50,-.25,12);
 b.cy(.35,.39,.23,'maroon',0,1.44,-.25,12);
 b.cy(.37,.29,.11,'stone',0,2.50,-.25,12).cy(.48,.42,.085,'bronze',0,2.60,-.25,12);
 b.cy(.40,.47,.07,'slate',0,2.68,-.25,12);
 b.cy(.22,.22,.47,'#ceaf78',0,2.97,-.25,8,'solid').cy(.23,.23,.38,'warm',0,2.98,-.25,8,'light');
 // Four structural uprights silhouette the lens, secondary glazing mullions.
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3,X=Math.sin(a)*.34,Z=Math.cos(a)*.34-.25;
  b.b(.071,.55,.071,'bronze',X,2.96,Z);
  b.b(.035,.52,.035,'brass',Math.sin(a+.45)*.302,2.96,Math.cos(a+.45)*.302-.25,'detail');
 }
 b.cy(.48,.43,.085,'bronze',0,3.27,-.25,12).cy(.07,.49,.32,'teal',0,3.47,-.25,12);
 b.cy(.06,.08,.08,'brass',0,3.66,-.25,8).ico(.07,'brass',0,3.75,-.25,[1,1,1],'detail',0);
 // Decorative crown trim and fine relief bands make the tower read at close range.
 for(const [r,y] of [[.41,1.31],[.37,1.55],[.31,2.25],[.42,2.65],[.43,3.24]]) b.tor(r,.025,'brass',0,y,-.25,[Math.PI/2,0,0],'detail',24);
 for(let i=0;i<6;i++){
   const a=i*Math.PI/3, x=Math.sin(a), z=Math.cos(a);
   b.beam([x*.40,.53,z*.40-.25],[x*.30,2.45,z*.30-.25],.035,'limestone','detail');
   b.b(.075,.27,.022,'ink',x*.39,.9,z*.39-.25,'detail',[0,a,0]);
   b.b(.045,.16,.025,'warm',x*.402,.94,z*.402-.25,'light',[0,a,0]);
 }
 // A slender desk with a local-search citation plate, in front of the beacon.
 b.b(.70,.10,.44,'bronze',0,.77,.55).b(.56,.53,.34,'slate',0,.47,.55)
  .b(.58,.35,.10,'ink',0,1.01,.55,'detail',[-.30,0,0])
  .b(.48,.215,.022,'glass',0,1.02,.62,'detail',[-.30,0,0]);
 for(let i=0;i<3;i++) b.b(.29-i*.055,.019,.028,i%2?'warm':'aqua',-.06,1.035-i*.046,.635+i*.015,'light',[-.30,0,0]);
 postLamp(b,-.79,.48,.68);postLamp(b,.79,.48,.68);
 return b.finish(AI_SOLID_COLS.lighthouse);
}
// Open observatory. Four slender piers frame the old working demonstrator
// without touching its live station refs, couriers, or collider. The brass
// oculus is a skyline landmark and the visitor can still look through it.
function observatory(){
 const b=new Batch('AiObservatory');const cols=[];
 for(let i=0;i<2;i++){
   const a=i*Math.PI,X=Math.cos(a)*1.94,Z=Math.sin(a)*1.94;
   const pts=[[X,.12,Z],[X,1.08,Z],[X*.96,1.91,Z*.96],[X*.82,2.58,Z*.82],[X*.70,3.04,Z*.70]];
   b.cy(.14,.21,.13,'stone',X,.075,Z,6).cy(.12,.15,.16,'bronze',X,.21,Z,6);
   for(let j=1;j<pts.length;j++)b.beam(pts[j-1],pts[j],.13,'ink','solid',false);
   const c=new THREE.CatmullRomCurve3(pts.map(([x,y,z])=>new THREE.Vector3(x,y+.015,z)));
   b.geom(new THREE.TubeGeometry(c,14,.027,6,false),'brass',0,0,0,[0,0,0],[1,1,1],'detail');
   b.cy(.105,.14,.10,'brass',X,1.13,Z,8,'detail').ico(.10,'warm',X,1.23,Z,[1,1,1],'light',0);
   cols.push([X,Z,.22]);
 }
 b.tor(1.35,.058,'bronze',0,3.04,0,[Math.PI/2,0,0],'solid',16);
 b.tor(1.35,.018,'brass',0,3.10,0,[Math.PI/2,0,0],'detail',36);
 // Segmented inlay on the inner oculus; a tiny pendulum jewel rather than a
 // covering dome, framing the original Signal Loom beneath.
 for(let i=0;i<16;i++){const a=i*Math.PI/8,x=Math.sin(a),z=Math.cos(a);b.b(.028,.035,.16,'warm',x*1.36,3.12,z*1.36,'light',[0,a,0]);}
 b.tor(1.03,.024,'brass',0,3.07,0,[Math.PI/2,0,0],'detail',24);
 for(let i=0;i<4;i++){const a=i*Math.PI/2;b.beam([Math.cos(a)*1.02,3.07,Math.sin(a)*1.02],[Math.cos(a)*1.35,3.07,Math.sin(a)*1.35],.045,'brass','detail');}
 return b.finish(cols);
}
// Garden courts: low planter islands and sculpted cypress spires from the
// same mineral palette. Deliberately grouped into negative spaces, never
// filling a route or hiding a station face.
function gardens(){
 const b=new Batch('AiResearchGardens'),cols=[];
 // Small cultivated groves frame the two discovery crossroads and bridge,
 // leaving broad natural meadow pockets. Mixed foliage, not an evenly spaced ring.
 const plants=gardenTrees;
 for(const [i,[x,z]] of plants.entries()){
   const s=i%3===1?1.14:.9,h=(i===0||i===2||i===4||i===6)?1.72:1.12;
   b.cy(.30*s,.34*s,.08,'ink',x,.04,z,7,'detail').cy(.28*s,.31*s,.10,'stone',x,.13,z,7,'detail').cy(.25*s,.25*s,.025,'reed',x,.19,z,7,'detail');
   b.cy(.036,.054,.47*s*h,'#7f6e5b',x,.19+.235*s*h,z,6,'detail');
   b.ico(.35*s,i%3?'#527e66':'#759d72',x,.19+.54*s*h,z,[.98,1.09*h,.99],'detail',1);
   b.ico(.27*s,i%3?'#8ba881':'#a6b583',x-.11*s,.19+.78*s*h,z+.035,[.86,1.10*h,.90],'detail',i%3?1:0);
   b.ico(.20*s,'#638c76',x+.14*s,.19+.72*s*h,z-.06,[.91,1.06,.87],'detail',0);
   b.cy(.25*s,.27*s,.023,'brass',x,.18,z,7,'detail');cols.push([x,z,.34*s]);
 }
 // A reading court and low granite rain-bed off the southern promenade.
 // No colliders across the stone path. The beds are flat, not miniature walls.
 for(const [x,z,R] of gardenBeds){
   b.cy(R,R*.94,.047,'#8d9e90',x,.025,z,8,'detail').cy(R*.85,R*.85,.032,'#75634a',x,.053,z,8,'detail');
   for(let j=0;j<5;j++){const a=j*2.4,R0=R*.55,xx=x+Math.cos(a)*R0,zz=z+Math.sin(a)*R0;
     b.ico(.14,j%2?'#538662':'#729b67',xx,.115,zz,[.9,1.36,.84],'detail',0);
     if(j%2===0)b.ico(.057,'#e4c078',xx,.246,zz,[.90,.80,.90],'detail',0);
   }
   cols.push([x,z,R]);
 }
 // Seat pockets at the arrival and two southern research arms, rather
 // than behind a planter or alone at the distant empty rim. Backless
 // seats face both ways; align their long axes to the adjacent walk.
 for(const [x,z,yaw] of benches){
   // Warm timber bench slats set on tapered dark mineral end supports.
   b.b(.86,.07,.30,'#896741',x,.365,z,'detail',[0,yaw,0]);
   for(const n of [-1,0,1]){const dz=n*.104;b.b(.88,.032,.092,n===0?'#b69b68':'#a67e4c',x+Math.sin(yaw)*dz,.416,z+Math.cos(yaw)*dz,'detail',[0,yaw,0]);}
   for(const s of [-1,1]){const dx=Math.cos(yaw)*s*.31,dz=-Math.sin(yaw)*s*.31;b.b(.095,.29,.25,'ink',x+dx,.185,z+dz,'detail',[0,yaw,0]);b.b(.14,.035,.31,'brass',x+dx,.329,z+dz,'detail',[0,yaw,0]);}
   cols.push([x-Math.cos(yaw)*.22,z+Math.sin(yaw)*.22,.27],[x+Math.cos(yaw)*.22,z-Math.sin(yaw)*.22,.27]);
 }
 // The arrival bench frames the right foreground, looking into the court.
 // A short brass lamp marks this quiet seat bay, not the walking surface.
 postLamp(b,arrivalLamp[0],arrivalLamp[1],.52);cols.push([...arrivalLamp,.12]);
 // Restore a small, low, open sky-chart. Its vertices lie beyond the
 // landing circle and inside the mineral court; no collision or new light.
 const [ox,oz]=perch,chart=[[-.59,-.26],[-.28,-.61],[.31,-.57],[.61,-.05],[.32,.53],[-.47,.38]];
 for(let i=0;i<chart.length;i++){const a=chart[i],d=chart[(i+1)%chart.length];
   b.beam([ox+a[0],.041,oz+a[1]],[ox+d[0],.041,oz+d[1]],.016,'brass','detail');
   b.ico(.029,i%2?'aqua':'warm',ox+a[0],.057,oz+a[1],[1,.45,1],'light',0);
 }
 // Sparse small indicator segments repeat the chart's material language
 // at the promenade junctions. All geometry shares the existing batches.
 for(const [x,z,yaw] of [[-3.25,-2.40,0],[-3.25,2.40,0],[3.32,-2.20,0],[3.32,2.20,0],[.90,3.58,Math.PI/2],[-.10,-3.40,Math.PI/2]]){
   b.b(.067,.009,.15,'brass',x,.036,z,'detail',[0,yaw,0]);
   b.b(.023,.008,.09,'aqua',x,.045,z,'light',[0,yaw,0]);
 }
 return b.finish(cols);
}
// Wide meandering main spine, narrower branch walks; a fan-shaped arrival
// court and rectangular observatory reading terrace replace the repeated halo.
function bridgeGate(_angles){
 const b=new Batch('AiBridgeWelcome');const cols=[];
 // Small lanterns stand in deliberately separate planting pockets,
 // outside the actual dock landing circle and approach.
 for(const [x,z] of dockLamps){
     b.cy(.13,.20,.10,'stone',x,.065,z,6,'detail').cy(.09,.13,.82,'slate',x,.50,z,7,'detail');
     b.cy(.135,.11,.07,'brass',x,.94,z,8,'detail');
     b.ico(.11,'warm',x,1.06,z,[.75,1.15,.75],'light',1);
     cols.push([x,z,.20]);
 }
 return b.finish(cols);
}
function signs(legacy,anchorY=()=>0){
 // One shared plaque atlas + geometry, no separate material draw per precinct.
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;const q=canvas.getContext('2d');
 q.fillStyle='#26343e';q.fillRect(0,0,512,512);
 for(let i=0;i<stations.length;i++){const s=stations[i],y=i*128;
  q.fillStyle='#26343e';q.fillRect(0,y,512,128);q.strokeStyle='#bc9a62';q.lineWidth=4;q.strokeRect(8,y+8,496,112);
  q.fillStyle='#f0dfb6';q.font='700 39px Georgia,serif';q.textAlign='center';q.fillText(s.title,256,y+52);
  q.fillStyle='#a9d8d8';q.font='600 22px sans-serif';q.fillText(s.sub,256,y+92);
 }
 const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=2;
 const geos=[];
 for(let i=0;i<stations.length;i++){
  const s=stations[i];if(s.id==='quack-query')continue;const yaw=Math.atan2(s.ring[0]-s.pos[0],s.ring[1]-s.pos[1]),dx=Math.sin(yaw),dz=Math.cos(yaw);
  const archiveRecess=s.id==='learning-labs'&&!!archiveArt,recessed=(s.id==='lighthouse'&&!!beaconArt)||archiveRecess;
  const newBeacon=s.id==='lighthouse'&&keeperBeaconArt();const geo=new THREE.PlaneGeometry((recessed?1.20:1.26)*s.scale,(newBeacon?.18:recessed?.265:.315)*s.scale);const uv=geo.attributes.uv;
  for(let j=0;j<uv.count;j++)uv.setY(j,1-(i+(1-uv.getY(j)))/4);
  // Placed along the base edge, readable from the interaction ring.
  // Beacon plaque follows the lower foundation's front edge. Tilt it
  // toward the visitor instead of placing a tall upright panel over the door and book.
  if(recessed&&!newBeacon)geo.rotateX(-.43);
  // Archive plaque is a sloped inset mount; lift/front-offset plane to its visible face.
  const reach=newBeacon?.915:archiveRecess?.887:.86, height=newBeacon?.202:archiveRecess?.218:recessed?.195:.37;
  geo.rotateY(yaw);geo.translate(s.pos[0]+dx*reach*s.scale,height*s.scale+anchorY(...s.pos),s.pos[1]+dz*reach*s.scale);geos.push(geo);
 }
 const g=mergeGeometries(geos);geos.forEach(x=>x.dispose());
 const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tex,toneMapped:false,side:THREE.DoubleSide}));m.name='AiSliceDetailWayfinding';m.userData.noCollide=true;legacy.add(m);
}
// Authored small groves occupy actual open spaces behind the precincts.
// Each planted seat/trunk/rock has a precise local footprint; no fake
// collision rectangles and no planted obstruction on the summit road.
function ascentPlantings(heightAt){
 const b=new Batch('AiResearchGardens'),cols=[];
 const trees=[[-9.0,1.2,1.20],[-8.9,2.35,.90],[-9.38,-1.7,1.35],[-8.7,-2.65,.82],[-8.5,-5.9,1.20],[-7.85,-4.8,.75],[-1.8,-12.3,1.35],[1.05,-13.8,1.45],[2.8,-13.4,.9],[7.1,-14.85,1.12],[6.25,-14.2,.75],[7.2,-6.75,.85],[8.7,-6.65,1.05],[7.0,.75,1.35],[9.8,1.3,1.25],[10.2,3.05,.83],[6.4,2.4,.75]];
 for(const [i,[x,z,s]]of trees.entries()){
   const y=(heightAt(x,z)??.02)-.02;
   // Blue-teal crystalline geometric canopies match the existing island's
   // trees. Varied asymmetric crowns, deeper bases and lower lichen beds.
   b.cy(.27*s,.35*s,.17,'#354e55',x,y+.02,z,7).cy(.28*s,.28*s,.045,'#6a8073',x,y+.125,z,7).cy(.034*s,.061*s,.59*s,'#405b57',x,y+.15+.295*s,z,6);
   // Three intentionally distinct crown silhouettes, sharing the
   // futuristic cut-crystal language of the original mature trees.
   const tall=i%3===1,broad=i%3===0;
   b.ico(.40*s,broad?'#3d746f':'#477989',x,y+.15+.67*s,z,[broad?1.16:.78,tall?1.42:1.00,.88],'solid',0,[.06,i*.8,.04]);
   b.ico(.30*s,'#6e9c94',x-.11*s,y+.15+.94*s,z-.045*s,[.86,tall?1.50:1.12,.93],'solid',0,[.12,i*.4,.11]);
   b.ico(.16*s,'#9fbfa4',x+.055*s,y+.15+1.19*s,z,[.70,1.25,.75],'solid',0);
   if(broad){b.ico(.27*s,'#598f84',x+.29*s,y+.15+.69*s,z+.08*s,[1.02,.80,.76],'solid',0);b.ico(.21*s,'#79a39a',x-.27*s,y+.15+.73*s,z-.08*s,[1.03,.87,.82],'solid',0);}
   b.cy(.30*s,.30*s,.022,'#9a906d',x,y+.15,z,7,'detail');
   cols.push([x,z,.36*s]);
 }
 // Grounded low leaf/rock beds, in the gaps of three planted rooms, varied
 // heights and colors rather than another ring of identical flower pots.
 for(const [x,z,R]of [[-9.35,2.1,.34],[-9.70,-1.6,.36],[-8.55,-6.3,.35],[-1.5,-13.25,.42],[2.25,-14.05,.34],[7.2,-15.45,.34],[8.4,-6.9,.32],[9.15,2.3,.42],[6.0,1.35,.30]]){
   const y=(heightAt(x,z)??.02)-.02;
   b.cy(R*.91,R,.12,'#455e59',x,y-.012,z,7);
   for(let j=0;j<4;j++){const a=j*2.4,R0=R*.52,xx=x+Math.cos(a)*R0,zz=z+Math.sin(a)*R0;
     b.ico(R*.32,j%2?'#81a28b':'#5e8d78',xx,y+.13,zz,[.90,1.05,.78],'solid',0);
   }
   cols.push([x,z,R]);
 }
 // A single outward-facing timber rest seat; its back frames the
 // view rather than crowding the road. Deliberately not an interactable.
 const x=10.96,z=2.45,y=(heightAt(x,z)??.02)-.02;
 for(const dz of [-.28,.28])b.b(.30,.30,.10,'slate',x,y+.15,z+dz);
 for(const dx of [-.105,0,.105])b.b(.095,.065,.83,'#b79b72',x+dx,y+.34,z,'solid');
 b.b(.065,.16,.83,'#a38764',x-.16,y+.56,z,'solid');for(const dz of [-.29,.29])b.b(.05,.28,.055,'ink',x-.16,y+.45,z+dz);
 cols.push([x,z-.22,.25],[x,z+.22,.25]);
 // Low split-stone overlook edge, deliberately outside the rest pad's
 // walking approach, and solid, not a painted rail. Three chamfered
 // parapet supports frame a quiet side view over neighboring sky.
 for(const [px,pz]of [[11.40,2.85],[11.58,2.60],[11.61,2.32]]){
   const py=(heightAt(px,pz)??.02)-.02;
   b.cy(.15,.17,.23,'slate',px,py+.115,pz,6);b.cy(.18,.15,.065,'limestone',px,py+.25,pz,6);cols.push([px,pz,.181]);
 }

 // Arrival vignette: low, rooted foliage islands (not alpha cards or
 // more individual pots). Folded leaf geometry shares the exterior batch.
 // The beds sit outside all actual road corridors; their soft margins are
 // not solid obstacles to the owl.
 function fern(px,pz,s,rot,tone){
  const yy=(heightAt(px,pz)??.02)-.02;
  for(let j=0;j<6;j++){const a=rot+j*Math.PI/3+(j%2)*.18,L=s*(.28+(j%3)*.09),h=s*(.17+(j%2)*.07),w=s*.055;
   const ux=Math.cos(a),uz=Math.sin(a),nx=-uz,nz=ux,k=[0,0,0],mid=[ux*L*.54,h*.79,uz*L*.54],tip=[ux*L,h*.50,uz*L],left=[mid[0]+nx*w,mid[1]-.02,mid[2]+nz*w],right=[mid[0]-nx*w,mid[1]-.02,mid[2]-nz*w];
   const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute([...k,...left,...mid,...k,...mid,...right,...left,...tip,...mid,...mid,...tip,...right],3));q.computeVertexNormals();b.geom(q,j%3===1?tone:'#5f8067',px,yy+.025,pz);
  }
 }
 function plantedIsle(px,pz,R,n){
  const yy=(heightAt(px,pz)??.02)-.02;
  // Shallow, mottled bed and a small grounding stone. Foliage grows from
  // several overlapping crowns instead of uniform spaced crystal dots.
  b.ico(R*.60,'#65725a',px,yy+.026,pz,[1.45,.10,1.05],'solid',0);
  b.ico(R*.22,'#848d75',px-R*.34,yy+.10,pz+R*.20,[1.24,.52,.81],'solid',0);
  for(let j=0;j<3;j++){const a=n*1.39+j*2.37,rr=R*(.18+j*.13);fern(px+Math.cos(a)*rr,pz+Math.sin(a)*rr,R*(.65+j*.15),a,j%2?'#a1ae80':'#86a18a');}
  // One tiny amber-cream seed group is a material accent, not a lamp.
  if(n%2===0)for(let j=0;j<2;j++){const xx=px+R*.15*j,zz=pz+R*.19,y=(heightAt(xx,zz)??.02)-.02;b.cy(.012,.018,R*.27,'#6d8568',xx,y+R*.135,zz,4);b.ico(R*.055,'#c5b285',xx,y+R*.29,zz,[.9,1.2,.85],'solid',0);}
 }
 for(const [i,[x,z,R]]of [[-.95,5.85,.80],[-2.25,5.90,.68],[-.72,6.55,.64],[3.43,7.08,.70],[-2.57,4.92,.43],[5.27,2.43,.58],[4.58,.54,.40]].entries())plantedIsle(x,z,R,i);
 // Keep the two original remote accent clumps beyond the vignette.
 for(const [i,[px,pz,R]] of [[5.05,-5.65,.38],[10.2,-10.8,.34]].entries()){
  const py=(heightAt(px,pz)??.02)-.02;for(let j=0;j<3;j++){const a=j*2.39+i*.7;b.ico(R*(.39+j*.1),j===1?'#85a28a':'#4f7462',px+Math.cos(a)*R*.41,py+.10+j*.05,pz+Math.sin(a)*R*.41,[1.06,1.35,.83],'solid',0);}
 }
 // Grounded low evergreen/lichen hummocks nest below existing garden
 // trees and in the new herb overlook, all outside the actual center tread.
 for(const [i,[px,pz,R]] of [[-9.15,.35,.42],[-8.8,-.85,.34],[-8.0,-6.60,.38],[-1.72,-11.1,.42],[.2,-14.1,.42],[2.6,-13.7,.46],[6.6,-14.2,.38],[7.5,-15.8,.36],[7.65,-6.45,.39],[9.8,3.3,.47],[11.9,-4.0,.42]].entries()){
  const py=(heightAt(px,pz)??.02)-.02;
  b.ico(R*.72,'#5c795c',px,py+.12,pz,[1.35,.53,1.1],'solid',0);
  b.ico(R*.48,i%3?'#91a27c':'#7c9a85',px-.15,py+.10,pz+.12,[1.2,.58,.83],'solid',0);
 }
 // The lower cut is deliberately empty and open: a sheltered future
 // exhibition pocket, no floating decorative slab or artificial doorway.
 return b.finish(cols);
}
// Keeper of Signals: actual scene-level arrangement. Low cultivated planted
// rooms replace isolated crystal pots, and a physical copper conduct joins
// working/learning courts to the summit. Prototype direction variants
// deliberately share exact structures and interaction anchors.
// Original Signal Gathering Gate. Positioned from the ordinary phone camera,
// not an art-only camera: pier centers lie beyond the actual trail shoulders,
// the open arch frames the middle distance and the visible receiving gardens
// create foreground depth. No text or navigation UI inlay is part of it.
function keeperArrivalCraft(b,heightAt,cols,theme){
 const yAt=(x,z)=>heightAt(x,z)??.02,CX=2.81,CZ=2.60,yaw=Math.atan2(.212,-.977),ca=Math.cos(yaw),sa=Math.sin(yaw);
 const local=(x,z)=>[CX+ca*x+sa*z,CZ-sa*x+ca*z],palette=['#a39780','#93876f','#aca086','#b2a28a','#756d5a'];
 const piece=(g,c,x,y,z,kind='solid')=>{g.translate(x,y,z);b.geom(g,c,CX,0,CZ,[0,yaw,0],[1,1,1],kind);};
 // Slender masonry threshold: a much lower visual hierarchy than the
 // beacon, with the same stone/copper vocabulary from both directions.
 for(const x of [-1.12,1.12]){
  const [px,pz]=local(x,0),y=yAt(px,pz),g=(w,h,d,c,yy)=>piece(keeperCraftBlock(w,h,d,.027),c,x,yy,0);
  g(.45,.12,.48,palette[4],y+.06);g(.38,.12,.42,palette[2],y+.18);
  for(let i=0;i<3;i++)g(.29+.012*(i%2),.24,.34,palette[i],y+.36+i*.24);
  g(.39,.09,.43,palette[3],y+1.00);
  // Small inset service aperture in the real masonry, not an extra light.
  for(const side of [-1,1]){
   piece(keeperCraftBlock(.13,.19,.028,.006),'ink',x,y+.58,side*.180);
   piece(keeperCraftBlock(.075,.12,.020,.004),'warm',x,y+.58,side*.198,'light');
  }
  cols.push([px,pz,.245]);
 }
 const spring=1.08,inner=.95,outer=1.14,N=10;
 piece(keeperArchSector(inner,outer,0,Math.PI,.23,0),'#7b7260',0,spring,0);
 for(let i=0;i<N;i++){const a=i*Math.PI/N+.010,q=(i+1)*Math.PI/N-.010;piece(keeperArchSector(inner+.010,outer-.004,a,q,.25,.010),palette[i%4],0,spring,0);}
 // One actual copper inner channel runs through the full depth and is
 // visible on arrival and reverse. It is not an emissive UI marking.
 piece(keeperArchSector(inner-.018,inner+.020,0,Math.PI,.292,0),'#a88650',0,spring,0);
 const crest=keeperCraftBlock(.24,.16,.22,.018);piece(crest,palette[3],0,spring+outer-.021,0);
 const med=new THREE.CylinderGeometry(.095,.095,.30,10);med.rotateX(Math.PI/2);piece(med,'bronze',0,spring+outer-.023,0);
 const lens=new THREE.CylinderGeometry(.057,.057,.322,10);lens.rotateX(Math.PI/2);piece(lens,'#8aa99a',0,spring+outer-.023,0);
 // Folded three-dimensional leaf sprays: intentionally grouped botanical
 // silhouette rather than repeating crystalline rocks in every planter.
 function leaves(x,z,y,S,seed0){
  for(let j=0;j<5;j++){const a=seed0+j*2.39,L=S*(.38+(j%3)*.10),h=S*(.25+(j%2)*.11),w=S*.09,ux=Math.cos(a),uz=Math.sin(a),nx=-uz,nz=ux,k=[0,0,0],mid=[ux*L*.48,h*.85,uz*L*.48],tip=[ux*L,h*.54,uz*L],l=[mid[0]+nx*w,mid[1]-.025,mid[2]+nz*w],r=[mid[0]-nx*w,mid[1]-.025,mid[2]-nz*w],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([...k,...l,...mid,...k,...mid,...r,...l,...tip,...mid,...mid,...tip,...r],3));g.computeVertexNormals();b.geom(g,theme.leaf[(j+Math.floor(seed0))%theme.leaf.length],x,y,z);}
 }
 function bed(x,z,w,dep,left){
  const y=yAt(x,z);b.geom(keeperCraftBlock(w,.09,dep,.028),palette[4],x,y+.045,z);
  b.geom(keeperCraftBlock(w-.11,.025,dep-.11,.018),'#506346',x,y+.092,z);
  for(const s of [-1,1]){b.geom(keeperCraftBlock(w,.11,.10,.016),palette[1],x,y+.147,z+s*(dep/2-.05));b.geom(keeperCraftBlock(.10,.11,dep-.10,.016),palette[0],x+s*(w/2-.05),y+.147,z);}
  for(let i=0;i<4;i++){const a=i*2.39,xx=x+Math.cos(a)*w*.26,zz=z+Math.sin(a)*dep*.20;if(left&&i===0||!left&&i===2)continue;leaves(xx,zz,y+.12,.39+i%2*.05,a);}
  if(left){const xx=x+.095,zz=z-.025;b.geom(keeperCraftBlock(.25,.12,.25,.018),palette[2],xx,y+.13,zz);
   b.cy(.065,.10,.16,'bronze',xx,y+.27,zz,8);
   const profile=[new THREE.Vector2(.0,.0),new THREE.Vector2(.065,.0),new THREE.Vector2(.09,.027),new THREE.Vector2(.19,.105),new THREE.Vector2(.203,.14),new THREE.Vector2(.185,.14),new THREE.Vector2(.16,.10),new THREE.Vector2(.05,.03),new THREE.Vector2(.0,.03)];
   b.geom(new THREE.LatheGeometry(profile,10),'bronze',xx,y+.35,zz);b.cy(.085,.065,.025,'teal',xx,y+.39,zz,8);
   b.beam([xx,y+.37,zz],[xx+.045,y+.55,zz-.05],.027,'brass','solid',true);b.ico(.034,'ivory',xx+.045,y+.55,zz-.05,[1,.85,1],'solid',0);
  }else{
   b.geom(keeperCraftBlock(.46,.055,.25,.018),'#8b765a',x-.04,y+.17,z-.02);
   for(let j=0;j<3;j++){const X=x-.20+j*.145;b.cy(.052,.065,.09+j*.026,j===1?'teal':'bronze',X,y+.24+j*.013,z-.015,7);b.cy(.058,.058,.022,'brass',X,y+.285+j*.026,z-.015,7);}
  }
  cols.push([x-w*.21,z,.245],[x+w*.21,z,.245]);
 }
 bed(.64,6.69,.82,.58,true);bed(2.34,6.83,.80,.58,false);
 // Geological contact at the actual gate foot; small leaf sprays and one
 // weathered stone each, not repeated pots.
 for(const x of [-1.47,1.47]){const [px,pz]=local(x,.13),y=yAt(px,pz);b.ico(.20,palette[4],px,y+.065,pz,[1.35,.43,.95],'solid',0);leaves(px+.09,pz+.06,y+.06,.32,x+5);}

}
// A real inhabited receiving gallery rather than an ornamental gate. The
// roof's broken profile, open galleries and physical signal cabinets read
// from the actual climb. All supports touch the surveyed garden terrace.
// Original Signal Exchange native model: one author-baked near mesh with
// a low derived painted far silhouette. The truss spans the existing
// walk with no overhead collider; all actual structure feet are surveyed.
let exchangeArt=null;
if(!/[?&]nomodels\b/.test(location.search))try{
 const glb=await gltfLoader().loadAsync(new URL('./models/signal-exchange.glb',import.meta.url).href),m=glb.scene.getObjectByName('SignalExchangeOpaque'),f=glb.scene.getObjectByName('SignalExchangeFar');
 if(!m?.isMesh||!m.material?.map||!f?.isMesh)throw Error('Missing Signal Exchange shared atlas or far shell');
 // glTF shares near/far accessor buffers. Clone before translating so
 // independent geometries are not accidentally translated twice.
 for(const [a,name]of [[m,'AiSignalExchangeNear'],[f,'AiSignalExchangeFar']]){a.geometry=a.geometry.clone();a.geometry.translate(-3,0,4.70);a.geometry.computeBoundingSphere();a.name=name;a.material.side=THREE.FrontSide;a.material.toneMapped=false;a.userData.noCollide=true;a.castShadow=false;a.receiveShadow=false;}
 f.userData.lodStats={high:m.geometry.index.count/3,low:f.geometry.index.count/3,sharedAtlas:true};exchangeArt={near:m,far:f};
}catch(e){console.warn('Signal Exchange unavailable, preserving receiving gallery',e);}
function keeperSignalExchange(phone){
 if(!exchangeArt)return null;const g=new THREE.Group();g.name='AiSignalExchange';g.position.set(3,0,-4.70);if(phone){const lod=new THREE.LOD();lod.name='AiSignalExchangeLOD';lod.userData.noCollide=true;lod.addLevel(exchangeArt.near.clone(),0);lod.addLevel(exchangeArt.far.clone(),13.0,.12);g.add(lod);}else g.add(exchangeArt.near.clone());
 const footprints=[[.10,-3.1,.29],[.1,-4.25,.34],[.1,-5.3,.32],[1.65,-2.78,.19],[1.65,-3.65,.19],[1.65,-4.65,.19],[1.65,-5.56,.19],[.48,-3.12,.36],[.43,-4.1,.37],[.43,-5.18,.36],[5.32,-6.12,.47],[5.92,-6.12,.28],[4.81,-5.52,.19],[4.81,-6.73,.20]];g.userData.colliders=footprints.map(([x,z,r])=>[x-3,z+4.70,r]);return g;
}
function keeperWorkingGallery(b,heightAt,cols,theme){
 const X=.60,Z=-4.20,Y=heightAt(X,Z)??.76,counts=[b.solid.length,b.detail.length,b.light.length];
 const stone='#8f8067',base='#69675a',trim='#b8a68b',oak='#775c42',copper='#aa8050',patina='#557969',glass='#668e8b';
 const block=(w,h,d,c,x,y,z,bev=.018)=>bev>.025?b.geom(keeperCraftBlock(w,h,d,bev),c,X+x,Y+y,Z+z):b.b(w,h,d,c,X+x,Y+y,Z+z);
 // Integral foundation sunk into actual terrace. A low visible stone sill
 // and fitted floor, with open front; protected footprint, not new path.
 block(2.94,.16,1.78,base,0,.04,0,.035);block(2.80,.12,1.63,stone,0,.17,0,.028);block(2.74,.06,1.55,trim,0,.255,0,.015);
 for(const x of [-1.36,1.36])for(const z of [-.64,.64]){
  block(.25,.13,.25,stone,x,.34,z);block(.175,.86,.175,oak,x,.81,z);
  block(.22,.09,.22,copper,x,1.28,z);
 }
 // Thick west-facing roof cornice, asymmetric two-level copper standing
 // seam roof. Open sides retain depth and show working furniture.
 for(const z of [-.67,.67])block(2.99,.14,.15,oak,0,1.31,z);
 block(.12,.14,1.55,oak,-1.37,1.31,0);block(.12,.14,1.55,oak,1.37,1.31,0);
 const pitch=.35,d=Math.hypot(.82,pitch),ang=Math.atan2(pitch,.82);
 for(const side of [-1,1]){
  b.b(3.18,.075,d,patina,X,Y+1.52,Z+side*.41,'solid',[side*ang,0,0]);
  b.beam([X-1.59,Y+1.40,Z+side*.82],[X+1.59,Y+1.40,Z+side*.82],.065,copper);
  for(let i=0;i<4;i++){const x=X-1.32+i*.88;b.beam([x,Y+1.43,Z+side*.80],[x,Y+1.76,Z],.033,'#8a997d','solid');}
 }
 b.beam([X-1.61,Y+1.77,Z],[X+1.61,Y+1.77,Z],.08,copper);
 // Southern/eastern masonry infill, the open north and west create a
 // genuinely framed view. Baked dark recesses and painted joinery only.
 block(2.7,.47,.15,stone,0,.51,.63);block(2.76,.09,.21,trim,0,.80,.63);
 block(.16,.47,1.15,stone,1.33,.51,.03);block(.21,.09,1.25,trim,1.33,.80,.03);
 for(const x of [-1.05,1.05])for(const z of [-.64,.64])b.beam([X+x,Y+1.30,Z+z],[X+Math.sign(x)*1.36,Y+1.04,Z+z],.085,oak);
 // A real signal-processing bench with two large recognizably different
 // stages: dish receiving, then glass chamber reading the signal. Their
 // copper conduit visibly joins physical sockets, not the pavement.
 block(2.39,.12,.66,oak,0,.66,.27,.024);for(const x of [-1.05,1.07])block(.13,.37,.53,stone,x,.42,.27);
 const dishX=X-.81,dishY=Y+.92,dishZ=Z+.19;
 b.cy(.12,.19,.24,copper,dishX,dishY-.10,dishZ,10);
 const profile=[new THREE.Vector2(0,0),new THREE.Vector2(.08,.02),new THREE.Vector2(.18,.07),new THREE.Vector2(.30,.16),new THREE.Vector2(.39,.23),new THREE.Vector2(.40,.26),new THREE.Vector2(.37,.27),new THREE.Vector2(.34,.24),new THREE.Vector2(.15,.09),new THREE.Vector2(0,.04)];
 b.geom(new THREE.LatheGeometry(profile,12),copper,dishX,dishY,dishZ,[.12,0,-.52]);
 b.beam([dishX,dishY+.06,dishZ],[dishX-.18,dishY+.36,dishZ-.015],.036,'brass','solid',true);b.ico(.052,'ivory',dishX-.18,dishY+.36,dishZ-.015,[1,1,1],'solid',0);
 block(.51,.35,.49,'#394c4a',.14,.92,.25,.028);block(.39,.22,.035,glass,.14,.98,-.006,.01);
 for(let j=0;j<3;j++)block(.055,.035,.038,j===1?'warm':'bronze',-.01+j*.14,.82,-.025,.003);
 block(.60,.09,.49,copper,.82,.77,.22);for(let j=0;j<3;j++){const x=X+.64+j*.18;b.cy(.065,.08,.39-j*.05,glass,x,Y+.99-j*.025,Z+.20,8);b.cy(.079,.079,.045,copper,x,Y+1.185-j*.05,Z+.20,8);}
 b.beam([dishX,Y+.77,dishZ+.26],[X+.14,Y+.77,Z+.49],.05,copper,'solid',true);b.beam([X+.14,Y+.77,Z+.49],[X+.82,Y+.77,Z+.49],.05,copper,'solid',true);
 // Three connected collector mast sections on the roof, aligned toward
 // the academy but subordinate to high beacon. Exact geometry, no light.
 b.cy(.09,.16,.19,base,X+1.08,Y+1.65,Z+.31,8);b.cy(.055,.068,.59,copper,X+1.08,Y+1.99,Z+.31,8);
 b.beam([X+1.08,Y+2.25,Z+.31],[X+.65,Y+2.42,Z+.31],.042,copper,'solid',true);
 b.tor(.17,.025,copper,X+.62,Y+2.42,Z+.31,[0,.25,0],'solid',12);
 // Small physically occupied rest of bench and storage, blocked only
 // within the real raised platform. No route overlap.
 for(const [i,kind]of ['solid','detail','light'].entries())for(const geo of b[kind].slice(counts[i]))geo.translate(-X,0,-Z).rotateY(-Math.PI*.5).translate(X,0,Z);for(const z of [-.36,.37]){cols.push([X-z,Z-1.0,.43],[X-z,Z,.44],[X-z,Z+1.0,.43]);}
}
function storyPlantings(heightAt,theme){
 const b=new Batch('AiResearchGardens'),cols=[],kind=theme.id,colors=theme.leaf;let seed=1937;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const yAt=(x,z)=>(heightAt(x,z)??.02)-.02,trees=[[-9.05,1.20,1.18],[-9.0,2.35,.90],[-9.37,-1.68,1.23],[-8.7,-2.65,.77],[-8.5,-5.9,1.18],[-1.8,-12.3,1.25],[1.05,-13.8,1.35],[2.8,-13.4,.85],[7.10,-14.85,.92],[7.2,-6.75,.80],[8.7,-6.65,1.0],[7.0,.75,1.2],[9.8,1.3,1.15],[10.2,3.05,.83],[-1.95,6.15,.75],[4.25,7.0,.78]];
 const pathDistance=(x,z)=>{let d=99;for(const route of villageRoutes)for(let i=1;i<route.p.length;i++){const a=route.p[i-1],c=route.p[i],dx=c[0]-a[0],dz=c[1]-a[1],u=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));d=Math.min(d,Math.hypot(x-a[0]-u*dx,z-a[1]-u*dz));}return d;};
 const inside=(poly,x,z)=>{let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],c=poly[j];if((a[1]>z)!==(c[1]>z)&&x<(c[0]-a[0])*(z-a[1])/(c[1]-a[1])+a[0])hit=!hit;}return hit;};
 // Rooted trunks & sculpted wind-shaped foliage. No pots; the same earth
 // under the real garden polygons reaches the stone edge.
 for(const [i,[x,z,S]]of trees.entries()){if(x>-1.3&&x<2.1&&z>-6.3&&z<-2.1)continue;const y=yAt(x,z),lean=(i%2?.10:-.13)*S;
  b.cy(.04*S,.105*S,.55*S,theme.trunk,x+lean*.30,y+.28*S,z,6,'solid',[0,0,-lean*.30]);
  b.beam([x,y+.33*S,z],[x+lean+.19*S,y+.61*S,z-.09*S],.055*S,theme.trunk,'solid');
  const tall=kind==='storm',orchard=kind==='archive';const H=tall?1.27:orchard?.96:.88;
  if(tall){for(let j=0;j<3;j++)b.ico((.29-j*.053)*S,colors[(i+j)%colors.length],x+lean*(j+.5),y+(H*.46+j*.27)*S,z,[.62,1.45,.67],'solid',0,[0,i*.61,.20]);}
  else{
   b.ico(.42*S,colors[0],x+lean,y+.66*S,z,[1.28,.71,1.04],'solid',0,[0,i*.49,.05]);
   b.ico(.32*S,colors[1],x+lean-.29*S,y+.76*S,z-.05*S,[1.20,.64,.91],'solid',0,[0,i*.83,.12]);
   b.ico(.34*S,colors[2],x+lean+.24*S,y+.79*S,z+.09*S,[1.20,.69,1.0],'solid',0,[0,i*.60,-.12]);
   b.ico(.24*S,colors[3],x+lean+.045*S,y+H*S,z-.16*S,[1.03,.72,.94],'solid',0);
  }
  // Tight irregular roots/understory are physically grounded; silhouettes
  // stay in front of the tree base rather than floating at a terrace lip.
  b.ico(.19*S,colors[0],x-.09*S,y+.075*S,z+.10*S,[1.5,.42,1.2],'solid',0);cols.push([x,z,.29*S]);
 }
 // Cultivated continuous hedge rooms, not decorative dots scattered across
 // turf. Sample the real garden polygon and exclude the surveyed trail.
 const planted=[];
 for(const c of villageCourts.filter(q=>q.garden)){
  const p=c.garden,x0=Math.min(...p.map(a=>a[0])),x1=Math.max(...p.map(a=>a[0])),z0=Math.min(...p.map(a=>a[1])),z1=Math.max(...p.map(a=>a[1]));let count=0;
  const max=c.id==='arrival-garden'?11:c.id==='academy'?11:c.id==='beacon'?7:5;
  for(let z=z0+.28;z<z1-.18&&count<max;z+=.63)for(let x=x0+.24;x<x1-.18&&count<max;x+=.62){const xx=x+(r()-.5)*.30,zz=z+(r()-.5)*.28;if(xx>-1.4&&xx<2.2&&zz>-6.4&&zz<-2.05||!inside(p,xx,zz)||pathDistance(xx,zz)<1.13||trees.some(t=>Math.hypot(t[0]-xx,t[1]-zz)<.42*t[2])||planted.some(t=>Math.hypot(t[0]-xx,t[1]-zz)<.43))continue;const y=yAt(xx,zz),R=.25+r()*.10,rot=r()*6.28;
   const low=c.id==='beacon'||kind==='storm';
   // Connected low foliage clusters: darker center and worn stone/soil
   // contact imply a cultivated bed at phone scale.
   b.ico(R,colors[0],xx,y+.13,zz,[1.45,low?.48:.74,1.12],'solid',0,[0,rot,0]);
   b.ico(R*.76,colors[1],xx+Math.cos(rot)*R*.55,y+.16,zz+Math.sin(rot)*R*.55,[1.12,.82,1.15],'solid',0);
   b.ico(R*.67,colors[2],xx-Math.cos(rot)*R*.58,y+.19,zz-Math.sin(rot)*R*.58,[1.16,.78,1.09],'solid',0);
   if((count+i0(c.id))%3===0)b.ico(R*.30,colors[3],xx,y+.24,zz,[1.1,.82,1.1],'solid',0);
   planted.push([xx,zz]);count++;
  }
 }
 function i0(s){return s.charCodeAt(0)+s.length;}
 // A deliberately articulated copper conductor follows the real ramp,
 // embedded in the paving. It branches at the working yard and unites at
 // Academy; this is a physical narrative inlay, not a new mechanic.
 function conductor(ids,width,hue,side){for(const id of ids){const route=villageRoutes.find(p=>p.id===id);if(!route)continue;
  const P=[],C=[],points=route.p;
  for(let i=1;i<points.length;i++){const a=points[i-1],c=points[i],dx=c[0]-a[0],dz=c[1]-a[1],L=Math.hypot(dx,dz),N=Math.ceil(L/.18),nx=-dz/L,nz=dx/L;
   if(!L)continue;for(let j=0;j<N;j++){const verts=[];for(const [t,k]of [[j/N,-1],[(j+1)/N,-1],[(j+1)/N,1],[j/N,1]]){const x=a[0]+dx*t+nx*(side+k*width*.5),z=a[1]+dz*t+nz*(side+k*width*.5),y=heightAt(x,z);if(y==null)break;verts.push([x,y+.010,z]);}if(verts.length!==4)continue;P.push(...verts[0],...verts[2],...verts[1],...verts[0],...verts[3],...verts[2]);}
  }
  if(P.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();b.geom(g,hue,0,0,0);}
 }}
 // No road-tape conductor in the worked vignette: physical copper is
 // contained in the threshold, collecting instruments and actual workshops.
 if(kind==='copper'){keeperArrivalCraft(b,heightAt,cols,theme);if(!exchangeArt)keeperWorkingGallery(b,heightAt,cols,theme);}
 // Summit return vista: low shelter/seat, never another tall prop fighting
 // the actual Lighthouse silhouette. Its copper line faces back to village.
 {
  const x=10.55,z=-14.62,y=yAt(x,z);
  b.b(.92,.13,.42,'stone',x,y+.06,z);b.b(.86,.09,.35,kind==='archive'?'#88634b':'bronze',x,y+.32,z);b.b(.85,.18,.055,'#998465',x,y+.48,z+.18);
  for(const dx of [-.34,.34])b.b(.075,.30,.09,'slate',x+dx,y+.18,z);
  cols.push([x,z,.34]);
 }
 return b.finish(cols);
}
// Immutable legacy props can share a baked, vertex-coloured mobile draw.
// Partition by actual pick semantics: courtyard/static world navigation
// stays ordinary ground; the loom/gateway compound still dispatches swarm.
// Never merge animated lens, orbit, screens, glow, lantern or live actors.
function mobileLegacyBatches(legacy){
 legacy.updateMatrixWorld(true);const cache=new Map();
 function textureSample(map){if(!map)return null;if(cache.has(map))return cache.get(map);const im=map.image;if(!im?.width||!im?.height){cache.set(map,null);return null;}let data=im.data;if(!data){try{const cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;const ctx=cv.getContext('2d');ctx.drawImage(im,0,0);data=ctx.getImageData(0,0,im.width,im.height).data;}catch{cache.set(map,null);return null;}}const channels=data.length/(im.width*im.height);if(channels<3){cache.set(map,null);return null;}map.updateMatrix();const v={data,w:im.width,h:im.height,channels,map};cache.set(map,v);return v;}
 const col=new THREE.Color(),sample=new THREE.Color(),v=new THREE.Vector2(),tmp=new THREE.Color();
 function merged(re,name,toy,root=legacy){root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),geos=[],drop=[];root.traverse(o=>{if(o.isMesh&&re.test(o.name)&&!o.material.transparent&&!Array.isArray(o.material))drop.push(o);});if(drop.length<2)return;
  for(const o of drop){const mat=o.material,src=o.geometry.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld)),geo=src.index?src.toNonIndexed():src;if(geo!==src)src.dispose();const p=geo.attributes.position,n=geo.attributes.normal,old=geo.attributes.color,uv=geo.attributes.uv,tex=textureSample(mat.map),out=new Float32Array(p.count*3);
   for(let i=0;i<p.count;i++){col.copy(mat.color||new THREE.Color('white'));if(mat.vertexColors&&old)col.multiply(tmp.setRGB(old.getX(i),old.getY(i),old.getZ(i)));if(tex&&uv){v.fromBufferAttribute(uv,i).applyMatrix3(tex.map.matrix);const x=Math.floor(((v.x%1+1)%1)*tex.w),y=Math.floor(((v.y%1+1)%1)*tex.h),yy=tex.map.flipY?tex.h-1-y:y,k=(yy*tex.w+x)*tex.channels;sample.setRGB(tex.data[k]/255,tex.data[k+1]/255,tex.data[k+2]/255,tex.map.colorSpace===THREE.SRGBColorSpace?THREE.SRGBColorSpace:THREE.LinearSRGBColorSpace);col.multiply(sample);}
    // Low cost, hand-painted normal fill for immutable surfaces. The old
    // animated glow/screen material remains untouched; this is not a light.
    if(mat.isMeshStandardMaterial){const ny=n?.getY(i)||0,shade=.81+.17*Math.max(0,ny);col.multiplyScalar(shade);if(mat.emissive&&mat.emissiveIntensity)col.add(tmp.copy(mat.emissive).multiplyScalar(.16*mat.emissiveIntensity));}col.toArray(out,i*3);
   }geo.setAttribute('color',new THREE.BufferAttribute(out,3));for(const k of Object.keys(geo.attributes))if(!['position','normal','color'].includes(k))geo.deleteAttribute(k);if(!geo.attributes.normal)geo.computeVertexNormals();geos.push(geo);
  }
  const geo=mergeGeometries(geos);geos.forEach(g=>g.dispose());if(!geo)return;for(const o of drop)o.parent.remove(o);const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,color:'#ffffff'}));m.name=name;m.userData.noCollide=true;if(toy)m.userData.toy=toy;m.receiveShadow=false;m.castShadow=false;root.add(m);
 }
 merged(/^(AiIslandStatic|RelayCourtyardmetal)$/,'AiLegacyWorldBaked',null);
 merged(/^(AiVillageStaticRelaysolid|AiVillageStaticRelaymetal|RelayGatewayglass)$/,'AiLegacyRelayBaked','swarm');
 // Each real lantern retains its own root, switch/light and glowing glass.
 // Batch only immutable metal housing and stand material splits, never the
 // actual bulb/light. Clicking the merged mesh still finds the same root.
 if(new URLSearchParams(location.search).get('keeperLanternBatch')==='on'){const lamps=[];legacy.traverse(o=>{if(o.userData.lantern)lamps.push(o);});for(const lamp of lamps)merged(/^(LanternStatic|LanternLampStatic)$/,'AiLanternHousingBaked',null,lamp);}
}
function build(legacy,entranceAngles,{phone=false,heightAt=null}={}){
 const anchorY=(x,z)=>heightAt?((heightAt(x,z)??.02)-.02):0;
 // The historical relay reaches four original docks near the loom; the new
 // stations form the full-size exploration around it, not fake live executions.
 // Preserve the existing central objects together (mergeAcross statics and AI_ANIM refs).
 setupSurface(phone);
 // Move only the old decorative city tree away from north gate; all live
 // relay screens, animations, core and station transforms remain untouched.
 const aiScale=legacy.userData.aiScale||1;
 const legacyTreeA=legacy.children.find(o=>Math.abs(o.position.x-.28*aiScale)<.015&&Math.abs(o.position.z+1.78*aiScale)<.015);
 const legacyTreeB=legacy.children.find(o=>Math.abs(o.position.x+1.70*aiScale)<.015&&Math.abs(o.position.z-1.25*aiScale)<.015);
 const oldLamp=legacy.children.find(o=>Math.abs(o.position.x-1.48*aiScale)<.015&&Math.abs(o.position.z-1.18*aiScale)<.015);
 if(legacyTreeA)legacyTreeA.position.set(spatialStudy()?spatialLayout.treePos[0][0]:-1.8,0,spatialStudy()?spatialLayout.treePos[0][1]:-6.0);
 if(legacyTreeB)legacyTreeB.position.set(spatialStudy()?spatialLayout.treePos[1][0]:-9.2,0,spatialStudy()?spatialLayout.treePos[1][1]:-3.2);
 if(oldLamp)oldLamp.position.set(spatialStudy()?spatialLayout.lamp[0]:2.0,0,spatialStudy()?spatialLayout.lamp[1]:6.3);
 if(nautilusArt()){legacyTreeA?.removeFromParent();legacyTreeB?.removeFromParent();}
 if(heightAt)for(const obj of legacy.children)obj.position.y+=anchorY(obj.position.x,obj.position.z);
 if(phone&&heightAt){
  // Both static Loom/gateway groups use precisely the same brushed-brass
  // and stone material definitions. Merge only their immobile meshes.
  // Animated lens/orbit/wake, relay packets, screens and root colliders stay.
  const hub=legacy.children.find(o=>o.name==='AiResearchHub'),gateway=legacy.children.find(o=>o.name==='AiCoreArch');
  if(hub&&gateway)for(const kind of ['solid','metal']){
   const a=hub.children.find(o=>o.name==='SignalLoom'+kind),b=gateway.children.find(o=>o.name==='RelayGateway'+kind);
   if(!a?.isMesh||!b?.isMesh||a.material.map!==b.material.map||a.material.roughness!==b.material.roughness||a.material.metalness!==b.material.metalness)continue;
   const gs=[a,b].map(m=>{m.parent.updateMatrix();m.updateMatrix();return m.geometry.clone().applyMatrix4(m.matrix).applyMatrix4(m.parent.matrix);});
   const geo=mergeGeometries(gs);gs.forEach(g=>g.dispose());const old=a.material,mat=old.clone();mat.normalMap=null;mat.roughnessMap=null;
   if(Object.hasOwn(old,'onBeforeCompile'))mat.onBeforeCompile=old.onBeforeCompile;if(Object.hasOwn(old,'customProgramCacheKey'))mat.customProgramCacheKey=old.customProgramCacheKey;
   a.parent.remove(a);b.parent.remove(b);const m=new THREE.Mesh(geo,mat);m.name='AiVillageStaticRelay'+kind;m.userData.noCollide=true;m.userData.toy='swarm';m.castShadow=false;m.receiveShadow=true;legacy.add(m);
  }
 }
 const fns=[factory,library,null,light];
 for(let i=0;i<stations.length;i++){const s=stations[i];if(!fns[i])continue;const g=fns[i](phone);g.position.set(s.pos[0],anchorY(...s.pos),s.pos[1]);g.scale.setScalar(s.scale);if(s.id==='lighthouse')g.scale.y*=spatialStudy()?.90:.73;g.rotation.y=Math.atan2(s.ring[0]-s.pos[0],s.ring[1]-s.pos[1]);legacy.add(g);}
 // The Signal Loom remains live in props.js. No decorative overhead frame
 // in the open terraced plaza: keep the Learning Archive skyline clear.
 if(!heightAt){const ob=observatory();ob.position.y=anchorY(0,0);legacy.add(ob);}
 // Greybox intentionally omits cosmetic garden furniture/lantern batches;
 // their original positions are preserved in the untouched source layout,
 // and no invisible collider survives their omission. Restore after grade proof.
 if(!heightAt)legacy.add(gardens(),bridgeGate(entranceAngles));else if(!coastStudy()){legacy.add(new URLSearchParams(location.search).get('keeperDirection')==='legacy'?ascentPlantings(heightAt):storyPlantings(heightAt,keeperTheme()));if(keeperTheme().id==='copper'&&new URLSearchParams(location.search).get('keeperDirection')!=='legacy'){const exchange=keeperSignalExchange(phone);if(exchange)legacy.add(exchange);}}signs(legacy,anchorY);
 // One merged exterior batch keeps map and flight costs independent of precinct
 // count; explicit contact footprints stay on each authored landmark group.
 const exterior=[],glow=[];
 legacy.updateMatrixWorld(true);
 for(const group of legacy.children){
  if(!/^Ai(FactoryFoundry|LearningArchive|QuackMill|KnowledgeBeacon|Observatory|ResearchTrail|BridgeWelcome|ResearchGardens)$/.test(group.name))continue;
  for(const m of [...group.children]){
    if(!m.isMesh)continue;group.updateMatrix();m.updateMatrix();
    if(m.name.endsWith('light')){glow.push(m.geometry.clone().applyMatrix4(group.matrix).applyMatrix4(m.matrix));group.remove(m);}
    else if(m.name.endsWith('Silhouette')&&group.name!=='AiObservatory'){exterior.push(m.geometry.clone().applyMatrix4(group.matrix).applyMatrix4(m.matrix));group.remove(m);}
  }
 }
 if(exterior.length){const geo=mergeGeometries(exterior);exterior.forEach(g=>g.dispose());applyKeeperNativeExterior(geo);const useBaked=phone&&keeperTheme().id==='copper'&&new URLSearchParams(location.search).get('keeperStatic')!=='standard';const m=new THREE.Mesh(geo,useBaked?bakedOpaque:opaque);m.name='AiSliceExterior';if(phone&&keeperSpatialEnabled())installKeeperSpatialDraw(m,{cell:6});m.userData.colliders=[];m.castShadow=false;m.receiveShadow=true;legacy.add(m);}
 if(phone&&keeperTheme().id==='copper'&&new URLSearchParams(location.search).get('keeperStatic')!=='standard')for(const group of legacy.children)if(/^Ai(FactoryFoundry|LearningArchive|KnowledgeBeacon|ResearchGardens)$/.test(group.name))for(const m of group.children)if(m.isMesh&&m.material===opaque)m.material=bakedOpaque;
 if(glow.length){const geo=mergeGeometries(glow);glow.forEach(g=>g.dispose());const m=new THREE.Mesh(geo,emission);m.name='AiSliceDetailLanternGlow';m.userData.noCollide=true;legacy.add(m);}
 if(phone&&heightAt&&keeperTheme().id==='copper'&&!['off','terrain'].includes(new URLSearchParams(location.search).get('keeperBatch')))mobileLegacyBatches(legacy);
 if(coastArt())addCoastCampus(legacy,heightAt);
 if(nautilusArt())addNautilusEnvironment(legacy,heightAt);
 if(spatialStudy()&&!morphologyEnabled()&&new URLSearchParams(location.search).get('spatialRooms')!=='off')addSpatialRooms(legacy,heightAt);

}
const views=Object.fromEntries(stations.map((s,i)=>[s.id,Math.atan2(s.ring[0]-s.pos[0],s.ring[1]-s.pos[1]) + [(ridgeFinish()?-.50:.15),0,-.15,0][i]]));
export const AI_SLICE={id:'ai',radius,shape,perch:coastHarbor()?harborPerch.slice(0,2):perch,spots,paths:coastHarbor()?harborPaths:signalPaths,clearings:angles=>coastHarbor()?[...clearings(angles),[...harborPerch.slice(0,2),1.1]]:clearings(angles),build,stations,views,terrainMaterial:greyTerrain,docks,scenicDocks,turfSupport:true,heightAware:true,arrivalYaw:spatialStudy()?spatialLayout.view.yaw:-.12,trailheadReveal:true,arrivalFraming:spatialStudy()?spatialLayout.view:coastHarbor()?{distancePhone:5.90,distanceDesktop:7.40,pitch:.40,eyeY:1.30,aimX:.30,aimZ:-1.48}:{distancePhone:7.80,distanceDesktop:8.5,pitch:.39,eyeY:1.40,aimX:.52,aimZ:-1.55},stationFraming:spatialStudy()?{'software-factory':{distancePhone:6.35,distanceDesktop:6.75,pitch:.30,eyeY:1.35,aimX:.70,aimZ:-.39},'lighthouse':{distancePhone:7.75,distanceDesktop:8.0,pitch:.28,eyeY:1.65,aimX:-.30,aimZ:-.60}}:coastHarbor()?{'lighthouse':{distancePhone:6.85,distanceDesktop:7.1,pitch:.40,eyeY:1.55,aimX:-.90,aimZ:-.42}}:null,stepTerrain:true,solidTerrainBoundary:!!spacingMode,lightMap:(def,paths,colliders)=>coastStudy()||new URLSearchParams(location.search).get('keeperDirection')==='legacy'?null:keeperStoryLight(def,paths,colliders,keeperTheme()),bakeColliders:(actual)=>new URLSearchParams(location.search).get('keeperDirection')!=='legacy'?actual:[...AI_V3_SHADOW_PROXIES.filter(([x,z])=>Math.hypot(x,z)<2.4),...stations.map(s=>[...s.pos,.90*s.scale]),[-6.48,-1.45,.85],[-9.0,1.2,.36],[-9.38,-1.7,.36],[-8.5,-5.9,.36],[-1.8,-12.3,.42],[1.05,-13.8,.42],[7.1,-14.85,.36],[7,0.75,.4],[9.8,1.3,.4]]};
