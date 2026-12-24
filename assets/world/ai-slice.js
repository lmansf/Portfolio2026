// AI & agents — Atlas of Ideas. Four authored precincts around the existing
// animated Signal Loom; the original live screens, relay, toy, and content
// remain intact. The silhouette batch is always visible; finer craft is
// suppressed off-island by the shared AiSliceDetail layer.
import { THREE } from './kit.js';
import { paintLit } from './models.js';
import { mergeGeometries } from './vendor/jsm/BufferGeometryUtils.js';

const radius = 7.1;
const wrap = a => Math.atan2(Math.sin(a),Math.cos(a));
const shape = a => 1+.09*Math.cos(2*(a-.33))+.075*Math.cos(3*(a+.12))
  -.12*Math.exp(-((wrap(a-1.44)/.36)**2))+.075*Math.exp(-((wrap(a+.78)/.45)**2));
const perch = [-.1,3.7];
const stations = [
 {id:'software-factory', pos:[-4.35,-3.15], ring:[-3.20,-2.28], title:'SOFTWARE FACTORY', sub:'01 · ORCHESTRATION', angle:-2.51},
 {id:'learning-labs', pos:[3.05,-4.32], ring:[2.13,-3.02], title:'LEARNING LABS', sub:'02 · SKILLS ARCHIVE', angle:-.94},
 {id:'quack-query', pos:[-4.18,3.31], ring:[-2.95,2.37], title:'QUACK QUERY', sub:'03 · THE QUERY MILL', angle:2.46},
 {id:'lighthouse', pos:[4.40,2.40], ring:[3.0,1.62], title:'LIGHTHOUSE', sub:'04 · LOCAL KNOWLEDGE', angle:.51},
];
const spots = Object.fromEntries(stations.map(s=>[s.id,s.ring]));
const loop=[[-.25,-3.3],[2.13,-3.02],[3.12,-1.8],[3.45,-.2],[3.0,1.62],[1.72,3.1],[-.1,3.7],[-1.68,3.2],[-2.95,2.37],[-3.48,.50],[-3.42,-.87],[-3.20,-2.28],[-1.78,-3.14]];
const gates=[[-.25,-3.3],[3.45,-.2],[-.1,3.7],[-3.48,.50]];
const entry = a => [Math.cos(a)*radius*shape(a)*.93,Math.sin(a)*radius*shape(a)*.93];
function entryPath(a){
 const p=entry(a),r=radius*shape(a),via0=[Math.cos(a)*r*.84-Math.sin(a)*.68,Math.sin(a)*r*.84+Math.cos(a)*.68],gatesSorted=gates.slice().sort((s,t)=>Math.abs(wrap(Math.atan2(s[1],s[0])-a))-Math.abs(wrap(Math.atan2(t[1],t[0])-a)));
 // The Data bridge enters NW. First follow the deck inward to .895 (the
 // physical ground starts at .90), then turn west of the stream receiver.
 // A second lane curves around the planters to the rim walk.
 if(Math.abs(wrap(a+2.02))<.35){
   const u=[Math.cos(a),Math.sin(a)],v=[-u[1],u[0]];
   return [p,u.map(x=>x*r*.895),u.map((x,i)=>x*r*.87-v[i]*.50),[-1.78,-3.14]];
 }
 // Pick a radial lane that clears the four observatories. If a bridge arrives
 // behind a precinct, bend just inside the rim around its building.
 const clear=(u,v)=>stations.every(s=>{
  const [x,z]=s.pos, dx=v[0]-u[0],dz=v[1]-u[1],q=Math.max(0,Math.min(1,((x-u[0])*dx+(z-u[1])*dz)/(dx*dx+dz*dz||1)));
  return Math.hypot(x-u[0]-dx*q,z-u[1]-dz*q)>1.40;
 });
 for(const q of gatesSorted) if(clear(via0,q))return [p,via0,q];
 const q=gatesSorted[0],b=Math.atan2(q[1],q[0]);let turn=wrap(b-a);
 const mid=a+turn*.62, rr=.91*radius*shape(mid), via=[Math.cos(mid)*rr,Math.sin(mid)*rr];
 return [p,via0,via,q];
}
const paths = angles => [loop.concat([loop[0]]),[[0,2.3],[-.1,3.7]],[[0,-2.12],[-.25,-3.3]],[[2.15,.62],[3.45,-.2]],[[-2.22,.58],[-3.48,.50]],...angles.map(entryPath)];
function clearings(angles){
 const out=[[0,0,2.38],...stations.map(s=>[...s.pos,1.40]),[...perch,.7]];
 for(const line of paths(angles))for(let i=1;i<line.length;i++){
   const [u,v]=[line[i-1],line[i]],n=Math.ceil(Math.hypot(v[0]-u[0],v[1]-u[1])/.22);
   for(let j=0;j<=n;j++)out.push([u[0]+(v[0]-u[0])*j/n,u[1]+(v[1]-u[1])*j/n,.65]);
 }
 return out;
}
const P={ink:'#202c38', slate:'#485862', stone:'#74858a', limestone:'#c5c5aa', ivory:'#d8d3b5', bronze:'#a17d53', brass:'#d6b477', cyan:'#75b6b9', aqua:'#a4e3dd', glass:'#487986', teal:'#294f56', maroon:'#925c56', lavender:'#9c8ba8', terracotta:'#946955', ash:'#52656b', gold:'#d2a35d', warm:'#f4d3a0', reed:'#7d937c'};
const hex=c=>P[c]||c;
let grainMap;
function surfaceTexture(){
 if(grainMap)return grainMap;
 const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d');let seed=1938;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 q.fillStyle='#d9d7d0';q.fillRect(0,0,128,128);
 for(let i=0;i<270;i++){const x=rand()*128,y=rand()*128,r=2+rand()*9,sh=i%2?'rgba(103,117,119,.095)':'rgba(255,248,224,.11)';
  for(const dx of [-128,0,128])for(const dz of [-128,0,128]){const X=x+dx,Y=y+dz;if(X+r<0||X-r>128||Y+r<0||Y-r>128)continue;const g=q.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,sh);g.addColorStop(1,'rgba(100,110,112,0)');q.fillStyle=g;q.fillRect(X-r,Y-r,r*2,r*2);}}
 for(let i=0;i<2400;i++){let x=rand()*128,y=rand()*128;q.fillStyle=i%3?'rgba(92,105,101,.14)':'rgba(255,250,232,.22)';q.fillRect(x,y,.5+rand()*1.3,.5+rand()*.9);}
 for(let i=0;i<35;i++){const x=rand()*128,y=rand()*128;q.strokeStyle=i%2?'rgba(98,108,111,.19)':'rgba(252,247,222,.28)';q.lineWidth=.45;q.beginPath();q.moveTo(x,y);q.lineTo(x+4+rand()*18,y+(rand()-.5)*2);q.stroke();}
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.anisotropy=4;return grainMap=tex;
}
const opaque=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.10,roughness:.80,emissive:'#263943',emissiveIntensity:.12});paintLit(opaque,.33);
function setupSurface(){if(!opaque.map){opaque.map=surfaceTexture();opaque.bumpMap=grainMap;opaque.bumpScale=.017;opaque.needsUpdate=true;}}

const emission=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});
const paving=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:.02});paintLit(paving,.25);
class Batch{
 constructor(name){this.group=new THREE.Group();this.group.name=name;this.solid=[];this.detail=[];this.light=[];}
 geom(src,c,x=0,y=0,z=0,rot=[0,0,0],scale=[1,1,1],kind='solid'){
   const geo=src.index?src.toNonIndexed():src;if(geo!==src)src.dispose();geo.scale(...scale);geo.rotateX(rot[0]);geo.rotateY(rot[1]);geo.rotateZ(rot[2]);geo.translate(x,y,z);
   for(const k of Object.keys(geo.attributes))if(!['position','normal','uv'].includes(k))geo.deleteAttribute(k);if(!geo.attributes.normal)geo.computeVertexNormals();
   const p=geo.attributes.position,n=geo.attributes.normal,col=new Float32Array(p.count*3),base=new THREE.Color(hex(c)),v=new THREE.Color();
   for(let i=0;i<p.count;i++){
     const ny=n.getY(i),grain=1+.045*Math.sin(p.getX(i)*15+p.getY(i)*7+p.getZ(i)*11);
     const f=kind==='light'?1:(.88+Math.max(ny,0)*.18-Math.max(-ny,0)*.12)*grain;v.copy(base).multiplyScalar(f).toArray(col,i*3);
   }
   const uv=new Float32Array(p.count*2);
   for(let i=0;i<p.count;i++){const nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i)),nz=Math.abs(n.getZ(i));const ax=ny>nx&&ny>nz?p.getX(i):nx>nz?p.getZ(i):p.getX(i),ay=ny>nx&&ny>nz?p.getZ(i):p.getY(i);uv[i*2]=ax*2.25;uv[i*2+1]=ay*2.25;}
   geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));
   geo.setAttribute('color',new THREE.BufferAttribute(col,3));this[kind].push(geo);return this;
 }
 b(w,h,d,c,x,y,z,kind='solid',rot=[0,0,0]){return this.geom(new THREE.BoxGeometry(w,h,d),c,x,y,z,rot,[1,1,1],kind)}
 cy(rt,rb,h,c,x,y,z,n=10,kind='solid',rot=[0,0,0]){return this.geom(new THREE.CylinderGeometry(rt,rb,h,n),c,x,y,z,rot,[1,1,1],kind)}
 ico(r,c,x,y,z,sc=[1,1,1],kind='solid',n=1,rot=[0,0,0]){return this.geom(new THREE.IcosahedronGeometry(r,n),c,x,y,z,rot,sc,kind)}
 sp(r,c,x,y,z,sc=[1,1,1],kind='solid',n=10,rot=[0,0,0]){return this.geom(new THREE.SphereGeometry(r,n,7),c,x,y,z,rot,sc,kind)}
 tor(r,t,c,x,y,z,rot=[0,0,0],kind='detail',segments=24){return this.geom(new THREE.TorusGeometry(r,t,5,segments),c,x,y,z,rot,[1,1,1],kind)}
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
// FABRICATION HALL: two open braced iron frames and a distinct suspended gripper.
function factory(){
 const b=new Batch('AiFactoryFoundry');pedestal(b,2.24,1.48);
 const X=.87,Z=.50;
 for(const x of [-X,X])for(const z of [-Z,Z]){
  b.b(.25,.11,.28,'stone',x,.27,z).b(.13,1.85,.16,'ink',x,1.22,z)
   .b(.22,.095,.23,'bronze',x,2.10,z).b(.18,.06,.18,'limestone',x,2.19,z,'detail');
 }
 for(const z of [-Z,Z]){
   b.b(2.08,.22,.18,'slate',0,2.15,z).b(2.18,.05,.23,'bronze',0,2.31,z)
    .b(2.1,.035,.045,'brass',0,2.28,z+.108,'detail');
   for(const x of [-.66,0,.66])b.beam([x-.23,1.91,z],[x+.23,2.19,z],.045,'bronze','detail').beam([x-.23,2.19,z],[x+.23,1.91,z],.045,'bronze','detail');
 }
 for(const x of [-X,X]){b.b(.18,.18,1.12,'ink',x,2.13,0);b.beam([x,1.2,-Z],[x,2.00,Z],.065,'slate','detail');}
 b.b(.50,.14,.60,'ink',.18,2.01,.02).b(.39,.10,.48,'brass',.18,1.9,.02)
  .b(.12,.52,.12,'bronze',.18,1.56,.02).b(.35,.12,.22,'ink',.18,1.25,.02);
 for(const sx of [-1,1]){b.beam([.18+sx*.15,1.20,.02],[.18+sx*.24,.96,.02],.085,'brass','detail').beam([.18+sx*.24,.96,.02],[.18+sx*.12,.86,.02],.065,'bronze','detail');}
 // Four equipment racks and production units, small status strips.
 for(const [x,z] of [[-.62,-.30],[.61,-.30]]){
  b.b(.48,.70,.45,'slate',x,.57,z).b(.50,.10,.49,'stone',x,.965,z);
  for(let i=0;i<4;i++){b.b(.33,.10,.025,'ink',x,.37+i*.14,z+.24,'detail');b.b(.045,.015,.028,i%2?'aqua':'warm',x+.105,.38+i*.14,z+.259,'light');}
 }
 b.b(.66,.18,.56,'bronze',0,.34,.17).b(.53,.15,.45,'ivory',0,.50,.17).b(.51,.045,.42,'brass',0,.60,.17);
 for(const x of [-.27,.27])b.b(.10,.055,.15,'cyan',x,.61,.18,'light');
 // Back flywheel with four spokes, makes the silhouette read as workshop not temple.
 b.tor(.38,.042,'bronze',0,1.18,-.62,[0,0,0],'detail',18);
 for(let j=0;j<4;j++){const a=j*Math.PI/2;b.beam([0,1.18,-.62],[Math.cos(a)*.36,1.18+Math.sin(a)*.36,-.62],.043,'brass','detail');}
 // Set-in cast rivets, side flywheel casing and a brass chain track.
 for(const z of [-.59,.59])for(const x of [-.94,.94])for(let j=0;j<5;j++)b.ico(.033,'brass',x,.45+j*.34,z,[1,1,.55],'detail',0);
 for(const j of [-1,1]){b.tor(.22,.025,'brass',j*.69,.68,.35,[0,0,0],'detail',16);b.ico(.068,'gold',j*.69,.68,.359,[1,1,.7],'detail',0);}
 for(let j=0;j<8;j++){const a=j*Math.PI/4;b.beam([Math.cos(a)*.27,.94+Math.sin(a)*.27,-.62],[Math.cos(a)*.36,.94+Math.sin(a)*.36,-.62],.045,'bronze','detail');}
 postLamp(b,-1.0,.54,.69);postLamp(b,1.0,.54,.69);
 return b.finish([[-.83,.0,.32],[.83,0,.32],[0,-.24,.57]]);
}
// THE ARCHIVE: asymmetric ridged hall, layered shingle edge, carved pilasters,
// book stacks visible behind the open front. Two roof sections give a strong
// silhouette and unmistakable "library", not another science instrument.
function library(){
 const b=new Batch('AiLearningArchive');pedestal(b,2.10,1.65);
 for(const x of [-.79,.79]){
  b.b(.26,.95,.24,'stone',x,.70,.52).b(.30,.10,.28,'bronze',x,1.22,.52)
   .b(.19,.88,.20,'slate',x,.70,-.55);
 }
 b.b(1.72,1.08,.11,'ink',0,.78,-.68);
 b.b(.17,1.04,1.18,'slate',-.85,.77,-.02).b(.17,.75,1.18,'slate',.85,.64,-.02);
 // Tall roof with a shallow second overhang on the front.
 for(const s of [-1,1]){
   b.b(1.16,.12,1.78,'teal',s*.50,1.63,-.02,'solid',[0,0,-s*.48]);
   b.b(1.24,.065,1.80,'bronze',s*.56,1.67,-.02,'detail',[0,0,-s*.48]);
   const angle=-s*.48;
   for(let j=0;j<7;j++)for(let k=0;k<5;k++){
      const xx=s*(.105+j*.147),y=1.93-Math.abs(xx)*.52;
      b.b(.157,.045,.33,['slate','#4d7177','#627a7b'][((j+k)%3)],xx,y,-.72+k*.35,'detail',[0,0,angle]);
   }
 }
 b.b(.13,.14,1.89,'bronze',0,1.965,-.02).b(.10,.04,1.90,'brass',0,2.06,-.02,'detail');
 // Aperture over the front opens around a fanlight, no one-note box buildings.
 b.arch(0,1.25,.66,.47,.57,.10,'limestone','solid',10,.12);
 b.arch(0,1.25,.61,.42,.67,.04,'brass','detail',11,.035);
 b.ico(.15,'cyan',0,1.61,.57,[1,.65,.33],'light',0);
 for(const side of [-1,1]){
  b.b(.68,.73,.22,'stone',side*.43,.63,-.46);
  for(let row=0;row<3;row++){
    const Y=.36+row*.23;
    b.b(.62,.052,.29,'bronze',side*.43,Y,-.31,'detail');
    for(let i=0;i<6;i++){
      const ht=.11+((i+row)%3)*.036;
      b.b(.075,ht,.20,['maroon','teal','ivory','lavender','gold'][((i+row*2)%5)],side*.43-.25+i*.093,Y+.045+ht/2,-.28,'detail');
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
 return b.finish([[-.79,0,.30],[.79,0,.30],[0,-.52,.53]]);
}
// QUERY MILL: open stone rotunda with a duck automaton and concentric water/
// data channels. Form and material contrast with the metal factory.
function quarry(){
 const b=new Batch('AiQuackMill');
 b.cy(1.08,1.14,.10,'ink',0,.05,0,14).cy(1.00,1.08,.085,'stone',0,.14,0,14).cy(.92,.97,.05,'slate',0,.208,0,14);
 b.cy(.74,.79,.11,'teal',0,.267,0,16).cy(.64,.69,.055,'glass',0,.35,0,16);
 // Stone bench arc, three shallow brass tracks in the basin.
 for(let j=0;j<12;j++){const a=j*Math.PI/6;b.b(.27,.055,.19,j%3===0?'limestone':'stone',Math.sin(a)*.88,.28,Math.cos(a)*.88,'detail',[0,a,0]);}
 for(const [r,col] of [[.39,'brass'],[.55,'brass'],[.69,'cyan']])b.tor(r,.022,col,0,.385,0,[Math.PI/2,0,0],col==='cyan'?'light':'detail',24);
 // Duck-shaped cast-metal query engine with faceted, softly lit surface and
 // slightly raised wings. Broad beak + poised neck create a proud silhouette.
 b.sp(.54,'bronze',0,.82,-.09,[1.12,.75,1.10],'solid',10);
 b.sp(.29,'bronze',0,1.17,.18,[.92,1.35,.88],'solid',10);
 b.sp(.28,'brass',0,1.44,.27,[1,.94,1.10],'solid',10);
 b.sp(.22,'gold',0,1.38,.50,[.94,.30,1.20],'solid',10);
 b.ico(.22,'gold',0,.86,-.57,[.80,.70,1.3],'solid',0,[.38,0,0]);
 for(const s of [-1,1]){
  b.sp(.32,'brass',s*.43,.84,-.12,[.46,.72,1.12],'detail',14,[.05,s*.14,0]);
  b.ico(.062,'ink',s*.225,1.48,.41,[.45,1,1],'detail',1);
  b.ico(.058,'aqua',s*.247,1.48,.415,[.32,.47,.48],'light',0);
  for(let j=0;j<5;j++){
   b.sp(.11,j%2?'gold':'bronze',s*.545,.89-j*.036,-.23+j*.073,[.22,.62,1.08],'detail',8,[.25,s*.12,0]);
 }
 }
 b.cy(.24,.30,.23,'bronze',0,.48,-.08,8).cy(.33,.27,.045,'brass',0,.61,-.08,10,'detail');
 // Two "sluice gates" leading out of the basin, backed by a half-arch frame.
 for(const s of [-1,1]){
  b.b(.15,.83,.34,'stone',s*.82,.65,-.56).b(.23,.065,.43,'bronze',s*.82,1.09,-.56);
  b.b(.20,.045,.55,'cyan',s*.62,.315,.21,'detail',[0,s*.52,0]);
 }
 b.arch(0,1.04,.79,.48,-.7,.12,'slate','solid',8,.11);
 b.arch(0,1.04,.75,.44,-.56,.035,'brass','detail',10,.025);
 postLamp(b,-.80,.54,.62);postLamp(b,.80,.54,.62);
 return b.finish([[0,0,1.01]]);
}
// LIGHTHOUSE: tapered segmented stone tower with luminous prismatic gallery,
// elegant copper collar and fins. Unlike the data-city spires, an unmistakable
// cream lighthouse with open lantern and reading desk at a broad overlook.
function light(){
 const b=new Batch('AiKnowledgeBeacon');pedestal(b,1.96,1.67);
 b.cy(.60,.66,.22,'stone',0,.335,-.25,12).cy(.49,.55,.10,'bronze',0,.49,-.25,12);
 b.cy(.29,.47,1.92,'ivory',0,1.50,-.25,12);
 b.cy(.35,.39,.23,'maroon',0,1.44,-.25,12);
 b.cy(.37,.29,.11,'stone',0,2.50,-.25,12).cy(.48,.42,.085,'bronze',0,2.60,-.25,12);
 b.cy(.40,.47,.07,'slate',0,2.68,-.25,12);
 b.cy(.23,.23,.50,'warm',0,2.97,-.25,8,'light');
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
 return b.finish([[0,-.25,.63],[0,.52,.44]]);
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
 const b=new Batch('AiResearchGardens');
 const plants=[[-1.12,5.15],[1.55,4.65],[-2.30,4.58],[.60,-4.66],[-1.70,-4.32],[4.70,-1.85],[-5.0,.95],[4.75,.05],[5.22,-.54]];
 const cols=[];
 for(const [x,z] of plants){
   b.cy(.31,.35,.09,'ink',x,.05,z,8,'detail').cy(.29,.33,.10,'stone',x,.13,z,8,'detail').cy(.26,.26,.035,'reed',x,.195,z,8,'detail');
   b.cy(.03,.045,.51,'bronze',x,.43,z,6,'detail');
   // Olive/cypress clipped foliage with overlapping lobes and subtly
   // lighter top clusters. Masses read as vegetation, not dark cylinders.
   b.ico(.26,'#587a66',x,.61,z,[.88,1.22,.88],'detail',1);
   b.ico(.24,'#739779',x-.052,.83,z+.034,[.82,1.15,.77],'detail',1);
   b.ico(.20,'#8ca482',x+.035,.97,z-.018,[.73,1.12,.71],'detail',1);
   b.ico(.19,'#608d75',x+.115,.72,z-.03,[.78,1.12,.85],'detail',1);
   b.ico(.17,'#7f9a7b',x-.10,.72,z+.065,[.79,1.16,.85],'detail',1);
   b.cy(.26,.28,.025,'brass',x,.18,z,8,'detail');cols.push([x,z,.31]);
 }
 // Brass-edged reading benches set back from the primary network.
 for(const [x,z] of [[.85,5.3],[-2.1,-4.78],[5.15,-1.45],[-4.65,1.35]]){
   b.b(.85,.10,.28,'slate',x,.35,z,'detail');b.b(.88,.025,.30,'stone',x,.418,z,'detail');for(const s of [-1,1])b.b(.095,.29,.25,'ink',x+s*.31,.185,z,'detail');
 }
 return b.finish(cols);
}
function pathMesh(angles){
 // Flagstones follow the actual walkable network. Thin, uneven joints make
 // the surface read as hand-laid mineral slabs rather than painted roads.
 // One batch has all paving; a second has only a few brass wayfinding inlays.
 const b=new Batch('AiResearchTrail'),slate=['#7a8a88','#667e80','#71888a','#82928d','#65777a','#88988d'];
 const tri=(verts,color,kind='solid')=>{const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts.flat(),3));geo.computeVertexNormals();b.geom(geo,color,0,0,0,[0,0,0],[1,1,1],kind);};
 for(const line of paths(angles)){
  const closed=line.length>3&&line[0][0]===line[line.length-1][0]&&line[0][1]===line[line.length-1][1],
  pts=(closed?line.slice(0,-1):line).map(([x,z])=>new THREE.Vector3(x,0,z));
  const curve=pts.length>2?new THREE.CatmullRomCurve3(pts,closed,'catmullrom',.12):new THREE.LineCurve3(pts[0],pts[1]);
  const len=curve.getLength(),N=Math.ceil(len/.32);
  // Avoid wrap on end of open segments.
  const point=(u,s,w)=>{const f=Math.max(0,Math.min(1,u)),p=curve.getPointAt(f),d=curve.getTangentAt(f).normalize();return[p.x+d.z*s*w,.039,p.z-d.x*s*w];};
  for(let i=0;i<N;i++){
    const A=(i+.022)/N,B=(i+.978)/N,wa=.43+(i%3)*.035,wb=.43+((i+1)%3)*.035;
    const l0=point(A,1,wa),r0=point(A,-1,wa),l1=point(B,1,wb),r1=point(B,-1,wb);
    const m0=point(A,(i%2?.20:-.12),wa),m1=point(B,(i%2?.11:-.24),wb);
    tri([l0,m0,l1,m0,m1,l1],slate[i%slate.length]);
    tri([m0,r0,m1,r0,r1,m1],slate[(i+2)%slate.length]);
    if(i%7===0){
      const p0=curve.getPointAt((i+.5)/N),d=curve.getTangentAt((i+.5)/N).normalize();
      // A restrained lozenge of brass and turquoise mineral marks only
      // occasional wayfinding positions.
      b.b(.07,.012,.14,'bronze',p0.x,.053,p0.z,'detail',[0,Math.atan2(d.x,d.z),0]);
      b.b(.028,.009,.10,'aqua',p0.x,.065,p0.z,'light',[0,Math.atan2(d.x,d.z),0]);
    }
  }
 }
 // Broken, two-tone stone ring around the existing Signal Loom dais; the old
 // working mini-labs remain, but the new architecture has an intentional court.
 const N=36,pt=(r,a,y=.024)=>[Math.sin(a)*r,y,Math.cos(a)*r];
 for(let j=0;j<N;j++){
  const a=(j+.035)*Math.PI*2/N,v=(j+.965)*Math.PI*2/N,R=[1.53,2.02,2.46];
  for(let k=0;k<2;k++){
    const A=pt(R[k],a),B=pt(R[k+1],a),C=pt(R[k],v),D=pt(R[k+1],v);
    tri([A,B,C,B,D,C],slate[(j+k*2)%slate.length]);
  }
 }
 const g=b.finish([]);g.userData.noCollide=true;
 for(const c of g.children){c.userData.noCollide=true;c.castShadow=false;c.receiveShadow=false;if(c.name.endsWith('Silhouette')){c.name='AiSliceDetailResearchTrailPavers';c.userData.ground=true;}}
 return g;
}
function farPath(angles){
 const b=new Batch('AiTrailMap');for(const line of paths(angles))for(let i=1;i<line.length;i++){
 const [a,z]=line[i-1],[x,y]=line[i],len=Math.hypot(x-a,y-z);
 b.geom(new THREE.PlaneGeometry(.87,len+.1).rotateX(-Math.PI/2),'#74898b',(a+x)/2,.035,(z+y)/2,[0,Math.atan2(x-a,y-z),0]);
 }
 const g=b.finish([]);g.userData.noCollide=true;
 for(const c of g.children){c.name='AiSliceFarTrail';c.userData.noCollide=true;c.userData.ground=true;c.layers.set(31);}
 return g;
}
function bridgeGate(angles){
 const b=new Batch('AiBridgeWelcome');let cols=[];
 for(const a of angles){
   const r=radius*shape(a)*.77,p=[Math.cos(a)*r,Math.sin(a)*r],sx=-Math.sin(a),sz=Math.cos(a);
   for(const side of [-1,1]){
     const x=p[0]+sx*side*.82,z=p[1]+sz*side*.82;
     b.cy(.13,.20,.10,'stone',x,.065,z,6,'detail').cy(.09,.13,.82,'slate',x,.50,z,7,'detail');
     b.cy(.135,.11,.07,'brass',x,.94,z,8,'detail');
     b.ico(.11,'warm',x,1.06,z,[.75,1.15,.75],'light',1);
     cols.push([x,z,.18]);
   }
 }
 return b.finish(cols);
}
function signs(legacy){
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
  const s=stations[i],yaw=Math.atan2(s.ring[0]-s.pos[0],s.ring[1]-s.pos[1]),dx=Math.sin(yaw),dz=Math.cos(yaw);
  const geo=new THREE.PlaneGeometry(1.26,.315);const uv=geo.attributes.uv;
  for(let j=0;j<uv.count;j++)uv.setY(j,1-(i+(1-uv.getY(j)))/4);
  // Placed along the base edge, readable from the interaction ring.
  geo.rotateY(yaw);geo.translate(s.pos[0]+dx*.86,.37,s.pos[1]+dz*.86);geos.push(geo);
 }
 const g=mergeGeometries(geos);geos.forEach(x=>x.dispose());
 const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tex,toneMapped:false,side:THREE.DoubleSide}));m.name='AiSliceDetailWayfinding';m.userData.noCollide=true;legacy.add(m);
}
function build(legacy,entranceAngles){
 // The historical relay reaches four original docks near the loom; the new
 // stations form the full-size exploration around it, not fake live executions.
 // Preserve the existing central objects together (mergeAcross statics and AI_ANIM refs).
 setupSurface();
 const fns=[factory,library,quarry,light];
 for(let i=0;i<stations.length;i++){const s=stations[i],g=fns[i]();g.position.set(s.pos[0],0,s.pos[1]);g.rotation.y=Math.atan2(s.ring[0]-s.pos[0],s.ring[1]-s.pos[1]);legacy.add(g);}
 legacy.add(observatory(),gardens(),bridgeGate(entranceAngles),pathMesh(entranceAngles),farPath(entranceAngles));signs(legacy);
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
 if(exterior.length){const geo=mergeGeometries(exterior);exterior.forEach(g=>g.dispose());const m=new THREE.Mesh(geo,opaque);m.name='AiSliceExterior';m.userData.colliders=[];m.castShadow=false;m.receiveShadow=true;legacy.add(m);}
 if(glow.length){const geo=mergeGeometries(glow);glow.forEach(g=>g.dispose());const m=new THREE.Mesh(geo,emission);m.name='AiSliceDetailLanternGlow';m.userData.noCollide=true;legacy.add(m);}

}
const views=Object.fromEntries(stations.map((s,i)=>[s.id,Math.atan2(s.ring[0]-s.pos[0],s.ring[1]-s.pos[1]) + [.45,-.45,-.45,.45][i]]));
export const AI_SLICE={id:'ai',radius,shape,perch,spots,paths,clearings,build,stations,views};
