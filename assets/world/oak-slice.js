import {OAK_EXPANSE,OAK_ANCIENT,oakExpansePoint,oakExpanseInverse} from './oak-expanse.js';
// Hollow Oak vertical slice: branching natural woodland trails. All additions
// are local to this island; the same route data drives paths, clearings and navigation.
import { THREE } from './kit.js';
import { paintLit, coolShadow } from './models.js';
import { mergeGeometries } from './vendor/jsm/BufferGeometryUtils.js';
import { makeHomeTurfSupport } from './home-turf-support.js';
import { OAK_NARRATIVE_PATHS,OAK_NARRATIVE_PADS,OAK_NARRATIVE_DOCKS,OAK_NARRATIVE_SCENIC,oakNarrativeOffset,OAK_STORY,OAK_RADICAL,oakStorySurface } from './oak-narrative-layout.js';

// Isolated art study; exact Rootwake geometry and gameplay are unchanged.
const OAK_ART=typeof location!=='undefined'?new URLSearchParams(location.search).get('oakArt'):typeof process!=='undefined'?process.env.OAK_ART:null;
const LASTBLOCK=OAK_STORY?.layout.key==='rootwake'&&OAK_ART==='lastblock';
const STORMCUT=OAK_STORY?.layout.key==='rootwake'&&(OAK_ART==='stormcut'||LASTBLOCK);
export const OAK_RADIUS = OAK_EXPANSE?22.0:8.3;
export const OAK_PERCH = OAK_RADICAL?OAK_STORY.layout.perch:[-4.18, 4.05];
export const OAK_SPOTS=Object.fromEntries(OAK_NARRATIVE_PADS.map(p=>[p.id,p.ring.slice()]));
// A rooted trail tree rather than a perimeter race track. Every spur is a
// different walk to a distinct clearing; only the bridge approach is broad.
const OAK_TRAILS=(OAK_STORY?OAK_NARRATIVE_PATHS.filter(r=>!/(direct|scenic)$/.test(r.kind)):OAK_NARRATIVE_PATHS.slice(0,4)).map(p=>({...p,points:p.points.map(q=>q.slice(0,2))}));
// Legacy comparison route nodes still use this export: these are now all
// intersection/end points, not a closed polygon.
export const OAK_LOOP = OAK_TRAILS.flatMap(p=>p.points);
const LEGACY_STATIONS = [
 {id:'owl-park', pos:[-4.65,-2.20], face:.72, title:'OWL PARK', subtitle:'THE SANCTUARY', radius:1.23, scale:1.42},
 {id:'crow-game', pos:[1.80,-4.50], face:.85, title:'CROW GAME', subtitle:'THE UNDERPASS', radius:1.28, scale:1.50},
 {id:'patch-board', pos:[7.05,-.10], face:-.15, title:'PATCH BOARD', subtitle:'THE WATCHPOST', radius:1.18, scale:1.52},
];
const STATIONS=OAK_STORY?OAK_NARRATIVE_PADS.map(s=>({...LEGACY_STATIONS.find(q=>q.id===s.id),pos:s.model,face:Math.atan2(s.ring[0]-s.model[0],s.ring[1]-s.model[1]),scale:s.scale})):LEGACY_STATIONS;
const PALETTE={cream:'#f3dca5', gold:'#b49457', wood:'#9b744d', darkwood:'#54443a', lightwood:'#c4a573', slate:'#4a6262', stone:'#a2a89a', soil:'#534a38', moss:'#65804c', leaf:'#769251', darkleaf:'#315a43', teal:'#79bdad', warm:'#ffd19a', soot:'#1c3435', rust:'#b77448'};
const C = n=>PALETTE[n] || n;
function rng(seed=83172){ return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}; }
export function oakShape(a){if(OAK_RADICAL){const X=Math.cos(a),Z=Math.sin(a),p=OAK_STORY.layout.outline;let r=0;for(let k=0;k<p.length;k++){const q=p[k],n=p[(k+1)%p.length],u=n[0]-q[0],v=n[1]-q[1],den=X*v-Z*u;if(Math.abs(den)<1e-8)continue;const t=(q[0]*v-q[1]*u)/den,k0=(q[0]*Z-q[1]*X)/den;if(t>=0&&k0>=-1e-7&&k0<=1+1e-7)r=Math.max(r,t);}return Math.max(.1,r/OAK_RADIUS);}return 1+.10*Math.cos(2*(a+.58))+.072*Math.cos(3*(a-.2))-.12*Math.exp(-((Math.atan2(Math.sin(a+.9),Math.cos(a+.9))/.40)**2))-.08*Math.exp(-((Math.atan2(Math.sin(a-1.52),Math.cos(a-1.52))/.31)**2))+.155*Math.exp(-((Math.atan2(Math.sin(a+.01),Math.cos(a+.01))/.55)**2));}
export const OAK_BAKE_R = OAK_EXPANSE?35:11.55;
export function oakEntrance(angle){const R=OAK_RADIUS*oakShape(angle); return [Math.cos(angle)*R*.93,Math.sin(angle)*R*.93];}
export function oakPaths(angle){
 if(Array.isArray(angle)){
   if(OAK_STORY)return OAK_NARRATIVE_PATHS.map(p=>p.points.map(q=>q.slice(0,2)));
   return [...OAK_NARRATIVE_PATHS.slice(4),...OAK_NARRATIVE_PATHS.slice(0,4)].map(p=>p.points.map(q=>q.slice(0,2)));
 }
 const end=oakEntrance(angle),path=[end,OAK_TRAILS[0].points[0]];
 return [path,...OAK_TRAILS.map(t=>t.points)];
}
export function oakClearings(angle){const out=[[0,-.2,1.65],...STATIONS.map(s=>[...s.pos,s.radius+.12]),[...OAK_PERCH,.48],...(OAK_STORY?[]:[[2.58,5.65,1.7]])];for(const line of oakPaths(angle))for(let i=1;i<line.length;i++){const [a,b]=[line[i-1],line[i]],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.22);for(let j=0;j<=n;j++){let k=j/n;out.push([a[0]*(1-k)+b[0]*k,a[1]*(1-k)+b[1]*k,.83]);}}return out;}

// Art budget: batch all opaque parts of each landmark into one vertex-colour
// mesh, a small emissive batch and a single hand-lettered plaque. Sectors
// remain separate for frustum culling; no transparent billboard forest.
const solidMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88,metalness:.02,emissive:0x26392d,emissiveIntensity:.12});
paintLit(solidMat,.36);coolShadow(solidMat,.012,.055,.30);
let leafMaterial;function leafMat(){if(leafMaterial)return leafMaterial;const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d'),r=rng(1264);q.fillStyle='#a8b396';q.fillRect(0,0,256,256);for(let i=0;i<1350;i++){let X=r()*256,Y=r()*256,w=3.5+r()*9,h=w*.48,a=r()*6.28;const g=['#d3d7b1','#b5c49e','#8f9d78','#c9c99b','#9caf84'][i%5];for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){const xx=X+dx*256,yy=Y+dz*256;if(xx+w<0||xx-w>256||yy+w<0||yy-w>256)continue;q.save();q.translate(xx,yy);q.rotate(a);q.fillStyle=g;q.beginPath();q.moveTo(-w,0);q.quadraticCurveTo(0,-h,w,0);q.quadraticCurveTo(0,h,-w,0);q.fill();q.strokeStyle='#70845774';q.lineWidth=.50;q.beginPath();q.moveTo(-w,0);q.lineTo(w*.82,0);q.stroke();q.restore();}}const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(1.45,1.45);tex.anisotropy=2;leafMaterial=new THREE.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.96,emissive:0x34472b,emissiveIntensity:.23});paintLit(leafMaterial,.40);return leafMaterial;}
let barkMaterial;function barkMat(){if(barkMaterial)return barkMaterial;
 const c=document.createElement('canvas');c.width=512;c.height=256;const q=c.getContext('2d'),r=rng(82617);
 q.fillStyle='#c1ad92';q.fillRect(0,0,512,256);
 // Long, gently split ridges; dark furrows and a warm sunlit shoulder. Tiled across branch length.
 for(let i=0;i<38;i++){const y=i/38*256+2*r(),w=1.5+r()*4,phase=r()*6.28;
  for(let off of [-256,0,256]){for(let [dy,stroke,thick] of [[.9,'#695b4a99',w+1],[-1.6,'#ecd7b585',w*.65],[0,'#8a6f5c80',w*.55]]){
   q.strokeStyle=stroke;q.lineWidth=thick;q.beginPath();for(let x=0;x<=512;x+=8){let v=y+off+dy+Math.sin(x/512*6.28+phase)*2.3+Math.sin(x/512*12.56-phase)*.8;if(x===0)q.moveTo(x,v);else q.lineTo(x,v)}q.stroke();
  }}
 }
 for(let i=0;i<150;i++){let x=r()*512,y=r()*256,l=10+r()*70;q.strokeStyle=i%4?'#68544975':'#efdcbe88';q.lineWidth=.5+r()*1.1;q.beginPath();q.moveTo(x,y);q.quadraticCurveTo(x+l*.4,y+(r()-.5)*2.2,x+l,y+(r()-.5)*2.6);q.stroke();}
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(2.1,1);tex.anisotropy=2;
 barkMaterial=new THREE.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.94,emissive:0x55402c,emissiveIntensity:.09});paintLit(barkMaterial,.34);return barkMaterial;
}
let sanctuaryStone,sanctuaryBronze;
function stoneMat(){if(sanctuaryStone)return sanctuaryStone;const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d'),r=rng(81274);q.fillStyle='#dad3bf';q.fillRect(0,0,256,256);const shades=['#b2b3a1','#e4dcc4','#c5bfab','#d9d0b7','#adae98'];
 for(let i=0;i<105;i++){let x=r()*256,y=r()*256,w=9+r()*65,h=4+r()*23;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){let X=x+a*256,Y=y+b*256;if(X+w<0||X-w>256||Y+h<0||Y-h>256)continue;q.save();q.translate(X,Y);q.scale(1,h/w);let g=q.createRadialGradient(0,0,0,0,0,w);g.addColorStop(0,shades[i%5]+'8a');g.addColorStop(1,shades[i%5]+'00');q.fillStyle=g;q.fillRect(-w,-w,2*w,2*w);q.restore();}}
 for(let i=0;i<900;i++){let x=r()*256,y=r()*256;q.fillStyle=i%4?'#858e7850':'#f6e7be99';q.fillRect(x,y,.6+r()*1.6,.6+r()*1.5);}for(let i=0;i<27;i++){let x=r()*256,y=r()*256;q.strokeStyle=i%3?'#a6a48f70':'#fff5d790';q.lineWidth=.40+r()*.55;q.beginPath();q.moveTo(x,y);q.quadraticCurveTo(x+9,y+(r()-.5)*5,x+24+r()*11,y+(r()-.5)*4);q.stroke();}
 const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;map.repeat.set(2,2);map.anisotropy=4;sanctuaryStone=new THREE.MeshStandardMaterial({map,vertexColors:true,roughness:.86,metalness:.05,emissive:0x514e3f,emissiveIntensity:.10});paintLit(sanctuaryStone,.28);return sanctuaryStone;}
function bronzeMat(){if(!sanctuaryBronze){sanctuaryBronze=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.45,roughness:.42,emissive:0x59401c,emissiveIntensity:.17});paintLit(sanctuaryBronze,.27);}return sanctuaryBronze;}
const glowMat=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});
class Batch{
 constructor(name){this.g=new THREE.Group();this.g.name=name;this.opaque=[];this.glow=[];this.leaves=[];this.bark=[];this.sculpt=[];this.bronze=[];this.r=rng(name.split('').reduce((s,c)=>s+c.charCodeAt(0),199));}
 geom(geo,col,x=0,y=0,z=0,rx=0,ry=0,rz=0,sc=[1,1,1],glow=false,foliage=false){
   if(!glow&&!foliage&&['wood','darkwood','lightwood'].includes(col)&&/^(OakTrailBoardwalk|OakTrailFurniture|OakTrailSign|OakBridgeGate|OakGrove\d|OakOwlGarden|OakWatchCliffs|OakArchiveDetail|OakSanctuary|OakWatchpost)/.test(this.g.name)&&geo.attributes.uv)foliage='bark';
   geo=geo.index?geo.toNonIndexed():geo;geo.scale(...sc);geo.rotateX(rx);geo.rotateY(ry);geo.rotateZ(rz);geo.translate(x,y,z);for(const a of Object.keys(geo.attributes))if(!['position','normal',...(foliage?['uv']:[])].includes(a))geo.deleteAttribute(a);
   if(!geo.attributes.normal)geo.computeVertexNormals();const p=geo.attributes.position,n=geo.attributes.normal,arr=new Float32Array(p.count*3),base=new THREE.Color(C(col)),c=new THREE.Color();
   for(let k=0;k<p.count;k++){const ny=n.getY(k),grain=1+(Math.sin(p.getX(k)*18+p.getY(k)*5+p.getZ(k)*13)*.055),v=glow?1:(.86+Math.max(0,ny)*.22-Math.max(0,-ny)*.15)*grain;c.copy(base).multiplyScalar(v).toArray(arr,k*3);}
   geo.setAttribute('color',new THREE.BufferAttribute(arr,3));(glow?this.glow:foliage==='bark'?this.bark:foliage==='stone'?this.sculpt:foliage==='bronze'?this.bronze:foliage?this.leaves:this.opaque).push(geo);return this;
 }
 box(w,h,d,col,x,y,z,rz=0,ry=0,rx=0,glow=false){return this.geom(new THREE.BoxGeometry(w,h,d),col,x,y,z,rx,ry,rz,[1,1,1],glow);}
 cyl(rt,rb,h,col,x,y,z,seg=12,rx=0,ry=0,rz=0,glow=false){return this.geom(new THREE.CylinderGeometry(rt,rb,h,seg),col,x,y,z,rx,ry,rz,[1,1,1],glow);}
 sphere(r,col,x,y,z,sc=[1,1,1],detail=1,glow=false){return this.geom(new THREE.IcosahedronGeometry(r,detail),col,x,y,z,0,0,0,sc,glow);}
 beam(a,b,w,col,round=false){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),dir=B.clone().sub(A),len=dir.length(),mid=A.clone().lerp(B,.5),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize()),e=new THREE.Euler().setFromQuaternion(q,'XYZ');const geo=round?new THREE.CylinderGeometry(w*.45,w*.56,len,7):new THREE.BoxGeometry(w,len,w);geo.applyQuaternion(q);return this.geom(geo,col,mid.x,mid.y,mid.z);}
 tube(points,r,col,seg=12){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));return this.geom(new THREE.TubeGeometry(curve,seg,r,7,false),col);}
 torus(r,t,col,x,y,z,rx=0,ry=0,rz=0,arc=Math.PI*2,glow=false){return this.geom(new THREE.TorusGeometry(r,t,6,24,arc),col,x,y,z,rx,ry,rz,[1,1,1],glow);}
 finish(cols=[]){for(const [geos,mat,suffix] of [[this.opaque,solidMat,'Craft'],[this.glow,glowMat,'Glow'],[this.leaves,this.leaves.length?leafMat():solidMat,'Foliage'],[this.bark,this.bark.length?barkMat():solidMat,'Bark'],[this.sculpt,this.sculpt.length?stoneMat():solidMat,'Stone'],[this.bronze,this.bronze.length?bronzeMat():solidMat,'Bronze']]){if(!geos.length)continue;const g=mergeGeometries(geos);geos.forEach(x=>x.dispose());if(!g)throw new Error('oak mesh merge failed');g.computeBoundingSphere();const m=new THREE.Mesh(g,mat);m.name=this.g.name+suffix;m.castShadow=false;m.receiveShadow=false;this.g.add(m);}this.g.userData.colliders=cols;return this.g;}
}
function plaque(parent,title,subtitle,x,y,z,w=1.28,h=.32,yaw=0,dual=false){const c=document.createElement('canvas');c.width=384;c.height=100;const q=c.getContext('2d');q.fillStyle='#352b38';q.fillRect(0,0,384,100);q.strokeStyle='#c39c62';q.lineWidth=4;q.strokeRect(6,6,372,88);q.fillStyle='#f5e2bb';q.textAlign='center';q.font='750 35px Georgia, serif';q.fillText(title,192,43);q.font='600 19px system-ui,sans-serif';q.fillStyle='#c5d9ce';q.fillText(subtitle,192,75);q.fillStyle='#d6aa66';q.beginPath();q.arc(20,50,3,0,6.28);q.arc(364,50,3,0,6.28);q.fill();const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;let geo=new THREE.PlaneGeometry(w,h);if(dual){const back=new THREE.PlaneGeometry(w,h);back.rotateY(Math.PI);back.translate(0,0,-.08);const pair=mergeGeometries([geo,back]);geo.dispose();back.dispose();geo=pair;}const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));m.position.set(x,y,z);m.rotation.y=yaw;m.name='OakWayfindingPlaque';m.userData.noCollide=true;parent.add(m);return m;}
function lantern(b,x,y,z,s=1){b.box(.16*s,.045*s,.16*s,'darkwood',x,y-.08*s,z).box(.13*s,.16*s,.13*s,'warm',x,y,z,0,0,0,true);for(const a of [-1,1])for(const c of [-1,1])b.box(.018*s,.18*s,.018*s,'gold',x+a*.067*s,y,z+c*.067*s);b.cyl(0,.12*s,.085*s,'darkwood',x,y+.11*s,z,4).sphere(.022*s,'gold',x,y+.16*s,z);}
function timbPost(b,x,z,h=1.18){b.box(.16,h,.16,'wood',x,h/2,z).box(.20,.075,.20,'stone',x,.045,z).box(.19,.045,.19,'gold',x,h-.12,z).box(.20,.055,.20,'lightwood',x,h,z);}
function arch(b,r,y,z,thick=.12,colors=['stone','slate'],start=0,end=Math.PI,n=13){for(let i=0;i<n;i++){const a=start+(i+.5)*(end-start)/n,L=(end-start)/n*r*.92;b.box(thick,L,.22,colors[i%colors.length],Math.cos(a)*r,y+Math.sin(a)*r,z,a).box(thick*.6,L*.80,.025,'gold',Math.cos(a)*r,y+Math.sin(a)*r,z+.124,a);}}
function roof(b,w,d,y){ // shingled, layered silhouette; one merged mesh, not separate draw calls
 const slope=.42,l=Math.sqrt((d/2)**2+slope*slope),ang=Math.atan2(slope,d/2);
 for(const side of [-1,1]){b.box(w,.085,l+.15,'darkwood',0,y+slope*.5,side*d*.25,0,0,side*ang);for(let row=0;row<5;row++)for(let j=0;j<9;j++){const x=(j-4)*w/9+(row%2?.022:0),z=side*(.10+row*(d*.48-.10)/4),h=y+slope*(1-Math.abs(z)/(d/2));b.box(w/9*.95,.045,.20,['slate','#55706b','#6f8071'][Math.floor(b.r()*3)],x,h+.05,z,0,0,side*ang);}}
 b.box(w+.08,.075,.09,'gold',0,y+slope+.09,0);for(const a of [-1,1])b.beam([a*w/2,y+.06,-d*.54],[a*w/2,y+slope+.10,0],.07,'lightwood').beam([a*w/2,y+slope+.1,0],[a*w/2,y+.06,d*.54],.07,'lightwood');
}
function sculptPart(b,g,col,x=0,y=0,z=0,s=[1,1,1],rx=0,ry=0,rz=0,kind='stone'){return b.geom(g,col,x,y,z,rx,ry,rz,s,false,kind);}
function stoneBox(b,w,h,d,col,x,y,z){return sculptPart(b,new THREE.BoxGeometry(w,h,d),col,x,y,z)}
function stoneCyl(b,rt,rb,h,col,x,y,z,n=16){return sculptPart(b,new THREE.CylinderGeometry(rt,rb,h,n),col,x,y,z)}
function roundedArch(b,{cx=0,cy=.69,rx=.62,ry=.87,w=.20,z=.00,d=.23,segments=9,low=false,colors=['#9ea797','#c0bea4','#acb29f']}={}){
 // Individual bevelled radial stones catch a gold rim and show actual depth.
 // The shell is open and remains a distinct icon in the far LOD.
 for(let j=0;j<segments;j++){const a=j*Math.PI/segments+.014,bb=(j+1)*Math.PI/segments-.014,shape=new THREE.Shape(),n=low?Math.max(2,Math.ceil(6/segments)):4;
   for(let k=0;k<=n;k++){let t=a+(bb-a)*k/n,x=cx+Math.cos(t)*(rx+w),y=cy+Math.sin(t)*(ry+w*.80);if(k===0)shape.moveTo(x,y);else shape.lineTo(x,y);}
   for(let k=n;k>=0;k--){let t=a+(bb-a)*k/n;shape.lineTo(cx+Math.cos(t)*rx,cy+Math.sin(t)*ry);}shape.closePath();
   const geo=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:!low,bevelThickness:.018,bevelSize:.011,bevelSegments:1,steps:1,curveSegments:2});geo.translate(0,0,-d*.5);
   if(low)b.geom(geo,colors[j%colors.length],0,0,z);else sculptPart(b,geo,colors[j%colors.length],0,0,z);
 }
}
function guardian(b,low=false){
 const mat=low?'#a9b29d':'#bfc4ac',M=(geo,c,x,y,z,s=[1,1,1],rx=0,ry=0,rz=0,kind='stone')=>low?b.geom(geo.type==='SphereGeometry'?(geo.dispose(),new THREE.IcosahedronGeometry(1,0)):geo,c,x,y,z,rx,ry,rz,s):sculptPart(b,geo,c,x,y,z,s,rx,ry,rz,kind);
 // The sanctuary mascot is a carved seated owl with tucked wings. Shape reads
 // from across the grove: a rounded heart-face, tapered wing lobes, beak.
 M(new THREE.SphereGeometry(1,low?9:20,low?7:12),mat,0,.79,-.13,[.31,.40,.225]);
 M(new THREE.SphereGeometry(1,low?10:20,low?7:12),'#d4d3b2',0,1.095,-.058,[.36,.29,.245]);
 M(new THREE.SphereGeometry(1,low?8:16,low?6:10),'#e2dfbd',-.135,1.08,.112,[.182,.190,.075],0,-.20);
 M(new THREE.SphereGeometry(1,low?8:16,low?6:10),'#e2dfbd',.135,1.08,.112,[.182,.190,.075],0,.20);
 for(const side of [-1,1]){
  M(new THREE.SphereGeometry(1,low?8:14,low?6:8),'#8f9e87',side*.29,.79,-.065,[.16,.31,.14],-.10,side*.20,side*.28);
  M(new THREE.SphereGeometry(1,low?8:12,low?6:7),'#314038',side*.132,1.095,.185,[.085,.085,.040]);
  if(!low){const eye=new THREE.TorusGeometry(.083,.012,5,16);M(eye,'#9e8553',side*.132,1.095,.211,[1,1,1],0,side*.1,0,'bronze');
    M(new THREE.SphereGeometry(1,10,6),'#ddbf77',side*.133,1.095,.216,[.035,.042,.022],0,0,0,'bronze');
    // Fine eyelid and overlapping feather relief, not a toy face.
    for(let j=0;j<4;j++){const sh=new THREE.Shape(),X=side*(.245+j*.022),Y=.91-j*.105;sh.moveTo(X-.052,Y+.055);sh.quadraticCurveTo(X+.006,Y+.087,X+.06,Y+.035);sh.quadraticCurveTo(X+.075,Y-.032,X+.025,Y-.072);sh.quadraticCurveTo(X-.035,Y-.035,X-.052,Y+.055);const g=new THREE.ExtrudeGeometry(sh,{depth:.029,bevelEnabled:true,bevelSize:.008,bevelThickness:.006,bevelSegments:1,curveSegments:3});sculptPart(b,g,j%2?'#c3c5ad':'#9da992',0,0,.114);}
    for(let j=0;j<3;j++)M(new THREE.SphereGeometry(1,8,6),'#d6d7b8',side*(.065+j*.060),.55,.059,[.036,.038,.085]);
  }
 }
 M(new THREE.ConeGeometry(.071,.13,6),'#bd9656',0,.988,.196,[.80,.80,1],Math.PI/2,0,0,low?'stone':'bronze');
 if(!low){for(let j=0;j<5;j++){const y=.72+j*.058,r=.035+(.15-y%1)*.01;M(new THREE.SphereGeometry(1,8,5),'#a9b29c',0,y,.101+(.04*Math.sin(j*.4)),[.032,.06,.015]);}}
}
function owlPark(){const b=new Batch('OakSanctuary');
 // THE OWL SANCTUARY. Instead of another roofed kiosk, enter a limestone
 // memorial arch, its elliptical sun-disc framing a carved guardian.
 // Base and threshold stay inside old station collider/interaction clearance.
 stoneCyl(b,.92,.95,.105,'#788d80',0,.0525,0,24);stoneCyl(b,.81,.90,.105,'#c5c6a8',0,.155,0,24);stoneCyl(b,.78,.80,.055,'#96ad91',0,.235,0,24);
 for(const [w,h,d,X,Y,Z] of [[.78,.06,.26,0,.055,.91],[.73,.052,.20,0,.113,.80],[.68,.045,.19,0,.160,.68]])stoneBox(b,w,h,d,'#b9c2ac',X,Y,Z);
 // Weathered pillar plinths with brass inlaid carved feather bands.
 for(const side of [-1,1]){const X=.72*side;
   stoneBox(b,.29,.48,.36,'#b0b8a5',X,.49,0);stoneCyl(b,.188,.19,.08,'#859c8b',X,.245,0,12);stoneBox(b,.34,.075,.40,'#d4cfb1',X,.74,0);
   sculptPart(b,new THREE.BoxGeometry(.18,.27,.04),'#a68d55',X,.48,.205,[1,1,1],0,0,0,'bronze');
   for(let j=0;j<3;j++){b.box(.116,.012,.02,'#e2cf8d',X,.40+j*.055,.239,side*.21);}
   // Rooted fern, aged stone and tiny votive lanterns frame the opening.
   fern(b,X*1.08,-.04,.43,681+side);lantern(b,X*.88, .84,.38,.82);
 }
 roundedArch(b,{cy:.75,rx:.61,ry:.87,w:.18,z:0,d:.24,segments:8});
 // A single bronze line traces the arch inside the stone lip.
 const curve=[];for(let j=0;j<=20;j++){let a=j*Math.PI/20;curve.push(new THREE.Vector3(Math.cos(a)*.62,.75+Math.sin(a)*.885,.143));}
 sculptPart(b,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curve),20,.018,5,false),'#b89456',0,0,0,[1,1,1],0,0,0,'bronze');
 // A relief-carved keystone sun medallion and flanking foliage.
 sculptPart(b,new THREE.CylinderGeometry(.17,.17,.082,16),'#bfa66d',0,1.75,.135,[1,1,1],Math.PI/2,0,0,'bronze');
 sculptPart(b,new THREE.TorusGeometry(.119,.012,5,16),'#d1c185',0,1.75,.19,[1,1,1],0,0,0,'bronze');
 b.sphere(.032,'warm',0,1.75,.207,[1,1,.65],1,true);
 // The owl lives inside the circular arch, on a carved low pedestal.
 stoneCyl(b,.34,.43,.18,'#b5bdab',0,.30,-.10,20);stoneCyl(b,.35,.35,.045,'#d6d0b2',0,.409,-.10,20);
 guardian(b);
 // Calm, ornamental garden behind the sculpture: minimal water inlay, no
 // expensive reflection or fake magical portal; an inner moonlit basin.
 b.cyl(.49,.52,.018,'#659b8e',0,.27,-.09,22);b.torus(.52,.015,'gold',0,.287,-.10,Math.PI/2);
 if(OAK_STORY?.layout.key==='rootwake'){
  // Woodland art nook, not another monument: two softly lit original
  // miniature gallery frames and warm timber seating within the existing
  // solid station footprint. They suggest the real collectible-art social
  // game; no invented product facts, duplicate exhibit or path obstacle.
  for(const side of [-1,1]){const x=side*.55,z=.22;
   b.box(.24,.34,.06,'#6f513b',x,.60,z);b.box(.205,.295,.065,'#e2d2a4',x,.60,z+.025);b.box(.165,.245,.07,side<0?'#789082':'#ac8067',x,.60,z+.038);
   if(side<0){b.cyl(.045,.045,.012,'#e4c47e',x+.035,.65,z+.084,10);for(let j=0;j<3;j++)b.box(.035,.045+j*.018,.01,'#405b50',x-.05+j*.039,.53,z+.084);}
   else{for(let j=0;j<3;j++)b.box(.12-j*.023,.028,.01,'#eed49c',x,.57+j*.048,z+.084);}
   b.box(.24,.035,.16,'#8a654a',x,.34,z+.10);b.box(.205,.025,.018,'#e1bb83',x,.364,z+.16);
  }
 }
 const g=b.finish([[0,0,.84]]);
 plaque(g,'OWL PARK',OAK_STORY?.layout.key==='rootwake'?'ART · FRIENDS · PLAY':'SANCTUARY',0,.30,.65,.62,.14);return g;
}
function crowSculpt(b,low=false){
 const c='#243237',shine='#425357',M=(g,col,x,y,z,s=[1,1,1],rx=0,ry=0,rz=0)=>{if(low&&g.type==='SphereGeometry'){g.dispose();g=new THREE.IcosahedronGeometry(1,0)}return b.geom(g,col,x,y,z,rx,ry,rz,s);};
 const y=1.60;
 // One poised corvid: compact head, long tapered bill, neck shoulders,
 // layered pointed wing feathers and an asymmetrical tail.
 M(new THREE.SphereGeometry(1,low?8:16,low?6:10),c,.08,y+.18,-.02,[.17,.19,.24],.22);
 M(new THREE.SphereGeometry(1,low?8:14,low?6:9),shine,.046,y+.39,.105,[.135,.145,.147],0,0,-.10);
 M(new THREE.ConeGeometry(.056,.24,low?5:8),c,.046,y+.381,.319,[.84,1,.7],Math.PI/2+.07);
 for(const side of [-1,1]){
  M(new THREE.SphereGeometry(1,low?8:12,low?5:8),c,.08+side*.16,y+.16,-.04,[.088,.19,.26],.19,side*.27,side*.35);
  M(new THREE.SphereGeometry(1,7,5),'#b9aa76',.046+side*.09,y+.42,.193,[.022,.022,.013]);
  b.beam([.08+side*.075,y+.07,-.01],[.085+side*.068,y-.015,.06],.032,'#524839',true);
  if(!low)for(let j=0;j<4;j++){const x=.08+side*(.17-j*.022),z=-.07-j*.032,Y=y+.18-j*.058;const shape=new THREE.Shape();shape.moveTo(-.045,0);shape.quadraticCurveTo(-.045,.11,0,.114);shape.quadraticCurveTo(.043,.08,.035,0);shape.lineTo(-.012,-.18-j*.014);shape.closePath();let geo=new THREE.ExtrudeGeometry(shape,{depth:.018,bevelEnabled:true,bevelSize:.006,bevelThickness:.005,bevelSegments:1,curveSegments:3});M(geo,j%2?'#435458':'#304246',x,Y,z,[1,1,1],-.64,side*.35,side*.20);}
 }
 M(new THREE.ConeGeometry(.086,.36,low?5:8),'#29393e',.09,y+.07,-.285,[1,.8,.85],-Math.PI/2-.28);
 if(!low){M(new THREE.ConeGeometry(.055,.28,6),'#31454c',.16,y+.09,-.26,[.75,.9,1],-Math.PI/2-.18);}
}
function crowGame(){if(STORMCUT)return stormwaterOutfall();const b=new Batch('OakUnderpass');
 // THE FORGOTTEN CULVERT: weathered basalt voussoirs around a recessed,
 // moonlit drainage vault, with a sentinel crow above its cracked lintel.
 stoneCyl(b,.90,.93,.102,'#536d67',0,.052,0,18);stoneBox(b,1.40,.10,1.03,'#75887b',0,.14,-.08);
 for(const side of [-1,1]){const X=.68*side;for(let j=0;j<3;j++){stoneBox(b,.30+.025*(2-j),.205,.72,'#62786f',X,.24+j*.207,-.13);}stoneBox(b,.39,.082,.80,'#849687',X,.80,-.13);}
 // Arch is deep, not just a flat black face: two spaced masonry collars
 // and a dark terminated interior keep the silhouette readable.
 const dark=['#617872','#52675f','#7b8b7d'];
 roundedArch(b,{cy:.75,rx:.51,ry:.55,w:.20,z:-.12,d:.20,segments:7,colors:dark});
 roundedArch(b,{cy:.75,rx:.51,ry:.55,w:.15,z:-.37,d:.17,segments:5,colors:dark,low:true});
 const shape=new THREE.Shape();shape.moveTo(-.51,.20);shape.lineTo(-.51,.75);for(let j=0;j<=20;j++){let a=Math.PI-j*Math.PI/20;shape.lineTo(Math.cos(a)*.51,.75+Math.sin(a)*.55);}shape.lineTo(.51,.20);shape.closePath();
 b.geom(new THREE.ShapeGeometry(shape),'#142729',0,0,-.48);
 for(const side of [-1,1])b.box(.05,.55,.10,'#657c6f',side*.485,.49,-.18);
 for(let j=0;j<5;j++)b.box(.04,.49,.05,'#927448',-.33+j*.165,.43,.125);
 // Keel of the stone channel: old iron grating, quiet turquoise undertow.
 stoneBox(b,.83,.075,.51,'#61766d',0,.20,.57);b.box(.69,.022,.35,'#273a37',0,.251,.57);for(let j=0;j<7;j++)sculptPart(b,new THREE.BoxGeometry(.043,.024,.33),'#988154',-.29+j*.097,.268,.57,[1,1,1],0,0,0,'bronze');
 b.box(.68,.014,.13,'teal',0,.267,.73,0,0,0,true);
 // Weathering and a broken brass drain pipe, not a roof.
 const pts=[[-.75,.29,-.25],[-.75,.69,-.27],[-.69,1.00,-.29],[-.45,1.17,-.31]].map(p=>new THREE.Vector3(...p));
 sculptPart(b,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),12,.086,9,false),'#967554',0,0,0,[1,1,1],0,0,0,'bronze');b.torus(.091,.025,'#6d624b',-.75,.53,-.27,Math.PI/2);
 stoneBox(b,.36,.115,.32,'#a5a18a',0,1.43,-.11);
 // Moss follows the arch's uneven silhouette. Painterly low-detail leaves,
 // never a flat lawn roof. Crow stands on a weathered split keystone.
 for(let j=0;j<8;j++){let a=.24+j*.365,x=Math.cos(a)*.71,Y=.75+Math.sin(a)*.72;b.sphere(.10+b.r()*.06,j%2?'moss':'#82945d',x,Y+.048,-.20,[1.1,.34,.9],1);}
 stoneBox(b,.52,.105,.30,'#849587',.08,1.52,-.08);crowSculpt(b);
 lantern(b,.72,1.03,.22,.90);
 const g=b.finish([[0,0,.80],[-.77,-.16,.13],[0,.55,.38]]);plaque(g,'CROW GAME','THE CULVERT',0,.93,-.012,.82,.20);return g;
}
// A storm-damaged Florida drainage headwall rather than another woodland
// ruin. Every solid mass stays inside the original, collision-tested Crow
// exhibit footprint; the recessed dark pipe is visibly barred, not a fake route.
function stormwaterOutfall(){
 const b=new Batch('OakStormwaterOutfall');
 const concrete=['#9ea69c','#a9aaa0','#8d9890'],iron='#424d4b',rust='#85674d';
 stoneCyl(b,.90,.93,.102,'#647b72',0,.052,0,18);
 stoneBox(b,1.40,.10,1.03,'#7e8580',0,.14,-.08);
 // Chamfered poured-concrete headwall split into piers, with damp tide line.
 for(const side of [-1,1]){
   const x=side*.68;
   stoneBox(b,.30,.68,.72,concrete[side===1?0:1],x,.54,-.13);
   b.box(.31,.105,.73,'#687e71',x,.264,-.13);
   b.box(.33,.055,.74,'#75877e',x,.31,-.13);
   stoneBox(b,.39,.082,.80,'#a5aca0',x,.91,-.13);
   for(let k=0;k<3;k++)b.box(.014,.53,.015,'#68746c',x+side*(.08-k*.06),.57,.242);
 }
 roundedArch(b,{cy:.75,rx:.51,ry:.55,w:.20,z:-.12,d:.20,segments:7,colors:concrete});
 roundedArch(b,{cy:.75,rx:.51,ry:.55,w:.15,z:-.37,d:.17,segments:5,colors:['#65746d','#69776f'],low:true});
 const interior=new THREE.Shape();interior.moveTo(-.51,.20);interior.lineTo(-.51,.75);for(let j=0;j<=20;j++){let a=Math.PI-j*Math.PI/20;interior.lineTo(Math.cos(a)*.51,.75+Math.sin(a)*.55);}interior.lineTo(.51,.20);interior.closePath();
 b.geom(new THREE.ShapeGeometry(interior),'#1e3b3d',0,0,-.48);
 // Barred opening and actual inset bars, warm inspection light. No passable
 // black visual hole, no water transparency, no changed walking surface.
 for(let j=0;j<7;j++){const x=-.39+j*.13,H=.28+Math.sqrt(Math.max(0,.46*.46-x*x));b.box(.032,H,.031,iron,x,.23+H*.5,-.04);if(j%2)b.box(.007,H*.48,.038,rust,x-.013,.23+H*.25,-.039);}
 b.box(.87,.038,.042,iron,0,.49,-.034);b.box(.95,.042,.05,iron,0,.27,-.03);
 stoneBox(b,.83,.075,.51,'#899489',0,.20,.57);b.box(.69,.022,.35,'#364e4c',0,.251,.57);
 for(let j=0;j<7;j++)b.box(.037,.024,.33,iron,-.29+j*.097,.268,.57);
 b.box(.68,.014,.13,'#5e9288',0,.267,.73,0,0,0);
 // Raised external pipes follow the existing silhouette, not the trail.
 const pts=[[-.75,.29,-.25],[-.75,.69,-.27],[-.69,1,-.29],[-.45,1.17,-.31]];
 b.tube(pts,.067,'#937d65',10);b.torus(.075,.018,'#544e46',-.75,.53,-.27,Math.PI/2);
 for(const side of [-1,1]){b.box(.12,.27,.028,'#d9bf7e',side*.71,.67,.25);
  for(let j=0;j<3;j++)b.box(.095,.029,.031,'#6f7665',side*.71,.59+j*.074,.27,.40);
 }
 // Crow hero, on a real concrete ledge. Irregular wetland plant recolonizes
 // the corners; flood discoloration meets the same atlas material below.
 stoneBox(b,.52,.105,.30,'#969d90',.08,1.52,-.08);crowSculpt(b);
 for(let i=0;i<5;i++){const a=.30+i*.42,x=Math.cos(a)*.70,Y=.75+Math.sin(a)*.70;b.sphere(.09+i*.006,'#78915e',x,Y+.035,-.20,[1.05,.29,.79],1);}
 b.box(.20,.105,.10,'#434c44',.64,1.04,.18);b.box(.13,.035,.105,'#e8cc8b',.64,1,.19,0,0,0,true);
 const g=b.finish([[0,0,.80],[-.77,-.16,.13],[0,.55,.38]]);
 plaque(g,'CROW GAME','STORMWATER OUTFALL',0,.93,-.012,.82,.20);return g;
}
function bevelPanel(w,h,depth,r=.10,low=false){let s=new THREE.Shape(),a=w/2,b=h/2;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);const g=new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:!low,bevelSize:.018,bevelThickness:.015,bevelSegments:1,curveSegments:low?2:3});g.translate(0,0,-depth*.5);return g}
export function patchBoard(){const b=new Batch('OakWatchpost');
 // THE WATCH BEACON. A bronze-and-slate observation instrument, not a hut
 // with a screen. Its silhouette is an upright shield and a ringed signal.
 stoneCyl(b,.78,.84,.13,'#637a73',0,.065,0,12);stoneCyl(b,.62,.73,.10,'#a4b09a',0,.18,0,12);stoneCyl(b,.50,.57,.14,'#788d7c',0,.30,-.10,12);
 // An elegant curved stone spine holds the weather-shield display.
 tapered(b,[[-.35,.35,-.22],[-.41,.76,-.24],[-.39,1.06,-.22],[-.18,1.47,-.16],[.0,1.60,-.14]],.105,.043,'#526a64',12,8);
 tapered(b,[[.35,.35,-.22],[.41,.76,-.24],[.39,1.06,-.22],[.18,1.47,-.16],[.0,1.60,-.14]],.105,.043,'#526a64',12,8);
 sculptPart(b,bevelPanel(.94,1.10,.22,.19),'#7b9b8b',0,.95,-.12,[1,1,1],0,0,0);
 sculptPart(b,bevelPanel(.86,.94,.064,.12),'#9d8049',0,.95,.024,[1,1,1],0,0,0,'bronze');
 b.geom(bevelPanel(.78,.865,.035,.10),'#1c3537',0,.95,.075);
 // Four distinct engraved status channels, no unsupported numerical claims.
 for(let j=0;j<4;j++){const y=.73+j*.153,bw=[.43,.53,.29,.48][j];b.box(.65,.098,.027,'#355655',0,y,.104);b.box(bw,.037,.035,j===2?'#e2b073':'#8ac8b0',-.274+bw/2,y,.121,0,0,0,true);b.sphere(.029,j===2?'warm':'teal',.29,y,.134,[1,1,.6],1,true);}
 // Brass compass-strut posts and inset corners, sculptural feet.
 for(const side of [-1,1]){sculptPart(b,new THREE.CylinderGeometry(.045,.065,.93,8),'#ad925b',side*.485,.84,-.02,[1,1,1],0,0,side*.045,'bronze');sculptPart(b,new THREE.CylinderGeometry(.093,.115,.11,10),'#927647',side*.464,.39,-.02,[1,1,1],0,0,0,'bronze');
  b.sphere(.035,'gold',side*.42,1.33,.07,[1,1,.75],1);}
 // Open instrument: nested bronze rings and a softly lit diamond.
 stoneCyl(b,.20,.25,.12,'#879d8d',0,1.49,-.13,10);
 sculptPart(b,new THREE.TorusGeometry(.34,.035,6,24),'#b4975b',0,1.94,-.12,[1,1,1],0,0,0,'bronze');
 sculptPart(b,new THREE.TorusGeometry(.25,.021,5,20),'#8cb4a0',0,1.94,-.12,[1,1,1],0,.55,0,'bronze');
 sculptPart(b,new THREE.TorusGeometry(.25,.020,4,16),'#b69b60',0,1.94,-.11,[1,1,1],0,-.55,Math.PI*.16,'bronze');
 b.geom(new THREE.OctahedronGeometry(.096),'warm',0,1.94,-.08,0,Math.PI*.22,0,[.76,1.30,.76],true);
 for(let k=0;k<8;k++){let a=k*Math.PI/4;b.box(.019,.052,.022,'#dac388',Math.sin(a)*.295,1.94+Math.cos(a)*.295,-.071,-a);}
 sculptPart(b,new THREE.CylinderGeometry(.055,.073,.35,9),'#a29362',0,1.61,-.13,[1,1,1],0,0,0,'bronze');
 // An understated front threshold and lantern framed by ferns.
 stoneBox(b,.66,.08,.34,'#859c8c',0,.235,.34);fern(b,-.50,.25,.46,812);fern(b,.50,.25,.46,813);lantern(b,-.55,.59,.27,.76);
 const g=b.finish([[0,-.15,.60],[0,.42,.36]]);plaque(g,'PATCH BOARD','WATCH BEACON',0,.39,.36,.68,.18);return g;
}
function trailRibbon(points,closed=false,width=1.08,kind=0){const pp=points.map(([x,z])=>new THREE.Vector3(x,.034,z)),curve=new THREE.CatmullRomCurve3(pp,closed,'centripetal'),n=Math.max(12,Math.ceil(curve.getLength()/.18)),pos=[],norm=[],colors=[],idx=[],c0=new THREE.Color('#c6aa7b'),c1=new THREE.Color('#d6bd90'),c2=new THREE.Color('#a1aa79'),v=new THREE.Vector3(),t=new THREE.Vector3(),side=new THREE.Vector3(),c=new THREE.Color();
 for(let i=0;i<=n;i++){let u=i/n;curve.getPoint(u,v);curve.getTangent(u,t);side.set(-t.z,0,t.x).normalize();let w=width*(.5+.055*Math.sin(i*.52+kind)+.028*Math.sin(i*1.27));if(kind>=2)w*=.82+.18*Math.sin(Math.PI*u)**.55;for(const [j,f] of [-1,-.72,0,.72,1].entries()){let p=v.clone().addScaledVector(side,w*f);// Tiny deterministic vertical priority prevents overlapping branch joints from z-fighting.
 pos.push(p.x,p.y+kind*.0011,p.z);norm.push(0,1,0);c.copy(Math.abs(f)>.9?c2:c0).lerp(c1,(1-Math.abs(f))*.45+Math.sin(i*1.8+j*1.2)*.06);colors.push(c.r,c.g,c.b);}if(i<n)for(let j=0;j<4;j++){let k=i*5+j;idx.push(k,k+1,k+5,k+1,k+6,k+5);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(norm,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(Array.from({length:pos.length/3},(_,i)=>[pos[i*3]*.65,pos[i*3+2]*.65]).flat(),2));g.setIndex(idx);return g;}
// ELDERWOOD / cinematic art. Branches are physically tapered, foliage crowns
// are asymmetrical scalloped hulls with individual leaf-lobe silhouettes. No
// extra texture downloads, no dynamic shadow maps or per-leaf materials.
function tapered(b,points,r0,r1,col,segments=13,sides=7){
 const c=new THREE.CatmullRomCurve3(points.map(x=>new THREE.Vector3(...x))),g=new THREE.TubeGeometry(c,segments,1,sides,false),p=g.attributes.position,uv=g.attributes.uv;
 for(let i=0;i<p.count;i++){const t=uv.getX(i),q=c.getPoint(t),f=r0*(1-t)**.77+r1*t;let X=p.getX(i)-q.x,Y=p.getY(i)-q.y,Z=p.getZ(i)-q.z;const wiggle=1+.12*Math.sin(uv.getY(i)*Math.PI*6+t*6);p.setXYZ(i,q.x+X*f*wiggle,q.y+Y*f,q.z+Z*f*wiggle);}
 g.computeVertexNormals();return b.geom(g,col,0,0,0,0,0,0,[1,1,1],false,b.g.name==='ElderwoodBark'?'bark':false);
}
function crownLobe(b,r,x,y,z,seed,detail=1,flatten=.58){
 const q=new THREE.IcosahedronGeometry(1,detail),p=q.attributes.position,rand=rng(seed),a=rand()*6.28,shade=rand();
 for(let i=0;i<p.count;i++){let X=p.getX(i),Y=p.getY(i),Z=p.getZ(i);let l=1+.13*Math.sin(X*9+Z*7+a)*Math.cos(Y*6+a)+.06*Math.cos(Z*13+X*10);p.setXYZ(i,X*l*r,Y*l*r*flatten,Z*l*r*.93);}
 const n=q.attributes.normal;for(let i=0;i<p.count;i++){const v=new THREE.Vector3(p.getX(i),p.getY(i)/(flatten*flatten),p.getZ(i)/(.93*.93)).normalize();n.setXYZ(i,v.x,v.y,v.z);} const col=shade<.18?'#65844f':shade<.42?'#779353':shade<.73?'#8a9d59':'#a1aa68';
 return b.geom(q,col,x,y,z,0,a,0,[1,1,1],false,detail>0);
}
function fern(b,x,z,s,seed){
 const r=rng(seed); // A palm of tapered serrated fronds, single merged opaque batch
 for(let k=0;k<5;k++){let a=k*Math.PI*2/5+r()*.32,len=s*(.43+r()*.25),H=s*(.24+r()*.20),vv=[],colors=[];
  for(let j=0;j<8;j++){let t=j/7,dx=Math.sin(a),dz=Math.cos(a),w=(1-t)*Math.sin(t*Math.PI)*s*.20*(j%2?1:.68),xx=x+dx*len*t,zz=z+dz*len*t,yy=.025+H*Math.sin(t*1.94);
   vv.push([xx-dz*w,yy,zz+dx*w],[xx,yy+.025*s,zz],[xx+dz*w,yy,zz-dx*w]);}
  const P=[],I=[];vv.forEach(v=>P.push(...v));for(let j=0;j<7;j++){let i=j*3;I.push(i,i+3,i+1,i+1,i+3,i+4,i+1,i+4,i+2,i+2,i+4,i+5);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const n=g.attributes.normal;if(n.getY(7)<0){for(let i=0;i<I.length;i+=3)[I[i+1],I[i+2]]=[I[i+2],I[i+1]];g.setIndex(I);g.computeVertexNormals();}
  b.geom(g,k%2?'#789748':'#507a42');
 }
}
function elderGrove(b,x,z,s,seed,low=false){
 const r=rng(seed),h=(2.15+r()*.60)*s, dx=(r()-.5)*.36*s,dz=(r()-.5)*.38*s;
 tapered(b,[[x,.02,z],[x+dx*.4,h*.37,z+dz*.34],[x+dx,h*.72,z+dz],[x+dx*.8,h,z+dz*1.1]],.15*s,.035*s,'#614a34',low?5:9);
 for(let k=0;k<(low?3:5);k++){
  const a=k*6.28/(low?3:5)+r()*.38,rr=(.72+r()*.40)*s,ex=x+dx+Math.cos(a)*rr,ez=z+dz+Math.sin(a)*rr,y=h*(.76+r()*.23);
  tapered(b,[[x+dx*.55,h*.49,z+dz*.45],[x+dx+Math.cos(a)*rr*.46,h*.73,z+dz+Math.sin(a)*rr*.56],[ex,y,ez]],.075*s,.012*s,'wood',low?4:7);
  crownLobe(b,(.50+r()*.20)*s,ex,y+.10*s,ez,seed+k*93,low?0:1,.65);
  if(!low)crownLobe(b,.35*s,ex+Math.cos(a)*.29*s,y+.34*s,ez+Math.sin(a)*.29*s,seed+k*571+7,1,.66);
 }
 crownLobe(b,.65*s,x+dx,h+.19*s,z+dz,seed+763,low?0:2,.68);
 if(!low)for(let k=0;k<4;k++){let a=k*1.57+r()*.2;tapered(b,[[x,.26*s,z],[x+Math.cos(a)*.28*s,.10*s,z+Math.sin(a)*.28*s],[x+Math.cos(a)*.49*s,.022,z+Math.sin(a)*.49*s]],.095*s,.008*s,'wood',5);}
}
// Seamlessly grow out of the original hollow model, whose open shell is
// about 1.1 m across at y=2.3. Preserve its below-1.65 interior exactly.
function elderTrunk(b,detail=1){
 const rings=[[1.64,.94,0,0],[1.96,1.01,-.01,.02],[2.30,1.05,-.025,.025],[2.62,1.02,.035,.03],[3.06,.91,.03,-.01],[3.56,.75,.14,-.11],[4.16,.57,-.02,-.15],[4.85,.38,-.15,-.19],[5.54,.23,-.04,-.11],[6.35,.065,.13,-.04]],n=detail?48:12,P=[],I=[],U=[];
 for(let j=0;j<rings.length;j++){const[y,r,dx,dz]=rings[j];for(let k=0;k<n;k++){const a=k/n*6.2831853,flute=Math.cos(a*9+j*.17),lobe=.046*Math.cos(a*3+j*.25),rad=r*(1+lobe+.055*flute+.022*Math.sin(a*17-j*.36));P.push(dx+Math.cos(a)*rad,y,dz+Math.sin(a)*rad);U.push((y-1.64)/4.71,k/n);}}
 for(let j=0;j<rings.length-1;j++)for(let k=0;k<n;k++){let a=j*n+k,c=j*n+(k+1)%n,b=a+n,d=c+n;I.push(a,b,c,b,d,c);}
 // outward winding
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();if(g.attributes.normal.getX(0)<0){for(let i=0;i<I.length;i+=3)[I[i+1],I[i+2]]=[I[i+2],I[i+1]];g.setIndex(I);g.computeVertexNormals();}
 b.geom(g,'#75543f',0,0,0,0,0,0,[1,1,1],false,detail?'bark':false);
 if(detail)for(let k=0;k<11;k++){const a=k*6.28/11,pts=[[.92,1.72],[1.00,2.10],[1.06,2.46],[.94,2.85],[.75,3.46]].map(([r,y],i)=>[Math.cos(a+i*.026)*r,y,Math.sin(a+i*.026)*r]);tapered(b,pts,.056,.008,k%2?'#8c6547':'#674a39',11,5);}
}
// Ancient Grove's colossal native oak is authored at its own dimensions.
// Near/far use identical major branch skeleton and distinct tessellation.
// Original hollow, door, interior surfaces and hit contract stay untouched.
function ancientCrownLOD(hero){
 const rings=[[1.64,1.55,.02,.0],[2.45,2.48,-.06,.02],[3.50,2.44,-.10,.03],[5.35,2.23,.03,-.10],[7.5,2.05,.12,-.21],[9.7,1.78,.16,-.22],[12.2,1.52,-.02,-.09],[15.1,1.20,-.31,.08],[18.3,.94,-.41,.04],[21.3,.75,-.14,-.12],[24.3,.48,.18,-.04],[27.2,.26,.28,.14],[30.3,.08,.31,.15]];
 // Branch forks are intentionally staggered rather than symmetrical tubes.
 const forks=[[[.25,6.1,.12],[1.6,10.1,.3],[4.9,13.4,.9],[7.1,16.8,1.8],1.12], [[-.35,8.8,.0],[-2.4,12.2,.45],[-5.6,15.7,1.6],[-8.1,18.4,2.0],1.04], [[.15,11.2,-.55],[.7,14.8,-2.6],[2.0,18.7,-5.2],[2.7,21.2,-7.1],.98], [[-.15,13.1,.35],[-1.1,17.4,2.7],[-2.6,20.2,5.2],[-3.9,23.6,6.9],.88], [[.3,16.2,-.2],[2.4,20.1,-1.5],[5.1,23.2,-2.3],[6.1,26.1,-3.0],.75], [[-.2,18.6,-.3],[-1.6,22.3,-2.2],[-4.1,25.0,-3.0],[-5.4,27.0,-4.1],.66]];
 function trunk(b,near){const n=near?60:18,P=[],I=[],U=[];for(let j=0;j<rings.length;j++){const[y,r,dx,dz]=rings[j];for(let k=0;k<=n;k++){const a=k/n*Math.PI*2,furrow=.10*Math.sin(a*11+.20*j)+.06*Math.cos(a*5-.19*j)+.032*Math.sin(a*19+.6*j),rad=r*(1+furrow);P.push(dx+Math.cos(a)*rad,y,dz+Math.sin(a)*rad);U.push(y*.14,k/n*2.0);}}
 const m=n+1;for(let j=0;j<rings.length-1;j++)for(let k=0;k<n;k++){let i=j*m+k;I.push(i,i+m,i+1,i+1,i+m,i+m+1);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();if(g.attributes.normal.getX(0)<0){for(let i=0;i<I.length;i+=3)[I[i+1],I[i+2]]=[I[i+2],I[i+1]];g.setIndex(I);g.computeVertexNormals();}b.geom(g,'#715b45',0,0,0,0,0,0,[1,1,1],false,near?'bark':false);
 if(near)for(let k=0;k<10;k++){const a=k*Math.PI*2/10+.15,pts=rings.slice(0,8).map(([y,r,x,z],j)=>[x+Math.cos(a+.1*Math.sin(j*.8))*r*.98,y,z+Math.sin(a+.1*Math.sin(j*.8))*r*.98]);tapered(b,pts,.095,.015,k%3?'#8d7355':'#584936',28,7);}}
 function make(near){const wood=new Batch(near?'ElderwoodBark':'GroveOakDistantBark'),leaf=new Batch(near?'AncientOakCrown':'GroveOakDistantLeaves');trunk(wood,near);const R=rng(5813);
 for(let i=0;i<forks.length;i++){const [a,b,c,e,r]=forks[i];tapered(wood,[a,b,c,e],r,.055,'#766048',near?30:11,near?12:7);const dir=Math.atan2(e[2]-c[2],e[0]-c[0]);
  for(let k=0;k<3;k++){const ang=dir+(k-1)*1.05,len=1.7+R()*.7,x=e[0]+Math.cos(ang)*len,z=e[2]+Math.sin(ang)*len,y=e[1]+1.25+R()*.9;const limit=10.4;const dist=Math.hypot(x,z),X=dist>limit?x*limit/dist:x,Z=dist>limit?z*limit/dist:z;
   tapered(wood,[c,[(c[0]+e[0])*.5,e[1]-.5,(c[2]+e[2])*.5],[e[0]+Math.cos(ang)*.4,e[1]+.45,e[2]+Math.sin(ang)*.4],[X,y,Z]],r*.48,.026,'#7f684a',near?18:6,near?8:4);
   // Flattened, overlapping canopy masses sit on branch ends and articulate
   // broad oak boughs; gaps remain to expose branching, never one green sphere.
   const D=Math.hypot(X,Z)||1,S=Math.min(.94,8.2/D);crownLobe(leaf,near?2.60:2.72,X*S,y+.38,Z*S,505+i*131+k*27,near?1:0,.60);crownLobe(leaf,near?2.34:2.48,e[0]*.91,y+.76,e[2]*.91,761+i*91+k*17,near?1:0,.69);
   if(near){for(let t=0;t<3;t++){const d=ang+t*2.094,rr=.65+R()*.35;crownLobe(leaf,.64+R()*.28,X*S+Math.cos(d)*rr,y+.6+R()*.42,Z*S+Math.sin(d)*rr,870+i*193+k*43+t*13,1,.73);}}
  }
 }
 // Dense secondary bough volumes connect the branch-end crowns into an
 // old oak canopy, while the lower skeletal limbs remain plainly visible.
 for(const [x,y,z,r,i] of [[-4.2,20.2,1.3,2.45,1],[3.4,19.6,1.0,2.35,2],[-2.6,23.3,3.0,2.8,3],[2.3,23.4,-3.1,2.75,4],[0,25.3,-.2,3.1,5],[-3.8,26.5,-1.5,2.75,6],[3.8,26.7,.4,2.70,7],[1.1,27.8,2.6,2.55,8],[-.5,28.7,-2.4,2.50,9]])crownLobe(leaf,r,x,y,z,2472+i*79,near?1:0,.68);
 // Upper crown contains a broad irregular summit, with its highest foliage
 // just above 32u, matching the route designer's vertical clearance envelope.
 for(const [x,y,z,r,i] of [[.2,30.05,-.05,2.8,1],[-2,29.5,.9,2.35,2],[1.9,29.2,-1.25,2.2,3],[.4,28.8,2.1,2.1,4],[-.8,31.15,-.2,1.9,5]])crownLobe(leaf,r,x,y,z,820+i*79,near?2:1,.70);
 const g=new THREE.Group();for(const m of [wood.finish(),leaf.finish()])for(const o of [...m.children]){
   const tag=o=>{o.name='OakCanopy';o.userData.noCollide=true;o.userData.elderCrown=true;g.add(o);};
   if(!near){tag(o);continue;}
   // Frustum bounds per physical height band: a grounded player does not
   // submit distant upper crown/limb triangles merely because the lower
   // trunk's entire giant mesh shares one bounding sphere. Same geometry.
   const geo=o.geometry,p=geo.attributes.position,bins=[[],[],[],[]];for(let k=0;k<p.count;k+=3){let y=(p.getY(k)+p.getY(k+1)+p.getY(k+2))/3;bins[y<6?0:y<14?1:y<23?2:3].push(k);}
   for(const ids of bins){if(!ids.length)continue;const q=new THREE.BufferGeometry();for(const [name,a] of Object.entries(geo.attributes)){const arr=new Float32Array(ids.length*3*a.itemSize);let at=0;for(const i of ids)for(let j=0;j<3;j++)for(let k=0;k<a.itemSize;k++)arr[at++]=a.array[(i+j)*a.itemSize+k];q.setAttribute(name,new THREE.BufferAttribute(arr,a.itemSize));}q.computeBoundingSphere();const piece=new THREE.Mesh(q,o.material);piece.castShadow=false;piece.receiveShadow=false;tag(piece);}geo.dispose();
 }return g;}
 const lod=new THREE.LOD();lod.name='ElderwoodCrownLOD';lod.addLevel(make(true),0);lod.addLevel(make(false),34,.10);hero.add(lod);
 // Root collar has a true, wide front opening to the original hollow. The
 // side segments are individually cut away by the existing indoor camera.
 const collar=new THREE.Group();collar.name='AncientOakHollowCollar';const cols=[];hero.userData.cutaway??=[];
 const gap=.52,begin=Math.PI*.5+gap,end=Math.PI*.5+Math.PI*2-gap,N=12;
 for(let j=0;j<N;j++){const A=begin+(end-begin)*j/N,B=begin+(end-begin)*(j+1)/N,n=6,P=[],I=[],U=[];
  for(let h=0;h<4;h++){const[y,r]=[[-.16,2.85],[.5,2.72],[1.32,2.51],[2.45,2.48]][h];for(let k=0;k<=n;k++){const a=A+(B-A)*k/n,rr=r*(h===3?1+.10*Math.sin(a*11+.20)+.06*Math.cos(a*5-.19)+.032*Math.sin(a*19+.6):1+.07*Math.sin(a*8+h*.24)+.035*Math.cos(a*15));P.push(Math.cos(a)*rr+(h===3?-.06:0),y,Math.sin(a)*rr+(h===3?.02:0));U.push(y*.35,a/Math.PI);}}
  const m=n+1;for(let h=0;h<3;h++)for(let k=0;k<n;k++){const i=h*m+k;I.push(i,i+m,i+1,i+1,i+m,i+m+1);}
  // Real wedge thickness around the existing hollow: no visually empty
  // inaccessible pockets between the old shell and the new bark apron.
  const O=P.length/3;for(let h=0;h<4;h++){const y=[-.16,.5,1.32,2.45][h];for(let k=0;k<=n;k++){const a=A+(B-A)*k/n;P.push(Math.cos(a)*1.32,y,Math.sin(a)*1.32);U.push(y*.35,a/Math.PI);}}for(let h=0;h<3;h++)for(let k=0;k<n;k++){const i=O+h*m+k;I.push(i,i+1,i+m,i+1,i+m+1,i+m);}for(let k=0;k<n;k++){const i=3*m+k,j=O+3*m+k;I.push(i,i+1,j,i+1,j+1,j);}for(const k of [0,n])for(let h=0;h<3;h++){const i=h*m+k,q=O+i;I.push(i,q,i+m,q,q+m,i+m);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const near=new Batch('AncientOakCollar'+j);near.geom(g,'#71583f',0,0,0,0,0,0,[1,1,1],false,'bark');const block=near.finish();for(const o of [...block.children]){o.name='AncientOakHollowCollar'+j;o.userData.terrainCameraSolid=true;collar.add(o);hero.userData.cutaway.push(o);}
  // Circles match the lower exterior surface, preserve the real opening.
  for(let k=0;k<3;k++){const a=A+(B-A)*(k+.5)/3,rr=2.70*(1+.07*Math.sin(a*8)+.035*Math.cos(a*15));for(const r of [1.55,2.12,rr])cols.push([Math.cos(a)*r,Math.sin(a)*r,.37]);}}
 collar.userData.colliders=cols;hero.add(collar);
}
export function buildElderCrown(hero){
 if(!hero)return; // preserve shipped hollow, door, actual interior and egg
 for(const c of [...hero.children])if(c.name==='OakCanopy')hero.remove(c);
 const bark=new Batch('ElderwoodBark'),canopy=new Batch('ElderwoodCrown'),seed=7346,R=rng(seed);
 if(!OAK_ANCIENT)elderTrunk(bark);
 // Keep the actual hollow wall mesh and baked vertex occlusion; overlay directional
 // grain without changing its shape, door gap, raycast or cutaway material contract.
 hero.updateWorldMatrix(true,true);
 const inv=hero.matrixWorld.clone().invert();
 // Lower shell has its own non-directional underlying baked wall paint. Use
 // a very gentle, vertically drawn surface map instead of the limb map;
 // short winding grain strokes avoid texture moiré at the phone camera.
 const bc=document.createElement('canvas');bc.width=512;bc.height=256;const bq=bc.getContext('2d'),br=rng(73469);
 bq.fillStyle='#f2e5ce';bq.fillRect(0,0,512,256);
 for(let j=0;j<180;j++){let x=br()*512,y=br()*256,h=10+br()*67,w=.5+br()*1.7,a=(br()-.5)*6;
  bq.strokeStyle=j%3?'#9c7e6242':'#fff6e4aa';bq.lineWidth=w;bq.beginPath();bq.moveTo(x,y);bq.bezierCurveTo(x+a*.6,y+h*.3,x-a*.35,y+h*.72,x+a,y+h);bq.stroke();
 }
 const shellMap=new THREE.CanvasTexture(bc);shellMap.colorSpace=THREE.SRGBColorSpace;shellMap.wrapS=shellMap.wrapT=THREE.RepeatWrapping;shellMap.anisotropy=2;
 hero.traverse(o=>{if(!o.isMesh||!/^HollowOakWall\d/.test(o.name)||!o.geometry.attributes.position)return;
  const g=o.geometry.clone(),p=g.attributes.position,uv=new Float32Array(p.count*2),v=new THREE.Vector3(),local=inv.clone().multiply(o.matrixWorld),col=g.attributes.color;
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(local);uv[2*i]=Math.atan2(v.x,v.z)/(2*Math.PI)+.5;uv[2*i+1]=v.y*.48;
   if(col){const cr=col.getX(i),cg=col.getY(i),cb=col.getZ(i),l=.213*cr+.715*cg+.072*cb;col.setXYZ(i,Math.min(1,cr*1.12+l*.12+.025),Math.min(1,cg*1.08+l*.09+.016),Math.min(1,cb*.72+l*.04+.009));}}
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));if(col)col.needsUpdate=true;o.geometry=g;
  const m=o.material.clone();m.map=shellMap;m.roughness=.94;paintLit(m,.38);o.material=m;
 });

 // Continuous low-cost exterior shell for views from neighboring islands.
 // The shipped props file has no HollowOak LOD; real interior remains unchanged.
 const foot=new Batch('ElderwoodDistantBase');
 foot.cyl(.98,1.36,1.84,'#6b5144',0,.92,0,18);
 for(let j=0;j<9;j++){const a=j*6.283/9;const x=Math.cos(a),z=Math.sin(a);tapered(foot,[[x*.91,1.75,z*.91],[x*1.10,.62,z*1.10],[x*1.50,.055,z*1.50]],.13,.034,'#5b463d',6,5);}
 const distant=foot.finish();distant.userData.noCollide=true;distant.visible=false;hero.add(distant);if(OAK_ANCIENT){ancientCrownLOD(hero);return;}
 const limbs=[[-.2,2.54,.1,-2.85,4.12,1.38,.40],[-.08,2.70,-.1,2.82,4.15,-.63,.39],[.12,3.12,-.25,.62,4.70,-2.58,.31],[-.05,3.26,.18,-.64,4.73,2.75,.30],[-.13,4.02,-.05,-1.97,5.48,-1.70,.28],[.0,4.13,.2,1.95,5.45,1.62,.25]];
 for(let j=0;j<limbs.length;j++){
   const [sx,sy,sz,ex,ey,ez,r0]=limbs[j],vx=ex-sx,vz=ez-sz;
   tapered(bark,[[sx,sy,sz],[sx+vx*.35,sy+.43,sz+vz*.40],[sx+vx*.72,ey-.18,sz+vz*.68],[ex,ey,ez]],r0,.018,'#76543e',18,9);
   for(let k=0;k<3;k++){let a=Math.atan2(vz,vx)+(k-1)*1.16,l=.75+R()*.35,X=ex+Math.cos(a)*l,Z=ez+Math.sin(a)*l,Y=ey+.54+R()*.43;
     tapered(bark,[[sx+vx*.58,ey-.40,sz+vz*.60],[ex+Math.cos(a)*.18,ey+.16,ez+Math.sin(a)*.18],[X,Y,Z]],r0*.45,.012,'#806047',10,7);
     crownLobe(canopy,.98+R()*.35,X,Y+.14,Z,360+j*179+k*23,1,.57);crownLobe(canopy,.62+R()*.2,X+Math.cos(a)*.6,Y+.18,Z+Math.sin(a)*.65,512+j*29+k*63,1,.56);
     // Small scalloped leaf clusters along edge, not spherical balloon clumps.
     for(let m=0;m<2;m++){let u=a+m*2.09; crownLobe(canopy,.30+R()*.15,X+Math.cos(u)*.91,Y+.25+(R()-.5)*.35,Z+Math.sin(u)*.80,150+j*712+k*23+m*359,1,.59);}
   }
 }
 crownLobe(canopy,1.55,.10,6.18,-.11,37,2,.56);crownLobe(canopy,1.08,-.94,5.90,.47,312,2,.69);crownLobe(canopy,.95,1.02,6.0,-.50,32,1,.60);
 // Distinct tall silhouette from above, matched cutaway inside the hollow.
 const hi=new THREE.Group(),lo=new THREE.Group();for(const g of [bark.finish(),canopy.finish()])for(const m of [...g.children]){m.name='OakCanopy';m.userData.noCollide=true;m.userData.elderCrown=true;hi.add(m);}
 const L=new Batch('ElderwoodFar');elderTrunk(L,0);
 for(let j=0;j<limbs.length;j++){const [sx,sy,sz,ex,ey,ez,r0]=limbs[j];tapered(L,[[sx,sy,sz],[(sx+ex)*.53,(sy+ey)*.53,(sz+ez)*.53],[ex,ey,ez]],r0,.04,'wood',8,7);crownLobe(L,1.6,ex,ey+.65,ez,63+j*82,0,.60);crownLobe(L,.94,ex*1.15,ey+.85,ez*1.17,331+j*61,0,.63);}
 crownLobe(L,1.55,.1,6.18,-.11,37,0,.65);for(const m of [...L.finish().children]){m.name='OakCanopy';m.userData.noCollide=true;m.userData.elderCrown=true;lo.add(m);}if(OAK_EXPANSE){for(const part of [hi,lo])part.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),t=THREE.MathUtils.smoothstep(y,1.64,3.5),sx=1+t*1.28;p.setXYZ(i,p.getX(i)*sx,1.64+(y-1.64)*5.55,p.getZ(i)*sx);}p.needsUpdate=true;o.geometry.computeVertexNormals();o.geometry.computeBoundingSphere();});}const lod=new THREE.LOD();lod.name='ElderwoodCrownLOD';lod.addLevel(hi,0);lod.addLevel(lo,OAK_EXPANSE?27:18,.08);hero.add(lod);
}
// Each district has a large, medium and small story silhouette, not a row of
// copied huts. New structures remain behind the project rings.
function gardenRuins(){
 const b=new Batch('OakOwlGarden'),x=-5.70,z=-3.95,cols=[];
 // sanctuary horseshoe: curved pergola with weathered upright slate piers
 for(let i=0;i<4;i++){let a=Math.PI*.89+i*Math.PI*.22,X=x+Math.sin(a)*1.8,Z=z+Math.cos(a)*1.62,H=1.05+.20*Math.cos(i*1.68);
   b.box(.25,H,.27,'stone',X,H*.5,Z,.025*Math.sin(i),a).box(.34,.11,.35,'slate',X,H+.05,Z,0,a);b.box(.38,.14,.39,'moss',X,.07,Z,0,a);cols.push([X,Z,.272]);
   if(i<3){let a2=a+Math.PI*.22,X2=x+Math.sin(a2)*1.8,Z2=z+Math.cos(a2)*1.62;b.beam([X,H+.08,Z],[X2,1.08+.20*Math.cos((i+1)*1.68),Z2],.17,'wood');for(let j=0;j<4;j++){let d=(j+.5)/4,xx=X+(X2-X)*d,zz=Z+(Z2-Z)*d;b.sphere(.17,'moss',xx,H+.17,zz,[1,.50,.9],1);}}
 }
 for(const [i,[X,Z]] of [[-6.84,-2.35],[-6.9,-3.10],[-4.84,-4.75],[-4.24,-4.18]].entries()){fern(b,X,Z,1.24,88+i*32);b.sphere(.16,'stone',X,.07,Z,[1.2,.46,.9],0);}
 return b.finish(cols)
}
function crowGorge(){
 const b=new Batch('OakCrowGorge'),R=b.r,cols=[];
 // Gorge rock fans & age-polished stone channel run BEHIND the culvert.
 // Shallow turquoise water is a static opaque painted plane, no reflections.
 const pts=[[1.05,-6.32],[1.94,-6.90],[3.06,-6.83],[3.77,-6.19],[3.89,-5.54]];
 const cg=new THREE.CatmullRomCurve3(pts.map(([x,z])=>new THREE.Vector3(x,.031,z))),P=[],C=[],I=[],n=25;
 for(let j=0;j<=n;j++){let t=j/n,p=cg.getPoint(t),d=cg.getTangent(t),w=.22+.10*Math.sin(t*Math.PI);for(let side of [-1,0,1]){P.push(p.x-d.z*w*side,p.y+(side===0?.004:0),p.z+d.x*w*side);};if(j<n){let a=j*3;I.push(a,a+1,a+3,a+1,a+4,a+3,a+1,a+2,a+4,a+2,a+5,a+4);}}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setIndex(I);geo.computeVertexNormals();b.geom(geo,'#6a9c91');
 for(let i=0;i<17;i++){let t=i/16,pt=cg.getPoint(t),tan=cg.getTangent(t);for(let side of [-1,1]){let x=pt.x-tan.z*.44*side,z=pt.z+tan.x*.44*side;const rad=.20+R()*.25,y=.08+R()*.09,sy=.50+R()*.5;b.sphere(rad,i%3?'slate':'stone',x,y,z,[1.0,sy,.74],1);if(y+rad*sy>.20)cols.push([x,z,rad]);if(i%3===0)fern(b,x,z,.63,90+i*87+side);}}
 for(const [x,z,h] of [[1.0,-5.52,.76],[.7,-6.07,.95],[3.91,-5.98,.80],[4.36,-6.10,.60]]){b.sphere(.46,'slate',x,h*.31,z,[.82,h,.93],1).sphere(.38,'moss',x-.10,h*.64,z,[.92,.22,.76],1);cols.push([x,z,.43]);}
 return b.finish(cols)
}
function watchCliffs(){
 const b=new Batch('OakWatchCliffs'),cols=[];
 // Far east a sheltered lookout, stone parapet segment (NOT a blocked route).
 for(let k=0;k<5;k++){let a=-.92+k*.40,x=6.48+Math.cos(a)*.91,z=1.20+Math.sin(a)*1.63,H=.28+.07*k;
  b.sphere(.34,k%2?'slate':'stone',x,.14,z,[1.05,.52,.79],1);b.box(.26,.51,.24,'wood',x,.34,z,0,a);b.box(.32,.075,.32,'stone',x,.63,z,0,a);cols.push([x,z,.355]);
  if(k<4){let v=a+.4;b.beam([x,.57,z],[6.48+Math.cos(v)*.91,.57,1.20+Math.sin(v)*1.63],.070,'wood');}}
 for(const [x,z,h] of [[7.32,2.74,.50],[6.84,-.33,.45],[7.45,3.05,.50]]){b.sphere(.36,'slate',x,.20,z,[1.1,h,.78],1);cols.push([x,z,.396]);fern(b,x,z,.9,177+Math.round(x*31));}
 return b.finish(cols);
}
function elderHedges(){
 const b=new Batch('OakElderHedges'),cols=[];
 // Low beds of sword ferns create negative space and protect the path edges.
 // Avoid the hollow entrance and the destination circles.
 for(const [i,[x,z,s]] of [[-3.11,2.25,1.1],[-2.10,3.15,.92],[-3.12,-.45,.88],[-3.18,-3.20,.94],[3.38,.78,.95],[3.22,.18,1.03],[3.22,-1.18,.95],[-.63,-2.62,.94],[-1.72,-2.8,.77]].entries()){
  for(let j=0;j<4;j++){let a=j*1.571,x1=x+Math.sin(a)*.35*s,z1=z+Math.cos(a)*.35*s;fern(b,x1,z1,.85*s,127+i*137+j);if(j%2)b.sphere(.15*s,'moss',x1,.07,z1,[1,.45,.88],0)}
  cols.push([x,z,.28*s])
 }
 for(const [i,[x,z]] of [[-3.9,2.14],[-2.6,2.52],[3.0,2.37],[3.45,-2.0],[-3.32,-1.3],[-2.9,-3.15],[.8,-3.52],[1.64,3.05]].entries())for(let k=0;k<5;k++){let a=k*2.399,rr=.15+.08*k,xx=x+Math.cos(a)*rr,zz=z+Math.sin(a)*rr,h=.16+.03*(k%2);b.beam([xx,.02,zz],[xx,h,zz],.018,'leaf',true);for(let j=0;j<4;j++){let t=j*Math.PI*.5;b.sphere(.036,i%2?'cream':'rust',xx+Math.cos(t)*.035,h,zz+Math.sin(t)*.035,[1,.65,1],0);}b.sphere(.022,'warm',xx,h+.035,zz,[1,1,1],0)}
 return b.finish(cols)
}
function groveTree(b,x,z,s,seed){let r=rng(seed); // asymmetrical, tapered branches instead of a puffy sphere tree
 const H=1.6*s; b.tube([[x,.015,z],[x+.04*s,H*.38,z-.08*s],[x-.07*s,H*.77,z],[x+.04*s,H,z+.07*s]],.10*s,'wood',7);
 for(let i=0;i<5;i++){let a=i*1.256+r()*.3,rr=.42*s;const ex=x+Math.cos(a)*rr,ez=z+Math.sin(a)*rr,y=H*(.73+r()*.18);b.beam([x,H*.53,z],[ex,y,ez],.08*s,'darkwood',true);b.sphere(.35*s,i%2?'darkleaf':'leaf',ex,y+.08*s,ez,[1.12,.65,.90],1);for(let j=0;j<2;j++)b.sphere(.19*s,j?'moss':'leaf',ex+(r()-.5)*.33*s,y+.23*s,ez+(r()-.5)*.30*s,[1.08,.64,1],1);}
 b.sphere(.37*s,'leaf',x,H+.13*s,z,[1.15,.74,1],1);for(let k=0;k<5;k++){let a=k*1.26;b.beam([x,.14*s,z],[x+Math.cos(a)*.28*s,.02,z+Math.sin(a)*.28*s],.075*s,'wood',true);} }
function grassPatch(b,x,z,s,seed){const r=rng(seed);for(let i=0;i<3;i++){let a=r()*6.28;b.sphere(.11*s,'darkleaf',x+Math.cos(a)*.13*s,.07*s,z+Math.sin(a)*.13*s,[1,.65,1],0);}for(let i=0;i<4;i++){let a=r()*6.28,xx=x+Math.cos(a)*.14*s,zz=z+Math.sin(a)*.14*s,h=(.09+r()*.08)*s;b.beam([xx,.05,zz],[xx+.035*s,h+.06,zz],.018*s,'leaf',true);b.sphere(.032*s,i%2?'cream':'rust',xx+.035*s,h+.06,zz,[1,.6,1],0);}}
function classicEntrance(angle){const p=oakEntrance(angle),d=[Math.cos(angle),Math.sin(angle)],b=new Batch('OakBridgeGate');const x=p[0]-.85*d[0],z=p[1]-.85*d[1];for(const k of [-1,1]){timbPost(b,k*.64,0,1.34);lantern(b,k*.64,1.21,.13,.82);b.beam([k*.64,.97,0],[k*.34,1.4,0],.075,'gold');}
 b.box(1.6,.13,.18,'wood',0,1.42,0).box(1.68,.045,.23,'gold',0,1.52,0);for(const k of [-1,1]){b.beam([k*.72,1.46,0],[k*.40,1.67,0],.075,'wood');b.beam([k*.4,1.67,0],[0,1.78,0],.075,'wood');b.sphere(.042,'warm',k*.64,1.49,.1,[1,1,.7],1,true);}
 b.sphere(.14,'gold',0,1.69,0,[.8,1.25,.65],1);for(const k of [-1,1]){b.sphere(.049,'cream',k*.048,1.74,.07,[1,1,.5],1);b.sphere(.024,'soot',k*.048,1.74,.102,[1,1,.45],1);}b.geom(new THREE.ConeGeometry(.026,.047,4),'rust',0,1.65,.1,Math.PI/2);const g=b.finish([[-.64,0,.12],[.64,0,.12]]);g.position.set(x,0,z);g.rotation.y=Math.atan2(d[0],d[1]);g.scale.setScalar(1.28);plaque(g,'HOLLOW OAK','GAMES & SOFTWARE',0,1.40,.11,1.11,.24);plaque(g,'TINKERING','SKY BRIDGE',0,1.40,-.11,1.11,.24,Math.PI);return g;}
function entrance(angle){const p=oakEntrance(angle),d=[Math.cos(angle),Math.sin(angle)],b=new Batch('OakBridgeGate'),x=p[0]-.85*d[0],z=p[1]-.85*d[1];
 // Intertwined living roots make a much taller threshold. The whole opening
 // is traversable; ground collision is ONLY the feet on either side.
 for(const side of [-1,1]){
  tapered(b,[[side*1.02,.025,.05],[side*.94,.48,-.04],[side*.98,1.15,.03],[side*.68,1.87,-.05],[side*.25,2.28,-.12],[0,2.38,-.13]],.28,.052,side<0?'wood':'#9b7950',14,9);
  tapered(b,[[side*1.02,.20,.03],[side*1.22,.10,.30],[side*1.39,.025,.44]],.17,.025,'darkwood',7);
  tapered(b,[[side*.95,.54,-.05],[side*1.22,1.23,-.14],[side*1.44,1.56,.01]],.105,.02,'wood',9);
  crownLobe(b,.31,side*.76,2.04,-.15,555+side,1,.70);crownLobe(b,.32,side*1.34,1.50,-.06,731+side,1,.72);
  fern(b,side*1.14,.22,.85,471+side);
  lantern(b,side*.74,1.68,.12,.96);
 }
 b.box(1.30,.31,.09,'darkwood',0,2.08,.04).box(1.40,.05,.12,'gold',0,2.27,.04);
 const g=b.finish([[-1.02,.02,.32],[1.02,.02,.32]]);g.position.set(x,0,z);g.rotation.y=Math.atan2(d[0],d[1]);plaque(g,'ELDERWOOD','HOLLOW OAK',0,2.08,.096,1.25,.29);plaque(g,'TINKERING','SKY BRIDGE',0,2.08,-.008,1.25,.29,Math.PI);return g;
}
// A painterly local turf map using metric UVs. No unrelated material edits or
// runtime texture fetches; one reusable, opaque 512px surface texture.
let turfMap=null,pathMap=null;
function forestSurface(trail=false){
 if(trail&&pathMap)return pathMap;if(!trail&&turfMap)return turfMap;
 const c=document.createElement('canvas');c.width=c.height=512;const q=c.getContext('2d'),r=rng(trail?63435:51391);
 q.fillStyle=trail?'#eee4d0':'#a0ac79';q.fillRect(0,0,512,512);
 const wrap=(x,y,w,h,draw)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const X=x+i*512,Y=y+j*512;if(X+w>=0&&Y+h>=0&&X-w<=512&&Y-h<=512)draw(X,Y);}};
 const col=trail?['#d5c9ad','#f2e6c9','#e0ceb0','#d0c4ab']:['#82956a','#788e5c','#bac58b','#abaf78','#657d54','#a59770'];
 for(let i=0;i<100;i++){let x=r()*512,y=r()*512,w=12+r()*68,h=7+r()*36,colour=col[i%col.length],angle=r()*6.28;wrap(x,y,w,h,(X,Y)=>{q.save();q.translate(X,Y);q.rotate(angle);q.scale(1,h/w);const g=q.createRadialGradient(0,0,0,0,0,w);g.addColorStop(0,colour+'76');g.addColorStop(1,colour+'00');q.fillStyle=g;q.fillRect(-w,-w,w*2,w*2);q.restore()})}
 for(let i=0;i<(trail?2200:1700);i++){let x=r()*512,y=r()*512;const w=1+r()*2.8,h=.6+r()*1.3,shade=trail?(i%3?'#a7987f46':'#fff6d650'):(i%3?'#5f784a49':'#d5dc9c60');q.fillStyle=shade;q.beginPath();q.ellipse(x,y,w,h,r()*6.28,0,6.28);q.fill()}
 for(let i=0;i<(trail?65:260);i++){let x=r()*512,y=r()*512,a=r()*6.28,w=(trail?1:2)+r()*4.3,h=w*.42;wrap(x,y,w,h,(X,Y)=>{q.save();q.translate(X,Y);q.rotate(a);q.fillStyle=['#797b48','#ae9356','#c4ac70','#6d794c','#a6a36a'][i%5]+'9a';q.beginPath();q.moveTo(-w,0);q.quadraticCurveTo(0,-h,w,0);q.quadraticCurveTo(0,h,-w,0);q.fill();q.strokeStyle='#dad0a17a';q.lineWidth=.45;q.beginPath();q.moveTo(-w,0);q.lineTo(w*.75,0);q.stroke();q.restore()})}
 const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=2;
 if(trail)pathMap=map;else turfMap=map;return map;
}
export function oakTerrainMaterial(base){
 const map=forestSurface();base.traverse(o=>{if(!o.isMesh||!o.userData.ground)return;const p=o.geometry.attributes.position,uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){uv[i*2]=p.getX(i)*.42;uv[i*2+1]=p.getZ(i)*.42;}o.geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2));o.material=new THREE.MeshStandardMaterial({map,vertexColors:!!o.geometry.attributes.color,roughness:.95});});
}
// Graybox terrain: preserve the actual original outermost radial rings and
// lip; retessellate only the sparse interior of the existing turf. No overlay
// floor, extra terrain draw, altered island silhouette radius or new texture.
let narrativeSupport=null;
export function oakNarrativeHeight(x,z){return narrativeSupport?.surface(x,z)??(.02+oakNarrativeOffset(x,z,oakShape));}
const narrativeLift=(x,z)=>oakNarrativeHeight(x,z)-.02;
function nativeRadicalColor(x,y,z){
 const q=oakStorySurface(x,z),kind=q?.r.kind??'',green=new THREE.Color(y<-.25?'#32584d':y>.68?'#617b5a':'#55765d');
 const road=new THREE.Color(/sewer|street/.test(kind)?'#a3a99f':/return|home|sanctuary/.test(kind)?'#c3ab7a':/direct|scenic/.test(kind)?'#88978d':'#b3bda0');
 if(q){const t=1-THREE.MathUtils.smoothstep(q.d,q.r.width*.35,q.r.width*.62);green.lerp(road,t);}
 const root=Math.hypot(x,z+.2);if(root<2.1)green.lerp(new THREE.Color('#716b50'),(1-THREE.MathUtils.smoothstep(root,1.35,2.1))*.35);
 green.multiplyScalar(1+.065*Math.sin(x*1.8)*Math.cos(z*1.25));return green;
}
export function oakRadicalBase(){
 if(!OAK_RADICAL)return null;const root=new THREE.Group();root.name='OakSkyformBase';
 const data=OAK_RADICAL,p=data.topV,I=data.topI,c=[],uv=[],hybrid=OAK_STORY.layout.key==='rootwake';
 for(const [x,y,z] of p){const C=nativeRadicalColor(x,y,z);c.push(C.r,C.g,C.b);const [u,v]=oakExpanseInverse(x,z);uv.push(...(OAK_ANCIENT?[(x+27)/54,(z+27)/54]:hybrid?[(u+12.5)/25,(v+12.5)/25]:[x*.42,z*.42]));}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p.flat(),3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();
 const mat=hybrid?new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false}):new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,emissive:'#182c23',emissiveIntensity:.06});
 if(hybrid&&(!OAK_EXPANSE||OAK_ANCIENT)&&typeof document.createElementNS==='function'){
   // Original layout-specific offline baked terrain atlas; use measured
   // vertex normals only for restrained low-cost native terrain shading.
   new THREE.TextureLoader().load(OAK_ANCIENT?'/assets/world/oak-ancient-grove-surface.webp':LASTBLOCK?'/assets/world/oak-lastblock-surface.webp':STORMCUT?'/assets/world/oak-stormcut-surface.webp':'/assets/world/oak-rootwake-surface.webp',map=>{map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=2;mat.map=map;const attr=g.attributes.color,n=g.attributes.normal,v=g.attributes.position;for(let i=0;i<n.count;i++){const shade=THREE.MathUtils.clamp(.93+.10*n.getY(i)+.10*n.getX(i)-.045*n.getZ(i),.72,1.08);const root=Math.hypot(v.getX(i),v.getZ(i)+.2),a=1-.14*Math.exp(-root*root/2.2);attr.setXYZ(i,shade*a,shade*a,shade*a);}attr.needsUpdate=true;mat.needsUpdate=true;});
 }
 const top=new THREE.Mesh(g,mat);top.name='OakNarrativeTurf';top.userData.ground=true;top.userData.terrainCameraSolid=true;top.userData.coastOwnBake=true;root.add(top);
 const RV=data.rockV,RI=data.rockI,colors=[];
 // Native world rock strata: single opaque geometry, original geological
 // pigment. Near-root moss and weathered tawny upper strata shade into
 // deep cool stone. Tunnel interior is solid and uses the same palette.
 for(const [x,y,z] of RV){const hf=THREE.MathUtils.clamp((-y-.35)/Math.max(1,OAK_STORY.layout.depth-.35),0,1),upper=new THREE.Color('#737c6f'),deep=new THREE.Color('#2d4350'),C=upper.lerp(deep,hf*.86);
   const band=.89+.12*Math.sin(y*3.05+.55*Math.sin(x*1.15+z*.65));C.multiplyScalar(band*(.96+.055*Math.sin(x*2.2+z*1.75)));
   if(y>-.8)C.lerp(new THREE.Color('#577c55'),Math.max(0,1-(-y)/.9)*.40);colors.push(C.r,C.g,C.b);}
 const cliff=new THREE.BufferGeometry();cliff.setAttribute('position',new THREE.Float32BufferAttribute(RV.flat(),3));cliff.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));cliff.setIndex(RI);cliff.computeVertexNormals();cliff.computeBoundingSphere();
 if(hybrid){const attr=cliff.attributes.color,n=cliff.attributes.normal,v=cliff.attributes.position;for(let i=0;i<n.count;i++){const y=v.getY(i),x=v.getX(i),z=v.getZ(i),h=THREE.MathUtils.clamp((-y-.35)/12.45,0,1),base=new THREE.Color('#8d9883').lerp(new THREE.Color('#52666b'),h*.82),band=.86+.12*Math.sin(y*3.6+.58*Math.sin(x*1.25+z*.75));const shade=THREE.MathUtils.clamp(.78+.15*n.getY(i)-.15*n.getX(i)+.12*n.getZ(i),.6,1.08);base.multiplyScalar(band*shade);attr.setXYZ(i,base.r,base.g,base.b);}attr.needsUpdate=true;}
 const rock=new THREE.Mesh(cliff,hybrid?new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false}):new THREE.MeshStandardMaterial({vertexColors:true,roughness:.97,flatShading:false,emissive:'#182a31',emissiveIntensity:.18}));rock.name='IslandUnderside';rock.userData.terrainCameraSolid=true;root.add(rock);
 root.userData.grassAvoid=[];root.userData.grassAvoid.shape=oakShape;root.userData.shape=oakShape;
 narrativeSupport=makeHomeTurfSupport(g);return root;
}
export function oakNarrativeTerrain(base){
 if(OAK_RADICAL&&base.name==='OakSkyformBase'){const top=base.children.find(o=>o.userData.ground);narrativeSupport=makeHomeTurfSupport(top.geometry);return top;}
 const top=base.children.find(o=>o.isMesh&&o.userData.ground);if(!top)throw Error('Oak turf missing');
 const old=top.geometry,p=old.attributes.position,c=old.attributes.color,N=72,L=p.count/(N+1);if(L!==7)throw Error('Oak radial source unexpected '+p.count);
 const source=[];for(let i=0;i<=N;i++){let ring=[];for(let j=0;j<L;j++)ring.push(i*L+j);ring.sort((a,b)=>Math.hypot(p.getX(a),p.getZ(a))-Math.hypot(p.getX(b),p.getZ(b)));source.push(ring);}
 const P=[],C=[],UV=[],I=[],cuts=[18,12,1,1,1,1],R=cuts.reduce((a,b)=>a+b,0),outerMap=new Map(),innerEnd=cuts[0]+cuts[1];
 const point=(a,b,t,fixed=false)=>{const x=THREE.MathUtils.lerp(p.getX(a),p.getX(b),t),z=THREE.MathUtils.lerp(p.getZ(a),p.getZ(b),t),y0=THREE.MathUtils.lerp(p.getY(a),p.getY(b),t),nativeY=OAK_STORY?OAK_STORY.heights[P.length/3]:null,off=Number.isFinite(nativeY)?nativeY-y0:fixed?0:oakNarrativeOffset(x,z,oakShape),y=y0+off;
  P.push(x,y,z);UV.push(x*.42,z*.42);
  if(OAK_STORY){
    // A single terrain-local vertex-colour study. No false boards, overlay
    // roads, expensive texture or physical support in the decorative layer.
    const q=oakStorySurface(x,z),kind=q?.r.kind??'',val=new THREE.Color(y<-.20?'#37594e':y>.45?'#627d5d':'#52735a');
    const road=new THREE.Color(/sewer|street/.test(kind)?'#a4b1ac':/return|home|sanctuary/.test(kind)?'#bdac82':/direct|scenic/.test(kind)?'#748d82':'#aebd99');
    if(q){const t=1-THREE.MathUtils.smoothstep(q.d,q.r.width*.36,q.r.width*.62);val.lerp(road,t);}
    val.multiplyScalar(1+.06*Math.sin(x*1.65)*Math.cos(z*1.25));C.push(val.r,val.g,val.b);
  }else{const shade=1+Math.max(-.13,Math.min(.075,off*.115));for(let q=0;q<3;q++)C.push((c?THREE.MathUtils.lerp(c.array[a*3+q],c.array[b*3+q],t):1)*shade);}

 };
 for(let i=0;i<=N;i++){const r=source[i];point(r[0],r[0],0);for(let j=0;j<cuts.length;j++)for(let k=1;k<=cuts[j];k++){const at=P.length/3;point(r[j],r[j+1],k/cuts[j],j>=2);if(j>=1&&k===cuts[j])outerMap.set(r[j+1],at);}}
 for(let i=0;i<N;i++)for(let j=0;j<innerEnd;j++){const a=i*(R+1)+j,b=a+R+1;if(j)I.push(a,a+1,b);I.push(a+1,b+1,b);}
 // Copy original outer strip triangles, including their exact diagonal.
 // The inner rim edge is shared with the new surface at the .9 ring.
 for(let k=0;k<old.index.count;k+=3){const a=old.index.getX(k),b=old.index.getX(k+1),c=old.index.getX(k+2);if(outerMap.has(a)&&outerMap.has(b)&&outerMap.has(c))I.push(outerMap.get(a),outerMap.get(b),outerMap.get(c));}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();
 if(g.attributes.normal.getY(8)<0)throw Error('Oak narrative inner turf winding');
 g.computeBoundingSphere();old.dispose();top.geometry=g;if(OAK_STORY){top.material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.96});}top.name='OakNarrativeTurf';top.userData.terrainCameraSolid=true;narrativeSupport=makeHomeTurfSupport(g);
 return top;
}
export const OAK_NARRATIVE_TERRAIN={heightAware:true,nativeBase:OAK_RADICAL?oakRadicalBase:null,terrainMaterial:oakNarrativeTerrain,minWalkY:-1.2,arrivalYaw:OAK_STORY?.layout.key==='rootwake'?.15:OAK_RADICAL?-1.48:OAK_STORY?-.87:-.80,arrivalPitch:OAK_RADICAL?.52:OAK_STORY?.47:.64,arrivalFraming:OAK_STORY?.layout.key==='rootwake'?{distance:6.0,pitch:.50,eyeY:1.04,aimOffset:[1.05,-.98]}:OAK_RADICAL?{distance:6.1,pitch:.52,eyeY:.88,aimOffset:[.8,-.22]}:OAK_STORY?{distance:7.5,pitch:.47,eyeY:1.20,aimOffset:[1.1,-.65]}:{distance:9.7,pitch:.64,eyeY:1.65,aimOffset:[1.60,-1.23]},views:OAK_STORY?Object.fromEntries(STATIONS.map(s=>[s.id,s.face])):{'owl-park':.64,'crow-game':.85,'patch-board':.05},viewPitches:OAK_STORY?{'owl-park':.45,'crow-game':.43}:{'owl-park':.57,'crow-game':.73,'patch-board':.62},docks:OAK_NARRATIVE_DOCKS,scenicDocks:OAK_NARRATIVE_SCENIC,height:oakNarrativeHeight};
// The actual prop positions follow the same sampled surface. Landmark and
// grove LODs are rigid so their near/far silhouette and authored feet remain
// coherent. Merged local trail details conform at each terrain XYZ vertex.
function conformOakNarrative(group){
 for(const child of group.children){
  if(child.name==='OakMapDetailSunbreak')continue;
  if(child.isLOD||Math.abs(child.position.x)+Math.abs(child.position.z)>.01){child.position.y+=narrativeLift(child.position.x,child.position.z);continue;}
  child.updateMatrixWorld(true);child.traverse(o=>{if(!o.isMesh||!o.geometry.attributes.position)return;
    if(o.name==='OakWayfindingPlaque'){o.position.y+=narrativeLift(o.position.x,o.position.z);return;}
    const g=o.geometry,p=g.attributes.position,v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);p.setY(i,v.y+narrativeLift(v.x,v.z));}p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();
  });
 }
}
// A low-frequency dappled woodland bake driven by the actual island layout.
// The crowns cast cool soft shade, paths receive a weak golden sunbreak, and
// the contact terms ground props. No projected old-layout black rim or runtime lights.
export function buildOakForestLight(colliders,angle){
 const N=192,R=OAK_BAKE_R,c=document.createElement('canvas');c.width=c.height=N;
 const q=c.getContext('2d'),im=q.createImageData(N,N),paths=oakPaths(angle).flatMap(p=>p);
 const blockers=colliders.filter(([x,z,r])=>r>.07&&Math.hypot(x,z)>1.65);
 const trees=[[-7,.45],[-1.72,6.2],[.63,6.69],[4.82,5.43],[6.42,-1.64],[4.56,-5.87],[-.88,-6.67],[-3.3,-5.65]];
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const x=(i/(N-1)*2-1)*R,z=(1-j/(N-1)*2)*R,leaf=(Math.sin(x*1.91+z*.71)*Math.sin(z*1.64-x*.43)+1)*.5;
  const radius=Math.hypot(x,z),rim=Math.max(0,radius/(OAK_RADIUS*oakShape(Math.atan2(z,x)))-.78);
  let oc=.28*Math.exp(-((x+.27)**2+(z+.34)**2)*.13);
  for(const [a,b] of trees)oc=Math.max(oc,.24*Math.exp(-((x-a+.22)**2+(z-b+.20)**2)*.70));
  for(const [a,b,r] of blockers){const sig=r*.72+.19,d=((x-a-.13)**2+(z-b-.08)**2)/(sig*sig);if(d<9)oc=Math.max(oc,.30*Math.exp(-d*.7));}
  let warmth=0;for(const [a,b] of paths){const d=(x-a)**2+(z-b)**2;if(d<2)warmth=Math.max(warmth,.065*Math.exp(-d*1.7));}
  const dapple=.025*leaf+.014*Math.sin(x*4.4+z*2.9)*Math.sin(z*3.2-x*2.0),shade=.94-.36*rim-.63*oc+dapple;
  const k=(j*N+i)*4;for(let m=0;m<3;m++)im.data[k+m]=Math.min(255,Math.max(0,Math.round(255*([.50,.53,.43][m]*shade+warmth*[1,.72,.33][m]))));im.data[k+3]=255;
 }
 q.putImageData(im,0,0);const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.LinearSRGBColorSpace;texture.channel=1;return texture;
}
function pond(){const b=new Batch('OakPool');b.cyl(.89,.94,.055,'soil',0,.035,0,25).cyl(.74,.76,.03,'darkleaf',0,.073,0,24);
 b.cyl(.69,.70,.014,'#377e80',0,.097,0,25).torus(.69,.018,'#a5b8a1',0,.105,0,-Math.PI/2);
 for(let i=0;i<17;i++){let a=i/17*Math.PI*2,r=.77+b.r()*.075;b.sphere(.12+b.r()*.09,i%4===0?'stone':'slate',Math.sin(a)*r,.09,Math.cos(a)*r,[1.05,.55,.84],1);}
 for(const [x,z,s] of [[-.30,.18,1],[.29,-.16,.86],[.05,.40,.78],[-.35,-.29,.68]]){b.geom(new THREE.CylinderGeometry(.13*s,.14*s,.018,10,1,false,.15,5.7),'leaf',x,.125,z,0,.6,0,[1,1,1]);for(let k=0;k<5;k++){let a=k*1.256;b.sphere(.037*s,'cream',x+Math.cos(a)*.04*s,.151,z+Math.sin(a)*.04*s,[1,.6,1],1);}b.sphere(.029*s,'gold',x,.158,z,[1,.7,1],1);}
 for(const a of [-.6,.3,1.3,2.4]){const x=Math.cos(a)*.81,z=Math.sin(a)*.81;for(let i=0;i<4;i++){let r=.035*i,h=.22+b.r()*.23;b.beam([x+r,.07,z],[x+r*.55,.07+h,z+.045],.018,'leaf',true);b.sphere(.025,'rust',x+r*.55,.07+h,z+.045,[.6,1.6,.6],0);}}
 // A small stone basin is an ecological vignette, not an obstructed shortcut.
 const high=b.finish([[0,0,.90]]),low=new Batch('OakPoolLOD');low.cyl(.89,.93,.06,'slate',0,.045,0,12).cyl(.72,.73,.023,'teal',0,.088,0,12);for(let i=0;i<10;i++){let a=i/10*6.28;low.sphere(.14,'stone',Math.sin(a)*.78,.08,Math.cos(a)*.78,[1,.45,.8],0);}const g=lodGroup(high,low.finish(),11.0);g.position.set(2.58,0,5.65);g.scale.setScalar(1.55);return g;}
function cobbles(angle){const b=new Batch('OakPavingInlays'),r=rng(2821);for(const line of oakPaths(angle)){const pts=line.map(p=>new THREE.Vector3(p[0],.037,p[1]));const curve=new THREE.CatmullRomCurve3(pts,false,'centripetal');const L=curve.getLength(),n=Math.floor(L/.52);for(let i=0;i<n;i++){if(i>2 && i<n-3 && i%9>1)continue;let t=(i+.5)/n,v=curve.getPoint(t),d=curve.getTangent(t),yaw=Math.atan2(d.x,d.z);for(const j of [-1,0,1]){let x=v.x+j*.20*d.z,z=v.z-j*.20*d.x;let s=.105+r()*.034;b.cyl(s,s+.01,.010,['#778279','#858878','#9e9c85'][Math.floor(r()*3)],x,.043,z,6,0,yaw+r()*.4);}}}const g=b.finish();g.userData.noCollide=true;return g;}
function signsNearArrival(){const b=new Batch('OakTrailSign'),signs=[[-3.56,2.76,2.82,'OWL PARK','THE SANCTUARY'],[-2.98,4.65,3.04,'HOLLOW OAK','THE GRAND OAK'],[.84,3.38,2.98,'CROW GAME','PATCH BOARD']];
 // Approach-facing trail signs with the plaque offset along its actual
 // rotated surface (not world +Z). Both faces read for the elevated
 // arrival camera and the approach on foot. Remove arrows which would point in
 // the wrong direction after re-facing; names remain true at the fork.
 for(const [x,z,yaw,title,sub] of signs){const at=(u,v)=>[x+u*Math.cos(yaw)+v*Math.sin(yaw),z-u*Math.sin(yaw)+v*Math.cos(yaw)];timbPost(b,x,z,.72);b.box(.82,.28,.035,'wood',x,.875,z,0,yaw);const q=at(-.04,0);b.box(.54,.11,.03,'gold',q[0],.62,q[1],0,yaw);const f=at(0,.04);plaque(b.g,title,sub,f[0],.875,f[1],.78,.24,yaw,true);}
 return b.finish(signs.map(([x,z])=>[x,z,.10]));}
// The Crow trail narrows to a short timber plank crossing over a mossy
// rain-cut channel. Low painted water and solid boards, no reflection pass
// or change of the actual walkable terrain height. A dead-end woodland
// destination, not another loop around the island's rim.
function ravineCrossing(){const b=new Batch('OakTrailBoardwalk'),r=b.r;
 const pts=[[1.26,-1.48],[1.90,-1.50],[2.45,-1.65],[3.00,-1.77],[3.55,-1.85],[4.0,-2.00]],L=pts.length;
 for(let i=0;i<L-1;i++){const a=pts[i],c=pts[i+1],dx=c[0]-a[0],dz=c[1]-a[1],len=Math.hypot(dx,dz),rot=Math.atan2(dx,dz),x=(a[0]+c[0])*.5,z=(a[1]+c[1])*.5;b.box(.34,.012,len+.09,'#4a8e83',x,.030,z,0,rot);for(let m=-1;m<=1;m+=2){const xx=x+m*dz/len*.24,zz=z-m*dx/len*.24;if(Math.abs(xx-2.52)>.57){b.sphere(.12+r()*.05,'slate',xx,.065,zz,[1.2,.55,1],0);if(i%2===0)fern(b,xx,zz,.43,491+i*33+m);}}}
 for(let j=0;j<7;j++){const z=-1.65+(j-3)*.12;b.box(.82,.037,.108,j%2?'lightwood':'wood',2.53,.058,z,0,.022*Math.sin(j));}
 for(const x of [2.15,2.91])b.box(.065,.048,.94,'darkwood',x,.059,-1.65);
 const g=b.finish();g.userData.noCollide=true;return g;
}
// Hand-carved tree archive treatment: tapered roots and bracket fungi are
// low-poly silhouette accents, never replace or obstruct the walkable hollow.
function treeArchive(){const b=new Batch('OakArchiveDetail');const cs=[];
 for(const [i,a] of [2.43,3.15,3.76,4.42,5.15,.0,.70].entries()){
  const dir=new THREE.Vector2(Math.cos(a),Math.sin(a));let p=[[dir.x*.96,.26,-.2+dir.y*.96],[dir.x*1.27,.15,-.2+dir.y*1.27],[dir.x*1.58,.055,-.2+dir.y*1.58],[dir.x*1.80,.024,-.2+dir.y*1.80]],c=new THREE.CatmullRomCurve3(p.map(x=>new THREE.Vector3(...x))),g=new THREE.TubeGeometry(c,10,.10,8,false),at=g.attributes.position,uv=g.attributes.uv;
  for(let k=0;k<at.count;k++){const t=uv.getX(k),q=c.getPoint(t),f=(1-t)*1.30+.25;at.setXYZ(k,q.x+(at.getX(k)-q.x)*f,q.y+(at.getY(k)-q.y)*f*.75,q.z+(at.getZ(k)-q.z)*f);}g.computeVertexNormals();b.geom(g,i%2?'#8c684e':'wood');
  cs.push([dir.x*1.50,-.2+dir.y*1.50,.14]);for(let j=0;j<3;j++){let x=dir.x*(1.22+j*.12),z=-.2+dir.y*(1.22+j*.12);b.sphere(.07+j*.017,j%2?'moss':'darkleaf',x,.13-j*.021,z,[1.35,.26,.80],1);}
 }
 // Asymmetric oak bracket fungi with layered cream rims; three rings stay inside the roots' footprint.
 for(const [a,y,s] of [[3.0,.37,.30],[3.1,.50,.21],[4.85,.49,.28],[.36,.35,.22],[.55,.65,.16]]){
  const x=Math.cos(a)*1.16,z=-.2+Math.sin(a)*1.16;b.geom(new THREE.SphereGeometry(s,11,5,0,Math.PI*2,0,Math.PI/2),'rust',x,y,z,0,0,0,[1,.25,.72]);b.geom(new THREE.CylinderGeometry(s*.90,s*.70,.025,12),'cream',x,y+.004,z,0,0,0,[1,.7,.72]);}
 const g=b.finish(cs);return g;}
function lowStation(i){const b=new Batch('OakLandmarkLOD'+i);b.cyl(.82,.88,.14,'slate',0,.07,0,8);if(i===0){b.cyl(.80,.85,.11,'stone',0,.21,0,8);for(const side of [-1,1])b.box(.30,.50,.36,'stone',side*.72,.49,0);roundedArch(b,{cy:.75,rx:.61,ry:.87,w:.18,z:0,d:.22,segments:1,low:true});b.cyl(.31,.34,.17,'stone',0,.34,-.09,9);guardian(b,true);b.sphere(.10,'gold',0,1.74,.14,[1,1,.7],0);}else if(i===1){for(const side of [-1,1])b.box(.32,.64,.70,'#60776e',side*.68,.48,-.12);roundedArch(b,{cy:.75,rx:.51,ry:.55,w:.20,z:-.12,d:.30,segments:1,low:true,colors:['#647a73']});b.box(1.0,.51,.06,'soot',0,.50,-.48);b.box(.5,.10,.31,'stone',.08,1.52,-.08);crowSculpt(b,true);b.cyl(.086,.086,.8,'rust',-.75,.69,-.25,6);}else{b.cyl(.60,.70,.11,'stone',0,.20,0,10);b.geom(bevelPanel(.94,1.10,.17,.15,true),'#789283',0,.95,-.12);b.box(.75,.83,.045,'#223e3d',0,.95,.018);for(let j=0;j<4;j++)b.box(.43,.045,.023,j===2?'warm':'teal',-.05,.73+j*.15,.059,0,0,0,true);b.cyl(.06,.09,.42,'gold',0,1.61,-.14,6);b.geom(new THREE.TorusGeometry(.34,.032,3,8),'gold',0,1.94,-.12);b.geom(new THREE.OctahedronGeometry(.09),'warm',0,1.94,-.08,0,0,0,[.70,1.3,.70],true);}return b.finish();}
function lodGroup(high,low,dist){const g=new THREE.LOD();g.name=high.name+'LOD';g.userData.colliders=high.userData.colliders;g.addLevel(high,0);g.addLevel(low,dist,.12);return g;}
// Flight Home: a small, coherent original terrain story around the actual
// Crow and Owl Park builds. These low-cost blockout masses remain independent
// of the underlying surveyed support and are admitted only where truly clear.
function buildOakStorySlice(angle){
 const group=new THREE.Group();group.name='OakStorySlice';
 const models=[];
 for(const s of STATIONS){const i=s.id==='owl-park'?0:1,g=lodGroup(i===0?owlPark():crowGame(),lowStation(i),14);g.position.set(s.pos[0],0,s.pos[1]);g.rotation.y=s.face;g.scale.setScalar(s.scale);group.add(g);models.push([s.pos[0],s.pos[1],1.55]);}
 const placed=[];let rejected=0;
 const ancientBlocks=[[8.25,-13.4,1.02,2.46,.80,.05],[9.6,-14.8,.98,2.92,.78,.05],[8.745,-16.32,1.04,3.24,.82,.05],[3.975,-20.22,.84,2.12,.64,.12],[6.5,-21.45,1.26,2.55,.82,.05],[8.7,-21.45,1.36,3.35,.88,.05],[10.95,-21.45,1.40,3.70,.90,.05],[13.0,-21.25,1.18,2.83,.84,.05],[19.2,-12.8,1.20,2.12,.85,1.40],[21.0,-14.8,1.08,3.25,.84,1.40],[19.08,-16.06,1.08,2.6,.82,1.40],[20.8,-16.6,1.02,3.02,.82,1.40]];
 const ancientGarden=[[-19.4,3.0],[-19.4,5.2],[-19.4,7.6],[-14.6,-1.5],[-12.2,-1.5]],ancientWetland=[[-6.2,15.9],[-3.8,16.8],[-.8,16.8],[3.3,15.0]];
 const extraStreetSites=[...[[5.75,-5.5],[5.2,-7],[7.2,-6.3]].map(p=>oakExpansePoint(...p)),...(OAK_ANCIENT?[...ancientBlocks.map(q=>q.slice(0,2)),...ancientGarden,...ancientWetland]:[])];
 const pathClear=(x,z,r)=>{
   // Ground continuity repair must not silently populate or rearrange the
   // published prop layout merely because the authored shelf became gentler.
   const locked=OAK_STORY.layout.lockedPlacementSites;if(locked&&!locked.some(p=>Math.hypot(x-p[0],z-p[1])<.0001)&&!(LASTBLOCK&&extraStreetSites.some(p=>Math.hypot(x-p[0],z-p[1])<.0001)))return false;
   const q=oakStorySurface(x,z);if(q&&q.d<r+q.r.width*.52+.17)return false;
   if(Math.hypot(x,z+.2)<r+1.82||models.some(([a,b,c])=>Math.hypot(x-a,z-b)<r+c))return false;
   if([...Object.values(OAK_SPOTS),...Object.values(OAK_NARRATIVE_DOCKS),...Object.values(OAK_NARRATIVE_SCENIC),OAK_PERCH].some(([a,b])=>Math.hypot(x-a,z-b)<r+.64))return false;
   if(placed.some(([a,b,c])=>Math.hypot(x-a,z-b)<r+c+.08))return false;
   if(!narrativeSupport)return false;
   const y=narrativeSupport.surface(x,z);if(y==null)return false;
   for(let k=0;k<8;k++){const a=k*Math.PI/4,h=narrativeSupport.surface(x+r*Math.cos(a),z+r*Math.sin(a));if(h==null||Math.abs(h-y)>.26)return false;}
   return true;
 };
 function put(x,z,r,build){[x,z]=oakExpansePoint(x,z);if(!pathClear(x,z,r)){rejected++;return false;}const b=build();b.position.set(x,0,z);group.add(b);placed.push([x,z,r]);return true;}
 const putNative=(x,z,r,fn)=>put(...oakExpanseInverse(x,z),r,fn);
 const hybrid=OAK_STORY.layout.key==='rootwake',isA=OAK_STORY.layout.name[0]==='A',storm=OAK_STORY.layout.key==='storm'||hybrid,updraft=OAK_STORY.layout.key==='updraft';
 const marsh=new Batch('OakStoryMarsh');
 // A restrained cluster of actual cypress silhouettes and reeds; trunk and
 // crown are kept separately by existing Batch materials for camera fade.
 function treeAt(x,z,sc,seed){
  return put(x,z,.26*sc,()=>{const b=new Batch('OakGroveStory'+seed);
  const H=1.35*sc;tapered(b,[[0,.01,0],[.06,H*.38,-.04],[-.05,H*.72,.03],[.10,H,.07]],.115*sc,.035*sc,'wood',7,6);
  for(let i=0;i<3;i++){const a=i*2.399+seed*.09,R=.22*sc;let xx=Math.cos(a)*R,zz=Math.sin(a)*R; b.beam([0,H*.66,0],[xx,H*.85,zz],.033*sc,'wood',true);crownLobe(b,.34*sc,xx,H*.91+(i%2)*.11,zz,seed*10+i,1,.62);}
  for(let i=0;i<3;i++){let a=i*2.094;b.beam([0,.1,0],[.18*sc*Math.cos(a),.02,.18*sc*Math.sin(a)],.05*sc,'darkwood');}
  const high=b.finish([[0,0,.20*sc]]),low=new Batch('OakGroveStoryFar'+seed);low.cyl(.06*sc,.13*sc,H,'wood',0,H*.5,0,5).sphere(.45*sc,'leaf',0,H,0,[1,.66,1],0);return lodGroup(high,low.finish(),10);});
 }
 const treeSites=storm?[[-6.7,5.45,1.10],[-4.4,6.25,.92],[-1.7,6.1,1.04],[-.10,5.4,.8],[5.95,3.05,.75],[-6.2,2.85,1.1],[-5.85,1.2,1.15],[-6.9,-5.25,.92],[-1.25,-8.25,.72]]:updraft?[[-6.45,5.35,1.0],[-4.9,5.9,.92],[-1.3,5.1,1.1],[.75,5.35,.85],[-5.35,2.7,1.12],[-5.0,.45,1.20],[-4.7,-5.1,.87],[-1.2,-9.25,.72]]:isA?[[-5.10,5.10,.95],[-3.0,5.45,.9],[-1.6,5.35,1.15],[.05,5.85,.82],[6.9,1.75,.82],[6.75,-1.15,.75],[-5.75,1.10,1.2],[-5.55,-.60,1.0],[-4.10,-3.55,.85],[-1.20,-6.55,.72]]:[[-5.10,5.10,.95],[-3.0,5.45,.9],[-1.6,5.35,1.15],[.05,5.85,.82],[6.9,-.6,.9],[6.5,-5.2,.82],[-5.75,1.10,1.2],[-6.2,-.5,1.0],[-2.9,-5.7,.8]];
 treeSites.forEach(([x,z,t],i)=>treeAt(x,z,t,200+i));
 if(OAK_RADICAL)(storm?[[-3.3,6.5,.82],[-7.2,-4,.95],[-4.8,-7,1.05],[-1.8,3.5,.91],[6.6,3.5,.86]]:[[-4.8,6.2,.84],[-3.3,-.1,.92],[-1.5,-4,.96],[3.6,2,.82],[5.1,5.3,.95],[5.4,2.9,.84]]).forEach(([x,z,t],i)=>treeAt(x,z,t,420+i));
 // The city is a single cut precinct along the physical Crow slope: low
 // street silhouettes are not floating props or an unrelated project.
 function streetBlock(x,z,w,h,d,yaw,seed){
  const r=Math.hypot(w,d)*.5;return put(x,z,r,()=>{const b=new Batch('OakStoryStreet'+seed);
   if(LASTBLOCK){
    // Physical stepped masonry row. Foundations are sunk into the measured
    // native turf; no apparent open door or roof is walkable.
    const c=['#b3b3a0','#bcc4b2','#c7af91','#a2b3af','#a2aca0'][seed%5],trim='#e1d4b7',glass='#24464b',shadow='#5a6660';
    const H=h*1.11;
    b.box(w*.98,.55,d*.98,'#6b766e',0,-.19,0);
    b.box(w*.9,H,d*.9,c,0,H*.5,0);
    b.box(w*.945,.06,d*.945,trim,0,.11,0);
    b.box(w*.86,.31,.021,'#3b514e',0,.26,d*.456);
    for(const j of [-1,0,1])b.box(.045,.36,.045,trim,j*w*.29,.27,d*.47);
    b.box(w*.95,.08,d*.95,shadow,0,.46,0);
    const floors=Math.max(2,Math.floor((H-.52)/.29));
    for(let k=0;k<floors;k++){
      const Y=.63+(H-.85)*k/Math.max(1,floors-1);
      for(const side of [-1,1])for(const j of [-1,1]){
       b.box(w*.22,.132,.016,glass,j*w*.215,Y,side*(d*.45+.01));
       b.box(w*.26,.026,.025,trim,j*w*.215,Y+.077,side*(d*.45+.012));
       b.box(w*.26,.018,.022,shadow,j*w*.215,Y-.081,side*(d*.45+.013));
      }
      for(const side of [-1,1])b.box(.016,.132,d*.43,glass,side*(w*.45+.01),Y,0);
      if(k%2===0)b.box(w*.95,.035,d*.95,trim,0,Y-.10,0);
    }
    for(const j of [-1,1])b.box(.032,H*.68,.032,trim,j*w*.425,H*.60,d*.455);
    b.box(w*.97,.07,d*.97,trim,0,H-.03,0);
    b.box(w*.78,.095,d*.76,shadow,0,H+.052,0);
    b.box(w*.59,.17,d*.60,c,0,H+.173,-d*.03);
    b.box(w*.65,.045,d*.66,trim,0,H+.28,-d*.03);
    const g=b.finish([[0,0,r]]);g.rotation.y=yaw;return g;
   }
   if(STORMCUT){
    // Three local street masses ascend in height; original same plan and
    // collision radius. Rounded Deco-inspired corner bands tell Miami
    // through material and silhouette, not copied real private buildings.
    const i=seed%3,colors=['#8faea5','#b9a88d','#c3b6a4'],c=colors[i],trim='#e0d2ad',glass='#294b50',shadow='#506c67';
    b.box(w*.995,.20,d*.995,'#536a60',0,-.04,0);
    b.box(w*.91,h,d*.88,c,0,h*.5,0);
    b.box(w*.96,.069,d*.92,shadow,0,.09,0);
    const levels=Math.max(2,Math.floor(h/.32));
    for(let k=0;k<levels;k++){
      const y=.19+(h-.30)*k/Math.max(1,levels-1);
      // windows and lintels on both street-visible walls; slatted setback.
      for(const sign of [-1,1]){
        for(const side of [-1,1]){
          b.box(w*.19,.116,.014,glass,side*w*.22,y,sign*(d*.442+.007));
          b.box(w*.22,.022,.020,trim,side*w*.22,y+.074,sign*(d*.442+.01));
        }
        b.box(.015,.12,d*.29,glass,sign*(w*.456+.008),y,0);
      }
      if(k===0||k===levels-1)b.box(w*.96,.035,d*.93,trim,0,y-.092,0);
    }
    b.box(w*.96,.058,d*.93,trim,0,h-.025,0);
    b.box(w*.84,.055,d*.83,'#657f76',0,h+.008,0);
    b.box(w*.56,.098,d*.48,c,0,h+.077,-d*.12);
    b.box(w*.6,.032,d*.52,trim,0,h+.142,-d*.12);
    // Bright vertical Deco fins and dark ground-floor door: no implied
    // climbable roof or open tunnel; grounded block footprint remains exact.
    for(let j=-1;j<=1;j++)b.box(.026,h*.62,.026,trim,j*w*.085,h*.60,d*.447);
    b.box(w*.27,.30,.026,glass,0,.19,d*.455);
    for(let j=-1;j<=1;j++)b.box(.012,.25,.029,'#718578',j*.044,.18,d*.46);
    const g=b.finish([[0,0,r]]);g.rotation.y=yaw;return g;
   }
   b.box(w+.04,.18,d+.04,'#526960',0,-.04,0);
   b.box(w,h,d,seed%2?'#9c8064':'#8d998e',0,h*.5,0);
   b.box(w+.11,.075,d+.10,'slate',0,h+.035,0);
   b.box(w*.32,h*.46,.06,'#263e3d',0,h*.26,d*.5+.025);
   for(let j=0;j<2;j++){const X=(j?1:-1)*w*.26;b.box(w*.17,h*.18,.045,'#c2aa78',X,h*.68,d*.5+.025);}
   b.box(w+.02,.052,d+.02,'#687973',0,h*.49,0);
   const g=b.finish([[0,0,r]]);g.rotation.y=yaw;return g;});
 }
 const urb=storm?[[3.8,-4.45,.70,1.15,.62,1.2],[4.25,-5.65,.68,1.50,.65,1.2],[3.15,-6.75,.65,1.70,.63,.4],[2.20,-7.55,.56,1.25,.62,.4],[6.35,-4.55,.64,.84,.54,2.6]]:updraft?[[3.8,-4.75,.55,1.25,.58,1.3],[3.4,-6.2,.56,1.55,.55,1.3],[2.6,-7.55,.55,1.40,.54,.2],[1.7,-9.20,.55,.95,.56,.2],[5.60,-4.4,.56,.82,.54,-.7]]:isA?[[2.4,-6.35,.49,1.42,.50,1.56],[3.0,-5.45,.49,1.02,.48,1.56],[3.9,-4.85,.50,.82,.49,2.6],[-.3,-3.05,.50,.75,.49,.4],[-1.2,-3.65,.49,.98,.50,.4]]:[[3.5,-.90,.5,.85,.48,1.8],[4.4,-1.50,.5,1.12,.49,1.2],[5.3,-.3,.52,1.40,.48,-.7],[5.9,-1.2,.49,.95,.50,-.8],[7.7,-.60,.43,1.18,.43,.5]];
 if(!OAK_ANCIENT)urb.forEach((q,i)=>streetBlock(...q,80+i));
 // Surveyed replacement masses: city foundations stand on native shelves,
 // not on a billboard or sky prop. Contrasting height persists in silhouette.
 if(OAK_RADICAL&&!OAK_ANCIENT)(storm?[[.9,-4,.64,.95,.58,.3],[.9,-2.8,.60,1.2,.57,.2],[3.3,-6.4,.61,1.48,.58,1.2],[1.5,-7.9,.60,1.8,.56,.45]]:[[4.2,-4.9,.61,.90,.59,.5],[3.9,-5.5,.61,1.36,.55,.5],[1.2,-2.5,.60,.85,.56,.4],[1.2,-3.4,.57,1.15,.56,.4],[.3,-5.2,.55,1.7,.56,.15]]).forEach((q,i)=>streetBlock(...q,120+i));
 if(LASTBLOCK&&!OAK_ANCIENT) [[5.75,-5.5,.88,1.13,.64,-.84],[5.2,-7,.84,1.35,.72,-.84],[7.2,-6.3,.86,.95,.65,-.84]].forEach((q,i)=>streetBlock(...q,180+i));
 if(OAK_ANCIENT){
  // Last Block's actual street wall is grouped into three deliberate rows,
  // not little towers sprinkled across the expanded island. Each module is
  // a different Art Deco-inspired facade, with one merged opaque batch.
  for(const [i,[x,z,w,h,d,yaw]] of ancientBlocks.entries()){
   const r=Math.hypot(w,d)*.5;putNative(x,z,r,()=>{const b=new Batch('OakStoryStreetAncient'+i),pal=['#c9bda1','#b8c2b8','#c5a999','#adbfb7','#d0c2a6'],C=pal[i%5],trim='#e6d5b2',sill='#6c7975',glass='#284c55',H=h*.94;
    b.box(w*.985,.62,d*.985,'#70786f',0,-.26,0);b.box(w*.91,H,d*.92,C,0,H*.5,0);b.box(w*.98,.10,d*.98,trim,0,.44,0);
    // Ground floor storefront/entrance shadow, solid wall under the glazing.
    b.box(w*.84,.39,.035,glass,0,.23,d*.468);for(let j=-1;j<=1;j++){b.box(.055,.45,.043,trim,j*w*.30,.23,d*.482);b.box(.028,.32,.045,sill,j*w*.2,.24,d*.48);}b.box(w*.95,.07,.06,'#7d8b82',0,.45,d*.47);
    const n=Math.max(3,Math.round((H-.65)/.33));for(let j=0;j<n;j++){const Y=.65+(H-.85)*j/Math.max(1,n-1);for(const side of [-1,1])for(const k of [-1,0,1]){b.box(w*.19,.15,.022,glass,k*w*.27,Y,side*(d*.463+.006));b.box(w*.22,.025,.026,trim,k*w*.27,Y+.10,side*(d*.468+.008));}for(const side of [-1,1]){b.box(.018,.15,d*.46,glass,side*(w*.458+.006),Y,0);b.box(.022,.025,d*.53,trim,side*(w*.461+.008),Y+.10,0);}if(j%3===1)b.box(w*.96,.045,d*.96,trim,0,Y-.10,0);}
    for(const side of [-1,1])for(const k of [-1,1])b.box(.045,H*.82,.035,trim,side*w*.425,H*.57,k*d*.467);
    b.box(w*.98,.09,d*.98,trim,0,H-.025,0);b.box(w*.80,.14,d*.81,sill,0,H+.08,0);b.box(w*.62,.21,d*.65,C,0,H+.24,0);b.box(w*.67,.055,d*.70,trim,0,H+.37,0);
    if(i%3===0){b.box(w*.36,.28,d*.46,C,0,H+.50,-d*.03);b.box(w*.42,.07,d*.52,sill,0,H+.67,-d*.03);}else if(i%3===1){b.box(w*.25,.18,d*.27,'#627d77',w*.13,H+.23,-d*.18);b.box(w*.08,.22,d*.08,trim,-w*.17,H+.25,-d*.1);}
    const G=b.finish([[0,0,r]]);G.rotation.y=yaw;return G;});
  }
  // Owl Park's garden is a calm, coherent outer promenade: substantial
  // cypress shade rooms and stone planting beds outside the clear walk lane.
  for(const [i,[x,z]] of ancientGarden.entries())putNative(x,z,.93,()=>{const b=new Batch('AncientGardenRoom'+i),cs=[];
   if(i<3){b.box(1.40,.26,1.00,'#a2a598',0,.10,0);b.box(1.26,.08,.91,'#516e4e',0,.27,0);for(const k of [-1,1]){const t=k*.34;elderGrove(b,t,.03,.76,810+i*11+k);cs.push([t,.03,.25]);}for(let j=0;j<6;j++){const a=j*6.28/6;fern(b,Math.cos(a)*.58,Math.sin(a)*.41,.40,823+i*31+j);}cs.push([0,0,.89]);}
   else {const w=1.49;b.box(w,.17,.61,'#a2a598',0,.07,0);b.box(w*.90,.07,.50,'#697f59',0,.18,0);for(const k of [-1,0,1])fern(b,k*.41,0,.48,910+i*11+k);cs.push([-.47,0,.36],[0,0,.36],[.47,0,.36]);}
   return b.finish(cs);});
  // Marsh threshold: native clumps of emergent reeds and bald-cypress
  // roots follow the south edge, never a fence across the broad public lane.
  for(const [i,[x,z]] of ancientWetland.entries())putNative(x,z,.8,()=>{const b=new Batch('AncientMarshPocket'+i);const a=i*1.2;for(let j=0;j<9;j++){const t=j*2.399+a,rr=.18+.48*(j/9),xx=Math.cos(t)*rr,zz=Math.sin(t)*rr;fern(b,xx,zz,.37+(j%3)*.08,621+i*21+j);if(j%3===0)tapered(b,[[xx,.01,zz],[xx+.02,.22,zz],[xx+.04,.46,zz]],.047,.014,'#888459',6,5);}return b.finish([]);});
 }
 // A low, camera-safe overlook boundary follows the skyline edge, rather
 // than adding a third project station. Its top is physically grounded.
 function wallAt(x,z,yaw,len){
  const r=len*.5+.06;return put(x,z,r,()=>{const b=new Batch('OakStoryParapet');b.box(len,.38,.17,'#6f8278',0,.16,0).box(len+.04,.07,.22,'#aea991',0,.375,0);
   for(let j=0;j<3;j++){const xx=(j-1)*len/3;b.box(.06,.11,.18,'#516960',xx,.15,.008);}
   const g=b.finish([[-len*.28,0,.14],[len*.28,0,.14]]);g.rotation.y=yaw;return g;});
 }
 (storm?[[-2.0,-8.45,.06,.62],[-.95,-8.62,.08,.62],[.05,-8.6,.20,.62]]:updraft?[[-1.2,-9.72,.12,.56],[-.35,-9.95,.08,.54],[.45,-10.03,.12,.56]]:isA?[[-.4,-6.80,.06,.46],[.50,-6.80,.04,.46],[1.40,-6.20,-.24,.46]]:[[7.7,.60,1.2,.45],[7.7,1.10,1.3,.41]]).forEach(q=>wallAt(...q));
 // A bench and a few native stone boundary masses near sanctuary offer a
 // deliberate return pause with a clear project face, not a third attraction.
 const home=OAK_NARRATIVE_PADS.find(s=>s.id==='owl-park');
 for(const [dx,dz,sc] of ((storm||updraft)?[[-1.75,1.0,.8],[-1.6,-.1,.68],[-.5,-1.8,.75],[-.8,1.7,.7]]:isA?[[-1.95,1.4,.8],[-1.95,-.7,.72],[-.9,-1.6,.8],[-.55,2,.7]]:[[-1.6,1.8,.8],[-1.75,.3,.72],[-.95,1.8,.8],[1.15,2.7,.7]])){
  const q=oakExpanseInverse(...home.model),x=q[0]+dx,z=q[1]+dz;put(x,z,.28,()=>{const b=new Batch('OakStorySanctuaryRock');b.sphere(.24*sc,'stone',0,.10,0,[1.15,.64,.8],1);fern(b,.1,.11,.68,91+dx*10);return b.finish([[0,0,.23]]);});
 }
 let poolSite=storm?[-.9,6.1]:updraft?[.15,5.35]:isA?[1.1,5.3]:[1.4,5.6];poolSite=oakExpansePoint(...poolSite);if(pathClear(...poolSite,.74)){const g=pond();g.position.set(poolSite[0],0,poolSite[1]);g.scale.setScalar(.75);group.add(g);placed.push([...poolSite,.74]);}
 // Explicit label at each story threshold, independent of actual project
 // links. Plaques are double-sided and authored from surveyed safe margins.
 function marker(x,z,yaw,title,sub){put(x,z,.14,()=>{const b=new Batch('OakStoryWayfinding');timbPost(b,0,0,.63);b.box(.75,.25,.035,'wood',0,.76,0,0,yaw);const G=b.finish([[0,0,.09]]);plaque(G,title,sub,.04*Math.sin(yaw),.76,.04*Math.cos(yaw),.72,.23,yaw,true);return G;});}
 (storm?[[-2.8,4.15,0,'EVERGLADES','STORM THRESHOLD'],[2.1,1.65,-.7,'MIAMI','THE UNDERPASS'],[1.25,-3.4,1.5,'CITY STREETS','FIND THE SKY'],[-1.25,-8.2,0,'SKYLINE','FLIGHT HOME'],[-3.1,2.75,0,'OWL PARK','THE SANCTUARY']]:updraft?[[-3.1,3.85,0,'EVERGLADES','STORM THRESHOLD'],[1.85,.6,-.7,'MIAMI','THE UNDERPASS'],[1.30,-4.55,1.5,'CITY STREETS','FIND THE SKY'],[-.6,-9.7,0,'SKYLINE','FLIGHT HOME'],[-2.8,3.25,0,'OWL PARK','THE SANCTUARY']]:isA?[[-2.9,2.8,.1,'EVERGLADES','STORM THRESHOLD'],[1.7,1.1,-.7,'MIAMI','THE UNDERPASS'],[1.0,-3.3,1.5,'CITY STREETS','FIND THE SKY'],[-.8,-6.5,0,'SKYLINE','FLIGHT HOME'],[-3.1,1.45,0,'OWL PARK','THE SANCTUARY']]:[[-3.45,4.8,.1,'EVERGLADES','STORM THRESHOLD'],[1.7,-2.2,0,'MIAMI','THE UNDERPASS'],[5.2,.9,0,'SKYLINE','FLIGHT HOME'],[-3.5,.5,0,'OWL PARK','THE SANCTUARY']]).forEach(q=>marker(...q));
 group.add(treeArchive());
 if(OAK_EXPANSE){const b=new Batch('AncientOakGroundRoots'),cs=[];for(const [a,L] of [[.10,5.6],[.74,4.7],[2.50,4.4],[3.08,5.2],[3.85,5.7],[4.55,4.8],[5.20,5.6],[5.85,4.9]]){const ux=Math.cos(a),uz=Math.sin(a),pts=[[ux*.7,2.3,-.2+uz*.7],[ux*1.4,1.35,-.2+uz*1.4],[ux*2.4,.62,-.2+uz*2.4],[ux*3.6,.28,-.2+uz*3.6],[ux*L,-.09,-.2+uz*L]];const clear=pts.slice(1).every(([x,y,z])=>{const q=oakStorySurface(x,z);return !q||q.d>q.r.width*.5+.65;});if(!clear)continue;tapered(b,pts,.66,.075,'#73563f',18,11);for(const [r,rr] of [[1.4,.54],[2,.48],[2.65,.38],[3.3,.27],[3.9,.17]]){if(r>L-.4)continue;cs.push([ux*r,-.2+uz*r,rr]);}}const g=b.finish(cs);g.traverse(o=>{if(o.isMesh)o.userData.terrainCameraSolid=true;});group.add(g);}

 if(OAK_RADICAL){const b=new Batch('OakArchiveDetailRootRibs'),cols=[];
  for(const [i,a] of [-2.71,-1.57,-.45].entries()){
   const vx=Math.cos(a),vz=Math.sin(a);const tip=[vx*2.25,-.2+vz*2.25],q=oakStorySurface(...tip);
   if(q&&q.d<q.r.width*.50+.33)continue;
   tapered(b,[[vx*.90,.24,-.2+vz*.90],[vx*1.28,.13,-.2+vz*1.28],[vx*1.89,.055,-.2+vz*1.89],[tip[0],.025,tip[1]]],.115,.025,'darkwood',8,7);
   for(const r of [1.55,2.02]){const x=vx*r,z=-.2+vz*r,pr=oakStorySurface(x,z);if(pr&&pr.d>pr.r.width*.5+.18)cols.push([x,z,.105]);}
  }
  const ribs=b.finish(cols);if(ribs.children.length)group.add(ribs);
 }

 if(hybrid){
   // A true root grows out of the trunk and divides into buried feet. The
   // arch is raised over a supported native lane; the camera may fade only
   // its overhead mesh when it obscures the owl (not the solid footings).
   const b=new Batch('RootwakeWalkThroughRoot'),feet=new Batch('RootwakeRootFootings'),x=-.10,pts=[[x-.27,.44,-1.05],[x-.20,.63,-1.42],[x-.15,.84,-1.84],[x-.10,1.35,-2.20],[x+.05,1.77,-2.70],[x+.17,1.94,-3.12],[x+.32,1.79,-3.50],[x+.48,1.30,-3.91],[x+.54,.70,-4.35],[x+.64,.18,-4.72],[x+.81,.02,-5.00]];
   tapered(b,pts,.36,.105,'#79513b',25,13);
   for(let j=0;j<4;j++){const a=j*Math.PI*.50+.12,r=.05+j*.018;const ribs=pts.map((p,i)=>[p[0]+Math.cos(a+i*.08)*r,p[1]+Math.sin(a+i*.08)*r,p[2]+Math.sin(i*.8+j)*.035]);tapered(b,ribs,.065-j*.008,.012,'#9c7652',24,6);}
   tapered(feet,[[x-.44,.27,-1.04],[x-.86,.15,-1.55],[x-1.08,.08,-1.86],[x-1.38,.02,-2.10]],.23,.026,'#6c4b35',11,8);
   tapered(feet,[[x+.58,.18,-4.65],[x+.90,.13,-4.85],[x+1.16,.08,-5.10],[x+1.35,.02,-5.20]],.15,.015,'#79513b',11,8);
   for(const [a,c] of [[x-.17,-1.74],[x+.64,-4.72]]){feet.sphere(.22,'#685642',a,.07,c,[1.2,.65,1.45],1);fern(feet,a+.17,c+.09,.60,581+Math.round(c*10));}
   const roots=feet.finish([[x-.17,-1.74,.24],[x+.64,-4.72,.22]]);roots.traverse(o=>{if(o.isMesh)o.userData.terrainCameraSolid=true;});group.add(roots);
   const arch=b.finish();if(OAK_EXPANSE){for(const part of [roots,arch]){part.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){const [x,z]=oakExpansePoint(p.getX(i),p.getZ(i));p.setX(i,x);p.setZ(i,z);}p.needsUpdate=true;o.geometry.computeVertexNormals();o.geometry.computeBoundingSphere();});part.userData.colliders=(part.userData.colliders||[]).map(([x,z,r])=>[...oakExpansePoint(x,z),r*2.15]);}}arch.traverse(o=>{if(o.isMesh){o.userData.terrainCameraSolid=true;o.userData.rootWakePassage=true;o.userData.coastCanopy=true;}});group.add(arch);
 }
 if(OAK_RADICAL){
  const near=storm?[[.3,3.2,0,'EVERGLADES','STORM THRESHOLD'],[4.2,-1.3,-.6,'MIAMI','THE UNDERPASS'],[-.6,-6.1,0,'SKYLINE','FLIGHT HOME']]:[[1.5,1.4,0,'EVERGLADES','STORM THRESHOLD'],[1.5,-3.7,-.5,'MIAMI','THE UNDERPASS'],[-.6,-7.6,0,'SKYLINE','FLIGHT HOME']];near.forEach(q=>marker(...q));
 }
 const cs=[];for(const child of group.children){for(const [x,z,R] of child.userData.colliders||[]){const a=child.rotation.y,c=Math.cos(a),s=Math.sin(a);cs.push([child.position.x+(x*c+z*s)*child.scale.x,child.position.z+(-x*s+z*c)*child.scale.z,R*child.scale.x]);}}
 group.userData.colliders=cs;group.userData.storyPlaced=placed;group.userData.storyRejected=rejected;
 conformOakNarrative(group);return group;
}
export function buildOakSlice(angle){if(OAK_STORY&&Array.isArray(angle)&&narrativeSupport)return buildOakStorySlice(angle);const group=new THREE.Group();group.name='OakVerticalSlice';
 // Paths are opaque authored surfaces, not high-overdraw alpha ribbons; one batch.
 const lines=oakPaths(angle),nAir=Array.isArray(angle)?4:1,geos=lines.map((l,i)=>trailRibbon(l,false,Array.isArray(angle)?[...OAK_NARRATIVE_PATHS.slice(4),...OAK_NARRATIVE_PATHS.slice(0,4)][i].width:i<nAir?.92:(OAK_TRAILS[i-nAir]?.width??.64),i));const pgeo=mergeGeometries(geos);geos.forEach(g=>g.dispose());const path=new THREE.Mesh(pgeo,new THREE.MeshStandardMaterial({map:forestSurface(true),vertexColors:true,roughness:.98}));path.name='OakPromenade';path.userData.noCollide=true;path.userData.ground=true;const paving=cobbles(angle),archive=treeArchive();group.add(path,pond(),signsNearArrival(),archive,ravineCrossing());
 const sets=[owlPark(),crowGame(),patchBoard()];sets.forEach((high,i)=>{const s=STATIONS[i],g=lodGroup(high,lowStation(i),14);g.position.set(s.pos[0],0,s.pos[1]);g.rotation.y=s.face;g.scale.setScalar(s.scale);group.add(g);});if(!Array.isArray(angle))group.add(entrance(angle));
 // Authored landscape pockets at the periphery. Explicit groups and collision
 // proxies let the camera cull each pocket; no collision along the trails.
 const pockets=[[-7.0,.45,1.06],[-1.72,6.20,.86],[.63,6.69,1.10],[4.82,5.43,.87],[7.20,-2.80,.82],[6.42,-1.64,.81],[4.56,-5.87,1.0],[-.88,-6.67,.98],[-3.3,-5.65,.93]];
 for(const [i,[x,z,s]] of pockets.entries()){if(i===4)continue;const b=new Batch('OakGrove'+i);elderGrove(b,0,0,s,164+i*33);for(let k=0;k<4;k++){const a=k*1.55+i,rr=.46+.22*b.r();fern(b,Math.cos(a)*rr,Math.sin(a)*rr,.65+b.r()*.42,i*100+k+99);}const high=b.finish([[0,0,.25*s]]),low=new Batch('OakGroveLow'+i);elderGrove(low,0,0,s,164+i*33,true);const g=lodGroup(high,low.finish(),9.4);g.position.set(x,0,z);group.add(g);}
 // Woodland precincts around each project: handcrafted environmental shelter
 // and unique stone silhouette, with an open project interaction footprint.
 const shifted=(g,dx,dz)=>{if(Array.isArray(angle)){g.traverse(o=>{if(o.isMesh)o.geometry.translate(dx,0,dz);});g.userData.colliders=(g.userData.colliders||[]).map(([x,z,r])=>[x+dx,z+dz,r]);}return g;};
 group.add(shifted(gardenRuins(),.75,1.27),shifted(crowGorge(),-.73,1.43),shifted(watchCliffs(),.62,-1.25),elderHedges());
 // Storytelling detail: benches and mileposts with restrained lantern pools.
 const furnishings=new Batch('OakTrailFurniture'),benches=[[-3.03,5.33,3.04],[.45,-4.25,.95],[1.00,4.65,-2.89]],mileposts=[[-5.54,2.80],[-5.12,-1.42],[-3.72,-3.55],[1.75,-4.78],[2.73,-1.22],[4.97,2.11],[2.45,3.69],[-1.22,4.26],[.71,1.84]];
 // A bench's supports and back must rotate with the seat. The old code
 // rotated only the long boards, leaving legs/back offset in world X/Z.
 // Face the three nearby walking trails, and pull the two remote seats
 // inward to useful sheltered pockets. Existing colliders follow them.
 for(const [x,z,ry] of benches){const at=(u,v)=>[x+u*Math.cos(ry)+v*Math.sin(ry),z-u*Math.sin(ry)+v*Math.cos(ry)];for(const side of [-1,1]){const q=at(side*.23,0);furnishings.box(.07,.25,.09,'slate',q[0],.125,q[1],0,ry);}furnishings.box(.60,.055,.22,'lightwood',x,.27,z,0,ry);const back=at(0,-.10);furnishings.box(.58,.20,.05,'wood',back[0],.39,back[1],0,ry);}
 for(const [x,z] of mileposts){furnishings.cyl(.035,.055,.72,'darkwood',x,.37,z,8);furnishings.box(.13,.06,.13,'gold',x,.07,z);lantern(furnishings,x,.82,z,.75);}
 const fg=furnishings.finish([...benches.flatMap(([x,z,a])=>[-.23,-.077,.077,.23].map(u=>[x+Math.cos(a)*u,z-Math.sin(a)*u,.145])),...mileposts.map(([x,z])=>[x,z,.092])]);group.add(fg);
 const markers=new Batch('OakStoneEdging');const r=rng(442);for(const [k,t] of OAK_TRAILS.entries())for(let i=0;i<t.points.length-1;i++){const a=t.points[i],b=t.points[i+1],d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.floor(d/(k===0?.40:.64)),ux=(b[0]-a[0])/d,uz=(b[1]-a[1])/d;for(let j=0;j<n;j++){if((i+j)%3===1)continue;const f=(j+.5)/n,side=(i+j)%2?1:-1,w=t.width*.5+.07,x=a[0]+(b[0]-a[0])*f-uz*w*side,z=a[1]+(b[1]-a[1])*f+ux*w*side;markers.sphere(.07+r()*.06,j%2?'stone':'slate',x,.039,z,[1.05,.38,.75],0);}}const mg=markers.finish(),archMesh=archive.children[0],merged=mergeGeometries([mg.children[0].geometry,paving.children[0].geometry,archMesh.geometry]);archive.remove(archMesh);archMesh.geometry.dispose();const stoneMesh=new THREE.Mesh(merged,solidMat);stoneMesh.name='OakTrailStones';stoneMesh.userData.noCollide=true;group.add(stoneMesh);mg.children[0].geometry.dispose();paving.children[0].geometry.dispose();
 // Sunbreak: two very soft, static warm rays pierce the new crown.
 const shafts=[];for(const [x,y,z,w,h,rot] of [[-1.1,2.7,2.05,1.25,5.4,.73],[1.5,2.95,-.50,.82,5.8,1.04]]){const g=new THREE.PlaneGeometry(w,h);g.rotateY(rot);g.rotateZ(-.38);g.rotateX(.24);g.translate(x,y,z);shafts.push(g);}const sh=new THREE.Mesh(mergeGeometries(shafts),new THREE.ShaderMaterial({side:THREE.DoubleSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'varying vec2 V;void main(){V=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'varying vec2 V;void main(){float x=pow(sin(V.x*3.14159),3.0)*smoothstep(0.0,.25,V.y)*(1.0-smoothstep(.74,1.0,V.y));gl_FragColor=vec4(.64,.36,.13,x*.095);}' }));shafts.forEach(g=>g.dispose());sh.name='OakMapDetailSunbreak';sh.userData.noCollide=true;sh.raycast=()=>{};group.add(sh);
 // Child collider lists are harvested explicitly by the caller: avoid one giant
 // enclosing collider over all the disconnected structures.
 const colliders=[]; for(const child of group.children){for(const [x,z,R] of child.userData.colliders||[]){const a=child.rotation.y,cs=Math.cos(a),sn=Math.sin(a);colliders.push([child.position.x + (x*cs+z*sn)*child.scale.x,child.position.z+(-x*sn+z*cs)*child.scale.z,R*child.scale.x]);}}group.userData.colliders=colliders;
 if(Array.isArray(angle)&&narrativeSupport)conformOakNarrative(group);
 return group;}

// Visibility-graph path routing. It is robust to the three stations, bridge
// approach, and the existing hollow room: the caller adds door egress first.
export function oakRouteNodes(start,end,colliders,inside){
 const nodes=[start,end,...OAK_LOOP,...Object.values(OAK_SPOTS),OAK_PERCH,[0,1.75],[0,2.20],[0,2.45],[-.7,4.2],[-5.68,3.55]];
 const valid=(a,b)=>{const len=Math.hypot(a[0]-b[0],a[1]-b[1]),n=Math.max(1,Math.ceil(len/.06));for(let i=1;i<=n;i++){const f=i/n,x=a[0]*(1-f)+b[0]*f,z=a[1]*(1-f)+b[1]*f;if(!inside(x,z)||colliders.some(([cx,cz,r])=>Math.hypot(x-cx,z-cz)<r+.13))return false;}return true;};
 const ds=nodes.map(()=>Infinity),prev=nodes.map(()=>-1),seen=new Set();ds[0]=0;
 for(let k=0;k<nodes.length;k++){let j=-1;for(let i=0;i<nodes.length;i++)if(!seen.has(i)&&(j<0||ds[i]<ds[j]))j=i;if(j<0||!Number.isFinite(ds[j])||j===1)break;seen.add(j);for(let i=1;i<nodes.length;i++){if(seen.has(i)||i===j||!valid(nodes[j],nodes[i]))continue;let d=ds[j]+Math.hypot(nodes[j][0]-nodes[i][0],nodes[j][1]-nodes[i][1]);if(d<ds[i]){ds[i]=d;prev[i]=j;}}}
 if(!Number.isFinite(ds[1]))return [];const out=[];for(let i=prev[1];i>0;i=prev[i])out.unshift(nodes[i]);return out;
}
