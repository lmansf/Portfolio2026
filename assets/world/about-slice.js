// Rosestone Terrace — a career garden, authored to be discovered on foot.
// Keep the real career props and all their original behavior; the landscape
// is an architectural frame, not a replacement for the portfolio's factual content.
import { THREE } from './kit.js';
import { paintLit, coolShadow } from './models.js';
import { mergeGeometries, mergeVertices } from './vendor/jsm/BufferGeometryUtils.js';
import { HOME_R,homeShape,HOME_DOCKS,HOME_SCENIC_DOCKS,HOME_REAR,HOME_RESERVE } from './home-headland.js';
import { buildHomeRear,buildHeadlandPockets,buildHomeInterpretation } from './home-rear-art.js';
import { buildReserveGardens } from './home-reserve-gardens.js';
import { expeditionOn,expeditionArt,buildCherryMarker } from './home-safari-expedition.js';
import {wingOn,wingCareerOn,WING_SPOTS,WING_STATIONS,WING_PATHS,WING_CHERRY,WING_CHERRY_MARKER} from './home-wing-config.js';
import {livingWingShape,buildWingTerrain} from './home-wing-terrain.js';
import { refineFieldTop,conformFieldGround,LOOKOUT_PATH,lookoutClear,FIELD_SHAPE,FIELD_SHELVES,OBSERVATION_SOLIDS,ZOO_BOULEVARD,HABITAT_TRAIL,HABITAT_OUTER,SHELTER_TRAIL,zooPromenade } from './home-field-station.js';

// Broader scenic terrace: existing landmarks and paths stay in their authored coordinates.
const WING=wingOn(),HEADLAND=!/[?&](?:crescent|archipelago|oak)=classic\b/.test(location.search);
const R=HEADLAND?HOME_R:11.2, PERCH=[4.4,-.55], TREE=[0,-.05];
const SPOTS=WING?WING_SPOTS:{esports:[2.5,3.0],zootampa:[-1.2,3.6],itpos:[-4.0,1.15],resume:[-2.8,-3.35],contact:[2,-3.65]};
// The civic promenade is a deliberate sequence of discoveries through the
// garden, not a circuit around the cliff edge. These are the actual navigation
// centerlines, with shared vertices at each fork; topology is a tree.
const CROSS=[2.85,-.55], LOOKOUT=[2.35,1.75], GALLERY=[.35,2.45], SOUTH=[1.15,-2.15];
const PROMENADE=[PERCH,CROSS,[2.65,.70],LOOKOUT,GALLERY,[-1.3,2.22],[-2.3,1.8],SPOTS.itpos];
const CAREER_WALKS=[
 PROMENADE, // wide stone civic boulevard, reaches systems gallery
 [LOOKOUT,[2.48,2.36],SPOTS.esports],
 [GALLERY,[-.55,2.85],SPOTS.zootampa],
 [CROSS,[2.55,-1.5],SOUTH,[-.70,-2.20],[-2.02,-2.54],SPOTS.resume], // quiet archive lane
 [SOUTH,[1.46,-2.89],SPOTS.contact]
];
const STATIONS=[
 {id:'esports', pos:[3.38,4.03], title:'01 · EXCEL ESPORTS', sub:'DATA ANALYST  /  2019–2022', ref:'esports',scale:1.05},
 {id:'zootampa', pos:[-1.30,5.01], title:'02 · ZOOTAMPA', sub:'GUEST ENGAGEMENT  /  2022–2024',ref:'zoo',scale: .99},
 {id:'itpos', pos:[-5.28,1.51], title:'03 · ZOO IT & POS', sub:'SYSTEMS ANALYST  /  2024–NOW',ref:'pos',scale:1.15},
 {id:'resume', pos:[-3.70,-4.51], title:'04 · THE ARCHIVE', sub:'RÉSUMÉ  /  CREDENTIALS',ref:'creds',scale:1.18},
 {id:'contact', pos:[2.52,-5.05], title:'05 · THE POST HOUSE', sub:'GET IN TOUCH',ref:'postbox',scale:1.30}
].map(s=>WING&&WING_STATIONS[s.id]?{...s,pos:WING_STATIONS[s.id]}:s);
const C={wood:'#956744',warmwood:'#b48962',darkwood:'#644d3c',ivory:'#cfbd9e',stone:'#a6a28a',shade:'#626a5d',base:'#536b59',bronze:'#a37049',gold:'#ce955c',charcoal:'#384a4c',roof:'#a16355',tile:'#bf8267',rust:'#925647',warm:'#ffe1ad',sage:'#79967d',leaves:'#547961',darkleaf:'#345644',lime:'#b8c291',water:'#609d9f',ink:'#333943',amber:'#f7bc86',cyan:'#8dd3ca',pale:'#f4e7d4'};
const OLD_SHAPE=a=>1+.096*Math.cos(2*(a+.25))+.075*Math.cos(3*(a-1.18))-.15*Math.exp(-((Math.atan2(Math.sin(a+.96),Math.cos(a+.96))/.34)**2))-.067*Math.exp(-((Math.atan2(Math.sin(a-2.60),Math.cos(a-2.60))/.40)**2));
const SHAPE=WING?livingWingShape:HEADLAND?FIELD_SHAPE:OLD_SHAPE;
const entrance=a=>[Math.cos(a)*R*SHAPE(a)*.93,Math.sin(a)*R*SHAPE(a)*.93];
function paths(angles=[]){if(WING)return WING_PATHS;const p=CAREER_WALKS.slice();if(HEADLAND)p.push(LOOKOUT_PATH,ZOO_BOULEVARD,HABITAT_TRAIL,HABITAT_OUTER,SHELTER_TRAIL,[HOME_SCENIC_DOCKS.workshop,[8.35,-1.24],[6.25,-.95],PERCH]);for(const a of angles){
 if(HEADLAND){const close=(x,y)=>Math.abs(Math.atan2(Math.sin(x-y),Math.cos(x-y)))<.09;
  if(close(a,Math.atan2(-22.1,4.3))){p.push([HOME_DOCKS.workshop,[.62,-7.65],[.30,-6.1],[.40,-4.4],[.90,-3.30],SOUTH]);continue;}
  if(close(a,Math.atan2(-10.1,-20.5))){p.push([HOME_DOCKS.data,[-7.8,-3.1],[-6.85,-1.9],[-6.68,-.48],[-4.85,-.45],[-3.8,.10],SPOTS.itpos]);continue;}
 }
 const e=entrance(a);let nearest=PROMENADE[0],dist=Infinity;for(const q of CAREER_WALKS.flat()){const d=Math.hypot(q[0]-e[0],q[1]-e[1]);if(d<dist){dist=d;nearest=q;}}
 // This is the existing bridge entry point; it alone joins the landing.
 if(Math.cos(a)>.55&&Math.sin(a)<.48&&Math.sin(a)>-.82){p.push([e,[5.15,-.76],PERCH]);}
 else p.push([e,nearest]);}
 return p;
}
const cypresses=[[.97,5.75],[5.43,3.38],[-5.88,-1.18],[-.42,-5.68],[4.25,-4.22]];
// Framed lawns and intimate garden rooms flank lanes, not the island edge.
const bushes=[[-5.25,-1.85],[-1.05,-5.62],[4.73,-2.15],[4.02,1.45],[.08,5.38],[-3.63,3.25],[-2.60,-.06],[.92,1.02],[1.52,-.40],[-.92,-.88]];
// Definite low solid furnishings use local authored footprints, not the
// merged decoration batch bounds. The two trail-side beds have open sides.
const HOME_BENCHES=[[3.55,.72,-1.73],[-2.15,-1.65,2.889],[-.68,-4.63,1.57],[-3.02,2.57,2.776]];
const HOME_LAMP_FEET={esports:[[-1.2,.38],[1.2,.38]],zootampa:[[-1.48,.7],[1.48,.7]],itpos:[[-1.12,.48]],resume:[[-1.20,.66],[1.20,.66]],contact:[[1.04,.56]]};
const ARRIVAL_T={pos:[5.45,0,-1.0],yaw:-1.48},TITLE_T={pos:[5.48,0,1.46],yaw:1.9915926536};
function bedWall(k,j){return !(k===7&&(j===0||j===1)||k===8&&(j===0||j===1||j===7));}
function bedBar(k,v){return (k===7&&v>0||k===8&&v<0)?[-.12,.49]:[0,.73];}
function bedFeet(k){const [x,z]=bushes[k],tr={pos:[x,0,z],yaw:k*.79},out=[];
 for(let j=0;j<8;j++)if(bedWall(k,j)){const a=j*Math.PI/4;out.push([...convert(tr,.48*Math.cos(a),.34*Math.sin(a)),.123]);}
 for(const v of [-.33,.33]){const [center,width]=bedBar(k,v),n=Math.ceil(width/.22),w=width/n,r=Math.hypot(w/2,.055/2);for(let j=0;j<n;j++)out.push([...convert(tr,center-width/2+(j+.5)*w,v),r]);}
 return out;
}
export function homeSolidPlacements(){
 const props=[];
 if(!WING)for(const [x,z,yaw] of HOME_BENCHES)for(const u of [-.245,-.082,.082,.245])props.push([x+Math.cos(yaw)*u,z-Math.sin(yaw)*u,.155]);
 if(!WING)for(let k=0;k<bushes.length;k++)props.push(...bedFeet(k));
 for(const s of STATIONS){const tr=localTransform(s);props.push([...convert(tr,-.77,.77),.142]);for(const [x,z] of HOME_LAMP_FEET[s.id])props.push([...convert(tr,x,z),.12]);}
 for(const k of [-1,1])props.push([...convert(ARRIVAL_T,k*1.07,.02),.19],[...convert(ARRIVAL_T,k*1.31,-.25),.12],[...convert(TITLE_T,k*.55,-.03),.053]);
 // The actual enclosed post office front and both sides; the porch ahead
 // of z=.32 remains open and the existing legacy postal ring stays reachable.
 const tr=localTransform(STATIONS.find(s=>s.id==='contact'));
 for(let j=0;j<=9;j++)props.push([...convert(tr,-.735+1.47*j/9,-.29),.105]);
 for(const side of [-1,1])for(let j=1;j<=3;j++)props.push([...convert(tr,side*.735,-.29-.47*j/3),.105]);
 return props;
}
const laneWidth=i=>i===0?1.22:i===3?.94:HEADLAND&&[5,6].includes(i)?1.40:HEADLAND&&[7,8,9].includes(i)?.65:i>=CAREER_WALKS.length?1.08:.88;
function clearings(a=[]){const out=[[...TREE,1.35],[...PERCH,.67],...STATIONS.map(s=>[...s.pos,1.4]),...bushes.map(p=>[...p,.62]),...cypresses.map(p=>[...p,.58])];for(const p of paths(a))for(let i=1;i<p.length;i++){const [A,B]=[p[i-1],p[i]],n=Math.ceil(Math.hypot(B[0]-A[0],B[1]-A[1])/.24);for(let j=0;j<=n;j++)out.push([A[0]+(B[0]-A[0])*j/n,A[1]+(B[1]-A[1])*j/n,.56]);}if(HEADLAND){if(!WING)out.push(...HOME_RESERVE);for(const s of STATIONS)out.push(...rearColliders(s).map(([x,z,r])=>[x,z,r+.18]));}return out;}
const solid=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.84,metalness:.03,emissive:0x263c3a,emissiveIntensity:.13});
paintLit(solid,.24);coolShadow(solid,.015,.08,.28,.7);
const glow=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});
const plantMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,emissive:0x567248,emissiveIntensity:.31});paintLit(plantMat,.64);
const groundMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.94,metalness:0,emissive:0x263a31,emissiveIntensity:.12});paintLit(groundMat,.30);
const col=k=>new THREE.Color(C[k]||k);
// A single padded material atlas shared by architecture, furniture and paving.
// Each primitive is projected in its own unrotated local frame, so stone,
 // fired ceramic, wood grain and metal finish stay aligned to their surfaces.
let craftTex;
const MAT={limestone:0,terracotta:1,wood:2,bronze:3,paver:4,slate:5,soil:6,plain:7};
function materialKind(c,ground=false){
 if(ground)return c==='shade'||c==='base'?'soil':'paver';
 if(c==='ivory'||c==='stone'||c==='pale')return 'limestone';
 if(c==='roof'||c==='tile'||c==='rust')return 'terracotta';
 if(c==='wood'||c==='warmwood'||c==='darkwood')return 'wood';
 if(c==='gold'||c==='bronze'||c==='amber')return 'bronze';
 if(['charcoal','ink','shade','base'].includes(c))return 'slate';
 if(c.startsWith('#')&&['#d5c5a6','#c1b393','#d0bda0','#b7ae95','#b9ad91','#9c9b81','#beac8d'].includes(c))return 'paver';
 return 'plain';
}
function craftMap(){
 if(craftTex)return craftTex;let seed=27;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const atlas=document.createElement('canvas');atlas.width=1024;atlas.height=512;const a=atlas.getContext('2d'),N=240,G=8;
 // Distinct materials with restrained tonal contrast; vertex colors carry
 // palette, texture contains material-shaped marks rather than generic grain.
 for(let k=0;k<8;k++){
  const c=document.createElement('canvas');c.width=c.height=N;const q=c.getContext('2d');
  const grad=q.createLinearGradient(0,0,N,N);grad.addColorStop(0,'#fffefa');grad.addColorStop(.55,'#e8e5df');grad.addColorStop(1,'#fbf9f4');q.fillStyle=grad;q.fillRect(0,0,N,N);
  if(k===0){ // dressed limestone, sediment bands + worn pores
    for(let j=0;j<160;j++){const x=r()*N,y=r()*N,l=9+r()*38;q.strokeStyle=j%5?'#b4ae9e35':'#fffdf698';q.lineWidth=.3+r()*1.1;q.beginPath();q.moveTo(x,y);q.bezierCurveTo(x+l*.3,y+r()*5,x+l*.7,y-3+r()*4,x+l,y+1);q.stroke();}
    for(let j=0;j<15;j++){const x=r()*N,y=r()*N;q.strokeStyle='#a39e9040';q.lineWidth=.55;q.beginPath();q.moveTo(x,y);q.lineTo(x+8,y+3);q.lineTo(x+14,y+1.5);q.stroke();}
  }else if(k===1){ // individually fired terracotta, soft edges & kiln mottling
    for(let j=0;j<72;j++){const x=r()*N,y=r()*N,rad=4+r()*31,g=q.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,j%3?'#a6a09b44':'#fff9ed65');g.addColorStop(1,'#c0b8ab00');q.fillStyle=g;q.fillRect(x-rad,y-rad,rad*2,rad*2);}
    q.strokeStyle='#b4a99b55';q.lineWidth=7;q.strokeRect(4,4,N-8,N-8);q.strokeStyle='#fff9ed66';q.lineWidth=2;q.strokeRect(11,11,N-22,N-22);
  }else if(k===2){ // oiled timber grain with long knots
    q.fillStyle='#e2ded6';q.fillRect(0,0,N,N);
    for(let j=0;j<112;j++){const y=r()*N,phi=r()*6.28;q.strokeStyle=j%4?'#928d8055':'#fffef8a0';q.lineWidth=.45+r()*1.4;q.beginPath();q.moveTo(0,y);for(let x=0;x<=N;x+=6)q.lineTo(x,y+Math.sin(x/28+phi)*(1+r()*.4)+Math.sin(x/67+phi)*4);q.stroke();}
    for(let i=0;i<3;i++){const x=28+r()*184,y=26+r()*188;for(let j=0;j<6;j++){q.strokeStyle='#817c6d70';q.lineWidth=.7;q.beginPath();q.ellipse(x,y,7+j*5,1.5+j*1.1,0,0,Math.PI*2);q.stroke();}}
  }else if(k===3){ // aged brushed bronze, diffuse patina rather than bright chrome
    for(let j=0;j<60;j++){const x=r()*N,y=r()*N,rad=7+r()*27,g=q.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,j%4?'#b6b9af48':'#f9f9e28a');g.addColorStop(1,'#b6b9af00');q.fillStyle=g;q.fillRect(x-rad,y-rad,2*rad,2*rad);}
    for(let j=0;j<110;j++){q.fillStyle=j%3?'#8c928b22':'#fffde632';q.fillRect(r()*N, r()*N,8+r()*55,.5);}
  }else if(k===4){ // cut limestone paving microchips, slightly softened edges
    for(let j=0;j<120;j++){const x=r()*N,y=r()*N,l=2+r()*9;q.fillStyle=j%3?'#a7a19834':'#fffdf480';q.beginPath();q.moveTo(x,y);q.lineTo(x+l,y+2);q.lineTo(x+2,y+l*.4);q.fill();}
    q.strokeStyle='#ada79a70';q.lineWidth=4;q.strokeRect(3,3,N-6,N-6);q.strokeStyle='#fffcf3bb';q.lineWidth=2;q.strokeRect(9,9,N-18,N-18);
    for(let j=0;j<12;j++){const x=r()*N,y=r()*N;q.strokeStyle='#a29c903e';q.lineWidth=1;q.beginPath();q.moveTo(x,y);q.lineTo(x+10,y-3);q.lineTo(x+14,y+2);q.stroke();}
  }else if(k===5){ // slate and blue-black architectural iron
    q.fillStyle='#d8d9d6';q.fillRect(0,0,N,N);
    for(let j=0;j<36;j++){const y=r()*N;q.strokeStyle=j%3?'#878e8250':'#fbfff498';q.lineWidth=.8+r()*2;q.beginPath();q.moveTo(0,y);q.lineTo(N,y+(r()-.5)*24);q.stroke();}
  }else if(k===6){ // soil / recessed mortar
    q.fillStyle='#c0bfb7';q.fillRect(0,0,N,N);
    for(let j=0;j<300;j++){q.fillStyle=j%3?'#77787055':'#f5f0dc44';q.fillRect(r()*N,r()*N,1+r()*3,1+r()*2);}
  }else{q.fillStyle='#ffffff';q.fillRect(0,0,N,N);}
  if(k<7)for(let j=0;j<900;j++){q.fillStyle=j%3?'#8e89801e':'#fffdfa40';q.fillRect(r()*N,r()*N,.8+r()*1.5,.6+r()*1.2);}
  const X=(k%4)*256,Y=Math.floor(k/4)*256;a.drawImage(c,X+G,Y+G);
  // Extrude exact edge pixels into the 8-pixel gutters to resist mip bleed.
  a.drawImage(c,0,0,1,N,X,Y+G,G,N);a.drawImage(c,N-1,0,1,N,X+G+N,Y+G,G,N);
  a.drawImage(c,0,0,N,1,X+G,Y,N,G);a.drawImage(c,0,N-1,N,1,X+G,Y+G+N,N,G);
  for(const dx of [0,1])for(const dy of [0,1])a.drawImage(c,dx*(N-1),dy*(N-1),1,1,X+dx*(G+N),Y+dy*(G+N),G,G);
 }
 craftTex=new THREE.CanvasTexture(atlas);craftTex.colorSpace=THREE.SRGBColorSpace;craftTex.wrapS=craftTex.wrapT=THREE.ClampToEdgeWrapping;craftTex.anisotropy=3;return craftTex;
}

function yawFor(s){return Math.atan2(SPOTS[s.id][0]-s.pos[0],SPOTS[s.id][1]-s.pos[1]);}
class Batch{
 constructor(ground=false,petals=false,heightAt=null,far=false){this.parts=[];this.ground=ground;this.petals=petals;this.heightAt=heightAt;this.far=far;}
 geom(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,scale=[1,1,1],tr=null,shade=true){
   let geo=g.index?g.toNonIndexed():g;if(geo!==g)g.dispose();
   geo.scale(...scale);geo.computeBoundingBox();const bb=geo.boundingBox,localP=geo.attributes.position,localN=geo.attributes.normal;
   const dims=new THREE.Vector3().subVectors(bb.max,bb.min),mat=MAT[materialKind(c,this.ground)],mapped=new Float32Array(localP.count*2);
   const norm=(a,min,size)=>size>.0001?(a-min)/size:.5;
   for(let i=0;i<localP.count;i++){const nx=Math.abs(localN?.getX(i)||0),ny=Math.abs(localN?.getY(i)||0),nz=Math.abs(localN?.getZ(i)||0),x=norm(localP.getX(i),bb.min.x,dims.x),y=norm(localP.getY(i),bb.min.y,dims.y),z=norm(localP.getZ(i),bb.min.z,dims.z);
     let u=nx>ny&&nx>nz?z:x,v=ny>nx&&ny>nz?z:y;
     if(c==='wood'||c==='warmwood'||c==='darkwood'){if((nx>ny&&nx>nz?dims.z:dims.x)<(ny>nx&&ny>nz?dims.z:dims.y)){const t=u;u=v;v=t;}}
     mapped[i*2]=((mat%4)*256+10+u*236)/1024;mapped[i*2+1]=1-(Math.floor(mat/4)*256+10+v*236)/512;
   }
   geo.rotateX(rx);geo.rotateY(ry);geo.rotateZ(rz);geo.translate(x,y,z);
   if(tr){geo.rotateY(tr.yaw);geo.translate(...tr.pos);}
   // Every rigid part keeps its real orientation; ground surfaces alone
   // conform to the same triangulated support used by gameplay.
   geo.computeBoundingBox();const wb=geo.boundingBox,flat=wb.max.y-wb.min.y<.004,conform=!!this.heightAt&&(this.ground||flat);
   if(this.heightAt&&!conform){const X=tr?tr.pos[0]:(wb.min.x+wb.max.x)/2,Z=tr?tr.pos[2]:(wb.min.z+wb.max.z)/2;geo.translate(0,(this.heightAt(X,Z)??.02)-.02,0);}
   for(const a of Object.keys(geo.attributes))if(!['position','normal'].includes(a))geo.deleteAttribute(a);
   if(!geo.attributes.normal)geo.computeVertexNormals();const p=geo.attributes.position,n=geo.attributes.normal,ar=new Float32Array(p.count*3),uv=new Float32Array(p.count*2),base=col(c),V=new THREE.Color();
   for(let i=0;i<p.count;i++){const grain=shade?Math.sin(19*p.getX(i)+13*p.getY(i)+9*p.getZ(i))*.025:0;V.copy(base).multiplyScalar(shade?.90+Math.max(n.getY(i),0)*.10+grain:1).toArray(ar,i*3);
 const nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i)),nz=Math.abs(n.getZ(i));uv[i*2]=mapped[i*2];uv[i*2+1]=mapped[i*2+1];}
   geo.setAttribute('color',new THREE.BufferAttribute(ar,3));geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));if(conform){const q=conformFieldGround(geo,this.heightAt,!this.far);geo.dispose();geo=q;}this.parts.push(geo);return this;
 }
 box(w,h,d,c,x,y,z,rx=0,ry=0,rz=0,tr=null){return this.geom(new THREE.BoxGeometry(w,h,d),c,x,y,z,rx,ry,rz,[1,1,1],tr);}
 cyl(rt,rb,h,c,x,y,z,n=12,rx=0,ry=0,rz=0,tr=null){return this.geom(new THREE.CylinderGeometry(rt,rb,h,n),c,x,y,z,rx,ry,rz,[1,1,1],tr);}
 ico(r,c,x,y,z,s=[1,1,1],n=0,tr=null){return this.geom(this.petals&&HEADLAND&&r<=.12&&n===0?new THREE.OctahedronGeometry(r*1.07,0):new THREE.IcosahedronGeometry(r,n),c,x,y,z,0,0,0,s,tr);}
 beam(a,b,w,c,tr=null,round=false){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),l=d.length(),mid=A.clone().lerp(B,.5);const g=round?new THREE.CylinderGeometry(w*.44,w*.52,l,6):new THREE.BoxGeometry(w,l,w);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));return this.geom(g,c,...mid.toArray(),0,0,0,[1,1,1],tr);}
 torus(r,t,c,x,y,z,tr=null,rx=0,arc=Math.PI*2,segments=18){return this.geom(new THREE.TorusGeometry(r,t,4,segments,arc),c,x,y,z,rx,0,0,[1,1,1],tr);}
 finish(parent,name,mat=solid,ground=false){if(!this.parts.length)return;const merged=mergeGeometries(this.parts);this.parts.forEach(g=>g.dispose());this.parts=[];if(!merged)throw Error('Rosestone merge failed');const geo=HEADLAND?mergeVertices(merged,1e-6):merged;if(geo!==merged)merged.dispose();geo.computeBoundingSphere();const m=new THREE.Mesh(geo,mat);m.name=name;m.userData.noCollide=true;if(ground)m.userData.ground=true;m.castShadow=false;m.receiveShadow=false;parent.add(m);return m;}
}
function arch(b,rX,rY,th,depth,y,z,c,tr,segments=12,bevel=false){
  const g=new THREE.Shape();for(let i=0;i<=segments;i++){const a=i*Math.PI/segments,x=(rX+th)*Math.cos(a),Y=(rY+th)*Math.sin(a);i?g.lineTo(x,Y):g.moveTo(x,Y);}
  for(let i=segments;i>=0;i--){const a=i*Math.PI/segments;g.lineTo(rX*Math.cos(a),rY*Math.sin(a));}g.closePath();
  const e=new THREE.ExtrudeGeometry(g,{depth,bevelEnabled:bevel,bevelThickness:.015,bevelSize:.01,bevelSegments:1,steps:1,curveSegments:1});e.translate(0,0,-depth*.5);b.geom(e,c,0,y,z,0,0,0,[1,1,1],tr);
}
function pillar(B,D,x,z,h,tr,style='classic'){
 B.cyl(.14,.19,.11,'shade',x,.065,z,8,0,0,0,tr).cyl(.117,.135,h-.15,'ivory',x,.15+(h-.15)/2,z,8,0,0,0,tr).cyl(.176,.13,.10,'stone',x,h+.03,z,8,0,0,0,tr);
 if(style==='classic')for(let i=0;i<8;i++){const a=i*Math.PI/4;D.cyl(.016,.019,h-.27,'stone',x+Math.sin(a)*.112,.16+(h-.27)/2,z+Math.cos(a)*.112,5,0,0,0,tr);}
 else{D.box(.045,h-.34,.035,'bronze',x,.22+(h-.34)/2,z+.122,0,0,0,tr);}
 D.cyl(.184,.184,.032,'gold',x,.135,z,12,0,0,0,tr).cyl(.184,.184,.035,'bronze',x,h-.03,z,12,0,0,0,tr);
}
function panelCap(b,w,h,d,c,x,y,z,tr){b.box(w,h,d,c,x,y,z,0,0,0,tr).box(w+.06,.036,d+.06,'gold',x,y+h*.5+.016,z,0,0,0,tr);}
function groundDisc(b,r,c,tr,scale=[1,1,1],y=.021){b.geom(new THREE.CylinderGeometry(r,r,.022,HEADLAND&&r<.6?12:20),c,0,y,0,0,0,0,scale,tr);}
function localTransform(s){return {pos:[s.pos[0],0,s.pos[1]],yaw:yawFor(s)};}
function rearColliders(s){const tr=localTransform(s),[x0,x1,z0,z1]=HOME_REAR[s.id],out=[];for(let x=x0+.20;x<=x1-.1;x+=.38)for(let z=z0+.18;z<=z1-.1;z+=.36)out.push([...convert(tr,x,z),.28]);return out;}
// A moving vehicle needs dense collision circles, but the baked shadow does
// not. Use three broad approximations per rear structure so larger terrain
// does not multiply the one-time lighting loop by every collision sample.
function bakeColliders(cs){if(!HEADLAND)return cs;const key=(x,z)=>`${x.toFixed(4)},${z.toFixed(4)}`,dense=new Set(STATIONS.flatMap(s=>rearColliders(s).map(([x,z])=>key(x,z))));const furniture=new Set(homeSolidPlacements().map(([x,z])=>key(x,z)));const out=cs.filter(([x,z])=>!dense.has(key(x,z))&&!furniture.has(key(x,z)));for(const s of STATIONS){const tr=localTransform(s),[x0,x1,z0,z1]=HOME_REAR[s.id],z=(z0+z1)/2,r=Math.min(.86,Math.max(.55,(z1-z0)*.46));for(const x of [x0*.65,0,x1*.65])out.push([...convert(tr,x,z),r]);}return out;}
function convert(tr,x,z){return [tr.pos[0]+x*Math.cos(tr.yaw)+z*Math.sin(tr.yaw),tr.pos[2]-x*Math.sin(tr.yaw)+z*Math.cos(tr.yaw)];}
function coin(b,x,y,z,tr){
 b.cyl(.17,.17,.035,'bronze',x,y,z,12,Math.PI/2,0,0,tr).torus(.125,.012,'gold',x,y,z+.023,tr,0,Math.PI*2,16);
 b.box(.04,.13,.014,'ivory',x,y,z+.027,0,0,0,tr).box(.128,.04,.014,'ivory',x,y,z+.028,0,0,0,tr);
}
function lamp(B,D,G,x,z,tr,h=.92){
 B.cyl(.06,.12,.11,'shade',x,.065,z,6,0,0,0,tr).cyl(.025,.04,h-.19,'charcoal',x,(h-.19)/2+.11,z,6,0,0,0,tr);
 D.box(.16,.05,.16,'bronze',x,h-.055,z,0,0,0,tr).box(.17,.055,.17,'bronze',x,h+.13,z,0,0,0,tr);
 G.box(.105,.16,.105,'warm',x,h+.04,z,0,0,0,tr);for(let i of [-1,1])for(let j of [-1,1])D.box(.015,.18,.015,'charcoal',x+i*.055,h+.04,z+j*.055,0,0,0,tr);
}
function ribbon(B,pts,w,c,y=.025){
 const P=pts.filter((q,i)=>!i||Math.hypot(q[0]-pts[i-1][0],q[1]-pts[i-1][1])>.004),closed=Math.hypot(P[0][0]-P.at(-1)[0],P[0][1]-P.at(-1)[1])<.02;
 if(P.length<2)return;const normal=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);return[-(b[1]-a[1])/L,(b[0]-a[0])/L]};const pos=[],tri=[];
 for(let i=0;i<P.length;i++){const at=P[i],a=i?normal(P[i-1],at):closed?normal(P.at(-2),at):normal(at,P[1]),b=i<P.length-1?normal(at,P[i+1]):closed?normal(at,P[1]):a;
 const dx=a[0]+b[0],dz=a[1]+b[1],L=Math.hypot(dx,dz)||1,N=[dx/L,dz/L],k=Math.min(w*.8,w*.5/Math.max(.35,N[0]*b[0]+N[1]*b[1]));
 for(const j of [-1,1])pos.push(at[0]+j*N[0]*k,y,at[1]+j*N[1]*k);}
 for(let i=1;i<P.length;i++){const n=i*2;tri.push(n-2,n-1,n,n-1,n+1,n);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(tri);g.computeVertexNormals();B.geom(g,c);
}
function paveClassic(F,D,angles){for(const [pi,P] of paths(angles).entries()){
  const W=laneWidth(pi),inner=W-.10;
  ribbon(F,P,W,'shade',.024);ribbon(F,P,inner,'stone',.026);
  const normal=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);return[-(b[1]-a[1])/L,(b[0]-a[0])/L]};
  // Shared miter edges make adjacent lane segments meet exactly; the tile
  // cells are fitted into the resulting trapezoids rather than laid as
  // disconnected rectangular strips that leave triangle holes at bends.
  const edges=P.map((q,i)=>{const a=i?normal(P[i-1],q):normal(q,P[i+1]),b=i<P.length-1?normal(q,P[i+1]):a,dx=a[0]+b[0],dz=a[1]+b[1],L=Math.hypot(dx,dz)||1,N=[dx/L,dz/L],k=Math.min(inner*.8,inner*.5/Math.max(.35,N[0]*b[0]+N[1]*b[1]));return [[q[0]-N[0]*k,q[1]-N[1]*k],[q[0]+N[0]*k,q[1]+N[1]*k]];});
  const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  for(let i=1;i<P.length;i++){const A=P[i-1],B=P[i],L=Math.hypot(B[0]-A[0],B[1]-A[1]),N=Math.ceil(L/(pi===3?.43:.39));if(L<.1)continue;
   const corner=(t,k)=>lerp(lerp(edges[i-1][0],edges[i][0],t),lerp(edges[i-1][1],edges[i][1],t),k);
   for(let j=0;j<N;j++)for(let k=0;k<3;k++){
    const u0=j/N,u1=(j+1)/N,v0=k/3,v1=(k+1)/3,ug=.009/L,vg=.009/inner;
    const pts=[corner(u0+ug,v0+vg),corner(u1-ug,v0+vg),corner(u1-ug,v1-vg),corner(u0+ug,v1-vg)];
    const centroid=pts.reduce((a,b)=>[a[0]+b[0]/4,a[1]+b[1]/4],[0,0]);const sh=new THREE.Shape();
    pts.forEach(([x,z],k)=>k?sh.lineTo(x-centroid[0],centroid[1]-z):sh.moveTo(x-centroid[0],centroid[1]-z));sh.closePath();
    D.geom(new THREE.ShapeGeometry(sh),['#d5c5a6','#c1b393','#b7ae95','#d0bda0','#d5c5a6'][(j+k*2+i)%5],centroid[0],.028,centroid[1],-Math.PI/2,0,0);
   }
  }
 }
 // Stonework is continuous, including the fork: no long metal strips cross
 // it. Lay a geometric field of hand-cut pavers, clipped to the octagonal
 // court. Its raised inset is just high enough to mask the ribbon overlaps.
 function courtyard(q,r,angle,station=false){
   const tr={pos:[q[0],0,q[1]],yaw:angle};
   const polygon=Array.from({length:8},(_,i)=>{const a=(i+.5)*Math.PI/4;return [Math.cos(a)*r,Math.sin(a)*r];});
   const outline=(b,c,y)=>{const sh=new THREE.Shape();polygon.forEach(([x,z],i)=>i?sh.lineTo(x,z):sh.moveTo(x,z));sh.closePath();b.geom(new THREE.ShapeGeometry(sh),c,0,y,0,-Math.PI/2,0,0,[1,1,1],tr);};
   outline(F,'#958e76',.031);
   // Convex clipping gives real fitted edge pieces rather than overlapping
   // diagonal trim, with a quiet .008-unit mortar seam throughout.
   function clip(pts){for(let i=0;i<polygon.length&&pts.length;i++){const a=polygon[i],b=polygon[(i+1)%polygon.length],ex=b[0]-a[0],ez=b[1]-a[1],dist=p=>ex*(p[1]-a[1])-ez*(p[0]-a[0])-.025*Math.hypot(ex,ez),out=[];for(let k=0;k<pts.length;k++){const u=pts[k],v=pts[(k+1)%pts.length],A=dist(u),B=dist(v);if(A>=0)out.push(u);if((A>=0)!==(B>=0)){const t=A/(A-B);out.push([u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t]);}}pts=out;}return pts;}
   const cell=station?.25:.30,gap=.009,colors=['#d5c5a6','#c1b393','#d0bda0','#b7ae95','#d5c5a6'];
   for(let iz=-3;iz<=3;iz++)for(let ix=-3;ix<=3;ix++){
     const x=ix*cell+(iz%2)*cell*.25,z=iz*cell,h=cell*.5-gap;
     let pts=clip([[x-h,z-h],[x+h,z-h],[x+h,z+h],[x-h,z+h]]);
     if(pts.length<3)continue;
     // Keep degenerate clipping fragments out of the mesh.
     let area=0;for(let i=0;i<pts.length;i++)area+=pts[i][0]*pts[(i+1)%pts.length][1]-pts[(i+1)%pts.length][0]*pts[i][1];if(area<.001)continue;
     const sh=new THREE.Shape();pts.forEach(([u,v],i)=>i?sh.lineTo(u,v):sh.moveTo(u,v));sh.closePath();
     D.geom(new THREE.ShapeGeometry(sh),colors[(ix*3+iz*7+40)%5],0,.034,0,-Math.PI/2,0,0,[1,1,1],tr);
   }
 }
 for(const [n,q] of [CROSS,LOOKOUT,GALLERY,SOUTH].entries())courtyard(q,n===0?.88:.73,n%2?.35:-.12);
 // Station approaches use the same fitted paving rather than duplicate
 // octagonal outlines under the real interactive ring.
 for(const s of STATIONS)courtyard(SPOTS[s.id],.70,yawFor(s),true);courtyard(PERCH,.69,-.12,true);

}
// The Headland walkway is a single union of its original authored ribbons
// and courts. The old independent per-lane tiles overlapped at crossings;
// this planar partition allows no double ownership anywhere on the path.
// One common staggered stone course continues through every fork.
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
 if(!pathOverlap(pathBounds(poly),pathBounds(clip)))return [poly];
 const outside=[];let active=poly;
 for(let i=0;i<clip.length&&active.length;i++){const a=clip[i],b=clip[(i+1)%clip.length],part=halfPath(active,a,b,false);if(part.length)outside.push(part);active=halfPath(active,a,b,true);}
 return outside;
}
function pathIntersection(p,clip){for(let i=0;i<clip.length&&p.length;i++)p=halfPath(p,clip[i],clip[(i+1)%clip.length],true);return p;}
function pathUnion(polys){const done=[];for(const poly of polys){let rest=[pathClean(poly)].filter(p=>p.length);for(const owned of done){if(!rest.length)break;rest=rest.flatMap(p=>pathMinus(p,owned));}done.push(...rest);}return done;}
let PAVE_CACHE=new Map();
function pavePolys(angles,inset=0){
 const key=angles.map(a=>a.toFixed(6)).join(',')+'|'+inset;if(PAVE_CACHE.has(key))return PAVE_CACHE.get(key);
 const polys=[];
 const court=(q,r,a)=>{const rr=r-inset*.5;polys.push(Array.from({length:8},(_,i)=>{const t=(i+.5)*Math.PI/4+a;return [q[0]+rr*Math.cos(t),q[1]+rr*Math.sin(t)];}));};
 for(const [n,q] of [CROSS,LOOKOUT,GALLERY,SOUTH].entries())court(q,n===0?.88:.73,n%2?.35:-.12);
 for(const st of STATIONS)court(SPOTS[st.id],.70,yawFor(st));court(PERCH,.69,-.12);if(HEADLAND){court(FIELD_SHELVES[0].p,.98,.12);const q=FIELD_SHELVES[1];polys.push([[-q.rx+.16,-q.rz+.03],[q.rx-.16,-q.rz+.03],[q.rx-.16,q.rz-.03],[-q.rx+.16,q.rz-.03]].map(([x,z])=>[q.p[0]+x,q.p[1]+z]));}
 for(const [pi,line] of paths(angles).entries()){
  const P=line.filter((q,i)=>!i||Math.hypot(q[0]-line[i-1][0],q[1]-line[i-1][1])>.004);if(P.length<2)continue;
  const width=laneWidth(pi)-inset,normal=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);return[-(b[1]-a[1])/L,(b[0]-a[0])/L];};
  const edges=P.map((q,i)=>{const a=i?normal(P[i-1],q):normal(q,P[i+1]),b=i<P.length-1?normal(q,P[i+1]):a,dx=a[0]+b[0],dz=a[1]+b[1],L=Math.hypot(dx,dz)||1,N=[dx/L,dz/L],k=Math.min(width*.8,width*.5/Math.max(.35,N[0]*b[0]+N[1]*b[1]));return [[q[0]-N[0]*k,q[1]-N[1]*k],[q[0]+N[0]*k,q[1]+N[1]*k]];});
  // Prefer convex quads: reduce partition edges and clipped fragments.
  // Split only an unusually sharp non-convex miter into triangles.
  for(let i=1;i<P.length;i++){const a=edges[i-1][0],b=edges[i-1][1],c=edges[i][0],d=edges[i][1],q=pathClean([a,b,d,c]);let convex=q.length===4;
   if(convex)for(let j=0;j<4;j++){const u=q[j],v=q[(j+1)%4],w=q[(j+2)%4];if((v[0]-u[0])*(w[1]-v[1])-(v[1]-u[1])*(w[0]-v[0])<-1e-7){convex=false;break;}}
   if(convex)polys.push(q);else polys.push([a,b,c],[b,d,c]);}
 }
 // The porch owns its own floor. Subtract the exact existing plinths
 // from the paving, so overlapping porch/inlay heights cannot shimmer.
 const feet={esports:[1.31,1.10,.82],zootampa:[1.41,1.13,.80],itpos:[1.25,1.13,.85],resume:[1.42,1,.88],contact:[1.16,1.08,.83]};
 const porches=STATIONS.map(st=>{const [r,sx,sz]=feet[st.id],tr=localTransform(st);return pathClean(Array.from({length:20},(_,i)=>{const a=i*Math.PI/10;return convert(tr,r*sx*Math.sin(a),r*sz*Math.cos(a));}));});
 let union=pathUnion(polys);for(const porch of porches)union=union.flatMap(q=>pathMinus(q,porch));PAVE_CACHE.set(key,union);return union;
}
function pavingGeometry(polys,y){
 const pos=[];for(const p of polys)for(let i=1;i<p.length-1;i++){const u=p[0],v=p[i+1],w=p[i];if(Math.abs((v[0]-u[0])*(w[1]-u[1])-(v[1]-u[1])*(w[0]-u[0]))<PAVE_EPS)continue;for(const q of [u,v,w])pos.push(q[0],y,q[1]);}
 if(!pos.length)return null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();return g;
}
function pave(F,D,angles){
 if(!HEADLAND)return paveClassic(F,D,angles);
 const outer=pavePolys(angles,0),inner=pavePolys(angles,.10);
 // Three owners share one elevation without overlap: fitted flagstones,
 // mortar strips and the border. No lower plane can disappear into the
 // shallow terrain, and no stacked surface can flicker at a fork.
 // The .027 top remains below the existing .030 gameplay ring.
 let rim=outer;for(const q of inner)rim=rim.flatMap(p=>pathMinus(p,q));
 const edge=pavingGeometry(rim,.027);
 if(edge)F.geom(edge,'#9b8970');
 // Rotated, staggered ashlar. Tile fragments are clipped against the
 // disjoint inner union and grouped by lattice cell. A cell crossing a
 // junction or tessellation boundary has matching color/texture and UVs.
 const a=.18,cs=Math.cos(a),sn=Math.sin(a),toGrid=([x,z])=>[cs*x+sn*z,-sn*x+cs*z],toWorld=([x,z])=>[cs*x-sn*z,sn*x+cs*z];
 const tileW=.48,tileH=.35,gap=.008,cells=new Map(),seams=[];
 for(const poly of inner){const q=pathClean(poly.map(toGrid));if(!q.length)continue;const [x0,x1,z0,z1]=pathBounds(q);
  for(let j=Math.floor(z0/tileH)-1;j<=Math.floor(z1/tileH)+1;j++){
   const shift=((j%2+2)%2)*tileW*.5,z0row=j*tileH;
   // Horizontal joints span the entire row. Vertical joints end at these
   // boundaries, so the crossing of seam strips is also uniquely owned.
   const h=pathIntersection([[x0-1,z0row-gap],[x1+1,z0row-gap],[x1+1,z0row+gap],[x0-1,z0row+gap]],q);
   if(h.length)seams.push(pathClean(h.map(toWorld)));
   for(let i=Math.floor((x0-shift)/tileW)-1;i<=Math.floor((x1-shift)/tileW)+1;i++){
    const x=i*tileW+shift,z=j*tileH,r=[[x+gap,z+gap],[x+tileW-gap,z+gap],[x+tileW-gap,z+tileH-gap],[x+gap,z+tileH-gap]];
    const joint=pathIntersection([[x-gap,z+gap],[x+gap,z+gap],[x+gap,z+tileH-gap],[x-gap,z+tileH-gap]],q);
    if(joint.length)seams.push(pathClean(joint.map(toWorld)));
    if(!pathOverlap(pathBounds(r),[x0,x1,z0,z1]))continue;
    const tile=pathIntersection(r,q);if(!tile.length)continue;const key=i+','+j;if(!cells.has(key))cells.set(key,{i,j,polys:[]});cells.get(key).polys.push(pathClean(tile.map(toWorld)));
   }
  }
 }
 const mortar=pavingGeometry(seams,.027);if(mortar)F.geom(mortar,'#b9aa8e');
 const swatches=['#d5c5a6','#d0bda0','#d5c5a6','#c1b393','#d0bda0'];
 for(const {i,j,polys} of cells.values()){
  const g=pavingGeometry(polys,.027);if(!g)continue;const p=toWorld([(i+.5)*tileW+(j%2?tileW*.5:0),(j+.5)*tileH]);const zoo=zooPromenade(...p)<.72;
  D.geom(g,zoo?['#bcb58e','#c8bd96','#b7b48e'][((i*7+j*13)%3+3)%3]:swatches[((i*7+j*13)%5+5)%5]);
 }
}
// Low-detail map/flight proxy uses the same non-overlapping union silhouette.
function paveFar(F,angles){
 if(!HEADLAND){for(const [i,p] of paths(angles).entries())ribbon(F,p,laneWidth(i),'stone',.025);return;}
 const g=pavingGeometry(pavePolys(angles,0),.025);if(g){const far=F.far;F.far=false;F.geom(g,'stone');F.far=far;}
}
// Elliptical station porches use a low radial stone inlay over the mortar,
 // giving the buildings a grounded threshold without adding another collidable object.
function floorInlay(F,tr,R,sx,sz,y){
 const n=12;
 for(let ring=0;ring<3;ring++)for(let j=0;j<n;j++){
   const a=j*2*Math.PI/n+.014,b=(j+1)*2*Math.PI/n-.014,r0=R*ring/3+.014,r1=R*(ring+1)/3-.014;
   const P=[[r0*Math.cos(a),r0*Math.sin(a)],[r1*Math.cos(a),r1*Math.sin(a)],[r1*Math.cos(b),r1*Math.sin(b)],[r0*Math.cos(b),r0*Math.sin(b)]];
   const sh=new THREE.Shape();P.forEach(([x,z],i)=>i?sh.lineTo(x*sx,z*sz):sh.moveTo(x*sx,z*sz));sh.closePath();
   F.geom(new THREE.ShapeGeometry(sh),['#ded0b4','#e6d7bb','#c8bc9f'][(j+ring*2)%3],0,y,0,-Math.PI/2,0,0,[1,1,1],tr);
 }
}
function amphitheater(B,D,G,F,tr){
 // A stepped, open broadcast amphitheatre: bronze ribs frame the real workstation.
 groundDisc(F,1.31,'shade',tr,[1.10,1,.82]);groundDisc(F,1.19,'stone',tr,[1.10,1,.82],.038);floorInlay(F,tr,1.19,1.10,.82,.05);
 for(const s of [-1,1]){
  B.box(.24,1.20,.28,'charcoal',s*1.07,.60,-.38,0,0,s*.09,tr);
  B.box(.16,.23,1.15,'roof',s*1.12,.17,-.38,0,0,0,tr);
  D.box(.055,1.01,.036,'gold',s*1.05,.67,-.218,0,0,s*.09,tr);
  for(let i=0;i<3;i++){const x=s*(.84+i*.12),z=-.56-i*.09;D.box(.15,.08+i*.05,.26,'stone',x,.08+i*.025,z,0,s*.25,0,tr);}
  lamp(B,D,G,s*1.2,.38,tr,.63);
 }
 B.box(1.94,.17,.35,'charcoal',0,1.42,-.68,0,0,0,tr).box(2.23,.085,.63,'roof',0,1.57,-.55,0,0,0,tr);
 D.box(2.18,.028,.035,'gold',0,1.60,-.22,0,0,0,tr);
 // Two sweeping steel-and-bronze side sails (real depth, backs remain open).
 for(const s of [-1,1]){
  B.beam([s*1.12,.22,-.70],[s*.56,1.43,-.69],.12,'shade',tr);
  D.beam([s*.86,1.29,-.70],[s*1.15,.39,.35],.045,'gold',tr,true);
  G.box(.033,.53,.03,'cyan',s*1.05,.82,-.19,0,0,s*.09,tr);
 }
 D.box(.62,.05,.26,'bronze',0,1.67,-.52,0,0,0,tr);
 // Art-deco scallop crest and tiled fan backdrop (still open for actual display panels).
 for(let i=0;i<9;i++){const x=(i-4)*.19,h=.075+.13*Math.cos((i-4)*.23);
   D.box(.15,h,.10,i%2?'bronze':'tile',x,1.65+h*.5,-.56,0,0,0,tr);
   D.box(.115,.035,.035,'gold',x,1.65+h,-.51,0,0,0,tr);
 }
 for(const sign of [-1,1])for(let j=0;j<4;j++){const yy=.25+j*.24;D.box(.10,.025,.31,'ivory',sign*1.06,yy,-.38,0,0,0,tr);}
 // Championship cup relief, a trophy silhouette rather than another sign.
 D.cyl(.18,.075,.18,'gold',0,1.96,-.56,10,0,0,0,tr).cyl(.045,.05,.12,'bronze',0,1.80,-.56,7,0,0,0,tr).cyl(.15,.185,.055,'gold',0,1.74,-.56,10,0,0,0,tr);
 for(const c of [-1,1])D.torus(.093,.019,'bronze',c*.16,1.96,-.56,tr,0,Math.PI*1.2,10);
 // tiny carved broadcast wave plaque in raised base
 for(let j=0;j<7;j++)D.box(.07,.06+Math.sin(j/6*Math.PI)*.14,.035,'cyan',(j-3)*.15,.19,-.25,0,0,0,tr);
}
function arboretum(B,D,G,F,tr){
 // Conservatory gate. ZooGate & turnstiles stay genuinely walkable.
 groundDisc(F,1.41,'shade',tr,[1.13,1,.80]);groundDisc(F,1.29,'stone',tr,[1.13,1,.80],.04);floorInlay(F,tr,1.29,1.13,.80,.052);
 for(const side of [-1,1]){pillar(B,D,side*1.20,-.32,1.43,tr);pillar(B,D,side*1.20,.42,1.45,tr,'iron');B.box(.34,.17,.97,'stone',side*1.20,.11,.06,0,0,0,tr);lamp(B,D,G,side*1.48,.70,tr,.64);}
 arch(B,1.11,.67,.14,.16,1.45,.42,'ivory',tr,9);
 arch(B,1.11,.67,.11,.19,1.43,-.34,'shade',tr,8);
 arch(D,1.14,.70,.031,.075,1.45,.52,'gold',tr,10);
 for(let i=0;i<5;i++){const a=(i+.5)*Math.PI/5,x=1.18*Math.cos(a),y=1.45+.73*Math.sin(a);D.beam([x,y,-.34],[x,y,.42],.028,'bronze',tr,true);}
 coin(D,0,2.21,.53,tr);
 // Carved leaves and blossom in relief, the conservatory's crest.
 for(const side of [-1,1])for(let j=0;j<4;j++)D.ico(.13,'bronze',side*(.34+j*.15),2.06-.07*j,.56,[1.15,.50,.25],0,tr);
 D.ico(.075,'tile',0,2.25,.59,[1,1,.55],1,tr);
 // Fine-leaved climbing trellis panels on the outer edges frame the actual ZooGate.
 for(const side of [-1,1])for(let j=0;j<3;j++){const x=side*(1.23+j*.095),y=.48+j*.23;
   D.ico(.12,j%2?'leaves':'sage',x,y,-.18,[.8,1.5,.65],0,tr);
   D.ico(.055,j%2?'tile':'warm',x+side*.035,y+.07,-.105,[1,1,1],0,tr);
 }
 // Sculpted planters echo the greenery of the zoo instead of repeating the oak.
 for(const s of [-1,1]){
 B.cyl(.17,.22,.23,'roof',s*1.44,.14,.05,9,0,0,0,tr);
 for(let i=0;i<4;i++){const a=i*Math.PI/2;D.ico(.27,i%2?'sage':'leaves',s*1.44+.12*Math.cos(a),.42+.06*(i%2),.05+.12*Math.sin(a),[.75,1.2,.75],0,tr);}
 }
}
function systems(B,D,G,F,tr){
 // Systems pavilion: a precise, split-level cantilever on carved basalt legs.
 groundDisc(F,1.25,'shade',tr,[1.13,1,.85]);groundDisc(F,1.12,'stone',tr,[1.13,1,.85],.043);floorInlay(F,tr,1.12,1.13,.85,.055);
 for(const s of [-1,1]){B.box(.22,1.47,.26,'charcoal',s*1.0,.76,-.50,0,0,0,tr);D.box(.035,1.14,.03,'gold',s*1.0,.83,-.348,0,0,0,tr);B.box(.36,.36,.48,'base',s*.99,.20,-.50,0,0,0,tr);}
 B.box(2.52,.13,1.07,'charcoal',0,1.54,-.29,0,0,0,tr).box(2.14,.10,.80,'roof',.10,1.65,-.34,0,0,0,tr).box(1.44,.06,.57,'shade',.29,1.74,-.38,0,0,0,tr);
 D.box(2.50,.035,.035,'gold',0,1.60,.262,0,0,0,tr);
 for(let i=0;i<5;i++)D.box(.07,.041,.44,'bronze',(-2+i)*.39,1.71,-.23,0,.07,0,tr);
 // Signal mast and inlaid network traces on each wall (no active extra lights).
 B.cyl(.055,.155,.42,'charcoal',.75,1.91,-.52,8,0,0,0,tr).ico(.10,'bronze',.75,2.18,-.52,[1,.75,1],0,tr);
 G.box(.028,.17,.028,'cyan',.75,2.18,-.52,0,0,0,tr);
 for(const s of [-1,1])for(let i=0;i<3;i++){const h=.42+i*.23;D.box(.12,.06,.026,'bronze',s*.999,h,-.35,0,0,0,tr);G.box(.045,.027,.028,i===2?'amber':'cyan',s*.999,h,-.33,0,0,0,tr);}
 // Raised network crown, three hex-circuit flags, and a stone grille.
 for(const i of [-1,0,1]){const x=i*.34;D.cyl(.11,.13,.055,'bronze',x,1.76,-.02,6,0,0,0,tr);G.cyl(.058,.058,.015,i===0?'amber':'cyan',x,1.79,-.02,6,0,0,0,tr);}
 for(const s of [-1,1])for(let k=0;k<5;k++)D.box(.18,.022,.036,'bronze',s*.94,.31+k*.16,-.35,0,0,0,tr);
 lamp(B,D,G,-1.12,.48,tr,.65);
}
// Build a copper dome with explicit world-outward winding; LatheGeometry
// depends on profile vertex order and hid/inside-out faces in some views.
// The ring list goes from the eaves upwards, the surface normal faces out
// and up. Both near and silhouette derive from the same profile.
function domeRoof(B,tr,n=20){
 const rim=[[1.22,1.42],[1.16,1.51],[1.01,1.67],[.76,1.89],[.46,2.04],[.17,2.14],[.035,2.17]];
 const P=[],I=[];for(const [r,y] of rim)for(let i=0;i<n;i++){const a=i*Math.PI*2/n;P.push(r*Math.cos(a),y,r*Math.sin(a));}
 for(let j=0;j<rim.length-1;j++)for(let i=0;i<n;i++){const h=(i+1)%n,b=j*n+i,c=j*n+h,x=(j+1)*n+i,z=(j+1)*n+h; I.push(b,x,c,c,x,z);}
 const top=P.length/3;P.push(0,2.18,0);for(let i=0;i<n;i++){const b=(rim.length-1)*n+i,c=(rim.length-1)*n+(i+1)%n;I.push(top,c,b);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();B.geom(g,'roof',0,0,0,0,0,0,[1,1,1],tr);
 // Separate dark soffit and copper lip: a full roof reads from underneath,
 // with no giant open/untextured placeholder across the rotunda.
 B.cyl(1.22,1.22,.065,'charcoal',0,1.39,0,n,0,0,0,tr);
}
function archive(B,D,G,F,tr){
 // A semicircular archive rotunda, book-shaped frieze and copper roof.
 groundDisc(F,1.42,'shade',tr,[1,1,.88]);groundDisc(F,1.29,'ivory',tr,[1,1,.87],.037);floorInlay(F,tr,1.29,1,.87,.049);
 for(let i=0;i<5;i++){const a=Math.PI+(i)*Math.PI/4;pillar(B,D,1.03*Math.cos(a),1.03*Math.sin(a),1.30,tr);}
 // Entire lid is a strong map silhouette; visitor's side remains open.
 domeRoof(B,tr,20);
 D.cyl(1.24,1.24,.049,'gold',0,1.43,0,20,0,0,0,tr).cyl(.16,.22,.09,'bronze',0,2.17,0,8,0,0,0,tr).ico(.085,'gold',0,2.28,0,[.8,1.4,.8],0,tr);
 for(let i=0;i<10;i++){const a=i*Math.PI/5,points=[[.18*Math.cos(a),2.15,.18*Math.sin(a)],[.69*Math.cos(a),1.96,.69*Math.sin(a)],[1.19*Math.cos(a),1.48,1.19*Math.sin(a)]];for(let j=1;j<points.length;j++)D.beam(points[j-1],points[j],.034,'bronze',tr,true);}
 // Each archive column is capped with a carved book-panel frieze. Inlaid concentric
 // bands and wedge joints make the dome read as copper seam panels, not a cone.
 for(let i=0;i<14;i++){const a=i*2*Math.PI/14;D.box(.12,.052,.056,'ivory',1.22*Math.cos(a),1.38,1.22*Math.sin(a),0,-a,0,tr);}
 D.torus(.78,.014,'bronze',0,1.88,0,tr,-Math.PI/2,Math.PI*2,20);
 // Bronze open book at the crown's front, carved pages and a distinct curved spine.
 for(const sign of [-1,1]){D.box(.29,.22,.034,'gold',sign*.15,1.51,1.23,0,0,sign*.08,tr);D.box(.255,.19,.026,'ivory',sign*.15,1.51,1.26,0,0,sign*.08,tr);for(let i=0;i<3;i++)D.box(.19,.017,.022,'bronze',sign*.15,1.45+i*.052,1.278,0,0,0,tr);}
 D.box(.027,.24,.044,'charcoal',0,1.51,1.27,0,0,0,tr);
 // Open face deliberately signaled by a pair of warm reading lamps.
 for(const s of [-1,1])lamp(B,D,G,s*1.20,.66,tr,.71);
}
// ARC-17 Rosewood Post Cottage — a real small correspondence house.
// Concepts reviewed: classical rosewood cottage (selected), stepped Deco
// telegraph tower, domed garden arcade. Cottage is the strongest postal
// story and gives Rosestone a different typology from the Archive and IT
// canopy: a weatherproof timber/limestone shell behind an open mail porch.
// Exact station footprint, mailbox, ring and pillar centers unchanged.
const POST_ROOF={half:.96,eave:1.235,ridge:1.73,z0:-.88,z1:.65};
function postRoof(B,tr,D=null){
 const {half,eave,ridge,z0,z1}=POST_ROOF,pitch=Math.atan2(ridge-eave,half),L=Math.hypot(half,ridge-eave),depth=z1-z0,zMid=(z0+z1)/2;
 for(const s of [-1,1]){
  B.box(L,.085,depth,'roof',s*half*.50,(ridge+eave)/2,zMid,0,0,-s*pitch,tr);
  // Continuous exposed rafters/fascia under a hand-laid clay tile surface.
  if(D){
   for(const z of [z0,z1])D.box(L+.018,.047,.042,'darkwood',s*half*.5,(ridge+eave)/2-.014,z,0,0,-s*pitch,tr);
   D.box(.070,.065,depth+.035,'bronze',s*half,eave-.025,zMid,0,0,0,tr);
   // Five lapped courses. Each tile is an intentional low-poly folded
   // surface (no six-sided floating slabs). A softened rib and lower
   // lip catch light from real orthographic and oblique camera positions.
   for(let i=0;i<5;i++)for(let j=0;j<5;j++){
    const f=(i+.5)/5,t=half*f,x=s*(t+Math.sin(pitch)*.043),y=ridge-(ridge-eave)*f+Math.cos(pitch)*.043,z=z0+(j+.5)*depth/5;
    const w=L/5-.005,d=depth/5-.012;
    // Two longitudinal raised shoulders on each tile, proper outward winding.
    const verts=[-w/2,.004,-d/2,w/2,.003,-d/2,-w/2,.022,0,w/2,.022,0,-w/2,.004,d/2,w/2,.003,d/2];
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.setIndex([0,2,1,1,2,3,2,4,3,3,4,5]);g.computeVertexNormals();
    D.geom(g,(i*7+j*3)%9===0?'tile':(i+j)%4===0?'rust':'roof',x,y,z,0,0,-s*pitch,[1,1,1],tr);
   }
  }
 }
 // Sealed gables, with a true timber bargeboard in front and rear.
 for(const z of [z0+.045,z1-.045]){
  const sh=new THREE.Shape();sh.moveTo(-half+.03,eave-.038);sh.lineTo(0,ridge-.043);sh.lineTo(half-.03,eave-.038);sh.closePath();
  const e=new THREE.ExtrudeGeometry(sh,{depth:.08,bevelEnabled:false});e.translate(0,0,-.04);B.geom(e,'ivory',0,0,z,0,0,0,[1,1,1],tr);
 }
 B.box(.09,.055,depth+.025,'bronze',0,ridge+.038,zMid,0,0,0,tr);
 // Solid ridge caps on the near asset; far uses same roof planes and cap.
 if(D)for(let j=0;j<8;j++)D.cyl(.05,.05,depth/8-.004,j%2?'roof':'rust',0,ridge+.024,z0+(j+.5)*depth/8,6,Math.PI/2,0,0,tr);
}
// Rear office and side walls form a real enclosed shell. It remains an
// exterior, non-enterable exhibit; no new collision or interaction behavior.
function postShell(B,tr,D=null,G=null){
 const near=!!D,y0=.08,y1=1.15,front=-.29,rear=-.76,side=.735,mid=(front+rear)/2;
 // Foundation, wall mass, timber support, veranda header. Leave the
 // historic postbox's centerline and approach between the porch posts open.
 B.box(1.49,.12,.59,'stone',0,.10,mid,0,0,0,tr);
 B.box(1.47,1.04,.11,'ivory',0,.66,rear,0,0,0,tr);
 for(const s of [-1,1]){
  B.box(.11,1.04,.47,'ivory',s*side,.66,mid,0,0,0,tr);
  B.box(.14,.15,.14,'stone',s*.80,.14,.32,0,0,0,tr);
  B.box(.12,1.01,.12,'darkwood',s*.80,.71,.32,0,0,0,tr);
  B.box(.17,.075,.17,'warmwood',s*.80,1.17,.32,0,0,0,tr);
  B.box(.12,.99,.13,'darkwood',s*.735,.67,rear,0,0,0,tr);
  B.box(.12,.99,.13,'darkwood',s*.735,.67,front,0,0,0,tr);
 }
 B.box(1.65,.128,.13,'darkwood',0,1.18,.32,0,0,0,tr);
 for(const s of [-1,1]) B.box(.105,.095,.75,'darkwood',s*.79,1.19,-.17,0,0,0,tr);
 // Front lintel and structural piers frame actual recesses, not panels
 // pasted over a blank wall. Service window left, office door right.
 B.box(1.43,.21,.11,'ivory',0,1.045,front,0,0,0,tr);
 B.box(.23,.85,.11,'ivory',0,.50,front,0,0,0,tr);
 B.box(.51,.36,.11,'ivory',-.385,.30,front,0,0,0,tr);
 B.box(.48,.85,.031,'darkwood',.385,.50,front-.045,0,0,0,tr);
 B.box(.50,.47,.027,'ink',-.385,.72,front-.047,0,0,0,tr);
 if(!near)return;
 // Muntins, real sill/door mouldings and an amber interior beyond the
 // frame. These are painted surfaces, not additional realtime lamps.
 D.box(.50,.08,.19,'wood',-.385,.48,front+.025,0,0,0,tr);
 D.box(.48,.027,.16,'warmwood',-.385,.535,front+.045,0,0,0,tr);
 for(const x of [-.627,-.143])D.box(.035,.475,.056,'wood',x,.724,front+.012,0,0,0,tr);
 D.box(.49,.035,.055,'wood',-.385,.953,front+.012,0,0,0,tr);
 D.box(.435,.035,.022,'bronze',-.385,.805,front+.035,0,0,0,tr);
 D.box(.028,.39,.025,'wood',-.385,.737,front+.035,0,0,0,tr);
 // Service hatch glass uses natural warm toned shading; dark mail slot
 // with bronze rim and contrasting flap sits beneath it.
 G.box(.188,.154,.012,'#ffd2a0',-.498,.868,front-.020,0,0,0,tr);
 G.box(.188,.154,.012,'#f5c18d',-.272,.868,front-.020,0,0,0,tr);
 D.box(.36,.091,.03,'bronze',-.385,.648,front+.005,0,0,0,tr);
 D.box(.292,.033,.036,'ink',-.385,.652,front+.026,0,0,0,tr);
 D.box(.225,.035,.026,'ivory',-.400,.674,front+.043,0,0,-.10,tr);
 // Planked door, transom and raised brass handle. Frame touches lintel.
 for(const x of [.157,.613])D.box(.044,.865,.052,'warmwood',x,.508,front+.011,0,0,0,tr);
 D.box(.48,.056,.056,'warmwood',.385,.925,front+.012,0,0,0,tr);
 D.box(.40,.055,.09,'stone',.385,.115,front+.04,0,0,0,tr);
 for(let j=0;j<4;j++)D.box(.092,.40,.021,j%2?'wood':'darkwood',.385+(j-1.5)*.098,.338,front-.021,0,0,0,tr);
 D.box(.388,.045,.03,'warmwood',.385,.565,front-.008,0,0,0,tr);
 D.box(.388,.297,.030,'ink',.385,.744,front-.005,0,0,0,tr);
 G.box(.155,.24,.019,'#f8c78b',.294,.744,front+.012,0,0,0,tr);
 G.box(.155,.24,.019,'#f2bc83',.476,.744,front+.012,0,0,0,tr);
 D.box(.022,.28,.024,'wood',.385,.744,front+.025,0,0,0,tr);
 D.box(.027,.065,.016,'bronze',.545,.477,front+.024,0,0,0,tr);
 D.cyl(.022,.022,.025,'gold',.54,.49,front+.043,8,Math.PI/2,0,0,tr);
 // Porch knee braces with dark dovetail collars and restrained brass pegs.
 for(const s of [-1,1]){
  D.beam([s*.8,.94,.32],[s*.58,1.155,.32],.075,'wood',tr);
  D.beam([s*.8,.945,.32],[s*.8,1.164,.095],.072,'warmwood',tr);
  D.box(.14,.045,.14,'bronze',s*.8,.27,.32,0,0,0,tr);
  D.cyl(.019,.019,.011,'gold',s*.8,1.018,.383,6,Math.PI/2,0,0,tr);
  // Each side of the weatherproof cottage has a proper timber-framed
  // window, sill, base courses and rear corner joinery.
  D.box(.025,.46,.332,'darkwood',s*.797,.727,mid,0,0,0,tr);
  D.box(.020,.348,.245,'ink',s*.812,.727,mid,0,0,0,tr);
  G.box(.016,.274,.096,'#edbd8c',s*.826,.748,mid-.064,0,0,0,tr);
  G.box(.016,.274,.096,'#ffdaae',s*.826,.748,mid+.064,0,0,0,tr);
  D.box(.023,.38,.028,'wood',s*.842,.73,mid,0,0,0,tr);
  D.box(.08,.058,.392,'warmwood',s*.80,.47,mid,0,0,0,tr);
  // Rear face visible from distant camera: timber posts, a recessed
  // shuttered sorting hatch and stone base ledge, no blank open wafer.
  D.box(.48,.043,.026,'stone',s*.39,.24,rear-.060,0,0,0,tr);
  D.box(.098,.98,.029,'warmwood',s*.64,.687,rear-.064,0,0,0,tr);
 }
 D.box(1.47,.074,.037,'wood',0,1.135,rear-.070,0,0,0,tr);
 D.box(.63,.43,.028,'darkwood',0,.748,rear-.068,0,0,0,tr);
 D.box(.526,.337,.035,'ink',0,.745,rear-.088,0,0,0,tr);
 for(let j=0;j<4;j++)D.box(.121,.315,.021,j%2?'wood':'warmwood',(j-1.5)*.128,.745,rear-.110,0,0,0,tr);
 D.box(.65,.044,.075,'wood',0,.52,rear-.101,0,0,0,tr);
 D.box(.56,.028,.023,'bronze',0,.727,rear-.126,0,0,0,tr);
 D.cyl(.025,.025,.018,'gold',0,.726,rear-.145,8,Math.PI/2,0,0,tr);
}
function posthouse(B,D,G,F,tr){
 // Fitted stone porch stays at original coordinates; preserved mailbox
 // is a live legacy model centered in front of the new enclosed office.
 groundDisc(F,1.16,'shade',tr,[1.08,1,.83]);groundDisc(F,1.04,'stone',tr,[1.08,1,.83],.04);floorInlay(F,tr,1.04,1.08,.83,.052);
 postShell(B,tr,D,G);postRoof(B,tr,D);
 // Stamp-shaped crest: ivory envelope with a raised folded flap and
 // crimson wax seal, cut lettering strokes removed (not crossed sticks).
 // Gable silhouette and height remain inside original ridge bounds.
 D.box(.50,.275,.022,'darkwood',0,1.421,.668,0,0,0,tr);
 D.box(.452,.230,.022,'gold',0,1.421,.683,0,0,0,tr);
 D.box(.404,.186,.018,'ivory',0,1.421,.699,0,0,0,tr);
 const sh=new THREE.Shape();sh.moveTo(-.198,.084);sh.lineTo(.198,.084);sh.lineTo(0,-.052);sh.closePath();
 D.geom(new THREE.ShapeGeometry(sh),'#e4d0ad',0,1.421,.711,0,0,0,[1,1,1],tr);
 // An explicit V crease, lower fold seams, and wax seal ensure envelope
 // recognition even when the phone label occludes the legacy postbox.
 D.beam([-.194,1.502,.716],[0,1.367,.716],.010,'bronze',tr).beam([.194,1.502,.716],[0,1.367,.716],.010,'bronze',tr);
 D.beam([-.194,1.332,.716],[-.078,1.410,.716],.008,'stone',tr).beam([.194,1.332,.716],[.078,1.410,.716],.008,'stone',tr);
 D.cyl(.037,.037,.014,'rust',0,1.376,.727,10,Math.PI/2,0,0,tr);
 D.cyl(.015,.015,.015,'gold',0,1.376,.736,6,Math.PI/2,0,0,tr);
 lamp(B,D,G,1.04,.56,tr,.69);
}
function garden(B,D,G,F,dress,flora){
 const tr={pos:[0,0,-.05],yaw:0};
 // A terraced rose garden about the existing tree. The tall sculptural tree
 // remains a landmark, the circular beds are not usable as bridges.
 const rim=[[-.78,-.75],[.78,-.75],[1.00,-.53],[1.00,.49],[.78,.73],[-.78,.73],[-1.00,.49],[-1.00,-.53],[-.78,-.75]];
 for(let j=1;j<rim.length;j++){const a=rim[j-1],b=rim[j],L=Math.hypot(b[0]-a[0],b[1]-a[1]),theta=Math.atan2(b[1]-a[1],b[0]-a[0]),N=Math.ceil(L/.26);
 for(let i=0;i<N;i++){const t=(i+.5)/N,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t-.05;D.box(L/N-.009,.14,.16,i%2?'stone':'ivory',x,.085,z,0,-theta,0);if(i%2===0){flora.ico(.16,(j+i)%3?'#537749':'#375f41',x,.23,z,[1.1,.81,1.02],0);flora.ico(.12,'#7d9556',x,.32,z,[.91,.62,.85],0);flora.geom(new THREE.OctahedronGeometry(.059,0),(j+i)%3?'#ca756e':'#eac5a0',x+.045,.40,z+.025,0,0,0,[1.2,.62,1.05]);}}
 }
 for(let k=0;k<bushes.length;k++){let [x,z]=bushes[k];const tr={pos:[x,0,z],yaw:k*.79};groundDisc(F,.49,'shade',tr,[1.3,1,.78]);F.geom(new THREE.CircleGeometry(.45,14),'#655743',0,.044,0,-Math.PI/2,0,0,[1.2,.72,1],tr);for(const side of [-1,1]){const v=side*.33,[center,width]=bedBar(k,v);D.box(width,.10,.055,side>0?'ivory':'stone',center,.07,v,0,0,0,tr);}
 for(let i=0;i<3;i++){const X=(i-1)*.25;flora.ico(.23,(k+i)%2?'#5c7f47':'#416340',x+X,.23,z,[.95,.90,1.03],0);flora.ico(.105,'#7f9655',x+X,.36,z-.04,[1.08,.58,.95],0);for(let j=0;j<2;j++)flora.ico(.050,j?'#cf7773':'#f1d3b5',x+X+(j-.5)*.09,.45+(j%2)*.025,z+.02,[1.1,.62,1.1],0);}
 }
 // Thick herbaceous planting with sculpted petals and curved display walls.
 for(let k=0;k<bushes.length;k++){const [x,z]=bushes[k],T={pos:[x,0,z],yaw:k*.79};for(let j=0;j<8;j++){if(!bedWall(k,j))continue;const a=j*Math.PI/4,ax=.48*Math.cos(a),az=.34*Math.sin(a);D.box(.22,.13,.11,j%2?'ivory':'stone',ax,.074,az,0,-a+Math.PI/2,0,T);}
  for(let j=0;j<5;j++){const a=j*2.399,rx=.27*Math.cos(a),rz=.23*Math.sin(a),h=.24+(j%3)*.045;flora.geom(new THREE.ConeGeometry(.105,.27,5),'darkleaf',rx,.16,rz,.48*Math.sin(a),0,.48*Math.cos(a),[.6,1,.8],T);
   flora.ico(.056,j%2?'#bf7567':'#e0ad90',rx,h+.06,rz,[1,.62,1],0,T);
   for(let i=0;i<3;i++){const a=i*Math.PI*2/3;flora.geom(new THREE.OctahedronGeometry(.044,0),j%2?'#dd9380':'#ead3aa',rx+.035*Math.cos(a),h+.04,rz+.035*Math.sin(a),0,0,0,[.9,.58,.9],T);}
  }}
 // Stately garden cypresses with subtly irregular taper and layered,
 // small-scale foliage (not repeated stacked ice-cream cones). Alternating
 // fuller columnar trees and slim spires creates a rhythm along the cliffs.
 for(let k=0;k<cypresses.length;k++){const [x,z]=cypresses[k],h=1.5+(k%3)*.19,wide=k%2===0?1:.75;
  B.cyl(.037,.075,h*.68,'wood',x,h*.34,z,7);
  const P=[],I=[],n=8,rings=[[.12,.20],[.31,.23],[.53,.29],[.74,.27],[.91,.24],[1.10,.19],[1.26,.13],[1.39,.066],[1.46,.012]];
  for(let j=0;j<rings.length;j++){const [y,r]=rings[j];for(let i=0;i<n;i++){const a=i*2*Math.PI/n,rad=r*wide*(1+.13*Math.sin(i*2.11+j*1.91+k));P.push(rad*Math.cos(a)+.04*Math.sin(k+j*.75),y*h/1.46,rad*Math.sin(a));}}
  for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){const v=j*n+i,w=j*n+(i+1)%n;I.push(v,v+n,w,w,v+n,w+n);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();flora.geom(g,k%2?'#4b704b':'#365d3d',x,.14,z);
  for(let j=0;j<4;j++){const yy=.27+j*.235*h/1.46,rad=(.29-j*.049)*wide;
    for(let i=0;i<2;i++){const a=(i+j*.42+k)*Math.PI;flora.ico(rad*.62,(i+j)%3?'#567a49':'#71904e',x+rad*.65*Math.cos(a)+.025*Math.sin(k+j),yy,z+rad*.65*Math.sin(a),[.88,1.18,.87],0);}
  }
  D.cyl(.23,.28,.08,'stone',x,.045,z,10);}
 // Low seasonal borders fill negative space with a deliberate color
 // hierarchy; keep conservatory approaches and all walking centerlines open.
 for(const [k,cluster] of [[0,[4.42,3.1]],[1,[-3.1,-1.55]],[2,[.35,-4.14]],[3,[3.9,-2.65]],[4,[-4.15,3.22]]]){
  const [x,z]=cluster,T={pos:[x,0,z],yaw:.63*k};
  F.geom(new THREE.CircleGeometry(.40,12),'#655743',0,.031,0,-Math.PI/2,0,0,[1.2,.66,1],T);
  for(let j=0;j<7;j++){const a=j*2.399,rx=.32*Math.cos(a),rz=.19*Math.sin(a),h=.12+(j%3)*.047;
   flora.geom(new THREE.OctahedronGeometry(.105,0),(j+k)%3?'#4a7040':'#728b4e',rx,.11,rz,.3*Math.cos(a),a,.35*Math.sin(a),[1.15,.55,.73],T);
   flora.geom(new THREE.OctahedronGeometry(.047,0),(k+j)%4?'#ca756e':'#efcc9d',rx,h+.06,rz,0,a,0,[1.2,.60,1.2],T);
  }
 }
 // Thin seats and lantern edging signal resting places between career precincts.
 // Seats use +Z as their open front; each faces the nearest walk instead
 // of presenting its back to guests. The old southern bench was directly
 // on the new Workshop dock lane, so move it into the adjacent garden.
 if(!WING)for(const [x,z,yaw] of HOME_BENCHES){
 const T={pos:[x,0,z],yaw};D.box(.65,.06,.26,'darkwood',0,.26,0,0,0,0,T);for(let i=0;i<3;i++)D.box(.65,.035,.075,'wood',0,.30,(i-1)*.085,0,0,0,T);for(let i=0;i<2;i++)D.box(.64,.063,.055,'warmwood',0,.40+i*.075,-.11,0,0,0,T);
 for(let s of [-1,1])D.box(.07,.24,.20,'stone',s*.245,.13,0,0,0,0,T);
 }
 // Explicit physical collider points on the garden wall and planted beds.
 const bed=new THREE.Group();bed.name='RosestoneGardenColliders';bed.userData.colliders=[[0,-.05,1.08],...bushes.map(p=>[...p,.29]),...cypresses.map(p=>[...p,.24])];dress.add(bed);
}
function plaqueAtlas(dress,heightAt=null){
 // One texture & draw call for five wayfinding plaques, high enough resolution
 // for a phone approach; no HTML overlays or live text layout in the renderer.
 const c=document.createElement('canvas');c.width=768;c.height=1024;const ctx=c.getContext('2d');ctx.clearRect(0,0,768,1024);
 const rows=[...STATIONS,{title:wingCareerOn()?'THE CAREER TRAIL':'ROSESTONE TERRACE',sub:wingCareerOn()?'EARLIER WORK  ·  WORKING ZOO':'A CAREER IN FIVE STOPS',pos:[5.48,1.46],yaw:1.9915926536}];
 const H=160,planes=[];
 rows.forEach((s,i)=>{const Y=i*H;ctx.fillStyle='#304545';ctx.fillRect(0,Y,768,150);ctx.strokeStyle='#b89560';ctx.lineWidth=5;ctx.strokeRect(9,Y+9,750,130);ctx.textAlign='center';ctx.fillStyle='#f3e6cb';ctx.font='700 43px Georgia,serif';ctx.fillText(s.title,384,Y+63);ctx.fillStyle='#d5dbbf';ctx.font='600 26px system-ui,sans-serif';ctx.fillText(s.sub,384,Y+110);
 const tr=s.id?localTransform(s):{pos:[s.pos[0],0,s.pos[1]],yaw:s.yaw};
 const g=new THREE.PlaneGeometry(s.id?1.32:1.44,s.id?.26:.30);g.translate(0,s.id?.57:.45,s.id?.77:.035);
 if(s.id){ // Place beside the station's approach, never in front of the legacy model.
    g.translate(-.77,0,0);
 }
 const faces=[g];
 if(!s.id){ // Board ends at z=.01/-0.06: the old z=0 plaque was INSIDE it.
   // Both faces read correctly from either arrival; same atlas and draw call.
   const reverse=new THREE.PlaneGeometry(1.44,.30);reverse.rotateY(Math.PI);reverse.translate(0,.45,-.075);faces.push(reverse);
 }
 for(const face of faces){face.rotateY(tr.yaw);face.translate(...tr.pos);if(heightAt)face.translate(0,(heightAt(tr.pos[0],tr.pos[2])??.02)-.02,0);const uv=face.attributes.uv;
   for(let j=0;j<uv.count;j++){const v=uv.getY(j);uv.setXY(j,uv.getX(j),1-(Y+150-v*150)/1024);}
   planes.push(face);}
 });
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=2;
 const m=new THREE.Mesh(mergeGeometries(planes),new THREE.MeshBasicMaterial({map:tex,toneMapped:false,side:THREE.DoubleSide}));planes.forEach(p=>p.dispose());m.name='AboutSliceDetailWayfinding';m.userData.noCollide=true;m.castShadow=false;dress.add(m);
}
// Two legible field destinations, deliberately architectural massing rather
// than finished art. Solid corner posts and bench feet are real obstacles;
// stone shelf edges sit outside the clear route and hug the actual turf.
function fieldTerraceMassing(B,D,F,dress,far=false){
 for(const x of [.12,4.0])for(const z of [14.30,14.68,15.02])D.box(.19,.28,.36,'stone',x,.10,z);
 for(const x of [-1.00,5.12])for(const z of [19.62,20.08,20.54])D.box(.23,.30,.43,'stone',x,.12,z);
 // Low panoramic rim frames the open balcony without crossing the route.
 for(const x of [-.72,-.30,.12,3.67,4.09,4.51])D.box(.40,.21,.18,'stone',x,.095,19.52);
 // Shelter moves off the central panorama to the eastern wing. Open posts,
 // split roof and no walls maintain a clear park-facing view.
 for(const [x,z] of [[2.75,20.55],[4.85,20.55],[2.75,21.43],[4.85,21.43]])B.box(.18,1.43,.18,'warmwood',x,.72,z);
 for(const z of [20.55,21.43])B.box(2.30,.17,.19,'darkwood',3.80,1.47,z);
 for(const x of [2.73,3.45,4.15,4.87])B.box(.13,.12,1.20,'roof',x,1.58,20.99);
 B.box(1.23,.085,1.17,'sage',3.23,1.73,20.99,0,0,.23);
 B.box(1.23,.085,1.17,'sage',4.37,1.73,20.99,0,0,-.23);
 B.box(.27,.11,.55,'warmwood',4.76,.38,21.04);
 for(const z of [20.93,21.15])B.box(.13,.34,.12,'charcoal',4.76,.17,z);
 if(!far&&dress){const q=new THREE.Group();q.name='RosestoneObservationShelterColliders';q.userData.colliders=OBSERVATION_SOLIDS;dress.add(q);}
}
// Lightweight complete architectural silhouettes for the map and distant islands.
// They retain the same footprints and silhouettes, rather than disappearing parts.
function farSilhouettes(dress,angles,heightAt=null){
 const B=new Batch(false,false,heightAt,true),F=new Batch(true,false,heightAt,true);
 for(const s of STATIONS){const T=localTransform(s);
  if(s.id==='esports'){for(const p of [-1,1])B.box(.22,1.38,.28,'charcoal',p*1.07,.69,-.38,0,0,0,T);B.box(2.22,.18,.65,'roof',0,1.51,-.56,0,0,0,T);}
  if(s.id==='zootampa'){for(const p of [-1,1])for(const z of [-.32,.42])B.box(.24,1.43,.25,'ivory',p*1.20,.72,z,0,0,0,T);arch(B,1.11,.67,.15,.17,1.43,.42,'ivory',T,6);arch(B,1.11,.67,.12,.17,1.43,-.34,'shade',T,6);}
  if(s.id==='itpos'){for(const p of [-1,1])B.box(.24,1.47,.26,'charcoal',p*1.0,.76,-.50,0,0,0,T);B.box(2.52,.15,1.08,'charcoal',0,1.54,-.29,0,0,0,T).box(2.14,.10,.80,'roof',.10,1.65,-.34,0,0,0,T).cyl(.055,.12,.42,'charcoal',.75,1.91,-.52,6,0,0,0,T);}
  if(s.id==='resume'){for(let i=0;i<5;i++){const a=Math.PI+i*Math.PI/4;B.box(.23,1.30,.23,'ivory',1.03*Math.cos(a),.66,1.03*Math.sin(a),0,0,0,T);}domeRoof(B,T,10);}
  if(s.id==='contact'){postShell(B,T);postRoof(B,T);}
  if(HEADLAND)buildHomeRear(B,B,B,F,T,s.id,true);
  F.geom(new THREE.CircleGeometry(1.23,12),'stone',0,.024,0,-Math.PI/2,0,0,[1.10,.9,1],T);
 }
 const T=ARRIVAL_T;for(let a of [-1,1])B.box(.22,1.05,.22,'ivory',a*1.07,.532,.02,0,0,0,T);
 if(!WING){for(const [x,z] of bushes)B.ico(.34,'sage',x,.24,z,[1.05,.95,.87],0);for(const [x,z] of cypresses)B.ico(.43,'leaves',x,.86,z,[.65,2.2,.65],0);paveFar(F,angles);}
 if(HEADLAND&&!WING){buildHeadlandPockets(B,B,B,true,lookoutClear);buildReserveGardens(B,F,B,true,null,lookoutClear);fieldTerraceMassing(B,B,F,null,true);if(expeditionOn())expeditionArt(B,()=>B,F,null,{far:true,heightAt});}
 B.finish(dress,'AboutSliceFarLandmarks');
 F.finish(dress,'AboutSliceFarWalks',groundMat,true);
}
let lawnTex;
function terrain(base){
 if(!lawnTex){
  let seed=6081;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d');
  q.fillStyle='#57734b';q.fillRect(0,0,256,256);
  for(let j=0;j<130;j++){const X=rng()*256,Y=rng()*256,r=7+rng()*28;for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){const x=X+dx*256,y=Y+dy*256;if(x+r<0||x-r>256||y+r<0||y-r>256)continue;const g=q.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,j%3?'#84975650':'#385f3e60');g.addColorStop(1,'#57734b00');q.fillStyle=g;q.fillRect(x-r,y-r,r*2,r*2);}}
  for(let j=0;j<3400;j++){const x=rng()*256,y=rng()*256,L=.6+rng()*3.0;q.strokeStyle=j%4?'#b8bf8f48':'#34574160';q.lineWidth=.5+rng()*.5;q.beginPath();q.moveTo(x,y);q.lineTo(x+L*(rng()-.5),y+L);q.stroke();}
  lawnTex=new THREE.CanvasTexture(c);lawnTex.colorSpace=THREE.SRGBColorSpace;lawnTex.wrapS=lawnTex.wrapT=THREE.RepeatWrapping;lawnTex.anisotropy=3;
 }
 const top=base.children.find(o=>o.isMesh&&o.userData.ground);if(!top)return;
 if(WING){const old=top.geometry,m=buildWingTerrain().top;top.geometry=m.geometry;old.dispose();top.material=m.material;return;}if(HEADLAND){const old=top.geometry;top.geometry=refineFieldTop(old);old.dispose();}
 const p=top.geometry.attributes.position,uv=new Float32Array(p.count*2);
 for(let i=0;i<p.count;i++){uv[i*2]=p.getX(i)/3.1;uv[i*2+1]=p.getZ(i)/3.1;}
 top.geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2));
 top.material=new THREE.MeshBasicMaterial({map:lawnTex,vertexColors:true});
}
// Career courts sit on the native graded top, but protected road/reserve
// faces around the closed rear rooms may remain lower. Real stone footings
// connect those rigid rear architectural envelopes to terrain. The visitor
// approaches remain on the sole native walkable top; no added fake floor.
function chapterFootings(dress,heightAt){if(!heightAt)return;const V=[],I=[],C=[],col=new THREE.Color();const put=(x,y,z,k)=>{const n=V.length/3;V.push(x,y,z);col.set(k);C.push(col.r,col.g,col.b);return n;};
 for(const s of STATIONS){const center=(heightAt(...s.pos)??.02)+.045,tr=localTransform(s),[x0,x1,z0,z1]=HOME_REAR[s.id],P=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];for(let j=0;j<P.length;j++){const a=P[j],b=P[(j+1)%P.length],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.16);for(let k=0;k<n;k++){const p=[];for(const f of[k/n,(k+1)/n]){const x=a[0]+(b[0]-a[0])*f,z=a[1]+(b[1]-a[1])*f,[X,Z]=convert(tr,x,z),Y=heightAt(X,Z)??center;p.push({X,Z,Y:Math.min(Y,center)});}if(p.every(v=>center-v.Y<.025))continue;const ids=[put(p[0].X,p[0].Y-.012,p[0].Z,k%2?'#6f7760':'#747a65'),put(p[1].X,p[1].Y-.012,p[1].Z,k%2?'#6f7760':'#747a65'),put(p[1].X,center,p[1].Z,'#aba590'),put(p[0].X,center,p[0].Z,'#aba590')];I.push(ids[0],ids[1],ids[2],ids[0],ids[2],ids[3]);}}}
 if(I.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.94,side:THREE.DoubleSide}));m.name='AboutCareerNativeRearFootings';m.userData.noCollide=true;dress.add(m);}}
// Small physical chapter props remain inside the existing closed rear
// galleries: scouting analysis vs educational field reporting. No new UI,
// duplicate project, or obstacle added to the front interaction routes.
function chapterDetails(B,tr,id){if(id==='esports'){for(const x of[-.45,.0,.45]){B.box(.34,.055,.21,'darkwood',x,.70,-1.51,0,0,0,tr);B.box(.30,.25,.04,'charcoal',x,.84,-1.57,-.12,0,0,tr);B.box(.25,.17,.025,'cyan',x,.85,-1.54,-.12,0,0,tr);for(let j=0;j<3;j++)B.box(.032,.04+j*.026,.016,'gold',x-.07+j*.055,.80+j*.013,-1.515,0,0,0,tr);}}
 if(id==='zootampa'){B.box(.90,.10,.35,'wood',0,.68,-1.86,0,0,0,tr);for(const x of[-.34,.34])B.box(.07,.60,.09,'charcoal',x,.34,-1.86,0,0,0,tr);B.box(.38,.035,.22,'ivory',-.21,.75,-1.86,0,.12,0,tr).box(.32,.015,.17,'sage',-.21,.775,-1.86,0,.12,0,tr);for(let i=0;i<3;i++)B.box(.20,.009,.02,'ink',-.21,.79,-1.92+i*.055,0,.12,0,tr);for(const x of[.11,.26])B.cyl(.055,.055,.20,'charcoal',x,.80,-1.83,8,Math.PI/2,0,0,tr);B.box(.19,.055,.11,'wood',.185,.80,-1.83,0,0,0,tr);}}
function build(dress,angles=[],{heightAt=null}={}){
 const anchor=(x,z)=>heightAt?((heightAt(x,z)??.02)-.02):0;
 const u=dress.userData,career=u.career||{},keep=new Set([u.homeTree,...Object.values(career).filter(v=>v&&v.isObject3D)].filter(Boolean));
 // No repositioning unrelated world actors. The original merged career shell
 // must not exist (props.js checks aboutSlice); remove it defensively if present.
 for(const c of [...dress.children])if(!keep.has(c))dress.remove(c);
 if(u.homeTree){u.homeTree.position.set(TREE[0],anchor(...TREE),TREE[1]);u.homeTree.scale.setScalar(1.36);u.homeTree.traverse(o=>{if(!o.isMesh||!/^Home(Trunk|Canopy)/.test(o.name)||!o.material?.color)return;const m=o.material.clone();m.color.set(/^HomeCanopy/.test(o.name)?'#b5bd93':'#bca083');if(m.emissive){m.emissive.set(/^HomeCanopy/.test(o.name)?'#587e43':'#6f4c36');m.emissiveMap=null;m.emissiveIntensity=.55;}paintLit(m,.54);o.material=m;});}
 solid.map=craftMap();solid.needsUpdate=true;groundMat.map=craftMap();groundMat.needsUpdate=true;
 const B=new Batch(false,false,heightAt),G=new Batch(false,false,heightAt),F=new Batch(true,false,heightAt),D=new Batch(false,false,heightAt),flora=new Batch(false,true,heightAt);
 for(const s of STATIONS){
  const tr=localTransform(s),legacy=career[s.ref];if(legacy){legacy.position.set(s.pos[0],.04+anchor(...s.pos),s.pos[1]);legacy.rotation.y=tr.yaw;legacy.scale.setScalar(s.scale);}
  const near=new Batch(false,false,heightAt);({esports:amphitheater,zootampa:arboretum,itpos:systems,resume:archive,contact:posthouse}[s.id])(B,near,G,F,tr);// Wayfinding plaque is physically mounted beside the entrance.
  near.box(.07,.55,.07,'bronze',-.77,.24,.77,0,0,0,tr).box(.22,.045,.18,'stone',-.77,.045,.77,0,0,0,tr).box(1.37,.29,.035,'darkwood',-.77,.57,.746,0,0,0,tr).box(1.37,.035,.05,'ivory',-.77,.715,.743,0,0,0,tr);
  // The rear shell shares the already existing per-station batch. Its tight
  // bounds permit real frustum culling rather than submitting five façades
  // whenever any other landmark is on screen. No additional draws or pop.
  if(HEADLAND)buildHomeRear(near,near,G,F,tr,s.id);if(wingCareerOn())chapterDetails(near,tr,s.id);
  near.finish(dress,'AboutSliceDetail_'+s.id);
  // All decorative static art is non-colliding; protect the actual physical
  // pillars separately so the existing turnstile/booth and legacy props work.
  const c=new THREE.Group();c.name='TerracePillarColliders_'+s.id;
  const positions=s.id==='resume'?[[-1.03,0],[1.03,0],[-.73,-.73],[.73,-.73],[0,-1.03]]:
    s.id==='zootampa'?[[-1.2,.42],[1.2,.42],[-1.2,-.32],[1.2,-.32]]:
    s.id==='posthouse'?[[-.80,.32],[.80,.32]]:s.id==='contact'?[[-.80,.32],[.80,.32]]:[[-1.0,-.45],[1.0,-.45]];
  c.userData.colliders=positions.map(([x,z])=>[...convert(tr,x,z),.18]);dress.add(c);
  if(HEADLAND){const rear=new THREE.Group();rear.name='TerraceRearColliders_'+s.id;rear.userData.colliders=rearColliders(s);dress.add(rear);}
 }
 const arrivalT=ARRIVAL_T;
 // Open arrival terrace. Side columns leave a 1.25-unit-wide passage in the path.
 for(let sign of [-1,1]){pillar(B,D,sign*1.07,.02,1.0,arrivalT,'iron');lamp(B,D,G,sign*1.31,-.25,arrivalT,.7);}
 // The title sits on a side-mounted low frame, never above the player path.
 const signT=TITLE_T;D.box(1.49,.35,.07,'darkwood',0,.45,-.025,0,0,0,signT);
 for(const j of [-1,1])D.box(.075,.36,.075,'bronze',j*.55,.18,-.03,0,0,0,signT);
 
 if(WING){for(const line of WING_PATHS)ribbon(F,line,.48,'stone',.025);const tr={pos:[WING_CHERRY[0],0,WING_CHERRY[1]],yaw:0};B.cyl(.13,.19,1.1,'darkwood',0,.55,0,8,0,0,0,tr);for(const [x,z,y,r] of [[-.32,0,1.23,.45],[.38,.07,1.38,.49],[0,-.25,1.63,.58],[.12,.35,1.18,.34]]){flora.ico(r,'darkleaf',x,y,z,[1.15,.9,1.1],1,tr);for(let i=0;i<4;i++)B.ico(.065,'rust',x+Math.cos(i*1.57)*r*.77,y-.20,z+Math.sin(i*1.57)*r*.77,[1,1,1],0,tr);}buildCherryMarker(dress,heightAt,{cherry:WING_CHERRY,marker:WING_CHERRY_MARKER,yaw:Math.PI/2});}else{pave(F,D,angles);garden(B,D,G,F,dress,flora);}const furniture=new THREE.Group();furniture.name="RosestoneSolidFurnishings";furniture.userData.colliders=homeSolidPlacements();dress.add(furniture);if(HEADLAND&&!WING){buildHeadlandPockets(B,D,flora,false,lookoutClear);buildReserveGardens(B,F,flora,false,dress,lookoutClear);fieldTerraceMassing(B,D,F,dress);if(expeditionOn()){const parts=[0,1,2,3,4,5].map(()=>new Batch(false,true,heightAt));expeditionArt(B,i=>parts[i],F,dress,{heightAt});for(let i=0;i<parts.length;i++){const m=parts[i].finish(dress,i===5?'SafariExpeditionHeroCrown':'SafariExpeditionCrown'+i,plantMat);if(m)m.userData.coastCanopy=true;}buildCherryMarker(dress,heightAt);}}flora.finish(dress,'AboutSliceDetail_RoseGarden',plantMat);
 B.finish(dress,'AboutSliceDetailLandmarks');F.finish(dress,'AboutSliceDetailTerracePaving',groundMat,true);
 D.finish(dress,'AboutSliceDetail_GardenAndPaving');G.finish(dress,'AboutSliceDetail_WarmLamps',glow);
 if(wingCareerOn())chapterFootings(dress,heightAt);plaqueAtlas(dress,heightAt);if(HEADLAND)buildHomeInterpretation(dress,STATIONS,s=>{const tr=localTransform(s);tr.pos[1]=anchor(...s.pos);return tr;});farSilhouettes(dress,angles,heightAt);
}
export const ABOUT_SLICE={id:'about',radius:R,shape:SHAPE,headland:HEADLAND,heightAware:HEADLAND,arrivalYaw:HEADLAND?3.0:undefined,turfSupport:HEADLAND,docks:HEADLAND?HOME_DOCKS:null,scenicDocks:HEADLAND?HOME_SCENIC_DOCKS:null,preserveDynamicScenicDock:HEADLAND,fixedScenicDocks:HEADLAND?{workshop:[12.051424453031354,2.344847291766283],data:[-5.925618943493008,14.932116481964602]}:null,legacyScenicShape:HEADLAND?homeShape:null,safariShape:HEADLAND?homeShape:null,wing:WING,perch:PERCH,spots:SPOTS,views:wingCareerOn()?Object.fromEntries(STATIONS.map(s=>[s.id,yawFor(s)])):{esports:-2.08,zootampa:3.33,itpos:1.55,resume:1.03,contact:.24},paths,clearings,terrain,build,bakeColliders};
