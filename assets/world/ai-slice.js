// AI & agents — Atlas of Ideas. Four authored precincts around the existing
// animated Signal Loom; the original live screens, relay, toy, and content
// remain intact. The silhouette batch is always visible; finer craft is
// suppressed off-island by the shared AiSliceDetail layer.
import { THREE } from './kit.js';
import { QUACK_CENTER,QUACK_APPROACH } from './quack-sluice.js';
import { paintLit } from './models.js';
import { gltfLoader } from './gltf.js';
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
// Open campus tree: arrival turns into a longitudinal research promenade.
// Four separate discovery arms terminate at the project precincts. No rim lap.
const spine=[[-1.78,-3.14],[-.25,-3.3],[0,-2.12],[0,-1.58],[0,-.80],[-.63,-.32],[-.62,.58],[0,1.45],[0,2.4],[-.1,3.7]];
const branches=[
 [[-1.78,-3.14],[-2.38,-2.90],spots['software-factory']],
 [[-.25,-3.3],[.84,-3.40],spots['learning-labs']],
 [[0,2.4],[1.44,2.55],[2.3,2.14],spots.lighthouse],
 [[0,2.4],[-1.52,2.65],spots['quack-query']],
 [[-1.52,2.65],[-2.28,1.40],QUACK_APPROACH]
];
const gates=[[-1.78,-3.14],[-.25,-3.3],[0,2.4],perch];
const entry = a => [Math.cos(a)*radius*shape(a)*.93,Math.sin(a)*radius*shape(a)*.93];
function entryPath(a){
 const p=entry(a),r=radius*shape(a),via0=[Math.cos(a)*r*.84-Math.sin(a)*.68,Math.sin(a)*r*.84+Math.cos(a)*.68],gatesSorted=gates.slice().sort((s,t)=>Math.abs(wrap(Math.atan2(s[1],s[0])-a))-Math.abs(wrap(Math.atan2(t[1],t[0])-a)));
 // The Data bridge enters NW. First follow the deck inward to .895 (the
 // physical ground starts at .90), then turn west of the stream receiver.
 // A second lane curves around the planters to the north discovery junction.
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
const paths = angles => [spine,...branches,...angles.map(entryPath)];
function clearings(angles){
 const out=[[0,0,2.38],...stations.map(s=>[...s.pos,1.40]),[...perch,.7],[...QUACK_CENTER,1.30]];
 for(const line of paths(angles))for(let i=1;i<line.length;i++){
   const [u,v]=[line[i-1],line[i]],n=Math.ceil(Math.hypot(v[0]-u[0],v[1]-u[1])/.22);
   for(let j=0;j<=n;j++)out.push([u[0]+(v[0]-u[0])*j/n,u[1]+(v[1]-u[1])*j/n,.65]);
 }
 return out;
}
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
const opaque=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.07,roughness:.86,emissive:'#41545b',emissiveIntensity:.24});paintLit(opaque,.43);
function setupSurface(){if(!opaque.map){opaque.map=craftMap=makeCraft();opaque.needsUpdate=true}}
// A single world-aligned albedo sheet anchors piers and precincts in a
// landscaped campus. Soft shade and worn route verges are painted, no shadows.
function terrainMaterial(base){
 if(!turfMap){
  const S=512,E=8.4,c=canvas(S),q=c.getContext('2d'),r=rng(44193),X=x=>S*(x+E)/(2*E),Y=z=>S*(E-z)/(2*E);
  q.fillStyle='#8caf83';q.fillRect(0,0,S,S);
  for(let k=0;k<45;k++){let x=r()*S,y=r()*S;wash(q,x,y,22+r()*72,['#497a51a0','#c3c48ba2','#608d6aa0','#b4c78d95'][k%4],'#81a48600')}
  for(const path of paths([-2.0189])){const curve=new THREE.CatmullRomCurve3(path.map(([x,z])=>new THREE.Vector3(x,0,z)),false,'catmullrom',.08),pts=curve.getPoints(90).map(v=>[X(v.x),Y(v.z)]);
   q.lineCap='round';q.lineJoin='round';line(q,pts,'#5e786857',42);line(q,pts,'#b2b8a078',29);}
  for(const st of stations){let x=X(st.pos[0]),y=Y(st.pos[1]);wash(q,x+3,y+4,50,'#395c4b8b','#395c4b00');wash(q,x,y,31,'#b1ba9b85','#b1ba9b00')}
  const grove=[[-1.24,5.03],[1.60,4.62],[-2.41,4.43],[.64,-4.70],[-1.75,-4.36],[3.9,4.25],[-5.62,-.20]];
  for(const [x,z] of grove){wash(q,X(x+.24),Y(z+.22),32,'#355c4591','#355c4500');wash(q,X(x),Y(z),16,'#5d755283','#5d755200')}
  // Short brush clusters are sparing; avoid green scribble on paths.
  const lanes=paths([-2.0189]).flatMap(path=>new THREE.CatmullRomCurve3(path.map(([x,z])=>new THREE.Vector3(x,0,z))).getPoints(75));
  for(let i=0;i<92;i++){const x=r()*S,y=r()*S,wx=(x/S*2-1)*E,wz=(1-y/S*2)*E;if(lanes.some(v=>Math.hypot(v.x-wx,v.z-wz)<.76))continue;
   for(let j=0;j<12;j++){const xx=x+(r()-.5)*22,yy=y+(r()-.5)*16;line(q,[[xx,yy],[xx+1.2,yy-2-r()*2]],['#467447c0','#c2bf83b0','#85ad7ea8'][i%3],.95)}
  }
  // A quiet mineral reading terrace receives the lighthouse's threshold;
  // a ferny pocket to its south interrupts the formerly blank grassy field.
  wash(q,X(3.8),Y(2.5),47,'#cbc7a586','#cbc7a500');
  wash(q,X(4.0),Y(4.21),38,'#5b865690','#5b865600');
  for(let j=0;j<24;j++){let x=X(3.9)+(r()-.5)*37,y=Y(4.25)+(r()-.5)*37;line(q,[[x,y],[x-2,y-4],[x-4,y-5]],'#54834bb0',1.3);line(q,[[x,y],[x+2,y-5]],'#a5b56d95',1.1)}
  for(const [x,z] of [[-.85,3.7],[.9,2.9],[-3.5,-2.4],[2.2,-3.1],[3.1,1.8],[-2.5,2.5]])wash(q,X(x),Y(z),23,'#e5ce9350','#e5ce9300');
  turfMap=texture(c);
 }
 base.traverse(o=>{if(!o.isMesh)return;
  // Native crossed cyan grass cards look like neon Xs at the approach.
  // The authored ground brushwork and grove replace them at lower overdraw.
  if(o.name==='OuterGrass'&&o.isInstancedMesh){o.count=0;o.name='ArchipelagoDetailOuterGrass';return;}
  if(o.userData.ground){const p=o.geometry.attributes.position,uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){uv[i*2]=.5+p.getX(i)/16.8;uv[i*2+1]=.5+p.getZ(i)/16.8;}o.geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2));o.material=new THREE.MeshStandardMaterial({map:turfMap,color:'#c6d9a7',emissive:'#84985e',emissiveMap:turfMap,emissiveIntensity:.54,vertexColors:!!o.geometry.attributes.color,roughness:.99});}
 });
}

const emission=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});
const paving=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:.02});paintLit(paving,.25);
class Batch{
 constructor(name){this.group=new THREE.Group();this.group.name=name;this.solid=[];this.detail=[];this.light=[];}
 geom(src,c,x=0,y=0,z=0,rot=[0,0,0],scale=[1,1,1],kind='solid'){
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
 return b.finish([[-.83,.0,.32],[.83,0,.32],[0,-.24,.57]]);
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
function library(){
 if(archiveArt){const g=new THREE.Group();g.name='AiLearningArchive';g.userData.colliders=[[-.79,0,.30],[.79,0,.30],[0,-.52,.53]];g.add(archiveArt.clone());return g;}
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
 b.sp(.54,'#9b7046',0,.82,-.09,[1.12,.75,1.10],'solid',10);
 b.sp(.29,'#a27d48',0,1.17,.18,[.92,1.35,.88],'solid',10);
 b.sp(.28,'brass',0,1.44,.27,[1,.94,1.10],'solid',10);
 b.sp(.22,'gold',0,1.38,.50,[.94,.30,1.20],'solid',10);
 b.ico(.22,'gold',0,.86,-.57,[.80,.70,1.3],'solid',0,[.38,0,0]);
 for(const s of [-1,1]){
  b.sp(.32,'brass',s*.43,.84,-.12,[.46,.72,1.12],'detail',14,[.05,s*.14,0]);
  b.ico(.062,'ink',s*.225,1.48,.41,[.45,1,1],'detail',1);
  b.ico(.058,'aqua',s*.247,1.48,.415,[.32,.47,.48],'light',0);
  for(let j=0;j<3;j++){
   b.sp(.13,j%2?'gold':'bronze',s*.545,.89-j*.052,-.23+j*.11,[.22,.62,1.08],'detail',7,[.25,s*.12,0]);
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
// Original concept-first Knowledge Beacon: actual high-source sculpt,
// purpose-built game topology, one painted atlas and one vertex-colored
// prism group. Preserve the old station as a load-failure fallback.
let beaconArt=null;
if (!/[?&]nomodels\b/.test(location.search)) {
 try {
  const glb=await gltfLoader().loadAsync(new URL('./models/knowledge-beacon.glb',import.meta.url).href);
  const solid=glb.scene.getObjectByName('BeaconOpaque'),lens=glb.scene.getObjectByName('BeaconGlow');
  if(!solid?.isMesh||!lens?.isMesh||!lens.geometry.attributes.color)throw new Error('Missing beacon meshes');
  solid.material.side=THREE.FrontSide;solid.material.metalness=0;solid.material.roughness=.87;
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
function light(){
 if(beaconArt){const g=new THREE.Group();g.name='AiKnowledgeBeacon';g.userData.colliders=[[0,-.25,.63],[0,.52,.44]];g.add(beaconArt.solid.clone(),beaconArt.prism.clone());return g;}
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
 const b=new Batch('AiResearchGardens'),cols=[];
 // Small cultivated groves frame the two discovery crossroads and bridge,
 // leaving broad natural meadow pockets. Mixed foliage, not an evenly spaced ring.
 const plants=[[-1.24,5.03],[1.60,4.62],[-2.41,4.43],[.64,-4.70],[-1.75,-4.36],[3.9,4.25],[-5.62,-.20]];
 for(const [i,[x,z]] of plants.entries()){
   const s=i%3===1?1.14:.9,h=(i===0||i===2||i===4||i===6)?1.72:1.12;
   b.cy(.30*s,.34*s,.08,'ink',x,.04,z,7,'detail').cy(.28*s,.31*s,.10,'stone',x,.13,z,7,'detail').cy(.25*s,.25*s,.025,'reed',x,.19,z,7,'detail');
   b.cy(.036,.054,.47*s*h,'#7f6e5b',x,.19+.235*s*h,z,6,'detail');
   b.ico(.35*s,i%3?'#527e66':'#759d72',x,.19+.54*s*h,z,[.98,1.09*h,.99],'detail',1);
   b.ico(.27*s,i%3?'#8ba881':'#a6b583',x-.11*s,.19+.78*s*h,z+.035,[.86,1.10*h,.90],'detail',i%3?1:0);
   b.ico(.20*s,'#638c76',x+.14*s,.19+.72*s*h,z-.06,[.91,1.06,.87],'detail',0);
   b.cy(.25*s,.27*s,.023,'brass',x,.18,z,7,'detail');cols.push([x,z,.32*s]);
 }
 // A reading court and low granite rain-bed off the southern promenade.
 // No colliders across the stone path. The beds are flat, not miniature walls.
 for(const [x,z,R] of [[2.30,4.48,.52],[-3.45,-.02,.40],[3.15,-1.52,.55]]){
   b.cy(R,R*.94,.047,'#8d9e90',x,.025,z,8,'detail').cy(R*.85,R*.85,.032,'#75634a',x,.053,z,8,'detail');
   for(let j=0;j<5;j++){const a=j*2.4,R0=R*.55,xx=x+Math.cos(a)*R0,zz=z+Math.sin(a)*R0;
     b.ico(.14,j%2?'#538662':'#729b67',xx,.115,zz,[.9,1.36,.84],'detail',0);
     if(j%2===0)b.ico(.057,'#e4c078',xx,.246,zz,[.90,.80,.90],'detail',0);
   }
   cols.push([x,z,R*.80]);
 }
 // Seat pockets at the arrival and two southern research arms, rather
 // than behind a planter or alone at the distant empty rim. Backless
 // seats face both ways; align their long axes to the adjacent walk.
 for(const [x,z,yaw] of [[.78,4.62,2.47],[-.93,-4.24,.10],[1.85,-2.25,2.86]]){
   // Warm timber bench slats set on tapered dark mineral end supports.
   b.b(.86,.07,.30,'#896741',x,.365,z,'detail',[0,yaw,0]);
   for(const n of [-1,0,1]){const dz=n*.104;b.b(.88,.032,.092,n===0?'#b69b68':'#a67e4c',x+Math.sin(yaw)*dz,.416,z+Math.cos(yaw)*dz,'detail',[0,yaw,0]);}
   for(const s of [-1,1]){const dx=Math.cos(yaw)*s*.31,dz=-Math.sin(yaw)*s*.31;b.b(.095,.29,.25,'ink',x+dx,.185,z+dz,'detail',[0,yaw,0]);b.b(.14,.035,.31,'brass',x+dx,.329,z+dz,'detail',[0,yaw,0]);}
   cols.push([x,z,.27]);
 }
 return b.finish(cols);
}
// Wide meandering main spine, narrower branch walks; a fan-shaped arrival
// court and rectangular observatory reading terrace replace the repeated halo.
function pathMesh(angles){
 const b=new Batch('AiResearchTrail'),slate=['#b7c3ba','#b3c0b7','#bec6bc','#c1c5b6','#b2c0bf','#b9c0b4'],branchPal=['#b0c0b7','#b8c2b2','#b1bdb8','#b4bfaf'];
 const tri=(verts,color,kind='solid')=>{const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts.flat(),3));geo.computeVertexNormals();const n=geo.attributes.normal;if(n.getY(0)<0){for(let i=0;i<verts.length;i+=3)[verts[i+1],verts[i+2]]=[verts[i+2],verts[i+1]];geo.setAttribute('position',new THREE.Float32BufferAttribute(verts.flat(),3));geo.computeVertexNormals();}b.geom(geo,color,0,0,0,[0,0,0],[1,1,1],kind);};
 const lines=paths(angles);
 for(let h=0;h<lines.length;h++){
  const line=lines[h],pts=line.map(([x,z])=>new THREE.Vector3(x,0,z));
  const curve=pts.length>2?new THREE.CatmullRomCurve3(pts,false,'catmullrom',.06):new THREE.LineCurve3(pts[0],pts[1]);
  const len=curve.getLength(),N=Math.max(1,Math.ceil(len/(h===0?.40:.34)));
  // Deliberate wide paver spine and small discovery arms. Narrow at actual
  // central collider throat; bridge tapers so paving cannot overhang the deck.
  const width=(p,u)=>{if(h===0)return .27+.30*Math.min(1,Math.max(0,(Math.abs(p.z)-1.25)/1.38));
     if(h>=5)return .25+.20*Math.min(1,u*3);return .41+.055*Math.sin(u*Math.PI);};
  const point=(u,side)=>{const f=Math.max(0,Math.min(1,u)),p=curve.getPointAt(f),d=curve.getTangentAt(f).normalize(),w=width(p,f);return[p.x+d.z*side*w,.037+h*.001,p.z-d.x*side*w];};
  for(let i=0;i<N;i++){
    // Shared cross-sections at joints eliminate slivers, and the
    // slight vertical layering at junctions avoids coplanar z-fighting.
    const A=i/N,B=(i+1)/N,l0=point(A,1),r0=point(A,-1),l1=point(B,1),r1=point(B,-1);
    const M=j=>.08*Math.sin(j*.83+h),m0=point(A,M(i)),m1=point(B,M(i+1)),pal=h===0?slate:branchPal;
    tri([l0,m0,l1,m0,m1,l1],pal[(i+h)%pal.length]);tri([m0,r0,m1,r0,r1,m1],pal[(i+2+h)%pal.length]);
    if(i%6===0){const p0=curve.getPointAt((i+.5)/N),d=curve.getTangentAt((i+.5)/N).normalize(),yaw=Math.atan2(d.x,d.z);
      // Inlaid directional index marks are sparse and tactile, not continuous road markings.
      b.b(.075,.012,.15,'bronze',p0.x,.053,p0.z,'detail',[0,yaw,0]);
      b.b(.027,.009,.09,'aqua',p0.x,.065,p0.z,'light',[0,yaw,0]);
    }
  }
 }
 // Arrival fan: a small, many-sided masonry apron, with broken fragments
 // of a sky chart picked out in brass. A walk passes THROUGH this court.
 const fan=[[-1.35,3.52],[-.86,2.65],[.76,2.65],[1.38,3.53],[.98,4.07],[-.95,4.12]],center=[-.06,.031,3.34];
 for(let i=0;i<fan.length;i++){const A=[fan[i][0],.031,fan[i][1]],B=[fan[(i+1)%fan.length][0],.031,fan[(i+1)%fan.length][1]];tri([A,B,center],slate[(i+2)%slate.length]);}
 // Square-in-diamond chart inset, no circular ring. Individual inlays carry
 // a distinctive scientific motif without filling the screen with decals.
 const pts=[[-.43,-.38],[.04,-.75],[.50,-.35],[.67,.05],[.19,.53],[-.42,.38]];
 for(let i=0;i<pts.length-1;i++){const a=pts[i],c=pts[i+1];b.beam([center[0]+a[0],.057,center[2]+a[1]],[center[0]+c[0],.057,center[2]+c[1]],.018,'brass','detail');}
 for(let i=0;i<pts.length;i++){const p=pts[i];b.ico(.038,i%2?'warm':'aqua',center[0]+p[0],.061,center[2]+p[1],[1,.45,1],'light',0);}
 // Narrow rectilinear stone seats flank the existing circular Signal Loom
 // base; these are not another concentric paved halo.
 for(const [x,z,w,d] of [[-1.1,-.28,.87,1.22],[.94,-.18,.84,1.02]]){
   for(let j=0;j<4;j++){const xx=x-w/2+j*w/4+.005,xr=xx+w/4-.01, a=[xx,.027,z-d/2],c=[xr,.027,z-d/2],d0=[xx,.027,z+d/2],e=[xr,.027,z+d/2];tri([a,d0,c,c,d0,e],slate[(j+1)%slate.length]);}
 }
 const g=b.finish([]);g.userData.noCollide=true;
 for(const c of g.children){c.userData.noCollide=true;c.castShadow=false;c.receiveShadow=false;if(c.name.endsWith('Silhouette')){c.name='AiSliceDetailResearchTrailPavers';c.userData.ground=true;}}
 return g;
}
function farPath(angles){
 const b=new Batch('AiTrailMap');for(const [j,line] of paths(angles).entries())for(let i=1;i<line.length;i++){
 const [a,z]=line[i-1],[x,y]=line[i],len=Math.hypot(x-a,y-z);
 b.geom(new THREE.PlaneGeometry(j===0?1.02:.82,len+.1).rotateX(-Math.PI/2),'#74898b',(a+x)/2,.035,(z+y)/2,[0,Math.atan2(x-a,y-z),0]);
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
     let x=p[0]+sx*side*.82,z=p[1]+sz*side*.82;
     // A legacy welcome lamp was actually standing in the Query Canal's
     // left rear basin. Move only that decorative post outward along the
     // shore; its paired flight dock/route position remains untouched.
     if(Math.abs(z-QUACK_CENTER[1])<1.21&&Math.abs(x-QUACK_CENTER[0])<.83){x=-5.55;z=2.10;}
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
  const archiveRecess=s.id==='learning-labs'&&!!archiveArt,recessed=(s.id==='lighthouse'&&!!beaconArt)||archiveRecess;
  const geo=new THREE.PlaneGeometry(recessed?1.20:1.26,recessed?.265:.315);const uv=geo.attributes.uv;
  for(let j=0;j<uv.count;j++)uv.setY(j,1-(i+(1-uv.getY(j)))/4);
  // Placed along the base edge, readable from the interaction ring.
  // Beacon plaque follows the lower foundation's front edge. Tilt it
  // toward the visitor instead of placing a tall upright panel over the door and book.
  if(recessed)geo.rotateX(-.43);
  // Archive plaque is a sloped inset mount; lift/front-offset plane to its visible face.
  const reach=archiveRecess?.887:.86, height=archiveRecess?.218:recessed?.195:.37;
  geo.rotateY(yaw);geo.translate(s.pos[0]+dx*reach,height,s.pos[1]+dz*reach);geos.push(geo);
 }
 const g=mergeGeometries(geos);geos.forEach(x=>x.dispose());
 const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tex,toneMapped:false,side:THREE.DoubleSide}));m.name='AiSliceDetailWayfinding';m.userData.noCollide=true;legacy.add(m);
}
function build(legacy,entranceAngles,{phone=false}={}){
 // The historical relay reaches four original docks near the loom; the new
 // stations form the full-size exploration around it, not fake live executions.
 // Preserve the existing central objects together (mergeAcross statics and AI_ANIM refs).
 setupSurface(phone);
 // Move only the old decorative city tree away from north gate; all live
 // relay screens, animations, core and station transforms remain untouched.
 const oldTree=legacy.children.find(o=>Math.abs(o.position.x-.28)<.015&&Math.abs(o.position.z+1.78)<.015);
 if(oldTree&&!oldTree.userData.live&&!oldTree.userData.toy)oldTree.position.set(.86,0,-2.0);
 const fns=[factory,library,quarry,light];
 for(let i=0;i<stations.length;i++){const s=stations[i],g=fns[i]();g.position.set(s.pos[0],0,s.pos[1]);if(s.id==='lighthouse')g.scale.y=.73;g.rotation.y=Math.atan2(s.ring[0]-s.pos[0],s.ring[1]-s.pos[1]);legacy.add(g);}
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
const views=Object.fromEntries(stations.map((s,i)=>[s.id,Math.atan2(s.ring[0]-s.pos[0],s.ring[1]-s.pos[1]) + [.15,0,-.15,0][i]]));
export const AI_SLICE={id:'ai',radius,shape,perch,spots,paths,clearings,build,stations,views,terrainMaterial};
