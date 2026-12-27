// Lantern Foundry: a maker's village on the Tinkering island.
// Original stations and toys retain their runtime refs; the new architecture
// and village landscape are spatially batched and independently cullable.
import {THREE} from './kit.js';
import {mergeGeometries} from './vendor/jsm/BufferGeometryUtils.js';
import {paintLit,coolShadow} from './models.js';
import {buildWorkshopGeode} from './workshop-geode.js';
import {workshopFieldMaterial} from './workshop-field-material.js';
import {WS_FORM,WS_RADIUS,WS_SHAPE,WS_PERCH,WS_CENTERS,WS_SPOTS,WS_DOCKS,WS_SCENIC,WS_PATHS,WS_PADS,WS_OUTLOOK,WS_BENCH,WS_TOWER,workshopSwitchbackTerrain} from './workshop-switchback.js';
import {WS_SPACE,spaceShape,spaceSpots,spaceClearings,spaceTerrain,spaceOffset,translateSpaceObject,archSpaceObject,spacePaths} from './workshop-spacious.js';
import {makeHomeTurfSupport} from './home-turf-support.js';
import {makeWorkshopSwitchbackGeometry} from './workshop-switchback.js';
import {SURVEY_WALL_X,SURVEY_WALL_NORTH,SURVEY_WALL_SOUTH,SURVEY_WALL_COLLIDERS,SURVEY_INSTRUMENT,SURVEY_M_BENCH_COLS,surveyRoomTiles} from './workshop-survey-court.js';

const R=WS_SPACE?.radius??WS_RADIUS;
// Both spacious layouts share the same optional receiver art study.
const RECEIVER_CRAFT=WS_FORM==='N'&&!!WS_SPACE&&(typeof location!=='undefined'?new URLSearchParams(location.search).get('workshopCraft')==='receiver':typeof process!=='undefined'&&process.env.WORKSHOP_CRAFT==='receiver');
const P={stone:'#737a72',lime:'#b4b7a0',slate:'#424f56',shadow:'#38483f',wood:'#8c6046',dark:'#4c382e',gold:'#c9a167',copper:'#b4774c',patina:'#59877d',rust:'#895349',ink:'#243942',cream:'#f6e0af',teal:'#7ac5ba',light:'#ffd296',blue:'#88c9eb',green:'#81986c',fieldOak:'#876245',fieldCharred:'#3e4643',fieldRoof:'#466164',fieldPlaster:'#c1b39b',fieldStone:'#858d83',fieldEnamel:'#304d54',fieldIron:'#586468',fieldPCB:'#426a57',fieldRubber:'#233137',fieldPeg:'#655848',fieldCloth:'#52625c',fieldBronze:'#98774f',fieldWhite:'#b7b5a3',receiverFace:'#aeb9ac',receiverWeather:'#688a86'};
const perch=WS_PERCH, spots=WS_SPOTS, centers=WS_CENTERS,shape=WS_SPACE?spaceShape:WS_SHAPE;
const views={'roku-takeover':1.55,'owl-os':['I','J','K','L','M','N'].includes(WS_FORM)?Math.atan2(spots['owl-os'][0]-centers.desk[0],spots['owl-os'][1]-centers.desk[1]):.08,'ring-unlock':-1.82,'cat-finder':-1.45};
// Legacy helper names retained so old art utilities remain editable. Actual
// paths are the graded chapter centerlines and dock spurs, not old flat art.
const WEST=[-4.05,1.60],YARD=[-2.72,1.72],COMMON=[-.9,2.10],MEADOW=[2.95,2.77],KEYJ=spots['ring-unlock'],EAST=[3.78,-3.46];
const mainLane=WS_PATHS[0].map(p=>p.slice(0,2));
const courtyards=[{p:YARD,rx:.98,rz:.78,phase:.23,kind:'maker'},{p:COMMON,rx:.86,rz:.63,phase:.47,kind:'porch'},{p:MEADOW,rx:.67,rz:.52,phase:1.8,kind:'arrival'}];
const ANNEX_SHIFT=[centers.shed[0]+.6,centers.shed[1]+.4];
function wrap(a){return Math.atan2(Math.sin(a),Math.cos(a));}
function entryPoint(a){return [Math.cos(a)*R*shape(a)*.93,Math.sin(a)*R*shape(a)*.93];}
function paths(){if(WS_SPACE)return spacePaths();return WS_PATHS.map(l=>l.map(p=>p.slice(0,2)));}
function clearings(){if(WS_SPACE)return spaceClearings();const out=WS_PADS.flatMap(q=>[[...q.a,q.r+.16],[...q.b,q.r+.16]]);for(const line of paths())for(let k=1;k<line.length;k++){const a=line[k-1],b=line[k],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.24);for(let j=0;j<=n;j++){let t=j/n;out.push([a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t,.77]);}}if(['M','N'].includes(WS_FORM))out.push([.72,-11.55,.68],[1.43,-11.44,.82],[2.32,-11.43,.75],[1.55,-10.61,.65],[1.43,-12.62,.81],[2.21,-12.62,.72]);return out;}
const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82,metalness:.06,emissive:0x382b1c,emissiveIntensity:.13});
// Keep the original art-direction lift in shadow, but carry the albedo into
// that lift too; otherwise dusk-facing surfaces wash out the texture.
mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n#ifdef USE_COLOR\ntotalEmissiveRadiance += diffuseColor.rgb * .43;\n#endif');};
mat.customProgramCacheKey=()=> 'workshop-textured-painted-v2';coolShadow(mat,.012,.075,.27);
const hot=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});
const groundMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95});paintLit(groundMat,.36);
function seeded(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
// Surface atlas: eight independently authored material families in padded
// 256px cells. All existing architectural batches still share one draw/material.
// No bump/normal-map derivative or extra geometry is needed.
let turfMap,clayMap,craftMap,rockMap;
const F={wood:0,endgrain:1,brick:2,plaster:3,copper:4,brass:5,slate:6,stone:7,foliage:8,enamel:9,roof:10,soil:11,cloth:12,pegboard:13,pcb:14,painted:15};
const AT=1024,CELL=256,PAD=18,INNER=CELL-2*PAD;
function canvas(size){const c=document.createElement('canvas');c.width=c.height=size;return c;}
function tex(c,repeat=false){const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=repeat?THREE.RepeatWrapping:THREE.ClampToEdgeWrapping;t.anisotropy=4;return t;}
function gray(v){v=Math.max(0,Math.min(255,Math.round(v)));return 'rgb('+v+','+v+','+v+')';}
function stroke(q,points,col,width){q.strokeStyle=col;q.lineWidth=width;q.beginPath();points.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.stroke();}
function makeAtlas(){
 const c=canvas(AT),a=c.getContext('2d');a.fillStyle='#eee7d7';a.fillRect(0,0,AT,AT);
 for(const [kind,slot] of Object.entries(F)){
  const t=canvas(INNER),q=t.getContext('2d'),r=seeded(911+slot*9751),W=INNER,H=INNER;
  q.fillStyle=gray(239);q.fillRect(0,0,W,H);
  const band=(x,y,w,h,v)=>{q.fillStyle=gray(v);q.fillRect(x,y,w,h);};
  // Macro variation is intentionally sparse and directional, not white noise.
  if(kind==='wood'){
   for(let j=0;j<24;j++){let x=j*W/24+r()*5,v=173+r()*68;const g=q.createLinearGradient(x-5,0,x+6,0);g.addColorStop(0,'#eee0ce00');g.addColorStop(.5,gray(v));g.addColorStop(1,'#eee0ce00');q.fillStyle=g;q.fillRect(x-5,0,11,H);}
   for(let j=0;j<22;j++){const x=r()*W,amp=1+r()*4,k=r()*6.28;stroke(q,Array.from({length:30},(_,i)=>[x+Math.sin(i*.25+k)*amp,i*H/29]),gray(155+r()*62),.9+r()*1.2);}
   for(let k=0;k<2;k++){const x=40+r()*135,y=25+r()*170;for(let j=1;j<6;j++){q.strokeStyle=gray(168+j*12);q.lineWidth=1.2;q.beginPath();q.ellipse(x,y,j*2.6,j*7,0,0,Math.PI*2);q.stroke();}}
  }else if(kind==='endgrain'){
   const x=W*.45,y=H*.48;for(let i=4;i<W*.9;i+=12){q.strokeStyle=gray(167+r()*42);q.lineWidth=2;q.beginPath();q.ellipse(x,y,i,i*.84,0,0,Math.PI*2);q.stroke();}
   stroke(q,[[x,y],[x+32,y+22],[x+85,y+42]],'#a9a9a9',1.7);
  }else if(kind==='brick'||kind==='roof'){
   const rows=kind==='brick'?10:6,h=H/rows,w=kind==='brick'?W/4:W/5; q.fillStyle=kind==='brick'?'#a4a4a4':'#999999';q.fillRect(0,0,W,H);
   for(let row=0;row<rows;row++)for(let col=-1;col<6;col++){
     const x=col*w+(row%2)*w*.50+(r()-.5)*2,y=row*h+(r()-.5)*1.0,v=208+r()*31;
     band(x+1.6,y+1.4,w-3.0,h-2.8,v);band(x+2.6,y+2.1,w-4.8,1.2,v+19);band(x+2.6,y+h-2.8,w-4.8,1.4,v-23);
     for(let k=0;k<3;k++)band(x+3+r()*(w-8),y+4+r()*(h-8),3+r()*5,1,v-8);
   }
  }else if(kind==='copper'||kind==='brass'){
   const base=kind==='copper'?224:237;band(0,0,W,H,base);
   const g=q.createLinearGradient(0,0,W,0);g.addColorStop(0,'#7665569e');g.addColorStop(.16,'#ece9d300');g.addColorStop(.6,'#fffbed25');g.addColorStop(1,'#776d5b66');q.fillStyle=g;q.fillRect(0,0,W,H);
   if(kind==='copper')for(const edge of [0,W])for(let k=0;k<18;k++){const x=edge+(edge? -1:1)*(r()*59),y=r()*H,rr=10+r()*32,g=q.createRadialGradient(x,y,0,x,y,rr);g.addColorStop(0,'#97b4a6aa');g.addColorStop(1,'#76958b00');q.fillStyle=g;q.fillRect(x-rr,y-rr,rr*2,rr*2);}
   for(let k=0;k<26;k++){const y=r()*H;stroke(q,[[r()*W*.2,y],[W*(.65+r()*.35),y+r()*1.4]],gray(base-8+r()*20),.5);}
  }else if(kind==='stone'||kind==='slate'||kind==='soil'){
   for(let k=0;k<18;k++){let x=r()*W,y=r()*H,v=211+r()*34;q.fillStyle=gray(v);q.beginPath();q.moveTo(x-31,y);q.lineTo(x-12,y-13);q.lineTo(x+27,y-8);q.lineTo(x+42,y+6);q.lineTo(x+5,y+16);q.closePath();q.fill();}
   for(let k=0;k<7;k++){let x=r()*W,y=r()*H;stroke(q,[[x-16,y],[x,y+4],[x+19,y+2],[x+33,y+8]],gray(158+r()*38),1.2);}
  }else if(kind==='foliage'){
   for(let i=0;i<35;i++){let x=r()*W,y=r()*H;const g=q.createRadialGradient(x,y,0,x,y,10+r()*20);g.addColorStop(0,gray(193+r()*47));g.addColorStop(1,'#d9d9d900');q.fillStyle=g;q.fillRect(x-34,y-34,68,68);}
  }else if(kind==='cloth'){
   band(0,0,W,H,215);for(let j=0;j<W;j+=5){band(j,0,1,H,241);band(0,j,W,1,188);}
   for(const x of [7,15,W-16,W-8])band(x,0,3,H,244);
   for(const y of [7,15,H-16,H-8])band(0,y,W,3,244);
  }else if(kind==='pegboard'){
   for(let x=9;x<W;x+=21)for(let y=9;y<H;y+=21){q.fillStyle='#939393';q.beginPath();q.arc(x,y,2.5,0,6.283);q.fill();}
  }else if(kind==='pcb'){
   band(0,0,W,H,233);
   for(let i=0;i<7;i++){let y=17+i*30;stroke(q,[[0,y],[W*.3,y],[W*.48,y+10],[W*.9,y+10]],gray(174+i%2*48),2.0);for(let j=0;j<5;j++)band(22+j*37,y-3,5,6,249);}
  }else if(kind==='painted'){
   band(0,0,W,H,237);band(5,6,W-10,3,251);band(5,H-9,W-10,3,188);
   stroke(q,[[0,H*.5],[W,H*.5]],'#9f9f9f',2.5);
   band(W*.41,H*.48,W*.18,8,250);
  }else if(kind==='plaster'){
   for(let i=0;i<45;i++){let x=r()*W,y=r()*H,g=q.createRadialGradient(x,y,0,x,y,10+r()*21);g.addColorStop(0,gray(187+r()*53));g.addColorStop(1,'#eeeeee00');q.fillStyle=g;q.fillRect(x-34,y-34,68,68);}
   for(let i=0;i<70;i++){band(r()*W,r()*H,1+r()*2,.8,197+r()*29);}
   // Worn plaster reveals a little irregular masonry near the lower edge.
   for(let j=0;j<3;j++){const y=H-17-j*15,x=12+(j%2)*24;stroke(q,[[x,y],[x+20,y+1],[x+43,y-1],[x+60,y]],'#b5b5b5',1.3);stroke(q,[[x+20,y],[x+20,y+11]],'#c1c1c1',1.1);}

  }
  const x=(slot%4)*CELL,y=Math.floor(slot/4)*CELL;
  // Extrude edge pixels over padding, so normal mip levels do not sample
  // a neighbouring material even on small distant geometry.
  a.drawImage(t,x+PAD,y+PAD);
  a.drawImage(t,0,0,1,H,x,y+PAD,PAD,H);a.drawImage(t,W-1,0,1,H,x+PAD+W,y+PAD,PAD,H);
  a.drawImage(t,0,0,W,1,x+PAD,y,W,PAD);a.drawImage(t,0,H-1,W,1,x+PAD,y+PAD+H,W,PAD);
  for(const [sx,sy,dx,dy] of [[0,0,x,y],[W-1,0,x+PAD+W,y],[0,H-1,x,y+PAD+H],[W-1,H-1,x+PAD+W,y+PAD+H]])a.drawImage(t,sx,sy,1,1,dx,dy,PAD,PAD);
 }
 return tex(c);
}
const fieldFamilies={fieldOak:'wood',fieldCharred:'wood',fieldRoof:'roof',fieldPlaster:'plaster',fieldStone:'stone',fieldEnamel:'enamel',fieldIron:'painted',fieldPCB:'pcb',fieldRubber:'enamel',fieldPeg:'pegboard',fieldCloth:'cloth',fieldBronze:'brass',fieldWhite:'plaster',receiverFace:'enamel',receiverWeather:'roof'};
function family(col){
 if(fieldFamilies[col])return fieldFamilies[col];
 if(col==='wood'||col==='dark')return 'wood';
 if(col==='copper'||col==='patina')return 'copper';
 if(col==='gold')return 'brass';
 if(col==='slate')return 'slate';
 if(col==='stone'||col==='shadow'||col==='lime')return 'stone';
 if(col==='rust')return 'brick';
 if(col==='green')return 'foliage';
 if(col==='cream'||col==='ink')return 'enamel';
 if(/^#(77493d|573b33|aa7752|8a5542|553a32|b07850)$/.test(col))return 'roof';
 if(/^#(8c805e|b0a381|ad9974|a99873|b7a888)$/.test(col))return 'plaster';
 if(/^#(805542)$/.test(col))return 'brick';
 const color=tint(col);
 if(color.g>color.r*1.02&&color.g>color.b*1.12)return 'foliage';
 return 'stone';
}
function atlasUV(geo,kind,start=0,count=geo.attributes.position.count,uv=new Float32Array(geo.attributes.position.count*2)){
 const p=geo.attributes.position,n=geo.attributes.normal,m=[Infinity,Infinity,Infinity],mx=[-Infinity,-Infinity,-Infinity];
 for(let i=start;i<start+count;i++){const v=[p.getX(i),p.getY(i),p.getZ(i)];for(let j=0;j<3;j++){m[j]=Math.min(m[j],v[j]);mx[j]=Math.max(mx[j],v[j]);}}
 const sz=mx.map((v,i)=>v-m[i]),native=geo.attributes.uv,curved=/Cylinder|Torus|Lathe|Icosahedron|Sphere/.test(geo.type);

 const grainAxis=sz.indexOf(Math.max(...sz));const idx=kind=>F[kind]??F.enamel;
 for(let i=start;i<start+count;i++){
  let v=[p.getX(i),p.getY(i),p.getZ(i)],norm=[Math.abs(n.getX(i)),Math.abs(n.getY(i)),Math.abs(n.getZ(i))],axis=norm.indexOf(Math.max(...norm)),axes=[0,1,2].filter(k=>k!==axis),k=kind;
  // Endgrain is safe only on explicit hard faces. Smoothed GLB and
  // rounded geometry must never interpolate between atlas cells.
  if(kind==='wood'&&((geo.type==='BoxGeometry'&&norm[grainAxis]>.9999)||(geo.type==='CylinderGeometry'&&norm[1]>.9999)))k='endgrain';
  let [a,b]=axes;if(kind==='wood'&&a===grainAxis)[a,b]=[b,a];
  // Mortar courses run horizontally and grain follows longest primitive axis.
  if(kind!=='wood'&&b!==1&&a===1)[a,b]=[b,a];
  const useNative=curved&&native&&k!=='endgrain', u=.035+.93*(useNative?native.getX(i):(v[a]-m[a])/Math.max(sz[a],.0001)),vv=.035+.93*(useNative?native.getY(i):(v[b]-m[b])/Math.max(sz[b],.0001)),slot=idx(k);
  uv[i*2]=((slot%4)*CELL+PAD+INNER*u)/AT;
  uv[i*2+1]=1-(Math.floor(slot/4)*CELL+PAD+INNER*(1-vv))/AT;
 }
 geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));return geo;
}
// Authored grove silhouettes: restrained tall birches behind buildings,
// broad rounded orchard crowns, and a copper-leaf specimen at the edge.
// Dense low beds frame the visitor's landing without obstructing the view.
const groveSpecs=[
 {p:[-5.2,3.2],h:2.15,type:'orchard',r:.32},
 {p:[-5.6,.1],h:2.48,type:'birch',r:.27},
 {p:[-4.2,-4.0],h:2.50,type:'beech',r:.31},
 {p:[-1.9,-5.4],h:2.48,type:'birch',r:.27},
 {p:[1.7,-5.1],h:2.32,type:'orchard',r:.32},
 {p:[5.35,.7],h:2.4,type:'birch',r:.28},
 {p:[3.6,4.6],h:1.85,type:'beech',r:.27},
 {p:[-.15,5.5],h:1.55,type:'orchard',r:.29}
];
const frontBeds=[
 {p:[-4.28,4.35],rx:.72,rz:.48,accent:'amber'},
 {p:[-1.60,4.57],rx:.82,rz:.60,accent:'cream'},
 {p:[-.28,4.08],rx:.68,rz:.48,accent:'amber'},
 {p:[-4.45,1.00],rx:.46,rz:.64,accent:'cream'},
 {p:[-2.10,-.13],rx:.34,rz:.48,accent:'amber'},
 {p:[.75,1.10],rx:.52,rz:.40,accent:'cream'},
 {p:[4.54,.52],rx:.48,rz:.76,accent:'amber'}
];
function usableTree({p,r},angles){const[x,z]=p;return Math.hypot(x,z)<R*shape(Math.atan2(z,x))*.89&&!clearings(angles).some(([a,b,rr])=>Math.hypot(x-a,z-b)<rr+r*.90);}
function terrainMaterial(base){
 if(!turfMap){
  const c=canvas(1024),q=c.getContext('2d'),r=seeded(4913),S=1024,E=9.5,px=x=>(x+E)/(2*E)*S,py=z=>(E-z)/(2*E)*S;
  q.fillStyle='#8ba34b';q.fillRect(0,0,S,S);
  // Low brushy meadow patches, with restrained dry/verdant shifts.
  for(let i=0;i<105;i++){const x=r()*S,y=r()*S,rr=24+r()*92,g=q.createRadialGradient(x,y,0,x,y,rr);g.addColorStop(0,['#487a34b0','#d0d18b92','#6b953bb0','#c9ad6792'][i%4]);g.addColorStop(1,'#91a45c00');q.fillStyle=g;q.fillRect(x-rr,y-rr,rr*2,rr*2);}
  // The path is worn into the meadow's edges, not floating above a uniformly
  // speckled lawn. Soft shadow/straw fringe follows all authored curves.
  for(const line of paths([2.840,-.596])){
   const curve=new THREE.CatmullRomCurve3(line.map(([x,z])=>new THREE.Vector3(x,0,z)),false,'centripetal');
   const pts=curve.getPoints(75).map(v=>[px(v.x),py(v.z)]);
   q.lineCap='round';q.lineJoin='round';
   stroke(q,pts,'#9e986160',76);stroke(q,pts,'#b6a47880',55);
  }
  for(const court of courtyards){const [x,z]=court.p,r=px(court.rx)-px(0),g=q.createRadialGradient(px(x),py(z),r*.57,px(x),py(z),r*1.47);g.addColorStop(0,'#b2a179a0');g.addColorStop(1,'#b2a17900');q.fillStyle=g;q.fillRect(px(x)-r*1.5,py(z)-r*1.5,r*3,r*3);}
  // Broken brush clusters suggest short grass in the meadow, rather than
  // uniformly scattered stipple. Keep the worn lane edges largely bare.
  const pathsamples=paths([2.840,-.596]).flatMap(l=>new THREE.CatmullRomCurve3(l.map(([x,z])=>new THREE.Vector3(x,0,z)),false,'centripetal').getPoints(40));
  const nearTrail=(x,z)=>pathsamples.some(p=>Math.hypot(x-p.x,z-p.z)<.70);
  for(let i=0;i<105;i++){
    const cx=r()*S,cy=r()*S,rx=12+r()*27,ry=8+r()*21;
    if(nearTrail((cx/S*2-1)*E,(1-cy/S*2)*E))continue;
    // Brush groups share a direction but vary in length and density.
    const color=['#4b703d91','#baca6b99','#6c9145a5','#c6c27d82'][i%4];
    for(let j=0;j<24;j++){const angle=r()*Math.PI*2,rr=Math.sqrt(r()),x=cx+Math.cos(angle)*rr*rx,y=cy+Math.sin(angle)*rr*ry;
      const h=3+r()*5;stroke(q,[[x-1,y],[x,y-h*.55],[x+1.4,y-h]],color,1.25+r()*.7);}
    if(i%6===0){for(let j=0;j<6;j++){const x=cx+(r()-.5)*rx,y=cy+(r()-.5)*ry;q.fillStyle='#b9985895';q.beginPath();q.ellipse(x,y,2.2+r()*1.6,.7+r()*.7,r()*6.28,0,6.283);q.fill();}}
  }
  // Handpainted contact and dappled pools under the exact authored
  // structures. This is an illusion of local light, not extra shadow passes.
  function wash(x,z,rx,rz,core,outer){
   q.save();q.translate(px(x),py(z));q.scale(px(rx)-px(0),px(rz)-px(0));
   const g=q.createRadialGradient(0,0,.06,0,0,1);g.addColorStop(0,core);g.addColorStop(.58,core);g.addColorStop(1,outer);
   q.fillStyle=g;q.fillRect(-1,-1,2,2);q.restore();
  }
  for(const [x,z,rx,rz] of [[-.6,-.4,1.28,1.04],[1.25,-.86,1.0,.95],[-1.65,-.58,.68,.46],[-4.84,-2.55,1.32,1.20],[-.58,-4.7,1.33,1.16],[4.65,-2.92,1.12,1.0],[4.78,3.02,1.12,1.0],[-3.76,3.93,.62,.35]])
    wash(x,z,rx,rz,'#3e4b317a','#3e4b3100');
  for(const tree of groveSpecs.filter(t=>usableTree(t,[2.840,-.596]))){const[x,z]=tree.p;wash(x+.25,z+.26,.82,.70,'#49613f83','#49613f00');wash(x,z,.38,.34,'#65563d88','#65563d00');}
  for(const bed of frontBeds){const[x,z]=bed.p;wash(x,z,bed.rx*1.18,bed.rz*1.18,'#705736ae','#70573600');wash(x+.10,z-.05,bed.rx*.72,bed.rz*.72,'#60754190','#60754100');}
  // Soft amber pools beyond the warm windows and the maker's threshold.
  for(const [x,z] of [[-.6,.40],[-1.0,1.4],[-2.72,1.72],[3.05,2.5]])wash(x,z,.65,.48,'#e5be6b35','#e5be6b00');
  turfMap=tex(c);
 }
 base.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position;
  if(o.userData.ground){const uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){uv[i*2]=.5+p.getX(i)/19;uv[i*2+1]=.5+p.getZ(i)/19;}o.geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2));o.material=new THREE.MeshStandardMaterial({map:turfMap,color:'#b9da90',emissive:'#759b43',emissiveMap:turfMap,emissiveIntensity:.48,vertexColors:!!o.geometry.attributes.color,roughness:.97});}
  else if(o.name==='IslandUnderside'){if(!rockMap){const c=canvas(256),q=c.getContext('2d'),r=seeded(9923);q.fillStyle='#d8cec2';q.fillRect(0,0,256,256);for(let i=0;i<14;i++){const y=i*256/14;stroke(q,Array.from({length:9},(_,j)=>[j*32,y+Math.sin(j*1.6+i)*2]),'#a69c94',1.6+r());stroke(q,[[0,y+3],[256,y+3]],'#e9dbca',1.2);}rockMap=tex(c,true);}
   const m=o.material.clone();m.map=rockMap;m.bumpMap=null;m.bumpScale=0;m.needsUpdate=true;paintLit(m,.44);o.material=m;
  }
 });
}
function craftMaterial(){if(!craftMap)craftMap=makeAtlas();mat.map=craftMap;mat.needsUpdate=true;return mat;}
function pathMaterial(){if(!clayMap){
 const c=canvas(256),q=c.getContext('2d'),r=seeded(4563);q.fillStyle='#edddc1';q.fillRect(0,0,256,256);
 for(let i=0;i<145;i++){const x=r()*256,y=r()*256,rr=.6+r()*2.0;for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){const xx=x+dx*256,yy=y+dy*256;q.fillStyle=i%3?'#c6b49559':'#f8ead065';q.beginPath();q.ellipse(xx,yy,rr,rr*.55,r()*3,0,6.283);q.fill();}}
 clayMap=tex(c,true);
 }groundMat.map=clayMap;groundMat.needsUpdate=true;return groundMat;}

function tint(n){return new THREE.Color(P[n]||n);}
class Batch {
 constructor(name){this.name=name;this.parts=[];}
 add(geo,col,x=0,y=0,z=0,rx=0,ry=0,rz=0,scale=[1,1,1],quat=null){
   geo.scale(...scale);if(!geo.attributes.normal)geo.computeVertexNormals();atlasUV(geo,family(col));if(geo.index)geo=geo.toNonIndexed();if(quat)geo.applyQuaternion(quat);else{geo.rotateX(rx);geo.rotateY(ry);geo.rotateZ(rz);}geo.translate(x,y,z);
   for(const a of Object.keys(geo.attributes))if(!['position','normal','uv'].includes(a))geo.deleteAttribute(a);
   if(!geo.attributes.normal)geo.computeVertexNormals();
   const p=geo.attributes.position,n=geo.attributes.normal,arr=new Float32Array(p.count*3),color=tint(col),v=new THREE.Color();
   for(let i=0;i<p.count;i++){const grain=1+.025*Math.sin(p.getX(i)*3+p.getY(i)*2+p.getZ(i)*3);v.copy(color).multiplyScalar((.88+Math.max(0,n.getY(i))*.17-Math.max(0,-n.getY(i))*.13)*grain).toArray(arr,i*3);}geo.setAttribute('color',new THREE.BufferAttribute(arr,3));this.parts.push(geo);return this;
 }
 box(w,h,d,col,x,y,z,rx=0,ry=0,rz=0){return this.add(new THREE.BoxGeometry(w,h,d),col,x,y,z,rx,ry,rz);}
 cyl(rt,rb,h,col,x,y,z,N=10,rx=0,ry=0,rz=0){return this.add(new THREE.CylinderGeometry(rt,rb,h,N),col,x,y,z,rx,ry,rz);}
 sphere(r,col,x,y,z,s=[1,1,1],detail=0){return this.add(new THREE.IcosahedronGeometry(r,detail),col,x,y,z,0,0,0,s);}
 torus(r,t,col,x,y,z,rx=0,ry=0,rz=0,arc=6.283,N=18,n=5){return this.add(new THREE.TorusGeometry(r,t,n,N,arc),col,x,y,z,rx,ry,rz);}
 beam(a,b,w,col,round=false){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),L=d.length(),m=A.clone().lerp(B,.5),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()),g=round?new THREE.CylinderGeometry(w*.5,w*.5,L,6):new THREE.BoxGeometry(w,L,w);return this.add(g,col,m.x,m.y,m.z,0,0,0,[1,1,1],q);}
 finish(parent,material=mat,ground=false){if(!this.parts.length)return;if(material===mat)material=craftMaterial();const merged=mergeGeometries(this.parts);this.parts.forEach(p=>p.dispose());if(!merged)throw Error('workshop batch merge '+this.name);merged.computeBoundingSphere();const m=new THREE.Mesh(merged,material);m.name=this.name;m.castShadow=false;m.receiveShadow=ground;m.userData.noCollide=true;if(ground)m.userData.ground=true;parent.add(m);return m;}
}
function group(dress,name,center,yaw,colliders=[]){const g=new THREE.Group();g.name=name;g.position.set(center[0],0,center[1]);g.rotation.y=yaw;g.userData.colliders=colliders;dress.add(g);return g;}
function station(dress,name,center,spot,colliders){
 const g=group(dress,'Workshop'+name,center,Math.atan2(spot[0]-center[0],spot[1]-center[1]),colliders);
 return {g,s:new Batch('Workshop'+name+'Silhouette'),d:new Batch('WorkshopSliceDetail'+name),l:new Batch('WorkshopSliceDetail'+name+'Lamp')};
}
let plaques=[];
function plaque(g,name,kicker,y,z,w=1.15){
 // A single texture/mesh per station: etched dark enamel with restrained cream.
 const c=document.createElement('canvas');c.width=384;c.height=112;let q=c.getContext('2d');
 q.fillStyle='#203337';q.fillRect(0,0,384,112);q.strokeStyle='#a78b60';q.lineWidth=4;q.strokeRect(7,7,370,98);q.textAlign='center';q.fillStyle='#f4dfba';q.font='bold 35px Georgia, serif';q.fillText(name,192,46);q.font='600 18px system-ui';q.fillStyle='#82bdb0';q.fillText(kicker,192,77);q.fillStyle='#c7a065';for(const x of [18,365]){q.beginPath();q.arc(x,55,4,0,Math.PI*2);q.fill();}
 const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w*.292),new THREE.MeshBasicMaterial({map,toneMapped:false}));
 m.position.set(0,y,z);m.name='WorkshopSliceDetailPlaque'+name.replace(/\W/g,'');m.userData.noCollide=true;g.add(m);
}
function trimPost(b,x,z,H=1.9){
 b.box(.14,H,.14,'dark',x,H/2,z).box(.19,.09,.19,'lime',x,.055,z).box(.18,.045,.18,'gold',x,H-.14,z).box(.20,.07,.20,'wood',x,H,z);
}
function lantern(s,l,x,y,z,t=.9){
 s.box(.15*t,.04*t,.15*t,'dark',x,y-.095*t,z).box(.18*t,.045*t,.18*t,'copper',x,y+.10*t,z);
 for(const i of [-1,1])for(const j of [-1,1])s.box(.013*t,.20*t,.013*t,'gold',x+i*.07*t,y,z+j*.07*t);
 s.cyl(0,.13*t,.075*t,'dark',x,y+.16*t,z,4);l.box(.115*t,.16*t,.115*t,'light',x,y,z);
}
function finish(x,title,kicker,y,z,w){x.s.parts.push(...x.d.parts);x.d.parts=[];x.s.finish(x.g);x.l.finish(x.g,hot);plaque(x.g,title,kicker,y,z,w);}
// West ridge — a little open-air theatre. Real Roku remote paces its screen,
// surrounded by a monumental projector arch and scalloped copper marquee.
function theatre(dress){
 const a=station(dress,'SignalTheatre',centers.tv,spots['roku-takeover'],[[-.80,-.2,.16],[.80,-.2,.16],[-.60,-.76,.20],[.60,-.76,.20]]);
 const {s,d,l,g}=a;
 s.box(1.95,.115,1.40,'slate',0,.057,-.05).box(1.78,.08,1.24,'stone',0,.15,-.05).box(1.62,.075,.92,'ink',0,.24,-.25);
 for(const sign of [-1,1]){s.box(.24,1.95,.28,'wood',sign*.80,1.18,-.3).box(.29,.15,.34,'lime',sign*.8,.28,-.3).box(.29,.10,.32,'gold',sign*.8,2.12,-.3);s.beam([sign*.8,1.8,-.30],[sign*.43,2.23,-.30],.18,'dark');s.box(.43,.18,.82,'rust',sign*.65,.43,-.55);}
 // A terraced stone proscenium has a true arch rather than a generic sign.
 s.box(1.92,.16,.66,'dark',0,2.10,-.29).box(2.05,.09,.72,'copper',0,2.22,-.29).box(1.74,.07,.08,'gold',0,2.06,.07);
 const R=.89,cy=1.83;for(let k=0;k<13;k++){const a=(k+.5)*Math.PI/13;const X=Math.cos(a)*R,Y=cy+Math.sin(a)*R;s.box(.16,.225,.49,k%2?'patina':'copper',X,Y,-.30,0,0,a);d.box(.16,.18,.032,'gold',X,Y,-.035,0,0,a);}
 s.box(.27,.52,.78,'slate',-.74,.39,-.35).box(.27,.52,.78,'slate',.74,.39,-.35);
 for(const x of [-.74,.74]){d.box(.29,.06,.82,'copper',x,.69,-.35);d.box(.12,.30,.018,'wood',x,.38,.057);for(let j=0;j<3;j++)d.box(.095,.025,.018,'gold',x,.28+.10*j,.081);}
 for(let i=0;i<9;i++){let x=(i-4)*.205;d.box(.10,.03,.43,i%2?'gold':'patina',x,2.282,-.30).box(.055,.045,.055,'gold',x,2.05,.14);}
 for(const sign of [-1,1]){
  for(let i=0;i<4;i++)d.box(.045,.21,.018,'gold',sign*.79,1.2+i*.16,-.135);
  d.box(.24,.32,.24,'slate',sign*.57,.63,-.5); d.cyl(.10,.10,.03,'ink',sign*.57,.65,-.36,12,Math.PI/2); lantern(d,l,sign*.8,1.68,-.13,1);
 }
 l.box(1.66,.020,.04,'light',0,2.16,.11);
 // Plaque is ahead of the ornamental fascia rivets, never behind them.
 finish(a,'SIGNAL THEATRE','01  /  ROKU & ECP',1.96,.205,1.25);
 return g;
}
// South ridge — the loggia is an open four-post carpentry bay. Its
// an unmistakable peaked copper gable frames the original Owl OS desk.
function loggia(dress){
 if(['I','J','K','L','M','N'].includes(WS_FORM)){
  // Rear-supported timber shelter creates an actual open lateral workroom.
  // The visitor walks out of the terminal court without a front roof post.
  const a=station(dress,'CodeLoggia',centers.desk,spots['owl-os'],[[-.84,-.59,.15],[.84,-.59,.15]]),{s,d,l,g}=a;
  s.box(2.04,.10,1.37,'stone',0,.05,-.04).box(1.95,.065,1.28,'wood',0,.125,-.04);
  for(const x of [-.84,.84]){trimPost(s,x,-.59,1.85);s.beam([x,1.30,-.57],[x,1.95,.13],.095,'wood');s.beam([x,1.80,-.58],[x,1.80,.37],.10,'dark');lantern(d,l,x,1.40,-.50,.58);}
  s.box(2.03,.14,.14,'dark',0,1.85,-.59);s.box(1.86,.10,.13,'wood',0,.68,-.63);
  const tilt=.19;s.box(2.12,.09,1.23,'patina',0,2.00,-.12,tilt);for(const x of [-1.04,1.04])s.box(.05,.11,1.28,'copper',x,2.02,-.12,tilt);
  for(let x=-.85;x<=.86;x+=.28)d.box(.027,.022,1.17,'gold',x,2.059,-.12,tilt);
  s.box(1.42,.18,.065,'dark',0,1.85,.46);s.box(1.45,.035,.080,'copper',0,1.95,.46);
  d.box(.19,.27,.14,'copper',-.63,.78,-.60).cyl(.075,.075,.24,'patina',.60,.77,-.60,8);
  finish(a,'CODE LOGGIA','02  /  OWL OS',1.85,.51,1.20);return g;
 }
 const a=station(dress,'CodeLoggia',centers.desk,spots['owl-os'],[[-.87,-.58,.14],[.87,-.58,.14],[-.87,.56,.15],[.87,.56,.15]]);
 const {s,d,l,g}=a;
 s.box(2.1,.105,1.45,'stone',0,.053,-.02).box(1.94,.065,1.28,'wood',0,.13,-.02);
 for(const x of [-.87,.87])for(const z of [-.58,.56])trimPost(s,x,z,1.72);
 s.box(2.14,.16,.16,'dark',0,1.73,.56).box(2.14,.16,.16,'dark',0,1.73,-.58);
 const pitch=Math.atan(.48),ridge=2.31,xm=.53,mid=ridge-xm*.48,roofW=1.20;
 for(const x of [-1,1]){
   s.box(roofW,.10,1.72,'patina',x*xm,mid,-.015,0,0,-x*pitch)
    .box(.055,.12,1.79,'copper',x*1.075,ridge-1.075*.48,-.015,0,0,-x*pitch)
    .beam([x*.87,1.29,.55],[x*.57,1.69,.55],.075,'wood')
    .beam([0,ridge-.035,.63],[x*1.06,ridge-1.06*.48-.035,.63],.10,'dark')
    .beam([0,1.79,.63],[0,ridge-.055,.63],.08,'wood');
   // Straight standing seams along the roof's true fall, no floating caps.
   for(let i=0;i<7;i++){const z=-.76+i*.245;d.box(1.13,.028,.028,i%2?'copper':'gold',x*xm,mid+.065,z,0,0,-x*pitch);}
 }
 s.box(.14,.105,1.80,'copper',0,ridge+.014,-.015);s.box(.16,.035,1.83,'gold',0,ridge+.075,-.015);
 // A front gable fascia anchors the enamel sign to solid timber, in front
 // of the posts and high enough to leave both pendant lamps entirely clear.
 s.box(1.61,.36,.10,'dark',0,1.78,.68).box(1.61,.035,.12,'copper',0,1.965,.68);
 // Open sides leave the original monitor visible from ground level.
 for(const x of [-1,1]){
  for(let k=0;k<3;k++){d.box(.032,.46,.28,'wood',x*.86,.60+k*.15,-.53+k*.17);}
  lantern(d,l,x*.81,1.31,.56,.66);
 }
 d.box(.95,.09,.15,'dark',0,.60,-.63).box(.18,.25,.15,'copper',-.35,.77,-.61).cyl(.07,.07,.27,'patina',.26,.78,-.61,8);
 finish(a,'CODE LOGGIA','02  /  OWL OS',1.80,.744,1.28);return g;
}
// East ridge — bronze key arch. Open center, carved lock-shaped silhouette,
// brass electrical contacts and original collectible ring on an ivory cradle.
function keyGuild(dress){
 const a=station(dress,'KeyGuild',centers.key,spots['ring-unlock'],[[-.78,-.10,.16],[.78,-.10,.16],[0,.60,.14]]);
 const {s,d,l,g}=a;
 s.cyl(1.0,1.07,.10,'slate',0,.055,0,12).cyl(.91,.98,.05,'stone',0,.13,0,12).torus(.92,.027,'gold',0,.17,0,Math.PI/2,0,0,Math.PI*2,24,4);
 for(const x of [-1,1]){s.cyl(.17,.25,.23,'stone',x*.77,.22,-.13,8).cyl(.12,.16,.79,'copper',x*.77,.70,-.13,8).cyl(.22,.17,.14,'patina',x*.77,1.14,-.13,8);}
 // True curved metal arc; copper shell with contrast inlay. The opening
 // remains uncluttered on approach; decorative cross-braces are overhead.
 s.torus(.785,.105,'patina',0,1.16,-.13,0,0,0,Math.PI,20,6).torus(.785,.035,'gold',0,1.16,-.01,0,0,0,Math.PI,20,5);
 s.cyl(.14,.21,.23,'copper',0,2.05,-.13,8).sphere(.12,'gold',0,2.23,-.13);
 for(let i=0;i<9;i++){const th=(i+.5)*Math.PI/9,xx=.785*Math.cos(th),yy=1.16+.785*Math.sin(th);d.box(.11,.10,.025,'gold',xx,yy,.012,0,0,th);l.box(.020,.046,.019,'teal',xx,yy,.031,0,0,th);}
 // Ivory cradle sits just outside the walkable exhibit ring; the actual ring
 // moves and bobs here, and can be carried across to the Code Loggia.
 s.cyl(.21,.29,.075,'stone',0,.22,.60,12).cyl(.145,.18,.28,'patina',0,.40,.60,8).cyl(.24,.18,.07,'gold',0,.57,.60,12).cyl(.19,.23,.045,'cream',0,.625,.60,12);
 d.torus(.173,.012,'gold',0,.651,.60,Math.PI/2,0,0,6.283,16,4);l.torus(.14,.012,'teal',0,.654,.60,Math.PI/2,0,0,6.283,16,4);
 for(const x of [-1,1]){d.box(.12,.32,.018,'dark',x*.77,.73,.015);for(let j=0;j<3;j++)d.box(.085,.02,.02,'gold',x*.77,.63+j*.07,.038);}
 s.box(.99,.285,.10,'dark',0,.34,.83);finish(a,'KEY GUILD','03  /  RING UNLOCK',.35,.887,.94);return g;
}
// North-east ridge — a listening station, sculpted radio observatory with
// a real legacy pulsing mast framed by an open air copper dish.
function signalGarden(dress){
 const a=station(dress,'ListeningGarden',centers.mast,spots['cat-finder'],[[-.62,-.48,.17],[.62,-.48,.17],[0,-.17,.18]]);
 const {s,d,l,g}=a;
 s.cyl(.94,1.06,.105,'stone',0,.055,-.10,12).cyl(.77,.85,.06,'slate',0,.14,-.10,12);
 for(const x of [-1,1]){s.cyl(.075,.19,.82,'patina',x*.62,.52,-.48,8);s.beam([x*.62,.22,-.48],[x*.21,1.56,-.48],.10,'dark');s.beam([x*.60,.38,-.48],[x*.28,1.20,.1],.065,'gold');}
 s.box(.75,.18,.52,'wood',0,.28,-.54).box(.70,.055,.48,'copper',0,.40,-.54);
 // Parabolic concave dish profile made as rings, facing sky/front. The
 // delicately segmented copper lip reads as a radio instrument from distance.
 const prof=[[0,0],[.17,.012],[.39,.08],[.65,.21],[.84,.37],[.86,.405],[.86,.45],[.82,.42],[.61,.26],[.37,.13],[.17,.06],[0,.045]].map(([x,y])=>new THREE.Vector2(x,y));
 s.add(new THREE.LatheGeometry(prof,24),'patina',0,1.85,-.48,Math.PI*.27,0,0);
 s.torus(.855,.038,'copper',0,2.12,-.21,Math.PI/2+Math.PI*.27,0,0,Math.PI*2,24,5);
 for(let i=0;i<8;i++){const t=i*Math.PI/4;const x=Math.cos(t)*.77,z=Math.sin(t)*.77;d.beam([x,2.08-z*.65,-.21+z*.58],[0,2.15,.1],.02,'gold',true);}
 s.beam([-.38,1.98,-.35],[0,2.40,.22],.039,'dark',true).beam([.38,1.98,-.35],[0,2.40,.22],.039,'dark',true);l.sphere(.06,'teal',0,2.4,.22,[1,1,1],1);
 for(const x of [-1,1]){d.box(.18,.19,.14,'ink',x*.59,.36,.22);l.box(.11,.035,.015,'teal',x*.59,.37,.295);d.cyl(.08,.09,.035,'gold',x*.59,.48,.22,8);}
 finish(a,'LISTENING GARDEN','04  /  CAT FINDER',.63,.78,1.16);return g;
}
// One continuous colour field shared by every path vertex, including the
// courtyard wedges and both route edges. Texture aggregate provides detail;
// tessellation itself must not appear as alternating polygon bands.
function clayTint(x,z){return .965+.018*Math.sin(x*1.65+z*.92)+.012*Math.cos(z*2.0-x*.58);}
// Shared-street paving: the Foundry's paths are one planar ownership
// partition. Junctions no longer paint a rim across the entrance to another
// path. Identical world UVs and normals join every clipped fragment.
const PAVE_EPS=1e-8;
function pathArea(p){let a=0;for(let i=0;i<p.length;i++){const u=p[i],v=p[(i+1)%p.length];a+=u[0]*v[1]-v[0]*u[1];}return a*.5;}
function pathClean(p){let out=p.filter((v,i)=>!i||Math.hypot(v[0]-p[i-1][0],v[1]-p[i-1][1])>1e-6);if(out.length>2&&Math.hypot(out[0][0]-out.at(-1)[0],out[0][1]-out.at(-1)[1])<1e-6)out.pop();
 if(out.length<3||Math.abs(pathArea(out))<PAVE_EPS)return [];
 if(pathArea(out)<0)out.reverse();return out;
}
const PATH_BOUNDS=new WeakMap();
function pathBounds(p){let b=PATH_BOUNDS.get(p);if(b)return b;b=[Infinity,-Infinity,Infinity,-Infinity];for(const [x,z] of p){b[0]=Math.min(b[0],x);b[1]=Math.max(b[1],x);b[2]=Math.min(b[2],z);b[3]=Math.max(b[3],z);}PATH_BOUNDS.set(p,b);return b;}
function pathOverlap(a,b){return a[0]<b[1]+1e-7&&a[1]>b[0]-1e-7&&a[2]<b[3]+1e-7&&a[3]>b[2]-1e-7;}
function halfPath(poly,a,b,inside=true){
 if(!poly.length)return [];
 const dx=b[0]-a[0],dz=b[1]-a[1],sign=inside?1:-1,dist=p=>sign*(dx*(p[1]-a[1])-dz*(p[0]-a[0])),out=[];
 for(let i=0;i<poly.length;i++){const u=poly[i],v=poly[(i+1)%poly.length],A=dist(u),B=dist(v),aIn=A>=-PAVE_EPS,bIn=B>=-PAVE_EPS;
  if(aIn)out.push(u);
  if(aIn!==bIn&&Math.abs(A-B)>PAVE_EPS){const t=Math.max(0,Math.min(1,A/(A-B)));out.push([u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t]);}
 }
 return pathClean(out);
}
function pathMinus(poly,clip){
 if(!pathOverlap(pathBounds(poly),pathBounds(clip))||!pathIntersection(poly,clip).length)return [poly];
 const outside=[];let active=poly;
 for(let i=0;i<clip.length&&active.length;i++){const a=clip[i],b=clip[(i+1)%clip.length],part=halfPath(active,a,b,false);if(part.length)outside.push(part);active=halfPath(active,a,b,true);}
 return outside;
}
function pathIntersection(p,clip){for(let i=0;i<clip.length&&p.length;i++)p=halfPath(p,clip[i],clip[(i+1)%clip.length],true);return p;}
function pathUnion(polys){const done=[];for(const poly of polys){let rest=[pathClean(poly)].filter(p=>p.length);for(const owned of done){if(!rest.length)break;rest=rest.flatMap(p=>pathMinus(p,owned));}done.push(...rest);}return done;}
const LANTERNS=[[-4.70,.80],[-1.88,.82],[-1.8,2.70],[-.28,2.88],[4.16,1.25],[2.1,-.42],[2.2,-3.85],[-2.58,-3.05]];
const REST_BENCH={x:-3.05,z:5.02,yaw:-.58};
const WAYPOST=[-3.72,2.77];
const laneWidth=i=>i===0?1.16:i>=7?1.06:i===5?.80:.90;
function pathPolys(angles,inset=0){
 const polys=[],lines=paths(angles);
 // Courtyards come first and own their junctions. Slightly wider shoulders
 // stay within the existing landscape clearings; no change to station poses.
 for(const {p,rx,rz,phase} of courtyards){
  const scale=(inset===0?1.09:1)-inset*.12;
  const ring=Array.from({length:14},(_,i)=>{const a=i*2*Math.PI/14,k=(1+.12*Math.sin(a*3+phase)+.055*Math.sin(a*5-phase))*scale;return [p[0]+Math.cos(a)*rx*k,p[1]+Math.sin(a)*rz*k]});
  for(let i=0;i<ring.length;i++)polys.push([p,ring[i],ring[(i+1)%ring.length]]);
 }
 for(let i=0;i<lines.length;i++){
  const line=lines[i],w=laneWidth(i)-inset,curve=new THREE.CatmullRomCurve3(line.map(([x,z])=>new THREE.Vector3(x,0,z)),false,'centripetal'),n=Math.max(3,Math.ceil(curve.getLength()/.20)),edges=[];
  for(let j=0;j<=n;j++){const p=curve.getPoint(j/n),t=curve.getTangent(j/n),half=(w-(i>=7?.24*Math.max(0,1-j/4):0))*.5;edges.push([[p.x-t.z*half,p.z+t.x*half],[p.x+t.z*half,p.z-t.x*half]]);}
  for(let j=1;j<edges.length;j++){const[a,b]=edges[j-1],[c,d]=edges[j];const q=pathClean([a,b,d,c]);let convex=q.length===4;
   for(let k=0;k<4&&convex;k++){const u=q[k],v=q[(k+1)%4],w=q[(k+2)%4];if((v[0]-u[0])*(w[1]-v[1])-(v[1]-u[1])*(w[0]-v[0])<-1e-7)convex=false;}
   if(convex)polys.push(q);else polys.push([a,b,c],[b,d,c]);}
 }
 return pathUnion(polys);
}
function pathArtGeo(polys,edge=false){
 const pos=[],colors=[],uv=[],pale=tint(edge?'#c6b391':'#f0ddba'),court=tint('#f0e5cb'),y=.027;
 for(const poly of polys)for(let i=1;i<poly.length-1;i++){
  const a=poly[0],b=poly[i+1],c=poly[i];
  if(Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))<PAVE_EPS)continue;
  for(const [x,z] of [a,b,c]){
   const cf=edge?0:Math.max(0,...courtyards.map(q=>Math.max(0,1-Math.hypot((x-q.p[0])/q.rx,(z-q.p[1])/q.rz))));
   const col=pale.clone().lerp(court,cf*.72).multiplyScalar(clayTint(x,z));
   pos.push(x,y,z);colors.push(col.r,col.g,col.b);uv.push(x*.75,z*.75);
  }
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;
}
export function workshopPlacement(angles){
 const inner=pathPolys(angles,.19),outer=pathPolys(angles),edge=outer.flatMap(p=>[p]);
 let rim=edge;for(const p of inner)rim=rim.flatMap(q=>pathMinus(q,p));
 const x=REST_BENCH.x,z=REST_BENCH.z,yaw=REST_BENCH.yaw;
 const colliders=[...LANTERNS.map(([x,z])=>[x,z,.13]),[...WAYPOST,.11]];
 for(const u of [-.28,0,.28])colliders.push([x+Math.cos(yaw)*u,z-Math.sin(yaw)*u,.15]);
 return {outer,inner,rim,colliders,lanterns:LANTERNS,bench:REST_BENCH,post:WAYPOST};
}
function pathsArt(dress,angles){
 const pth=new THREE.Group();pth.name='WorkshopTrail';pth.userData.noCollide=true;dress.add(pth);
 const lines=paths(angles),placement=workshopPlacement(angles),pieces=[pathArtGeo(placement.rim,true),pathArtGeo(placement.inner)];
 const geo=mergeGeometries(pieces);pieces.forEach(g=>g.dispose());const mesh=new THREE.Mesh(geo,pathMaterial());mesh.name='WorkshopPathWalk';mesh.userData.noCollide=true;mesh.userData.ground=true;pth.add(mesh);
 // Collision-only sibling, so the decorative merged paving and lights remain
 // noncolliding. Tight footprints protect the real furniture, not whole batches.
 const solid=new THREE.Group();solid.name='WorkshopTrailFurnitureColliders';solid.userData.colliders=placement.colliders;dress.add(solid);
 const furniture=new Batch('WorkshopSliceDetailTrailFurniture'),lights=new Batch('WorkshopSliceDetailTrailGlow'),stones=new Batch('WorkshopSliceDetailTrailCobbles'),rnd=seeded(3962);
 // Eight wayfinding lights, never on the walkable ribbon. Leave Atlas' ground
 // resident and camera meadow untouched; no extra lamp in that reserved area.
 for(const [x,z] of LANTERNS){
  lantern(furniture,lights,x,.51,z,.82);furniture.box(.09,.38,.09,'dark',x,.21,z).box(.18,.085,.18,'stone',x,.05,z);
 }
 // Only arrival thresholds carry fitted cobbles. No loose strips at project
 // rings or stacked Maker Yard junction courses.
 for(let j=7;j<lines.length;j++){
 const line=lines[j],c=new THREE.CatmullRomCurve3(line.map(p=>new THREE.Vector3(p[0],.034,p[1])),false,'centripetal');
 for(let row=0;row<2;row++){
  const t=.12+row*.05,p=c.getPoint(t),dir=c.getTangent(t),yaw=Math.atan2(dir.x,dir.z);
  for(let k=-1;k<=1;k++){
   const a=k*.22,xx=p.x-dir.z*a,zz=p.z+dir.x*a;
   stones.box(.20+rnd()*.025,.009,.17,['#857d6b','#9b907a','#918876'][(k+row+4)%3],xx,.0345,zz,0,yaw,0);
  }
 }
 }
 // A landing rest bench faces the arrival spur and village court. Its
 // timber back is on the landscape side, not between guest and seat.
 const {x:X,z:Z,yaw}=REST_BENCH;
 const at=(u,v)=>[X+Math.cos(yaw)*u+Math.sin(yaw)*v,Z-Math.sin(yaw)*u+Math.cos(yaw)*v];
 furniture.box(.85,.09,.23,'wood',X,.25,Z,0,yaw);
 for(const h of [.38,.47]){const [x,z]=at(0,.10);furniture.box(.84,.063,.048,'wood',x,h,z,0,yaw);furniture.box(.85,.012,.052,'gold',x,h+.029,z,0,yaw);}
 for(const off of [-.32,.32]){let [x,z]=at(off,0);furniture.box(.09,.22,.20,'stone',x,.13,z,0,yaw);[x,z]=at(off,.105);furniture.box(.052,.25,.065,'dark',x,.36,z,0,yaw);}

 // Tiny hand-built direction marker at the Maker Yard's western split.
 const [postX,postZ]=WAYPOST;furniture.box(.10,.93,.10,'dark',postX,.475,postZ).box(.15,.12,.15,'stone',postX,.075,postZ);
 for(let j=0;j<2;j++){
 const yaw=j*.4,Y=.73+j*.17,X=postX+.13;
 furniture.box(.62,.14,.045,j?'patina':'wood',X,Y,postZ,0,yaw,0).box(.055,.14,.05,'gold',postX+.44,Y,postZ);
 // Raised brass wayfinding arrows on both faces, legible from the landing
 // and yard; the beam/board is the same already-batched sign.
 for(const face of [-1,1]){
  const tx=(u,v)=>[X+Math.cos(yaw)*u+Math.sin(yaw)*v,postZ-Math.sin(yaw)*u+Math.cos(yaw)*v],z=face*.027,dir=j?-1:1;
  const [ax,az]=tx(-dir*.06,z);furniture.box(.28,.023,.012,'cream',ax,Y,az,0,yaw,0);
  const [bx,bz]=tx(dir*.14,z);const arrow=new THREE.Shape();arrow.moveTo(-dir*.065,-.051);arrow.lineTo(dir*.065,0);arrow.lineTo(-dir*.065,.051);arrow.closePath();
  furniture.add(new THREE.ShapeGeometry(arrow),'gold',bx,Y,bz,face===-1?Math.PI:0,yaw,0);
 }
 }
 furniture.parts.push(...stones.parts);stones.parts=[];furniture.finish(pth);lights.finish(pth,hot);
}
function landscaping(dress,angles,heightAt){
 const s=new Batch('WorkshopSliceDetailWindbreakBase'),d=new Batch('WorkshopSliceDetailWindbreak'),out=[];
 const clear=clearings(angles),rnd=seeded(9473);
 const palette={orchard:['#526e45','#789450','#9cae69','#c0c87f'],birch:['#576f48','#789554','#a1b56f','#c8cb86'],beech:['#6b7045','#9a8553','#bc995d','#d4ab6b']};
 for(const spec of groveSpecs){
  if(!usableTree(spec,angles)||heightAt&&Math.abs((heightAt(...spec.p)??.02)-.02)>.033)continue;
  const [x,z]=spec.p,{h,type,r}=spec;out.push([x,z,r]);const birch=type==='birch',bark=birch?'#b9ab8c':'wood',c=palette[type],tw=birch?.12:.19;
  const rootX=x+.06,rootZ=z-.08,lean=(rnd()-.5)*.16,top=[x+lean,h*.82,z+.05];
  // Foot flares, crooked taper and articulated branches break the silhouette.
  s.cyl(tw*.55,tw, h*.53,bark,x,h*.265,z,8);
  s.beam([x,h*.45,z],top,tw*.9,bark,true);
  for(let k=0;k<3;k++){const a=k*2.09+.4;s.beam([x,.23,z],[x+Math.cos(a)*.31,.07,z+Math.sin(a)*.31],tw*.45,'dark',true);}
  if(birch)for(let i=0;i<4;i++){const y=.25+i*.25;s.torus(tw*.75-i*.009,.018,'dark',x,y,z,Math.PI/2,0,0,4.2,8,3);}
  const branches=birch?[[ -.22,.63,.17,.28],[.20,.80,-.23,.30],[-.12,.93,.09,.27],[.21,.96,.15,.22]]:[[-.43,.66,.05,.40],[.41,.71,-.1,.45],[-.22,.84,-.31,.39],[.1,.88,.31,.44],[.10,.99,-.05,.39]];
  branches.forEach(([bx,by,bz,rr],k)=>{
   const br=[x+bx,h*by,z+bz];s.beam([x,h*(.43+k*.047),z],br,tw*.38,bark,true);
   const scale=birch?[.85,1.0,.86]:[1,.68,.92];
   const crown=new THREE.IcosahedronGeometry(rr,1),v=crown.attributes.position;
   for(let n=0;n<v.count;n++){const x0=v.getX(n),y0=v.getY(n),z0=v.getZ(n),m=1+.12*Math.sin(x0*19+y0*11+z0*15+k*3);v.setXYZ(n,x0*m,y0*m,z0*m);}
   crown.computeVertexNormals();s.add(crown,c[k%3],br[0],br[1],br[2],0,0,0,scale);
   s.sphere(rr*.68,c[(k+1)%4],br[0]+.13,br[1]+rr*.26,br[2]-.11,scale,0);
   s.sphere(rr*.43,c[3],br[0]-.10,br[1]+rr*.47,br[2]+.10,[1,.60,.82],0);
  });
  for(let k=0;k<3;k++){const a=k*2.1;d.sphere(.22,k%2?'stone':'shadow',rootX+.29*Math.cos(a),.09,rootZ+.29*Math.sin(a),[1,.50,.84]);}
 }
 // Low meadow pockets, broad-leaf ferns and tiny copper wildflowers. They
 // intentionally cluster along the route rather than blanket the entire lawn.
 for(let i=0;i<100;i++){let a=rnd()*Math.PI*2,r=1.2+rnd()*4.7,x=Math.cos(a)*r,z=Math.sin(a)*r;if(heightAt&&Math.abs((heightAt(x,z)??.02)-.02)>.025||r>R*shape(a)*.88||clear.some(([X,Z,R])=>Math.hypot(x-X,z-Z)<R+.12)||out.some(([X,Z,R])=>Math.hypot(x-X,z-Z)<R+.25))continue;
  const h=.12+rnd()*.28;for(let k=0;k<4;k++){const b=k*1.57+rnd()*.4,dx=Math.cos(b)*h*.8,dz=Math.sin(b)*h*.8;d.add(new THREE.ConeGeometry(.055,h,3),'#95a879',x+dx*.47,.065+h*.24,z+dz*.47,Math.sin(b)*.85,0,-Math.cos(b)*.85,[1,1,.62]);}
  if(i%3===0){d.beam([x,.02,z],[x+.03,h,z+.02],.012,'green',true).sphere(.045,i%2?'#f8cf89':'#cc895b',x+.03,h,z+.02,[1,.48,1],0);}
  else d.sphere(.07,'#a1a08c',x+.19,.05,z-.09,[1,.5,.8]);
 }
 const g=new THREE.Group();g.name='WorkshopTerracedWindbreak';g.userData.colliders=out;dress.add(g);s.parts.push(...d.parts);d.parts=[];s.finish(g);
}
// Tiny blossoms formerly consisted of several opaque icospheres each.
// A scalloped double-sided open bloom and short stem read the same at the
// visitor camera, with 16 triangles instead of a stack of hidden volume.
function bloom(B,x,y,z,r,col){
 const P=[],N=12;
 for(let i=0;i<N;i++){const a=i*6.283/N,b=(i+1)*6.283/N,rr=i%2?r*.62:r,ss=(i+1)%2?r*.62:r;
  P.push(x,y-.015,z,x+Math.cos(b)*ss,y,z+Math.sin(b)*ss,x+Math.cos(a)*rr,y,z+Math.sin(a)*rr);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();B.add(g,col);
 // Four triangles, rounded diamond stamens set on the petal center.
 const h=.009,d=r*.25,tip=[x,y+h,z],points=[[x-d,y,z],[x,y,z-d],[x+d,y,z],[x,y,z+d]],A=[];
 for(let i=0;i<4;i++)A.push(...tip,...points[i],...points[(i+1)%4]);
 const core=new THREE.BufferGeometry();core.setAttribute('position',new THREE.Float32BufferAttribute(A,3));core.computeVertexNormals();B.add(core,'cream');
}
function gardenBeds(dress,angles,phone=false,heightAt){
 const clear=[...clearings(angles),...LANTERNS.map(([x,z])=>[x,z,.28]),[...WAYPOST,.30],[REST_BENCH.x,REST_BENCH.z,.55]],rng=seeded(11821),west=new Batch('WorkshopSliceDetailWestBeds'),east=new Batch('WorkshopSliceDetailEastBeds');
 const points=[[-4.6,2.3],[-3.65,1.25],[-2.9,2.0],[-2.1,.3],[-3.5,-.4],[-2.7,-1.65],[-1.2,-2.2],[.15,-2.0],[1.85,-1.95],[2.92,-.9],[3.2,.25],[1.78,.82],[.22,3.06],[2.95,3.82],[-1.25,5.0],[1.2,5.12],[-4.4,-3.57],[-5.65,-1.33],[5.15,1.58]];
 for(const [X,Z] of points){const B=X<0?west:east;if(Math.hypot(X,Z)>R*shape(Math.atan2(Z,X))*.88||heightAt&&Math.abs((heightAt(X,Z)??.02)-.02)>.025)continue;
  for(let i=0;i<19;i++){const a=rng()*Math.PI*2,r=.28+rng()*.38,x=X+Math.cos(a)*r,z=Z+Math.sin(a)*r;if(clear.some(([x0,z0,r0])=>Math.hypot(x-x0,z-z0)<r0+.06)||heightAt&&Math.abs((heightAt(x,z)??.02)-.02)>.025)continue;
   const shade=['#829b4e','#adc372','#98ae68','#628551'][i%4],h=.10+rng()*.19;
   const show=i%4!==3&&!frontBeds.some(b=>Math.hypot((x-b.p[0])/b.rx,(z-b.p[1])/b.rz)<.92);
   // Each grass fan is a tapered bent ribbon cluster, not a tall obstruction.
   for(let k=0;k<3;k++){const a=k*2.09+rng()*.4,dx=Math.cos(a),dz=Math.sin(a),wx=dz*.036,wz=-dx*.036;
    if(!show)continue;const p=[[x-wx,.035,z-wz],[x+wx,.035,z+wz],[x+dx*h*.23+wx*.65,.035+h*.55,z+dz*h*.23+wz*.65],[x+dx*h*.23-wx*.65,.035+h*.55,z+dz*h*.23-wz*.65],[x+dx*h*.65,.035+h,z+dz*h*.65]];
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,1,2,0,2,3,3,2,4].flatMap(j=>p[j]),3));g.computeVertexNormals();B.add(g,shade);
   }
   if(show&&i%5===0){B.box(.011,.27,.011,'green',x,.165,z);bloom(B,x,.305,z,.064,i%2?'#e6b86c':'#d79b65');}
  }
 }
 // Broad layered leaves, little flowering drifts and broken low stone edges
 // make the landing feel tended. Keep all solid pieces well off the paths.
 for(const bed of frontBeds){
  const [X,Z]=bed.p;if(heightAt&&Math.abs((heightAt(X,Z)??.02)-.02)>.025)continue;const B=X<0?west:east,palette=['#698749','#789450','#8ea65a','#9eb167'];
  for(let i=0;i<24;i++){
   const a=rng()*6.283,r=Math.sqrt(rng()),x=X+Math.cos(a)*bed.rx*r,z=Z+Math.sin(a)*bed.rz*r;
   if(Math.hypot(x,z)>R*shape(Math.atan2(z,x))*.93||clear.some(([cx,cz,cr])=>Math.hypot(x-cx,z-cz)<cr+.045)||heightAt&&Math.abs((heightAt(x,z)??.02)-.02)>.025)continue;
   const H=.12+rng()*.17;
   for(let k=0;k<4;k++){
    const th=k*6.283/4+rng()*.5,dx=Math.cos(th),dz=Math.sin(th),w=.065+rng()*.025,L=.20+rng()*.10;
    if(k===3&&i%5!==0)continue;
    // A gently rounded leaf outline with a folded middle spine rather than
    // high-contrast diamonds. Each broad plant has four layered leaves.
    const P=[[x,.035,z],[x+dx*L*.35-dz*w*.78,.035+H*.48,z+dz*L*.35+dx*w*.78],[x+dx*L*.75-dz*w*.46,.035+H*.40,z+dz*L*.75+dx*w*.46],[x+dx*L,.035+H*.22,z+dz*L],[x+dx*L*.75+dz*w*.46,.035+H*.40,z+dz*L*.75-dx*w*.46],[x+dx*L*.35+dz*w*.78,.035+H*.48,z+dz*L*.35-dx*w*.78],[x+dx*L*.47,.035+H*.65,z+dz*L*.47]];
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6].flatMap(j=>P[j]),3));g.computeVertexNormals();B.add(g,palette[i%4]);
   }
   if(i%4===0){const h=H+.10,c=bed.accent==='amber'?'#dea75c':'#e9d6a0';B.box(.012,h-.035,.012,'green',x,(h+.035)*.5,z);bloom(B,x,h,z,.058,c);}
  }
  // Irregular edge-stones: a short broken arc, never a ring of identical props.
  for(let j=0;j<7;j++){const a=.35+j*.44,x=X+Math.cos(a)*bed.rx,z=Z+Math.sin(a)*bed.rz;if(clear.some(([cx,cz,cr])=>Math.hypot(x-cx,z-cz)<cr+.10))continue;const rr=.10+rng()*.07;B.sphere(rr,['stone','#9b9a79','#a9a282'][j%3],x,.065,z,[1.2,.53,.85],0);}
 }
 const g=new THREE.Group();g.name='WorkshopGardenBeds';g.userData.noCollide=true;dress.add(g);// At phone scale the small leaves are vertex-painted shapes; avoid
 // per-fragment atlas sampling on the two already-separate foliage draws.
 // Desktop retains the full atlas, all architectural surfaces unchanged.
 const grassMat=new THREE.MeshStandardMaterial({map:phone?null:craftMaterial().map,vertexColors:true,side:THREE.DoubleSide,roughness:.94,emissive:0x2c4222,emissiveIntensity:.13});paintLit(grassMat,.27);west.finish(g,grassMat);east.finish(g,grassMat);
}
// Rebuild the old butterfly roof exterior, rather than overpainting it.
// The model's window and door planks are preserved at their exact original
// positions. Interior, interaction hit target, collider, and cutaway are not
// replaced. All new vertices are ordinary outward-wound box/prism faces.
function gableShed(shed){
 const shell=shed.getObjectByName('WorkshopShed'),oldJoinery=shed.getObjectByName('WorkshopShedRoofJoinery');
 const door=shell?.getObjectByName('ShedDoorPlanks');
 if(door){shed.updateMatrixWorld(true);shed.attach(door);}
 // Remove the old model and inverted joinery completely, so neither can
 // reappear through cutaway resets or from a distant camera.
 if(shell)shell.removeFromParent();if(oldJoinery)oldJoinery.removeFromParent();
 if(!shell){ // fallback originally emitted anonymous box/plane exterior children
  for(const c of [...shed.children])if(c.isMesh&&!/^WorkshopWindow|ShedInterior|ShedScopeScreen/.test(c.name))c.removeFromParent();
 }
 const b=new Batch('WorkshopShedGabled'),trim=new Batch('WorkshopShedGabledTrim'),H=.76;
 // Stable low foundation and side walls. The two thin front bays leave an
 // actual entrance aperture x=-.39..-.01 and a true gap for the old window.
 b.box(1.16,.075,.84,'slate',0,.038,0);
 for(const x of [-.535,.535])b.box(.07,H-.07,.80,'#8c805e',x,H*.5+.035,0);
 b.box(1.12,H-.07,.07,'#8c805e',0,H*.5+.035,-.365);
 b.box(.17,H-.07,.07,'#b0a381',-.475,H*.5+.035,.365);
 b.box(.13,H-.07,.07,'#b0a381',.05,H*.5+.035,.365);
 b.box(.18,H-.07,.07,'#b0a381',.465,H*.5+.035,.365);
 b.box(.38,.16,.07,'#ad9974',-.20,.68,.365);
 b.box(.24,.35,.07,'#a99873',.25,.245,.365).box(.24,.145,.07,'#a99873',.25,.687,.365);
 // Timber and plaster gables face the viewer at both ends.
 for(const z of [-.40,.40]){
  const sh=new THREE.Shape();sh.moveTo(-.55,H);sh.lineTo(.55,H);sh.lineTo(0,1.115);sh.closePath();
  b.add(new THREE.ExtrudeGeometry(sh,{depth:.06,bevelEnabled:false,steps:1}), '#b7a888',0,0,z<0?z-.035:z-.025);
  trim.beam([-.53,H+.025,z],[0,1.10,z],.07,'dark').beam([0,1.10,z],[.53,H+.025,z],.07,'dark')
   .beam([0,H,z],[0,1.095,z],.068,'wood');
  trim.box(1.14,.076,.05,'dark',0,H+.005,z);
 }
 for(const x of [-.55,.55])for(const z of [-.40,.40])trim.box(.085,H,.085,'dark',x,H/2+.035,z);
 for(const x of [-.55,.55]){trim.box(.05,.075,.81,'wood',x,.14,0).box(.05,.08,.81,'wood',x,.695,0);
   for(const z of [-.25,.25])trim.box(.055,.325,.065,'wood',x,.46,z);
 }
 // Raised lintel and window casing are behind the retained mullion mesh.
 for(const x of [-.39,-.01])trim.box(.055,.60,.055,'dark',x,.345,.418);
 trim.box(.42,.075,.070,'dark',-.20,.62,.418).box(.36,.035,.08,'gold',-.20,.659,.422);
 for(const x of [.11,.39])trim.box(.043,.235,.035,'dark',x,.52,.424);
 trim.box(.32,.045,.042,'dark',.25,.635,.424).box(.34,.055,.052,'gold',.25,.402,.424);
 // Brass foundry seal on the front gable, with a hand-cut cog
 // and modest timber flower trough below the retained lamplit window.
 trim.torus(.103,.014,'copper',0,.91,.447,0,0,0,6.283,16,4);
 trim.cyl(.061,.061,.022,'patina',0,.91,.448,12,Math.PI/2);
 for(let i=0;i<8;i++){const a=i*Math.PI/4;trim.box(.025,.037,.023,'gold',Math.cos(a)*.101,.91+Math.sin(a)*.101,.45,0,0,a);}
 trim.box(.32,.075,.115,'wood',.25,.378,.468).box(.35,.022,.13,'copper',.25,.419,.468);
 for(let i=0;i<4;i++){const x=.137+i*.076;trim.sphere(.064,i%2?'green':'#819960',x,.45,.48,[1,.60,1]);trim.sphere(.024,i%2?'#e6b86c':'cream',x,.49,.48,[1,.60,1]);}
 // The slates have a genuinely HIGH center ridge, with closed eaves and
 // courses flush to each roof plane. No upside-down V exists in any LOD.
 const ridge=1.16,pitch=Math.atan(.64),xMid=.31,mid=ridge-.64*xMid;
 for(const sign of [-1,1]){
  b.box(.74,.074,.98,'#77493d',sign*xMid,mid,0,0,0,-sign*pitch);
  trim.box(.075,.085,1.015,'#573b33',sign*.61,ridge-.64*.61,0,0,0,-sign*pitch);
  for(let j=1;j<6;j++){const x=.095*j;trim.box(.035,.025,.93,j%2?'#aa7752':'#8a5542',sign*x,ridge-.64*x+.045,0,0,0,-sign*pitch);}
  for(const z of [-.49,.49])trim.beam([0,ridge+.008,z],[sign*.59,ridge-.64*.59+.008,z],.060,'#553a32');
 }
 b.box(.10,.085,1.02,'#b07850',0,ridge+.012,0);
 // Distant shell retains chimney, conventional roof and warm front joinery;
 // near detail is optional and safely hidden when away from this island.
 b.box(.16,.30,.16,'#805542',.38,1.13,-.24).box(.21,.055,.21,'stone',.38,1.30,-.24).box(.13,.022,.13,'dark',.38,1.333,-.24);
 const primary=b.finish(shed);primary.name='WorkshopShedGabled';primary.userData.noCollide=true;
 const detail=trim.finish(shed);detail.name='WorkshopShedGabledTrim';
}
// Field Signal Repair House N: one existing working shed, re-authored as a
// compact practical repair lab. Physical shedHollow aperture and every live
// interior object stay on their original transforms.
export function fieldSignalShed(shed){
 const shell=shed.getObjectByName('WorkshopShed'),oldJoinery=shed.getObjectByName('WorkshopShedRoofJoinery'),door=shell?.getObjectByName('ShedDoorPlanks');
 if(door){shed.updateMatrixWorld(true);shed.attach(door);}if(shell)shell.removeFromParent();if(oldJoinery)oldJoinery.removeFromParent();
 if(!shell)for(const c of [...shed.children])if(c.isMesh&&!/^WorkshopWindow|ShedInterior|ShedScopeScreen/.test(c.name))c.removeFromParent();
 const b=new Batch('WorkshopShedGabled'),d=new Batch('WorkshopShedGabledTrim'),H=.78,m=workshopFieldMaterial();
 // Real rectangular foundation, sill and four structural bays. Front door
 // aperture remains [-.39,-.01]; retained window remains x=.13..37/y=.42..61.
 b.box(1.16,.052,.84,'fieldStone',0,.026,0);
 for(const x of [-.535,.535])b.box(.07,H-.05,.80,'fieldPlaster',x,H*.5+.025,0);
 b.box(1.12,H-.05,.07,'fieldPlaster',0,H*.5+.025,-.365);
 for(const [x,w]of [[-.475,.17],[.05,.13],[.465,.18]])b.box(w,H-.05,.07,'fieldPlaster',x,H*.5+.025,.365);
 b.box(.38,.16,.07,'fieldPlaster',-.20,.68,.365);b.box(.24,.35,.07,'fieldPlaster',.25,.245,.365).box(.24,.145,.07,'fieldPlaster',.25,.687,.365);
 // Individually laid compact stone sill courses, not a repeating sticker.
 for(const x of [-.566,.566])for(let row=0;row<2;row++){const zStart=-.40,zEnd=.40;for(let j=0;j<4;j++){const a=zStart+j*(zEnd-zStart)/4,c=zStart+(j+1)*(zEnd-zStart)/4;d.box(.038,.078,c-a-.009,row?'#92998e':'fieldStone',x,.10+row*.085,(a+c)/2);}}
 for(let row=0;row<2;row++)for(let j=0;j<5;j++)d.box(.215,.078,.035,(j+row)%3?'fieldStone':'#9ba294',-.446+j*.225,.10+row*.085,-.405);
 for(const [x,w]of [[-.475,.17],[.05,.13],[.465,.18],[.25,.24]])for(let row=0;row<2;row++)d.box(w-.007,.078,.035,(row%2?'#969b90':'fieldStone'),x,.10+row*.085,.407);
 // Timber structural corner and lintel joinery; door access is a real gap.
 for(const x of [-.55,.55])for(const z of [-.40,.40])d.box(.074,.64,.074,'fieldCharred',x,.45,z);
 for(const x of [-.535,.535])d.box(.060,.048,.82,'fieldOak',x,.28,0).box(.06,.07,.84,'fieldCharred',x,.742,0);
 for(const z of [-.405,.405])d.box(1.14,.070,.05,'fieldCharred',0,.743,z);
 for(const x of [-.415,.015])d.box(.048,.605,.06,'fieldCharred',x,.327,.426);
 d.box(.46,.073,.064,'fieldOak',-.20,.648,.424).box(.39,.013,.07,'fieldBronze',-.20,.694,.429);
 for(const x of [.105,.395])d.box(.042,.247,.043,'fieldCharred',x,.523,.426);
 d.box(.334,.049,.046,'fieldOak',.25,.644,.426).box(.345,.075,.073,'fieldOak',.25,.399,.439);
 // A compact weatherproof threshold, attached to the wall not a doorway
 // obstacle. Underlying native floor remains permanently at the original grade.
 for(let j=0;j<3;j++)d.box(.127,.016,.178,j%2?'fieldStone':'#a3a89a',-.328+j*.128,.019,.515);
 // Small actual rain hood has cantilever brackets, not pillars in the entry.
 d.box(.54,.035,.235,'fieldRoof',-.20,.735,.482,.16);
 for(const x of [-.43,.03])d.beam([x,.625,.414],[x,.714,.57],.025,'fieldCharred').beam([x,.714,.57],[x,.714,.416],.024,'fieldOak');
 // Brass inset maker plate, signal trace cut into its actual lintel rather
 // than a generic cog/logo.
 d.box(.208,.029,.008,'fieldBronze',-.20,.688,.466);
 const trace=[[-.286,.688],[-.25,.688],[-.237,.698],[-.222,.680],[-.209,.695],[-.191,.688],[-.146,.688]];
 for(let j=1;j<trace.length;j++)d.beam([trace[j-1][0],trace[j-1][1],.472],[trace[j][0],trace[j][1],.472],.0035,'fieldRubber');
 // Gabled folded-metal roof, a practical wet-weather building.
 const ridge=1.18,pitch=Math.atan(.65),xm=.325;
 for(const z of [-.40,.40]){const sh=new THREE.Shape();sh.moveTo(-.55,H);sh.lineTo(.55,H);sh.lineTo(0,1.145);sh.closePath();b.add(new THREE.ExtrudeGeometry(sh,{depth:.055,bevelEnabled:false,steps:1}),'fieldPlaster',0,0,z<0?z-.03:z-.023);d.beam([-.55,H,z],[0,1.143,z],.052,'fieldCharred').beam([0,1.143,z],[.55,H,z],.052,'fieldCharred');d.box(.09,.085,.055,'fieldOak',0,.872,z);}
 for(const side of [-1,1]){
  b.box(.78,.052,1.045,'fieldRoof',side*xm,ridge-.65*xm,0,0,0,-side*pitch);
  for(let j=1;j<=5;j++){const x=.109*j;d.box(.018,.035,1.035,'fieldIron',side*x,ridge-.65*x+.032,0,0,0,-side*pitch);d.box(.011,.012,1.012,'fieldRoof',side*x,ridge-.65*x+.049,0,0,0,-side*pitch);}
  for(const z of [-.523,.523])d.beam([0,ridge-.009,z],[side*.65,ridge-.65*.65-.009,z],.045,'fieldCharred');
  d.beam([side*.642,.755,-.53],[side*.642,.755,.53],.048,'fieldIron',true);
  for(const z of [-.38,-.13,.13,.38])d.box(.038,.063,.028,'fieldBronze',side*.642,.741,z);
 }
 b.box(.084,.046,1.072,'fieldRoof',0,ridge+.008,0);d.beam([0,ridge+.033,-.531],[0,ridge+.033,.531],.019,'fieldIron',true);
 // Vent stack and actual downspout, grounded to the wall; lightweight
 // equipment is attached to the house rather than floating on the path.
 d.cyl(.063,.073,.24,'fieldIron',.32,1.064,-.18,12).cyl(.084,.084,.032,'fieldRoof',.32,1.200,-.18,12).cyl(.059,.059,.031,'fieldRubber',.32,1.223,-.18,12);
 d.beam([.645,.755,.45],[.60,.69,.43],.030,'fieldIron',true).beam([.60,.69,.43],[.60,.115,.43],.030,'fieldIron',true).beam([.60,.115,.43],[.574,.071,.40],.032,'fieldBronze',true);
 for(const y of [.25,.47,.63])d.box(.029,.024,.045,'fieldBronze',.60,y,.43);
 // Attached weatherproof junction box and vent louvres on the right side,
 // a visible utility connection for the real electronics inside.
 d.box(.038,.23,.20,'fieldEnamel',.578,.415,-.15).box(.02,.184,.163,'fieldIron',.606,.415,-.15);
 for(const z of [-.211,-.089])for(const y of [.342,.488])d.cyl(.008,.008,.009,'fieldBronze',.624,y,z,8,0,0,Math.PI/2);
 d.beam([.595,.30,-.15],[.595,.17,-.15],.025,'fieldBronze',true).beam([.595,.17,-.15],[.595,.068,-.27],.025,'fieldIron',true);
 d.box(.032,.16,.17,'fieldCharred',.579,.565,.15);
 for(let j=0;j<5;j++)d.box(.018,.015,.155,'fieldIron',.601,.50+j*.029,.15,0,0,.18);
 const primary=b.finish(shed,m);primary.name='WorkshopShedGabled';const trim=d.finish(shed,m);trim.name='WorkshopShedGabledTrim';
 fieldSignalInterior(shed,m);
}
function fieldSignalInterior(shed,m){
 const interior=shed.getObjectByName('ShedInterior'),screen=interior?.getObjectByName('ShedScopeScreen');if(!interior||!screen)throw Error('live field scope missing');
 interior.getObjectByName('ShedInteriorStatic')?.removeFromParent();
 const b=new Batch('ShedInteriorFieldWorkbench');
 // Same original footprint; keep the middle walking and scope access clear.
 for(let i=0;i<8;i++)b.box(.141,.031,.82,i%3?'fieldOak':'#9b764f',-.504+i*.144,.023,0);
 b.box(.61,.009,.39,'fieldCloth',.06,.042,.087);
 b.box(1.12,.71,.04,'fieldOak',0,.377,-.378);
 for(let i=0;i<8;i++)b.box(.136,.70,.018,i%2?'fieldOak':'#97704c',-.49+i*.14,.38,-.35);
 b.box(.90,.285,.025,'fieldPeg',.03,.558,-.33).box(.92,.035,.04,'fieldCharred',.03,.701,-.316).box(.92,.035,.04,'fieldCharred',.03,.415,-.316);
 // Bench, actual anti-static test surface and a cable channel fixed to it.
 for(const x of [-.40,.48])for(const z of [-.33,-.10])b.box(.042,.276,.042,'fieldIron',x,.151,z);
 b.box(.96,.047,.31,'fieldOak',.04,.287,-.218).box(.91,.019,.26,'fieldCharred',.04,.319,-.223);
 b.box(.90,.026,.045,'fieldIron',.04,.268,-.082);
 b.box(.48,.008,.215,'fieldCloth',.228,.331,-.214);
 // One existing breadboard/ESP32 test assembly, deliberately concentrated
 // on the right-hand side of the real scope, with short cable on the bench.
 b.box(.225,.018,.142,'fieldPCB',.15,.343,-.225);
 for(const x of [.075,.225])for(const z of [-.275,-.175])b.cyl(.008,.008,.008,'fieldBronze',x,.356,z,6);
 b.box(.069,.022,.052,'fieldRubber',.128,.361,-.23);
 for(let j=0;j<4;j++)for(const side of [-1,1])b.box(.008,.008,.018,'fieldBronze',.102+j*.018,.356,-.23+side*.031);
 b.box(.048,.017,.037,'fieldIron',.205,.359,-.224).box(.028,.013,.031,'fieldEnamel',.238,.357,-.224);
 b.box(.12,.052,.09,'fieldEnamel',.36,.362,-.205).box(.10,.015,.075,'fieldRubber',.36,.395,-.205).box(.023,.006,.010,'teal',.385,.405,-.181);
 // Leads are anchored to real bench/scope geometry, not separate labels.
 const route=[[-.08,.385,-.192],[-.029,.345,-.174],[.036,.343,-.169],[.065,.359,-.219]];
 for(let j=1;j<route.length;j++)b.beam(route[j-1],route[j],.009,'fieldRubber',true);
 b.box(.23,.19,.18,'fieldEnamel',-.422,.133,.064).box(.237,.031,.185,'fieldIron',-.422,.240,.064).box(.083,.017,.018,'fieldBronze',-.422,.181,.164);
 b.box(.18,.026,.17,'fieldOak',.28,.205,.065);for(const x of [.228,.332])for(const z of [.012,.118])b.box(.025,.16,.025,'fieldIron',x,.116,z);
 // Existing ceiling light fixture remains functional.
 b.box(.018,.18,.018,'fieldIron',0,.74,-.04).box(.14,.045,.14,'fieldBronze',0,.64,-.04);
 b.finish(interior,m);
 // Build the actual precision scope around its unmodified live hit plane.
 // This group inherits exactly the screen's position/rotation, so its
 // aperture cannot cover or impersonate the interactive display.
 const scope=new THREE.Group();scope.name='ShedInteriorFieldScopeRig';scope.position.copy(screen.position);scope.rotation.copy(screen.rotation);scope.userData.noCollide=true;interior.add(scope);
 const q=new Batch('ShedInteriorFieldScope');
 q.box(.312,.18,.158,'fieldEnamel',.035,0,-.085).box(.302,.027,.146,'fieldIron',.035,.100,-.085);
 q.box(.221,.021,.014,'fieldRubber',0,.073,-.002).box(.221,.021,.014,'fieldRubber',0,-.073,-.002);
 for(const x of [-.108,.108])q.box(.020,.125,.014,'fieldRubber',x,0,-.002);
 q.box(.069,.156,.012,'fieldIron',.150,0,-.001);
 for(const y of [.052,-.012]){q.cyl(.026,.026,.016,'fieldRubber',.151,y,.009,12,Math.PI/2);q.torus(.023,.003,'fieldBronze',.151,y,.019,0,0,0,Math.PI*2,14,4);q.box(.005,.014,.004,'fieldWhite',.151,y+.012,.020);}
 for(let j=0;j<3;j++)q.box(.014,.012,.006,j===0?'teal':'fieldWhite',.130+j*.018,-.069,.008);
 for(let j=0;j<7;j++)q.box(.005,.054,.055,'fieldRubber',.193,.017-j*.001,-.060-j*.010);
 for(const x of [-.075,.145])q.box(.046,.023,.076,'fieldRubber',x,-.092,-.065);
 q.box(.082,.013,.005,'fieldBronze',.034,.114,-.05);q.finish(scope,m);
}
// Original miniature passive-observation reflector. A scene sculpture, not
// an operational radio design: formed enamel petals, rim, collector and braced
// mount make the purpose legible without adding a duplicate exhibit or toy.
function receiverPetal(a0,a1,rings,n,depth=.018){
 const p=[],uv=[],idx=[],R=.445,front=r=>-.118+.235*(r/R)**2;
 for(const layer of [0,1])for(const r of rings)for(let i=0;i<=n;i++){
  const a=a0+(a1-a0)*i/n;p.push(r*Math.cos(a),r*Math.sin(a),front(r)-layer*depth);uv.push(i/n,r/R);
 }
 const stride=n+1,L=rings.length*stride,f=(a,b,c)=>idx.push(a,b,c);
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){
  const a=j*stride+i,b=(j+1)*stride+i;f(a,b,b+1);f(a,b+1,a+1);f(a+L,b+L+1,b+L);f(a+L,a+L+1,b+L+1);
 }
 for(const i of [0,n])for(let j=0;j<rings.length-1;j++){
  const a=j*stride+i,b=a+stride;if(i===0){f(a,a+L,b+L);f(a,b+L,b);}else{f(a,b,b+L);f(a,b+L,a+L);}
 }
 for(const j of [0,rings.length-1])for(let i=0;i<n;i++){
  const a=j*stride+i,b=a+1;if(j===0){f(a,b,b+L);f(a,b+L,a+L);}else{f(a,a+L,b+L);f(a,b+L,b);}
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
function observationReceiver(b,X,Z,far=false){
 const centerY=2.96,centerZ=.015,tilt=-.28,C=Math.cos(tilt),S=Math.sin(tilt),R=.445;
 const at=(x,y,z)=>[X+x,centerY+C*y-S*z,Z+centerZ+S*y+C*z];
 if(far){
  // Far silhouette is a single shallow curved sheet with formed edge and
  // three simple identifying parts, rather than all tiny seam/hub geometry.
  for(let j=0;j<4;j++){const a=j*Math.PI/2;const g=receiverPetal(a+.010,a+Math.PI/2-.010,[.065,.28,R],3);b.add(g,j===1?'receiverWeather':'receiverFace',X,centerY,Z+centerZ,tilt);}
  b.torus(R,.024,'fieldBronze',...at(0,0,.117),tilt,0,0,Math.PI*2,16,3);
  b.beam([X,2.48,Z],at(0,-.16,-.13),.12,'fieldIron');
  b.beam(at(0,0,-.13),at(0,0,.27),.11,'fieldEnamel',true);
  b.sphere(.049,'fieldWhite',...at(0,0,.288),[1,1,.6],0);
  return;
 }
 const N=8,steps=4,rings=[.065,.165,.305,R];
 for(let j=0;j<N;j++){const a=j*Math.PI*2/N,edge=.009;const g=receiverPetal(a+edge,a+Math.PI*2/N-edge,rings,steps);b.add(g,j%4===1?'receiverWeather':'receiverFace',X,centerY,Z+centerZ,tilt);}
 // One rolled rim and a sealed central hub.
 b.torus(R,.021,'fieldBronze',...at(0,0,.117),tilt,0,0,Math.PI*2,32,5);
 b.beam(at(0,0,-.15),at(0,0,.047),.137,'fieldEnamel',true);
 b.torus(.071,.012,'fieldIron',...at(0,0,-.048),tilt,0,0,Math.PI*2,18,4);
 // Real armature joins tower cap to receiver, terminating on the dish back.
 for(const dx of [-1,1]){
  const joint=at(dx*.24,-.13,-.095);
  b.beam([X+dx*.13,2.48,Z-.06],joint,.061,'fieldIron');
  b.cyl(.052,.052,.055,'fieldBronze',...joint,12,0,0,Math.PI/2);
  b.beam(joint,at(dx*.375,0,.055),.033,'fieldIron');
 }
 const feed=at(0,0,.245);b.beam(at(0,0,.057),feed,.088,'fieldEnamel',true);
 for(const a of [Math.PI*.17,Math.PI*.835,Math.PI*1.5])b.beam(at(.36*Math.cos(a),.36*Math.sin(a),.036),feed,.013,'fieldIron');
 b.torus(.05,.012,'fieldBronze',...at(0,0,.273),tilt,0,0,Math.PI*2,14,4);
 b.sphere(.043,'fieldWhite',...at(0,0,.288),[1,1,.6],0);
 // Back ribs express the formed panels. Jacketed cable connects the hub to
 // the existing truss feedline, with strain relief at its first bend.
 for(let j=0;j<8;j++){const a=j*Math.PI/4,q=r=>at(r*Math.cos(a),r*Math.sin(a),-.141+.235*(r/R)**2);b.beam(q(.10),q(.265),.018,'fieldIron').beam(q(.265),q(.425),.019,'fieldIron');b.sphere(.013,'fieldBronze',...q(.403),[1,1,.65],0);}
 const cable=[at(.0,-.06,-.155),[X+.10,2.65,Z-.15],[X+.10,2.46,Z-.08],[X+.10,2.30,Z]];
 for(let i=1;i<cable.length;i++)b.beam(cable[i-1],cable[i],.023,'fieldRubber',true);
}
// Keep the former annex's exact existing collider envelopes and yard
// positions. Their purpose becomes the on-site signal/service infrastructure
// of the actual repair house; not a new exhibit or duplicate interaction.
export function fieldServiceYard(dress,receiver=RECEIVER_CRAFT){
 const b=new Batch('WorkshopSliceDetailFoundryBase'),m=workshopFieldMaterial(),X=WS_TOWER[0]-ANNEX_SHIFT[0],Z=WS_TOWER[1]-ANNEX_SHIFT[1];
 // Weatherproof instrument service cabinet on the old chimney footing.
 const cx=.79,cz=-.98;
 b.box(.46,.10,.39,'fieldStone',cx,.055,cz).box(.37,.61,.32,'fieldEnamel',cx,.412,cz).box(.405,.046,.35,'fieldIron',cx,.733,cz);
 b.box(.325,.49,.024,'fieldIron',cx,.418,cz+.169).box(.017,.45,.02,'fieldRubber',cx+.145,.42,cz+.184);
 for(const y of [.27,.56])b.box(.043,.058,.028,'fieldBronze',cx-.155,y,cz+.185);
 b.box(.060,.014,.022,'fieldBronze',cx+.108,.42,cz+.19);b.box(.083,.045,.009,'fieldWhite',cx-.01,.604,cz+.185);
 for(let j=0;j<5;j++)b.box(.17,.011,.009,'fieldRubber',cx-.04,.24+j*.023,cz+.185);
 b.beam([cx-.15,.13,cz-.12],[cx-.15,.045,cz-.12],.036,'fieldIron',true);
 // Connected low conduit cover, flush with the existing native yard.
 b.beam([cx-.15,.035,cz-.12],[X+.32,.035,Z+.25],.026,'fieldIron',true);
 // Existing rack/trolley sites become one labelled instrument storage bay
 // and a coax service cart, both within the exact old solid footprints.
 const u=-1.65,v=-.58;
 b.box(.50,.078,.39,'fieldStone',u,.065,v).box(.47,.38,.38,'fieldOak',u,.27,v).box(.49,.055,.40,'fieldCharred',u,.49,v);
 for(const x of [u-.208,u+.208])b.box(.036,.355,.025,'fieldIron',x,.27,v+.202);b.box(.05,.024,.03,'fieldBronze',u,.27,v+.211);
 const tx=-1.69,tz=-1.03;
 b.box(.40,.055,.31,'fieldCharred',tx,.155,tz).box(.40,.09,.039,'fieldIron',tx,.213,tz-.14).box(.40,.09,.039,'fieldIron',tx,.213,tz+.14);
 for(const x of [-.21,.21]){b.cyl(.112,.112,.045,'fieldRubber',tx+x,.105,tz,14,0,0,Math.PI/2).cyl(.047,.047,.05,'fieldIron',tx+x,.105,tz,12,0,0,Math.PI/2);}
 b.cyl(.074,.074,.225,'fieldRubber',tx,.245,tz,12,0,0,Math.PI/2);for(const x of [-.13,.13])b.cyl(.117,.117,.021,'fieldOak',tx+x,.245,tz,12,0,0,Math.PI/2);
 for(let j=0;j<7;j++)b.torus(.081,.008,'fieldRubber',tx-.09+j*.03,.245,tz,0,Math.PI/2,0,Math.PI*2,12,4);
 b.beam([tx-.125,.18,tz-.12],[tx-.125,.30,tz-.29],.032,'fieldIron').beam([tx+.125,.18,tz-.12],[tx+.125,.30,tz-.29],.032,'fieldIron').beam([tx-.125,.30,tz-.29],[tx+.125,.30,tz-.29],.029,'fieldRubber',true);
 // Load-bearing four-foot communications mast. Its original footprint and
 // overall height match the old tower, with actual truss and central feedline.
 b.cyl(.56,.67,.15,'fieldStone',X,.075,Z,12);
 const y0=.155,y1=2.42,rs=y=>.40-(y-y0)/(y1-y0)*.235;
 for(const dx of [-1,1])for(const dz of [-1,1]){
  b.box(.16,.08,.16,'fieldIron',X+dx*.40,.18,Z+dz*.40);
  for(const ex of [-1,1])for(const ez of [-1,1])b.cyl(.012,.012,.012,'fieldBronze',X+dx*.40+ex*.045,.225,Z+dz*.40+ez*.045,7);
  b.beam([X+dx*.40,.21,Z+dz*.40],[X+dx*.165,y1,Z+dz*.165],.065,'fieldIron');
 }
 for(let j=0;j<4;j++){
  const a=.3+j*.52,c=a+.52,ra=rs(a),rc=rs(c);
  for(const z of [-1,1]){b.beam([X-ra,a,Z+z*ra],[X+rc,c,Z+z*rc],.036,'fieldIron');b.beam([X+ra,a,Z+z*ra],[X-rc,c,Z+z*rc],.030,'fieldBronze');}
  for(const x of [-1,1]){b.beam([X+x*ra,a,Z-ra],[X+x*rc,c,Z+rc],.036,'fieldIron');b.beam([X+x*ra,a,Z+ra],[X+x*rc,c,Z-rc],.030,'fieldBronze');}
  for(const k of [-1,1]){b.beam([X-ra,a,Z+k*ra],[X+ra,a,Z+k*ra],.049,'fieldIron');b.beam([X+k*ra,a,Z-ra],[X+k*ra,a,Z+ra],.049,'fieldIron');}
 }
 b.box(.42,.07,.42,'fieldIron',X,2.45,Z);
 if(receiver){
  b.box(.23,.16,.20,'fieldEnamel',X,2.53,Z-.065).box(.186,.11,.014,'fieldIron',X,2.53,Z+.042);
  b.box(.035,.014,.012,'teal',X+.043,2.55,Z+.051);
 }else{
  // Same original geometry and insertion order on the control.
  b.box(.24,.36,.21,'fieldEnamel',X,2.66,Z).box(.18,.27,.019,'fieldIron',X,2.66,Z+.113);b.box(.032,.012,.01,'teal',X+.05,2.73,Z+.124);
 }
 b.beam([X+.10,.18,Z],[X+.10,2.50,Z],.028,'fieldRubber',true);
 for(let j=0;j<4;j++)b.torus(.032,.006,'fieldBronze',X+.10,.45+j*.52,Z,Math.PI/2,0,0,Math.PI*2,10,4);
 if(receiver)observationReceiver(b,X,Z);else{
  b.cyl(.031,.045,.65,'fieldIron',X,3.10,Z,12);b.box(.67,.035,.043,'fieldIron',X,3.19,Z);b.box(.045,.035,.51,'fieldIron',X,3.36,Z);
  for(const x of [-.31,.31])b.cyl(.022,.022,.23,'fieldBronze',X+x,3.31,Z,10);
  for(const z of [-.24,.24])b.cyl(.022,.022,.22,'fieldBronze',X,3.44,Z+z,10);
  b.cyl(.065,.065,.028,'fieldEnamel',X,3.425,Z,12);b.sphere(.037,'fieldWhite',X,3.482,Z);
 }
 const g=new THREE.Group();g.name='WorkshopFoundryAnnex';g.userData.colliders=[[.79,-.98,.27],[-1.65,-.58,.29],[-1.69,-1.03,.24],[X,Z,.58]];g.position.set(ANNEX_SHIFT[0],0,ANNEX_SHIFT[1]);dress.add(g);b.finish(g,m);return g;

}
function shedCraft(dress){
 // Existing enterable shed stays a small iconic brick house: add a
 // connected chimney and quiet courtyard, clear of the cutaway doorway.
 const s=new Batch('WorkshopSliceDetailFoundryBase'),d=new Batch('WorkshopSliceDetailFoundry');
 s.cyl(.29,.36,.22,'stone',.79,.11,-.98,8).cyl(.16,.22,2.1,'rust',.79,1.20,-.98,8).cyl(.25,.205,.11,'dark',.79,2.28,-.98,8).cyl(.16,.19,.11,'gold',.79,2.39,-.98,8);
 for(let i=0;i<7;i++)d.torus(.19-i*.006,.016,i%2?'stone':'copper',.79,.42+i*.245,-.98,Math.PI/2,0,0,Math.PI*2,8,4);
 // log store on the west side, not the front door or shed cutaway.
 s.box(.62,.09,.44,'dark',-1.65,.15,-.58);
 for(let k=0;k<6;k++)d.cyl(.085,.086,.40,k%2?'wood':'gold',-1.8+(k%3)*.17,.27+Math.floor(k/3)*.16,-.58,7,Math.PI/2);
 // Working storage: a shallow handcart parked just behind the log
 // rack, its wooden load ready for the shed. The silhouette is readable
 // from the arrival lane without crowding the porch or adding a draw.
 const cx=-1.69,cz=-1.03;
 s.box(.48,.09,.36,'wood',cx,.17,cz).box(.48,.11,.045,'dark',cx,.25,cz-.18).box(.48,.11,.045,'wood',cx,.25,cz+.18);
 for(const dx of [-.28,.28]){
  s.torus(.15,.026,'dark',cx+dx,.15,cz,0,Math.PI/2,0,6.283,12,4);
  for(let k=0;k<5;k++){const a=k*6.283/5;s.beam([cx+dx,.15,cz],[cx+dx,.15+.135*Math.cos(a),cz+.135*Math.sin(a)],.025,'wood');}
  s.cyl(.05,.05,.035,'gold',cx+dx,.15,cz,8,0,0,Math.PI/2);
 }
 s.beam([cx-.16,.18,cz-.12],[cx-.16,.21,cz-.34],.045,'dark').beam([cx+.16,.18,cz-.12],[cx+.16,.21,cz-.34],.045,'dark');
 for(let i=0;i<3;i++)s.cyl(.06,.063,.34,i%2?'wood':'dark',cx-.13+i*.13,.26,cz,7,Math.PI/2);
 // The cooling tower is the arrival landmark: a repurposed copper tank
 // on a stone-and-timber derrick, with a distinctive brass weather-vane.
 const X=WS_TOWER[0]-ANNEX_SHIFT[0],Z=WS_TOWER[1]-ANNEX_SHIFT[1];
 s.cyl(.56,.67,.16,'stone',X,.08,Z,12);
 for(const a of [-1,1])for(const b of [-1,1]){const x=X+a*.40,z=Z+b*.40;s.box(.12,1.62,.12,'dark',x,.86,z).box(.17,.15,.17,'lime',x,.18,z);s.beam([x,.28,z],[X+a*.25,1.5,Z+b*.25],.09,'wood');}
 for(const a of [-1,1]){s.beam([X-a*.40,.36,Z-.40],[X+a*.40,1.53,Z-.40],.08,'wood');s.beam([X-a*.40,.36,Z+.40],[X+a*.40,1.53,Z+.40],.075,'wood');}
 s.cyl(.55,.59,.11,'dark',X,1.68,Z,16).cyl(.51,.54,.95,'patina',X,2.21,Z,18).cyl(.58,.56,.10,'copper',X,2.72,Z,18).cyl(.10,.57,.36,'rust',X,2.94,Z,18).cyl(.035,.035,.42,'gold',X,3.33,Z,8);
 s.box(.61,.08,.042,'gold',X,3.50,Z);s.add(new THREE.ConeGeometry(.14,.30,3),'gold',X+.37,3.50,Z,0,0,-Math.PI/2,[1,.70,.44]);
 for(let i=0;i<12;i++){const t=i*6.283/12;d.box(.04,.82,.04,'copper',X+.515*Math.cos(t),2.21,Z+.515*Math.sin(t),0,-t,0);}
 for(const y of [1.80,2.14,2.52,2.69])d.torus(.525,.024,'gold',X,y,Z,Math.PI/2,0,0,Math.PI*2,18,4);
 d.cyl(.075,.09,.275,'patina',X+.43,1.58,Z+.29,8).beam([X+.43,1.52,Z+.29],[X+.65,1.12,Z+.54],.065,'copper',true).beam([X+.65,1.12,Z+.54],[X+.65,.15,Z+.54],.07,'patina',true);
 // A ridge ladder and raised inspection catwalk sell a functional machine.
 d.box(.09,1.45,.06,'dark',X-.28,.86,Z+.45).box(.09,1.45,.06,'dark',X+.28,.86,Z+.45);
 for(let k=0;k<7;k++)d.box(.54,.05,.06,'gold',X,.28+k*.19,Z+.45);
 const g=new THREE.Group();g.name='WorkshopFoundryAnnex';g.userData.colliders=[[.79,-.98,.27],[-1.65,-.58,.29],[-1.69,-1.03,.24],[X,Z,.58]];g.position.set(ANNEX_SHIFT[0],0,ANNEX_SHIFT[1]);dress.add(g);s.parts.push(...d.parts);d.parts=[];s.finish(g);
}
function farArt(dress,groups,angles,heightAt){
 const b=new Batch('WorkshopSliceFarBuiltLandscape');
 const addWorld=(geo,col,g,x,y,z,rx=0,ry=0,rz=0)=>{g.updateMatrix();geo.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z).applyMatrix4(g.matrix);b.add(geo,col);};
 const box=(g,w,h,d,col,x,y,z,rx=0,rz=0)=>addWorld(new THREE.BoxGeometry(w,h,d),col,g,x,y,z,rx,0,rz);
 const tube=(g,R,t,col,x,y,z,rx=0,arc=6.283)=>addWorld(new THREE.TorusGeometry(R,t,4,12,arc),col,g,x,y,z,rx);
 const [tv,code,key,sig]=groups;
 box(tv,1.9,.21,1.3,'stone',0,.11,0);for(let x of [-.8,.8])box(tv,.24,1.96,.28,'wood',x,1.13,-.3);box(tv,2.05,.16,.72,'copper',0,2.13,-.3);tube(tv,.89,.10,'patina',0,1.83,-.30,0,Math.PI);
 box(code,2.05,.18,1.33,'stone',0,.09,0);for(const x of [-.87,.87])for(const z of [-.58,.56])box(code,.14,1.72,.14,'wood',x,.86,z);for(const x of [-1,1])box(code,1.20,.10,1.72,'patina',x*.53,2.31-.53*.48,-.015,0,-x*Math.atan(.48));box(code,.14,.11,1.80,'copper',0,2.324,-.015);
 addWorld(new THREE.CylinderGeometry(.92,1.0,.16,10),'stone',key,0,.08,0);for(const x of [-.77,.77])box(key,.22,1.05,.22,'copper',x,.61,-.13);tube(key,.785,.10,'patina',0,1.16,-.13,0,Math.PI);
 addWorld(new THREE.CylinderGeometry(.85,1.0,.16,10),'stone',sig,0,.09,-.10);box(sig,.12,1.6,.12,'dark',0,.88,-.48);addWorld(new THREE.CylinderGeometry(.86,.14,.37,12),'patina',sig,0,2.12,-.21,Math.PI*.27);
 if(WS_FORM==='N'){
  const [X,Z]=spaceOffset('repair',WS_TOWER);b.cyl(.56,.67,.15,'fieldStone',X,.075,Z,8);
  for(const x of [-1,1])for(const z of [-1,1])b.beam([X+x*.4,.20,Z+z*.4],[X+x*.165,2.42,Z+z*.165],.07,'fieldIron');
  for(const y of [.65,1.25,1.9]){const r=.40-(y-.155)/2.265*.235;for(const side of [-1,1])b.beam([X-r,y,Z+side*r],[X+r,y,Z+side*r],.05,'fieldIron').beam([X+side*r,y,Z-r],[X+side*r,y,Z+r],.05,'fieldIron');}
  b.box(.42,.07,.42,'fieldIron',X,2.45,Z);if(RECEIVER_CRAFT){b.box(.23,.16,.20,'fieldEnamel',X,2.53,Z-.065);observationReceiver(b,X,Z,true);}else b.box(.24,.36,.21,'fieldEnamel',X,2.66,Z).cyl(.031,.045,.65,'fieldIron',X,3.10,Z,6).box(.67,.035,.043,'fieldIron',X,3.19,Z).box(.045,.035,.51,'fieldIron',X,3.36,Z);
  b.box(.38,.65,.34,'fieldEnamel',.79+ANNEX_SHIFT[0]+(WS_SPACE?.courts.repair.delta[0]??0),.38,-.98+ANNEX_SHIFT[1]+(WS_SPACE?.courts.repair.delta[2]??0));
 }else b.cyl(.20,.29,2.35,'rust',.79+ANNEX_SHIFT[0],1.19,-.98+ANNEX_SHIFT[1],6).cyl(.47,.54,1.0,'patina',WS_TOWER[0],2.21,WS_TOWER[1],10).cyl(.10,.57,.36,'rust',WS_TOWER[0],2.94,WS_TOWER[1],10).cyl(.04,.04,1.70,'dark',WS_TOWER[0],.89,WS_TOWER[1],6);
 // Map and neighboring arrival preserve the silhouette of the inhabited
 // grove; three low crowns represent each actual near tree in the same
 // already-existing far draw.
 for(const spec of (WS_SPACE?[]:groveSpecs)){if(!usableTree(spec,angles)||heightAt&&Math.abs((heightAt(...spec.p)??.02)-.02)>.033)continue;
  const [x,z]=spec.p,{h,type}=spec,birch=type==='birch',c=type==='beech'?['#8b804c','#b5a268']:['#718d52','#a3b66e'];
  b.cyl(birch?.065:.09,birch?.105:.17,h*.67,birch?'#b9ab8c':'wood',x,h*.335,z,6);
  const r=birch?.31:.44;
  b.sphere(r*1.18,c[0],x-.10,h*.76,z+.02,[1.18,.75,1],0).sphere(r*.88,c[1],x+.10,h*.95,z-.05,[1,.78,1],0);
 }
 const far=new THREE.Group();far.name='WorkshopFarGroup';far.userData.noCollide=true;dress.add(far);b.finish(far);
}
function legacyTextures(obj){
 obj?.traverse(o=>{
  if(!o.isMesh||!o.geometry||Array.isArray(o.material)||!o.material?.isMeshStandardMaterial)return;
  // Existing displays, lamps, glowing rings, animated cat, and named
  // controls are intentionally excluded; we never substitute their maps.
  const name=o.name;
  if(/Screen|Glow|Bulb|Led|Ring|Cat|Key|Reader|Remote/i.test(name))return;
  let k=/ShedDoorPlanks|WindowMullion|TinkerDeskPlank|TinkerDeskJoinery|ShedInteriorStatic/.test(name)?'wood':/Roku|Wifi|TinkerDeskMonitor|TinkerDeskLamp/i.test(name)?'enamel':null;
  if(!k)return;
  const g=o.geometry.clone();
  if(name==='ShedInteriorStatic'&&g.attributes.position.count===17*24){
   const families=['wood','cloth','wood','pegboard','wood','wood','wood','wood','wood','enamel','pcb','enamel','wood','wood','painted','enamel','brass'],uv=new Float32Array(g.attributes.position.count*2);
   // Each legacy box contributes 24 vertices; preserve its exact geometry,
   // assigning distinct material families to the existing pieces.
   families.forEach((f,i)=>atlasUV(g,f,i*24,24,uv));
  }else atlasUV(g,k);o.geometry=g;
  const m=o.material.clone();m.onBeforeCompile=o.material.onBeforeCompile;m.customProgramCacheKey=o.material.customProgramCacheKey.bind(o.material);if(WS_FORM==='N'&&/ShedDoorPlanks|WindowMullion/.test(name)){const fm=workshopFieldMaterial();m.map=fm.map;m.normalMap=fm.normalMap;m.normalScale.copy(fm.normalScale);m.roughnessMap=fm.roughnessMap;m.metalnessMap=fm.metalnessMap;m.roughness=1;m.metalness=1;}else m.map=craftMaterial().map;m.bumpMap=null;m.bumpScale=0;m.needsUpdate=true;o.material=m;
 });
}
function switchbackLights(dress,heightAt){const b=new Batch('WorkshopSliceDetailSwitchbackLights'),l=new Batch('WorkshopSliceDetailSwitchbackGlow'),g=new THREE.Group();g.name='WorkshopSwitchbackWayfinding';g.userData.colliders=[];dress.add(g);
 const candidates=[[-3.72,2.77],[-.95,3.05],[1.05,3.48],[4.45,.10],[2.24,-3.88],[-1.46,-6.20]];
 for(const [x,z]of candidates){const y=(heightAt(x,z)??.02)-.02;if(clearings().some(([a,b,r])=>Math.hypot(x-a,z-b)<r+.12))continue;const yr=heightAt(x+.11,z),yl=heightAt(x-.11,z),yf=heightAt(x,z+.11),yb=heightAt(x,z-.11);if([yr,yl,yf,yb].some(v=>v==null||Math.abs(v-(y+.02))>.065))continue;lantern(b,l,x,y+.51,z,.82);b.box(.09,.38,.09,'dark',x,y+.21,z).box(.18,.085,.18,'stone',x,y+.05,z);g.userData.colliders.push([x,z,.13]);}
 b.finish(g);l.finish(g,hot);
}
// An actual load-bearing, open working room carved into the native plateau.
// The native terrain has a dedicated rigid foundation; the local stone
// slabs add material craft without introducing a separate collision layer.
let surveyNearMat;
function surveyNearMaterial(){
 if(!surveyNearMat){
  surveyNearMat=new THREE.MeshStandardMaterial({vertexColors:true,map:craftMaterial().map,roughness:.84,metalness:.055,emissive:0x28231c,emissiveIntensity:.09});
  // Share the existing high-resolution material atlas but retain more local
  // contrast in the worked stone, rather than the broad landscape's lift.
  surveyNearMat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n#ifdef USE_COLOR\ntotalEmissiveRadiance += diffuseColor.rgb * .26;\n#endif');};
  surveyNearMat.customProgramCacheKey=()=> 'workshop-survey-working-stone';
  coolShadow(surveyNearMat,.012,.08,.24);
 }
 return surveyNearMat;
}
function buildSurveyCourtM(dress,heightAt){
 if(!['M','N'].includes(WS_FORM))return;
 const h=heightAt(...WS_OUTLOOK);if(h==null)throw Error('survey court missing native foundation');
 const floor=new THREE.Group();floor.name='WorkshopSurveyCourtPaving';floor.userData.noCollide=true;floor.position.y=h-.02;dress.add(floor);
 const b=new Batch('WorkshopSurveyCourtLaidStone');
 function tile(w,d){const x=w/2,z=d/2,c=Math.min(.035,w*.20,d*.20),sh=new THREE.Shape();sh.moveTo(-x+c,-z);sh.lineTo(x-c,-z);sh.lineTo(x,-z+c);sh.lineTo(x,z-c);sh.lineTo(x-c,z);sh.lineTo(-x+c,z);sh.lineTo(-x,z-c);sh.lineTo(-x,-z+c);sh.closePath();return new THREE.ExtrudeGeometry(sh,{depth:.013,steps:1,bevelEnabled:true,bevelThickness:.003,bevelSize:.004,bevelSegments:1});}
 const shades=['#a5a49a','#92998f','#9d9f92','#b0ab9b','#a09f94'],tiles=surveyRoomTiles();
 for(const {x,z,width,depth,corners,shade}of tiles){
  if(!corners.every(p=>{const y=heightAt(...p);return y!=null&&Math.abs(y-h)<.006;}))throw Error('survey slab unsupported');
  b.add(tile(width,depth),shades[shade],x,.015,z,-Math.PI/2);
 }
 // Recessed survey datum, oriented down the actual walking axis. An alignment
 // line and two small transverse marks are inlaid, not another UI marker.
 b.box(.011,.004,.78,'gold',1.45,.032,-11.32);
 for(const z of [-11.68,-10.95])b.box(.13,.004,.012,'gold',1.45,.032,z);
 const laid=b.finish(floor,surveyNearMaterial());laid.receiveShadow=true;floor.userData.slabCount=tiles.length;
 // The western retaining-work ledge is physically solid and stops the old
 // diagonal shortcut. Visitors enter at its north end and walk south into
 // the view. Its low height is deliberate, no overhead roof or camera lock.
 const x=SURVEY_WALL_X,a=SURVEY_WALL_NORTH,z=SURVEY_WALL_SOUTH,mid=(a+z)*.5,L=z-a;
 const wall=group(dress,'WorkshopSurveyCourtWall',[0,0],0,SURVEY_WALL_COLLIDERS);wall.position.y=h-.02;
 const q=new Batch('WorkshopSurveyWallStone');
 q.box(.41,.09,L+.13,'slate',x,.065,mid);
 for(let course=0;course<3;course++){let edges=[a,z];for(let f=a+(course%2?.14:.27);f<z-.08;f+=.27)edges.push(f);edges.sort((a,b)=>a-b);
  for(let i=1;i<edges.length;i++){const lo=edges[i-1],hi=edges[i],len=hi-lo-.012;if(len<.035)continue;
   const shade=['#84908a','#777f7a','#92988b','#8c9083'][(i+course*2)%4];q.box(.32-course*.014,.111,len,shade,x,.16+course*.115,(lo+hi)/2);
   q.box(.322-course*.014,.018,len-.012,'#a5aa98',x,.212+course*.115,(lo+hi)/2);
  }
 }
 // Broad working cap and a single engraved metal rack edge, all supported
 // by the stone ledge. No scattered tools or additional tiny props.
 q.box(.44,.065,L+.06,'slate',x,.455,mid);
 for(let i=0;i<4;i++)q.box(.416,.041,(L+.055)/4-.008,'#b1aa96',x,.505,a-.0275+(i+.5)*(L+.055)/4);
 q.box(.022,.014,L-.06,'gold',x+.203,.536,mid);
 for(let i=0;i<12;i++)q.box(i%4===0?.062:.036,.003,.008,'ink',x+.154,.545,a+.055+i*(L-.11)/11);
 q.finish(wall,surveyNearMaterial());
}
function switchbackOutlook(dress,heightAt){
 // Retained original bench construction, relocated to the raised real ridge
 // facing the lower village (south/+Z), not the adjacent flight dock.
 const b=new Batch('WorkshopSliceDetailSummitBench'),g=new THREE.Group();g.name='WorkshopSummitOutlook';const [x,z]=WS_BENCH,y=(heightAt(x,z)??.02)-.02;g.position.set(x,y,z);g.rotation.y=Math.PI;g.userData.colliders=['M','N'].includes(WS_FORM)?SURVEY_M_BENCH_COLS:[[-.28,0,.15],[0,0,.15],[.28,0,.15]];dress.add(g);
 if(['M','N'].includes(WS_FORM)){
  b.box(.95,.09,.35,'slate',0,.055,.035).box(.88,.22,.23,'stone',0,.18,.045);
  for(const x of [-.31,.31])b.box(.15,.25,.31,'slate',x,.19,0);
  b.box(.90,.062,.28,'wood',0,.32,-.005);for(const x of [-.38,.38])b.box(.036,.065,.29,'gold',x,.32,-.005);
  b.box(.89,.24,.11,'stone',0,.435,.135).box(.94,.035,.16,'slate',0,.57,.135).box(.83,.045,.035,'wood',0,.43,.065);
  for(const x of [-.33,.33])b.cyl(.022,.022,.009,'gold',x,.355,-.06,9);
 }else{b.box(.85,.09,.23,'wood',0,.25,0);for(const h of [.38,.47])b.box(.84,.063,.048,'wood',0,h,.10).box(.85,.012,.052,'gold',0,h+.029,.10);for(const x of [-.32,.32])b.box(.09,.22,.20,'stone',x,.13,0).box(.052,.25,.065,'dark',x,.36,.105);}
 b.finish(g,['M','N'].includes(WS_FORM)?surveyNearMaterial():mat);
 if(['K','L','M','N'].includes(WS_FORM)){
  const [sx,sz]=SURVEY_INSTRUMENT,sy=heightAt(sx,sz);if(sy==null)throw Error('Survey court ground missing');
  const station=group(dress,'WorkshopSurveyStation',[sx,sz],Math.PI,[[0,0,.26]]);station.position.y=sy-.02;
  const q=new Batch('WorkshopSurveyStationJoined'),l=new Batch('WorkshopSurveyStationGlass');
  // Wide worked stone base, oak mounting plate, brass azimuth race, open
  // optical yoke. Axis is fixed down the slope toward the listening court.
  if(['L','M','N'].includes(WS_FORM)){
   // Surveyor's transit: visibly load-bearing stone footing, three forged
   // feet, azimuth table and elevation fork, then a long optical tube. Real
   // palette keys prevent the earlier unknown-color white fallback.
   q.box(.49,.12,.42,'stone',0,.06,0).box(.43,.045,.38,'slate',0,.136,0);
   for(let j=0;j<3;j++){const a=j*Math.PI*2/3;const x=.157*Math.sin(a),z=.138*Math.cos(a);q.box(.095,.035,.095,'ink',x,.17,z,0,a,0);q.beam([x,.183,z],[.061*Math.sin(a),.47,.061*Math.cos(a)],.045,'patina');q.cyl(.018,.018,.025,'gold',x,.194,z,8);}
   q.cyl(.068,.088,.31,'ink',0,.34,0,12).cyl(.153,.122,.055,'gold',0,.49,0,20).cyl(.135,.135,.034,'ink',0,.536,0,20);
   q.cyl(.128,.128,.032,'gold',0,.565,0,20).cyl(.087,.09,.107,'patina',0,.636,0,12);
   for(let j=0;j<24;j++){const a=j*Math.PI*2/24;q.box(.007,.006,.022,j%6===0?'cream':'ink',Math.sin(a)*.114,.584,Math.cos(a)*.114,0,a,0);}
   // Dark slender fork silhouettes, forged bearings and handwheel.
   for(const x of [-.139,.139]){q.beam([x*.62,.652,0],[x,.865,0],.048,'patina');q.cyl(.054,.054,.041,'gold',x,.865,0,16,0,0,Math.PI/2);q.cyl(.025,.025,.051,'ink',x,.865,0,10,0,0,Math.PI/2);}
   q.cyl(.066,.066,.025,'ink',.173,.865,0,16,0,0,Math.PI/2).torus(.059,.012,'gold',.188,.865,0,0,Math.PI/2,0,Math.PI*2,16,5);
   for(let j=0;j<3;j++){const a=j*Math.PI*2/3;q.beam([.19,.865,0],[.19,.865+.053*Math.cos(a),.053*Math.sin(a)],.012,'gold');}
   // Tube axis tips down toward the working island. Front objective is
   // recessed behind a true ring, not a white closed end cap.
   const y=z=>.865+.12*z,rx=Math.atan2(1,.12);
   const tube=(rt,rb,h,col,z)=>q.cyl(rt,rb,h,col,0,y(z),z,20,rx);
   tube(.074,.081,.295,'ink',-.008);tube(.09,.09,.036,'gold',-.142);tube(.071,.071,.035,'copper',.125);tube(.070,.092,.067,'patina',-.194);tube(.096,.096,.035,'ink',-.241);
   q.torus(.078,.012,'gold',0,y(-.263),-.263,-.119,0,0,Math.PI*2,20,6);tube(.067,.067,.014,'#18333b',-.247);
   q.torus(.048,.007,'#345964',0,y(-.245),-.245,-.119,0,0,Math.PI*2,20,4);
   tube(.05,.066,.085,'ink',.182);tube(.057,.057,.021,'gold',.224);tube(.04,.04,.012,'#1b323d',.239);
   // Raised maker's bracket and single lens glint; no emissive flood.
   q.box(.103,.017,.052,'gold',0,.958,-.035);q.box(.075,.014,.035,'ink',0,.969,-.035);
   l.sphere(.011,'#6aa39b',-.027,y(-.251)+.022,-.251,[1.5,.7,.5],0);
  }else{
  q.box(.49,.12,.42,'stone',0,.06,0).cyl(.13,.17,.36,'slate',0,.29,0,10).box(.39,.085,.30,'wood',0,.49,0);
  q.cyl(.115,.135,.045,'brass',0,.55,0,16).cyl(.082,.082,.12,'dark',0,.63,0,12);
  for(const x of [-.105,.105])q.box(.037,.215,.042,'brass',x,.70,0).cyl(.039,.039,.028,'dark',x,.79,0,12,0,0,Math.PI/2);
  q.cyl(.079,.079,.25,'enamel',0,.79,0,16,Math.PI/2).cyl(.098,.098,.041,'brass',0,.79,-.145,16,Math.PI/2).cyl(.086,.086,.035,'dark',0,.79,.145,16,Math.PI/2);
  l.cyl(.066,.066,.013,'teal',0,.79,-.17,16,Math.PI/2);
  for(let i=0;i<17;i++){const a=-Math.PI*.65+i*Math.PI*1.3/16;q.box(.008,.010,.023,i%4?'dark':'cream',Math.sin(a)*.124,.577,Math.cos(a)*.124,0,a,0);}
  q.box(.14,.04,.11,'brass',-.126,.555,.10).box(.09,.018,.08,'cream',-.126,.582,.10);
  }
  q.finish(station);l.finish(station,['L','M','N'].includes(WS_FORM)?hot:groundMat);
 }
}
// A tiny real working calibration niche on the far side of the stone
// passage. One ambient tool, not a duplicate exhibit or another modal.
function nativeCalibration(dress,heightAt){
 if(!['G','H','I','J','K','L','M','N'].includes(WS_FORM))return;const x=-2.18,z=-9.48,y=heightAt(x,z);if(y==null)throw Error('native calibration foundation missing');
 const g=group(dress,'WorkshopNativeCalibration',[x,z],Math.PI/2,[[0,0,.21]]);g.position.y=y-.02;
 const b=new Batch('WorkshopNativeCalibrationTools'),l=new Batch('WorkshopNativeCalibrationEmber');
 if(['H','I','J','K','L','M','N'].includes(WS_FORM)){b.box(.55,.18,.28,'stone',0,.10,0).box(.48,.32,.23,'slate',0,.30,-.02);b.box(.53,.08,.31,'wood',0,.49,0).box(.57,.035,.315,'copper',0,.54,0);b.box(.54,.45,.045,'wood',0,.76,-.15);b.box(.50,.035,.10,'gold',0,.98,-.12);lantern(b,l,.18,.97,-.065,.58);}else b.box(.56,.075,.29,'wood',0,.48,0).box(.57,.035,.315,'copper',0,.52,0);
 for(const X of [-.21,.21])for(const Z of [-.09,.09])b.box(.042,.42,.042,'dark',X,.24,Z);
 b.box(.48,.07,.25,'slate',0,.13,0).box(.36,.06,.12,'dark',0,.58,-.035);
 b.box(.24,.18,.09,'patina',-.115,.65,-.045).cyl(.082,.082,.035,'cream',-.115,.67,.016,14,Math.PI/2);
 b.cyl(.072,.072,.11,'brass',.15,.58,0,12,Math.PI/2).cyl(.086,.086,.025,'dark',.15,.58,.058,12,Math.PI/2);
 for(let i=0;i<4;i++)b.torus(.056,.008,'copper',.15,.58,-.025+i*.019);
 b.beam([-.085,.566,.03],[.07,.58,.08],.016,'rust',true);l.sphere(.019,'teal',.015,.60,.04);
 b.finish(g);l.finish(g,hot);
 const needle=new THREE.Group();needle.position.set(-.115,.67,.04);const blade=new THREE.Mesh(new THREE.BoxGeometry(.013,.066,.008),new THREE.MeshBasicMaterial({color:'#583a31'}));blade.position.y=.029;needle.add(blade);needle.name='WorkshopNativeGaugeNeedle';needle.userData.noCollide=true;g.add(needle);dress.userData.nativeGauge=needle;
}
function nativeRootPlanting(dress,heightAt){
 if(!['I','J','K','L','M','N'].includes(WS_FORM))return;const b=new Batch('WorkshopNativeRootPlanting');const clumps=[[-3.85,-6.92,.74],[-3.80,-8.86,.68],[-2.92,-9.18,.55],[1.37,-6.62,.62],[1.42,-8.83,.64],[6.25,-1.62,.54],[3.95,5.28,.56]];
 for(let i=0;i<clumps.length;i++){const [x,z,sc]=clumps[i],y=heightAt(x,z);if(y==null||clearings().some(([a,b,r])=>Math.hypot(a-x,b-z)<r+.12))continue;for(let j=0;j<5;j++){const t=j*Math.PI*2/5+i*.83,h=.12+.15*sc,dx=Math.cos(t),dz=Math.sin(t);b.beam([x,y-.025,z],[x+dx*.20*sc,y+h,z+dz*.20*sc],.018,'green');for(let k=1;k<=3;k++){const f=k/4;b.sphere(.062*sc,k%2?'patina':'green',x+dx*.20*sc*f+dz*.07*sc,y+h*f,z+dz*.20*sc*f-dx*.07*sc,[1.45,.40,.64]);b.sphere(.062*sc,'green',x+dx*.20*sc*f-dz*.07*sc,y+h*f,z+dz*.20*sc*f+dx*.07*sc,[1.45,.38,.64]);}}}
 b.finish(dress,groundMat);
}
function spaciousPlanting(dress,heightAt){if(!WS_SPACE)return;
 const group=new THREE.Group();group.name='WorkshopSpaceCourtShelter';group.userData.colliders=[];dress.add(group);
 const b=new Batch('WorkshopSliceDetailSpaceGrove'),f=new Batch('WorkshopSliceFarSpaceGrove');
 const lane=(x,z)=>spacePaths().some(l=>l.some((a,i)=>{if(!i)return false;const b=l[i-1],dx=a[0]-b[0],dz=a[1]-b[1],t=Math.max(0,Math.min(1,((x-b[0])*dx+(z-b[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-b[0]-dx*t,z-b[1]-dz*t)<1.30;}));
 for(const [i,c] of Object.values(WS_SPACE.courts).entries())for(let j=0;j<5;j++){const a=i*.73+j*1.27,r=c.r+1.1,x=c.point[0]+Math.cos(a)*r,z=c.point[1]+Math.sin(a)*r,y=heightAt?.(x,z);if(y==null||lane(x,z)||Object.values(WS_SPACE.courts).some(t=>Math.hypot(x-t.point[0],z-t.point[1])<t.r+.35))continue;
 const h=.95+.16*Math.sin(i+j);if([heightAt(x+.23,z),heightAt(x-.23,z),heightAt(x,z+.23),heightAt(x,z-.23)].some(v=>v==null||Math.abs(v-y)>.13))continue;
 group.userData.colliders.push([x,z,.18]);for(const bb of [b,f]){bb.cyl(.06,.12,h*.7,'wood',x,y+h*.35,z,7);bb.sphere(.43,'green',x,y+h*.77,z,[1.15,.92,1.1],0);bb.sphere(.32,'patina',x+.21,y+h*.91,z-.08,[1.13,.93,1.0],0);}
 }b.finish(group,groundMat);f.finish(group,groundMat);
}
function build(dress,angles=[],opts={}){
 const old=dress.userData,ws=old.ws,w=ws?.userData,heightAt=WS_SPACE?makeHomeTurfSupport(makeWorkshopSwitchbackGeometry().geometry).surface:opts.heightAt||(()=>.02),anchor=(x,z)=>(heightAt(x,z)??.02)-.02;
 if(!w)throw Error('Workshop legacy room missing');
 for(const ch of [...dress.children])if(ch!==ws&&ch!==old.roku)dress.remove(ch);
 // Flat original PathWalk mesh is intentionally absent: shared terrain map
 // owns every path and real slope, while old retained architecture is rigidly anchored.
 w.shed.position.set(centers.shed[0],anchor(...centers.shed),centers.shed[1]);w.shed.rotation.y=.0;w.shed.scale.setScalar(1.5);if(WS_FORM==='N')fieldSignalShed(w.shed);else gableShed(w.shed);
 const tv=theatre(dress);tv.position.y=anchor(...centers.tv);if(old.roku){old.roku.position.set(centers.tv[0],tv.position.y+.24,centers.tv[1]);old.roku.rotation.y=tv.rotation.y;old.roku.scale.setScalar(1.20);}
 const code=loggia(dress);code.position.y=anchor(...centers.desk);w.desk.position.set(centers.desk[0],code.position.y+.195,centers.desk[1]);w.desk.rotation.y=code.rotation.y;w.desk.scale.setScalar(1.18);
 const key=keyGuild(dress);key.position.y=anchor(...centers.key);key.updateMatrix();const ringP=new THREE.Vector3(0,.714,.60).applyMatrix4(key.matrix);
 ws.add(w.ring);w.ring.position.copy(ringP);w.ring.scale.multiplyScalar(1.2);w.ring.rotation.set(0,.45,0);w.ringHomeParent=ws;w.ringHome=ringP.clone();w.ringRot=w.ring.rotation.clone();
 const sig=signalGarden(dress);sig.position.y=anchor(...centers.mast);const mast=w.rings?.[0]?.parent;if(mast){const p=new THREE.Vector3(.10,.18,.42).applyMatrix4((sig.updateMatrix(),sig.matrix));mast.position.copy(p);mast.rotation.y=sig.rotation.y;mast.scale.setScalar(1.04);const pole=mast.children.find(o=>o.isMesh&&o.material?.isMeshStandardMaterial);if(pole){pole.geometry=pole.geometry.clone();atlasUV(pole.geometry,'brass');pole.material=pole.material.clone();pole.material.map=craftMaterial().map;pole.material.needsUpdate=true;}}
 w.catOrbit=[...centers.cat,.54];w.cat.position.set(centers.cat[0],0,centers.cat[1]);
 if(WS_FORM==='N')fieldServiceYard(dress);else shedCraft(dress);if(!WS_SPACE){landscaping(dress,angles,heightAt);gardenBeds(dress,angles,!!opts.phone,heightAt);switchbackLights(dress,heightAt);}buildSurveyCourtM(dress,heightAt);switchbackOutlook(dress,heightAt);
 for(const G of [tv,code,key,sig])G.traverse(o=>{if(o.isMesh&&/Silhouette$/.test(o.name))o.name='WorkshopSliceDetail'+o.name;});
 nativeCalibration(dress,heightAt);if(WS_SPACE){
 for(const [name,list] of Object.entries({roku:[tv,old.roku],repair:[w.shed,dress.getObjectByName('WorkshopFoundryAnnex')],atlas:[sig,mast,w.cat],key:[key,w.ring],survey:[code,w.desk,...['WorkshopSurveyCourtPaving','WorkshopSurveyCourtWall','WorkshopSummitOutlook','WorkshopSurveyStation'].map(n=>dress.getObjectByName(n))]}))list.forEach(o=>{translateSpaceObject(o,name);if(o)o.userData.spaceCourt=name;});
 w.ringHome=w.ring.position.clone();w.catOrbit=[...spaceOffset('atlas',centers.cat),.54];archSpaceObject(dress.getObjectByName('WorkshopNativeCalibration'));
 spaciousPlanting(dress,opts.heightAt);farArt(dress,[tv,code,key,sig],angles,opts.heightAt);
 }else{farArt(dress,[tv,code,key,sig],angles,heightAt);nativeRootPlanting(dress,heightAt);}const geology=buildWorkshopGeode(WS_FORM,heightAt);if(geology)dress.add(geology);legacyTextures(ws);legacyTextures(old.roku);
}
export const WORKSHOP_SLICE={id:'workshop',radius:R,shape,perch:WS_SPACE?.perch??perch,spots:spaceSpots()??spots,paths,clearings,build,terrainMaterial:WS_SPACE?spaceTerrain:workshopSwitchbackTerrain,turfSupport:true,heightAware:true,solidTerrainBoundary:['J','K','L','M','N'].includes(WS_FORM),docks:WS_SPACE?.docks??WS_DOCKS,scenicDocks:WS_SPACE?.scenic??WS_SCENIC,cameraSolidNames:['WorkshopSwitchbackTerrain','WorkshopSliceDetailWorkshopSignalTheatreSilhouette','WorkshopSliceDetailWorkshopCodeLoggiaSilhouette','WorkshopSliceDetailWorkshopKeyGuildSilhouette','WorkshopSliceDetailWorkshopListeningGardenSilhouette','WorkshopShedGabled','WorkshopSliceDetailFoundryBase',...(['K','L','M','N'].includes(WS_FORM)?['WorkshopSurveyStationJoined']:[]),...(['M','N'].includes(WS_FORM)?['WorkshopSurveyWallStone']:[])],views,arrivalYaw:-.12,arrivalFraming:{distancePhone:10,distanceDesktop:10,pitch:.37,eyeY:1.70,aimX:1.70,aimZ:-1.20}};
