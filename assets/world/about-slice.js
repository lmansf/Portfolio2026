// Rosestone Terrace — a career garden, authored to be discovered on foot.
// Keep the real career props and all their original behavior; the landscape
// is an architectural frame, not a replacement for the portfolio's factual content.
import { THREE } from './kit.js';
import { paintLit, coolShadow } from './models.js';
import { mergeGeometries } from './vendor/jsm/BufferGeometryUtils.js';

const R=7.3, PERCH=[4.4,-.55], TREE=[0,-.05];
const SPOTS={esports:[2.5,3.0],zootampa:[-1.2,3.6],itpos:[-4.0,1.15],resume:[-2.8,-3.35],contact:[2,-3.65]};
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
 {id:'itpos', pos:[-5.28,1.51], title:'03 · IT & POS', sub:'SYSTEMS ANALYST  /  2024–NOW',ref:'pos',scale:1.15},
 {id:'resume', pos:[-3.70,-4.51], title:'04 · THE ARCHIVE', sub:'RÉSUMÉ  /  CREDENTIALS',ref:'creds',scale:1.18},
 {id:'contact', pos:[2.52,-5.05], title:'05 · THE POST HOUSE', sub:'GET IN TOUCH',ref:'postbox',scale:1.30}
];
const C={ivory:'#cfbd9e',stone:'#a6a28a',shade:'#626a5d',base:'#536b59',bronze:'#a37049',gold:'#ce955c',charcoal:'#384a4c',roof:'#995d58',tile:'#b8806c',rust:'#925647',warm:'#ffe1ad',sage:'#79967d',leaves:'#547961',darkleaf:'#345644',lime:'#b8c291',water:'#609d9f',ink:'#333943',amber:'#f7bc86',cyan:'#8dd3ca',pale:'#f4e7d4'};
const SHAPE=a=>1+.096*Math.cos(2*(a+.25))+.075*Math.cos(3*(a-1.18))-.15*Math.exp(-((Math.atan2(Math.sin(a+.96),Math.cos(a+.96))/.34)**2))-.067*Math.exp(-((Math.atan2(Math.sin(a-2.60),Math.cos(a-2.60))/.40)**2));
const entrance=a=>[Math.cos(a)*R*SHAPE(a)*.93,Math.sin(a)*R*SHAPE(a)*.93];
function paths(angles=[]){const p=CAREER_WALKS.slice();for(const a of angles){const e=entrance(a);let nearest=PROMENADE[0],dist=Infinity;for(const q of CAREER_WALKS.flat()){const d=Math.hypot(q[0]-e[0],q[1]-e[1]);if(d<dist){dist=d;nearest=q;}}
 // This is the existing bridge entry point; it alone joins the landing.
 if(Math.cos(a)>.55&&Math.sin(a)<.48&&Math.sin(a)>-.82){p.push([e,[5.15,-.76],PERCH]);}
 else p.push([e,nearest]);}
 return p;
}
const cypresses=[[.97,5.75],[5.43,3.38],[-5.88,-1.18],[-.42,-5.68],[4.25,-4.22]];
// Framed lawns and intimate garden rooms flank lanes, not the island edge.
const bushes=[[-5.25,-1.85],[-1.05,-5.62],[4.73,-2.15],[4.02,1.45],[.08,5.38],[-3.63,3.25],[-2.90,-.06],[.92,1.02],[1.52,-.40],[-.92,-.88]];
const laneWidth=i=>i===0?1.22:i===3?.94:i>=CAREER_WALKS.length?1.08:.88;
function clearings(a=[]){const out=[[...TREE,1.35],[...PERCH,.67],...STATIONS.map(s=>[...s.pos,1.4]),...bushes.map(p=>[...p,.62]),...cypresses.map(p=>[...p,.58])];for(const p of paths(a))for(let i=1;i<p.length;i++){const [A,B]=[p[i-1],p[i]],n=Math.ceil(Math.hypot(B[0]-A[0],B[1]-A[1])/.24);for(let j=0;j<=n;j++)out.push([A[0]+(B[0]-A[0])*j/n,A[1]+(B[1]-A[1])*j/n,.56]);}return out;}
const solid=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.84,metalness:.03,emissive:0x263c3a,emissiveIntensity:.13});
paintLit(solid,.24);coolShadow(solid,.015,.08,.28,.7);
const glow=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});
const plantMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,emissive:0x567248,emissiveIntensity:.31});paintLit(plantMat,.64);
const groundMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.94,metalness:0,emissive:0x263a31,emissiveIntensity:.12});paintLit(groundMat,.30);
const col=k=>new THREE.Color(C[k]||k);
let craftTex;
function craftMap(){
 if(craftTex)return craftTex;let seed=27;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d');q.fillStyle='#e9e4d8';q.fillRect(0,0,256,256);
 for(let i=0;i<100;i++){const X=r()*256,Y=r()*256,L=6+r()*43;q.fillStyle=i%3?'#bbb6a444':'#faf4e866';q.save();q.translate(X,Y);q.rotate((r()-.5)*Math.PI);q.beginPath();q.ellipse(0,0,L,L*.18,0,0,Math.PI*2);q.fill();q.restore();}
 for(let i=0;i<2500;i++){const x=r()*256,y=r()*256;q.fillStyle=i%4?'#b0a79938':'#fff9e566';q.fillRect(x,y,.5+r()*1.4,.5+r()*1.4);}
 for(let i=0;i<25;i++){const x=r()*256,y=r()*256;q.strokeStyle='#928c7930';q.lineWidth=.45;q.beginPath();q.moveTo(x,y);q.quadraticCurveTo(x+12,y+2*(r()-.5),x+24+r()*19,y+3*(r()-.5));q.stroke();}
 craftTex=new THREE.CanvasTexture(c);craftTex.colorSpace=THREE.SRGBColorSpace;craftTex.wrapS=craftTex.wrapT=THREE.RepeatWrapping;craftTex.anisotropy=2;return craftTex;
}

function yawFor(s){return Math.atan2(SPOTS[s.id][0]-s.pos[0],SPOTS[s.id][1]-s.pos[1]);}
class Batch{
 constructor(){this.parts=[];}
 geom(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,scale=[1,1,1],tr=null,shade=true){
   const geo=g.index?g.toNonIndexed():g;if(geo!==g)g.dispose();geo.scale(...scale);geo.rotateX(rx);geo.rotateY(ry);geo.rotateZ(rz);geo.translate(x,y,z);
   if(tr){geo.rotateY(tr.yaw);geo.translate(...tr.pos);}
   for(const a of Object.keys(geo.attributes))if(!['position','normal'].includes(a))geo.deleteAttribute(a);
   if(!geo.attributes.normal)geo.computeVertexNormals();const p=geo.attributes.position,n=geo.attributes.normal,ar=new Float32Array(p.count*3),uv=new Float32Array(p.count*2),base=col(c),V=new THREE.Color();
   for(let i=0;i<p.count;i++){const grain=shade?Math.sin(19*p.getX(i)+13*p.getY(i)+9*p.getZ(i))*.025:0;V.copy(base).multiplyScalar(shade?.90+Math.max(n.getY(i),0)*.10+grain:1).toArray(ar,i*3);
 const nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i)),nz=Math.abs(n.getZ(i));uv[i*2]=(nx>ny&&nx>nz?p.getZ(i):p.getX(i))*.86;uv[i*2+1]=(ny>nx&&ny>nz?p.getZ(i):p.getY(i))*.86;}
   geo.setAttribute('color',new THREE.BufferAttribute(ar,3));geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));this.parts.push(geo);return this;
 }
 box(w,h,d,c,x,y,z,rx=0,ry=0,rz=0,tr=null){return this.geom(new THREE.BoxGeometry(w,h,d),c,x,y,z,rx,ry,rz,[1,1,1],tr);}
 cyl(rt,rb,h,c,x,y,z,n=12,rx=0,ry=0,rz=0,tr=null){return this.geom(new THREE.CylinderGeometry(rt,rb,h,n),c,x,y,z,rx,ry,rz,[1,1,1],tr);}
 ico(r,c,x,y,z,s=[1,1,1],n=0,tr=null){return this.geom(new THREE.IcosahedronGeometry(r,n),c,x,y,z,0,0,0,s,tr);}
 beam(a,b,w,c,tr=null,round=false){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),l=d.length(),mid=A.clone().lerp(B,.5);const g=round?new THREE.CylinderGeometry(w*.44,w*.52,l,6):new THREE.BoxGeometry(w,l,w);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));return this.geom(g,c,...mid.toArray(),0,0,0,[1,1,1],tr);}
 torus(r,t,c,x,y,z,tr=null,rx=0,arc=Math.PI*2,segments=18){return this.geom(new THREE.TorusGeometry(r,t,4,segments,arc),c,x,y,z,rx,0,0,[1,1,1],tr);}
 finish(parent,name,mat=solid,ground=false){if(!this.parts.length)return;const geo=mergeGeometries(this.parts);this.parts.forEach(g=>g.dispose());this.parts=[];if(!geo)throw Error('Rosestone merge failed');geo.computeBoundingSphere();const m=new THREE.Mesh(geo,mat);m.name=name;m.userData.noCollide=true;if(ground)m.userData.ground=true;m.castShadow=false;m.receiveShadow=false;parent.add(m);return m;}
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
function groundDisc(b,r,c,tr,scale=[1,1,1],y=.021){b.geom(new THREE.CylinderGeometry(r,r,.022,20),c,0,y,0,0,0,0,scale,tr);}
function localTransform(s){return {pos:[s.pos[0],0,s.pos[1]],yaw:yawFor(s)};}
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
function pave(F,D,angles){for(const [pi,P] of paths(angles).entries()){const W=laneWidth(pi),inner=W-.10;ribbon(F,P,W,'shade',.024);ribbon(F,P,inner,pi===3?'#9d927b':'stone',.026);
  for(let i=1;i<P.length;i++){const A=P[i-1],B=P[i],dx=B[0]-A[0],dz=B[1]-A[1],L=Math.hypot(dx,dz),a=Math.atan2(dz,dx);if(L<.1)continue;
   const N=Math.ceil(L/(pi===3?.43:.39));for(let j=0;j<N;j++){const t=(j+.5)/N,x=A[0]+dx*t,z=A[1]+dz*t;if(Object.values(SPOTS).some(q=>Math.hypot(q[0]-x,q[1]-z)<.84)||Math.hypot(PERCH[0]-x,PERCH[1]-z)<.52)continue;for(let k=0;k<3;k++){const w=(inner-.04)/3,off=(k-1)*(inner/3),l=Math.min(.355,L/N*.93),v=(j+k*2)%5;const X=x-dz/L*off,Z=z+dx/L*off;
 const sh=new THREE.Shape();const dx0=l/2,dz0=w/2,b=.026;[[-dx0+b,-dz0],[dx0-b,-dz0],[dx0,-dz0+b],[dx0,dz0-b],[dx0-b,dz0],[-dx0+b,dz0],[-dx0,dz0-b],[-dx0,-dz0+b]].forEach(([u,v],i)=>i?sh.lineTo(u,v):sh.moveTo(u,v));sh.closePath();
 D.geom(new THREE.ShapeGeometry(sh),['ivory','#b9ad91','stone','#9c9b81','#beac8d'][v],X,.028,Z,-Math.PI/2,-a,0);}
}
 }}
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
 for(const s of STATIONS)courtyard(SPOTS[s.id],.70,yawFor(s),true);

}
function amphitheater(B,D,G,F,tr){
 // A stepped, open broadcast amphitheatre: bronze ribs frame the real workstation.
 groundDisc(F,1.31,'shade',tr,[1.10,1,.82]);groundDisc(F,1.19,'stone',tr,[1.10,1,.82],.038);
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
 groundDisc(F,1.41,'shade',tr,[1.13,1,.80]);groundDisc(F,1.29,'stone',tr,[1.13,1,.80],.04);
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
 groundDisc(F,1.25,'shade',tr,[1.13,1,.85]);groundDisc(F,1.12,'stone',tr,[1.13,1,.85],.043);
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
 groundDisc(F,1.42,'shade',tr,[1,1,.88]);groundDisc(F,1.29,'ivory',tr,[1,1,.87],.037);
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
// Folded-letter roof uses ridge/eave endpoints, not independent guessed
// tile heights. Ridge is always higher than both eaves, and both near/far
// silhouettes share this same closed gable geometry.
const POST_ROOF={half:.96,eave:1.235,ridge:1.73,z0:-.88,z1:.65};
function postRoof(B,tr,D=null){const {half,eave,ridge,z0,z1}=POST_ROOF,pitch=Math.atan2(ridge-eave,half),L=Math.hypot(half,ridge-eave),depth=z1-z0,zMid=(z0+z1)/2;
 for(const s of [-1,1]){
  B.box(L,.10,depth,'roof',s*half*.50,(ridge+eave)/2,zMid,0,0,-s*pitch,tr);
  // Edge fascia front, rear, and eave. Their centerline follows the same
  // exact triangle, including roof thickness, so no disconnected bands.
  if(D){for(const z of [z0,z1])D.box(L+.03,.055,.045,'bronze',s*half*.5,(ridge+eave)/2-.003,z,0,0,-s*pitch,tr);D.box(.075,.07,depth+.045,'gold',s*half,eave-.018,zMid,0,0,0,tr);
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){const f=(i+.5)/4,t=half*f,x=s*(t+Math.sin(pitch)*.067),y=ridge-(ridge-eave)*f+Math.cos(pitch)*.067,z=z0+(j+.5)*depth/4;D.box(L/4-.013,.024,depth/4-.014,(i+j)%4===0?'tile':'roof',x,y,z,0,0,-s*pitch,tr);}}
 }
 // Solid front and rear pediments, explicitly outward-extruded. The triangular
 // mass closes the roof without closing the walkable veranda underneath.
 for(const z of [z0+.045,z1-.045]){const g=new THREE.Shape();g.moveTo(-half+.03,eave-.03);g.lineTo(0,ridge-.04);g.lineTo(half-.03,eave-.03);g.closePath();const e=new THREE.ExtrudeGeometry(g,{depth:.08,bevelEnabled:false});e.translate(0,0,-.04);B.geom(e,'ivory',0,0,z,0,0,0,[1,1,1],tr);}
 B.box(.11,.06,depth+.025,'bronze',0,ridge+.045,zMid,0,0,0,tr);
}
function posthouse(B,D,G,F,tr){
 // Folded-letter canopy, veranda, and real postbox beneath it.
 groundDisc(F,1.16,'shade',tr,[1.08,1,.83]);groundDisc(F,1.04,'stone',tr,[1.08,1,.83],.04);
 B.box(1.48,1.20,.18,'ivory',0,.62,-.73,0,0,0,tr);
 for(const s of [-1,1]){
  pillar(B,D,s*.80,.32,1.13,tr);

  D.box(.27,.42,.03,'shade',s*.45,.55,-.535,0,0,0,tr);
  G.box(.17,.28,.02,'warm',s*.45,.57,-.510,0,0,0,tr);
 }
 postRoof(B,tr,D);
 for(const side of [-1,1])for(let k=0;k<3;k++)D.box(.30,.025,.022,'stone',side*.50,.24+k*.16,-.519,0,0,0,tr);
 // Carved letter over the warm porch entry.
 D.box(.42,.19,.045,'ivory',0,1.385,.647,0,0,0,tr);
 for(const s of [-1,1])D.beam([s*.195,1.467,.676],[0,1.357,.676],.022,'bronze',tr);
 D.beam([-.195,1.303,.676],[0,1.357,.676],.016,'bronze',tr).beam([.195,1.303,.676],[0,1.357,.676],.016,'bronze',tr);
 lamp(B,D,G,1.04,.56,tr,.69);
}
function garden(B,D,G,F,dress,flora){
 const tr={pos:[0,0,-.05],yaw:0};
 // A terraced rose garden about the existing tree. The tall sculptural tree
 // remains a landmark, the circular beds are not usable as bridges.
 const rim=[[-.78,-.75],[.78,-.75],[1.00,-.53],[1.00,.49],[.78,.73],[-.78,.73],[-1.00,.49],[-1.00,-.53],[-.78,-.75]];
 for(let j=1;j<rim.length;j++){const a=rim[j-1],b=rim[j],L=Math.hypot(b[0]-a[0],b[1]-a[1]),theta=Math.atan2(b[1]-a[1],b[0]-a[0]),N=Math.ceil(L/.26);
 for(let i=0;i<N;i++){const t=(i+.5)/N,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t-.05;D.box(L/N-.009,.14,.16,i%2?'stone':'ivory',x,.085,z,0,-theta,0);if(i%2===0){flora.ico(.18,'leaves',x,.26,z,[1,.85,1.02],0);flora.ico(.14,'sage',x,.38,z,[.8,.80,.78],0);}}
 }
 for(let k=0;k<bushes.length;k++){let [x,z]=bushes[k];const tr={pos:[x,0,z],yaw:k*.79};groundDisc(F,.49,'shade',tr,[1.3,1,.78]);D.box(.73,.10,.055,'ivory',0,.07,.33,0,0,0,tr).box(.73,.10,.055,'stone',0,.07,-.33,0,0,0,tr);
 for(let i=0;i<3;i++){const X=(i-1)*.25;flora.ico(.25,i%2?'sage':'leaves',x+X,.25,z,[.88,1.15,.9],0);flora.ico(.14,'lime',x+X,.42,z-.04,[.65,.85,.73],0);for(let j=0;j<2;j++)flora.ico(.044,j?'tile':'warm',x+X+(j-.5)*.09,.48+(j%2)*.05,z+.02,[1,1,1],0);}
 }
 // Thick herbaceous planting with sculpted petals and curved display walls.
 for(let k=0;k<bushes.length;k++){const [x,z]=bushes[k],T={pos:[x,0,z],yaw:k*.79};for(let j=0;j<8;j++){const a=j*Math.PI/4,ax=.48*Math.cos(a),az=.34*Math.sin(a);D.box(.22,.13,.11,j%2?'ivory':'stone',ax,.074,az,0,-a+Math.PI/2,0,T);}
  for(let j=0;j<5;j++){const a=j*2.399,rx=.27*Math.cos(a),rz=.23*Math.sin(a),h=.24+(j%3)*.045;flora.geom(new THREE.ConeGeometry(.105,.27,5),'darkleaf',rx,.16,rz,.48*Math.sin(a),0,.48*Math.cos(a),[.6,1,.8],T);
   flora.ico(.056,j%2?'#bf7567':'#e0ad90',rx,h+.06,rz,[1,.62,1],0,T);
   for(let i=0;i<3;i++){const a=i*Math.PI*2/3;flora.geom(new THREE.OctahedronGeometry(.044,0),j%2?'#dd9380':'#ead3aa',rx+.035*Math.cos(a),h+.04,rz+.035*Math.sin(a),0,0,0,[.9,.58,.9],T);}
  }}
 for(let k=0;k<cypresses.length;k++){const [x,z]=cypresses[k];const h=1.35+(k%3)*.20;B.cyl(.047,.09,h*.67,'bronze',x,h*.34,z,7);
  for(let j=0;j<3;j++){const y=.52+j*h*.27,r=.34-j*.06;flora.ico(r,j===0?'#355e36':'#4f7942',x,y,z,[.77,1.8,.77],1);flora.ico(r*.82,j===0?'#85a657':'#6e964d',x+.04,y+.08,z-.04,[.74,1.3,.86],0);}
  D.cyl(.26,.31,.105,'stone',x,.065,z,10);}
 // Thin seats and lantern edging signal resting places between career precincts.
 for(const [x,z,yaw] of [[3.55,.72,-1.05],[-2.55,-.45,2.45],[.30,-4.9,0],[-3.22,2.77,-.65]]){
 const T={pos:[x,0,z],yaw};D.box(.65,.075,.26,'bronze',0,.27,0,0,0,0,T).box(.64,.14,.045,'bronze',0,.41,-.11,0,0,0,T).box(.66,.042,.07,'ivory',0,.50,-.11,0,0,0,T);
 for(let s of [-1,1])D.box(.07,.24,.20,'stone',s*.245,.13,0,0,0,0,T);
 }
 // Explicit physical collider points on the garden wall and planted beds.
 const bed=new THREE.Group();bed.name='RosestoneGardenColliders';bed.userData.colliders=[[0,-.05,1.08],...bushes.map(p=>[...p,.29]),...cypresses.map(p=>[...p,.24])];dress.add(bed);
}
function plaqueAtlas(dress){
 // One texture & draw call for five wayfinding plaques, high enough resolution
 // for a phone approach; no HTML overlays or live text layout in the renderer.
 const c=document.createElement('canvas');c.width=768;c.height=1024;const ctx=c.getContext('2d');ctx.clearRect(0,0,768,1024);
 const rows=[...STATIONS,{title:'ROSESTONE TERRACE',sub:'A CAREER IN FIVE STOPS',pos:[5.48,1.46],yaw:1.9915926536}];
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
 for(const face of faces){face.rotateY(tr.yaw);face.translate(...tr.pos);const uv=face.attributes.uv;
   for(let j=0;j<uv.count;j++){const v=uv.getY(j);uv.setXY(j,uv.getX(j),1-(Y+150-v*150)/1024);}
   planes.push(face);}
 });
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=2;
 const m=new THREE.Mesh(mergeGeometries(planes),new THREE.MeshBasicMaterial({map:tex,toneMapped:false,side:THREE.DoubleSide}));planes.forEach(p=>p.dispose());m.name='AboutSliceDetailWayfinding';m.userData.noCollide=true;m.castShadow=false;dress.add(m);
}
// Lightweight complete architectural silhouettes for the map and distant islands.
// They retain the same footprints and silhouettes, rather than disappearing parts.
function farSilhouettes(dress,angles){
 const B=new Batch(),F=new Batch();
 for(const s of STATIONS){const T=localTransform(s);
  if(s.id==='esports'){for(const p of [-1,1])B.box(.22,1.38,.28,'charcoal',p*1.07,.69,-.38,0,0,0,T);B.box(2.22,.18,.65,'roof',0,1.51,-.56,0,0,0,T);}
  if(s.id==='zootampa'){for(const p of [-1,1])for(const z of [-.32,.42])B.box(.24,1.43,.25,'ivory',p*1.20,.72,z,0,0,0,T);arch(B,1.11,.67,.15,.17,1.43,.42,'ivory',T,6);arch(B,1.11,.67,.12,.17,1.43,-.34,'shade',T,6);}
  if(s.id==='itpos'){for(const p of [-1,1])B.box(.24,1.47,.26,'charcoal',p*1.0,.76,-.50,0,0,0,T);B.box(2.52,.15,1.08,'charcoal',0,1.54,-.29,0,0,0,T).box(2.14,.10,.80,'roof',.10,1.65,-.34,0,0,0,T).cyl(.055,.12,.42,'charcoal',.75,1.91,-.52,6,0,0,0,T);}
  if(s.id==='resume'){for(let i=0;i<5;i++){const a=Math.PI+i*Math.PI/4;B.box(.23,1.30,.23,'ivory',1.03*Math.cos(a),.66,1.03*Math.sin(a),0,0,0,T);}domeRoof(B,T,10);}
  if(s.id==='contact'){B.box(1.48,1.20,.18,'ivory',0,.62,-.73,0,0,0,T);for(const p of [-1,1])B.box(.21,1.14,.21,'ivory',p*.8,.57,.32,0,0,0,T);postRoof(B,T);}
  F.geom(new THREE.CircleGeometry(1.23,12),'stone',0,.024,0,-Math.PI/2,0,0,[1.10,.9,1],T);
 }
 const T={pos:[5.45,0,-1.0],yaw:-1.48};for(let a of [-1,1])B.box(.22,1.05,.22,'ivory',a*.89,.532,0,0,0,0,T);
 for(const [x,z] of bushes)B.ico(.34,'sage',x,.24,z,[1.05,.95,.87],0);for(const [x,z] of cypresses)B.ico(.43,'leaves',x,.86,z,[.65,2.2,.65],0);
 for(const [i,p] of paths(angles).entries())ribbon(F,p,laneWidth(i),'stone',.025);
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
 const p=top.geometry.attributes.position,uv=new Float32Array(p.count*2);
 for(let i=0;i<p.count;i++){uv[i*2]=p.getX(i)/3.1;uv[i*2+1]=p.getZ(i)/3.1;}
 top.geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2));
 top.material=new THREE.MeshBasicMaterial({map:lawnTex,vertexColors:true});
}
function build(dress,angles=[]){
 const u=dress.userData,career=u.career||{},keep=new Set([u.homeTree,...Object.values(career).filter(v=>v&&v.isObject3D)].filter(Boolean));
 // No repositioning unrelated world actors. The original merged career shell
 // must not exist (props.js checks aboutSlice); remove it defensively if present.
 for(const c of [...dress.children])if(!keep.has(c))dress.remove(c);
 if(u.homeTree){u.homeTree.position.set(TREE[0],0,TREE[1]);u.homeTree.scale.setScalar(1.36);u.homeTree.traverse(o=>{if(!o.isMesh||!/^Home(Trunk|Canopy)/.test(o.name)||!o.material?.color)return;const m=o.material.clone();m.color.set(/^HomeCanopy/.test(o.name)?'#b5bd93':'#bca083');if(m.emissive){m.emissive.set(/^HomeCanopy/.test(o.name)?'#587e43':'#6f4c36');m.emissiveMap=null;m.emissiveIntensity=.55;}paintLit(m,.54);o.material=m;});}
 solid.map=craftMap();solid.needsUpdate=true;
 const B=new Batch(),G=new Batch(),F=new Batch(),D=new Batch(),flora=new Batch();
 for(const s of STATIONS){
  const tr=localTransform(s),legacy=career[s.ref];if(legacy){legacy.position.set(s.pos[0],.04,s.pos[1]);legacy.rotation.y=tr.yaw;legacy.scale.setScalar(s.scale);}
  const near=new Batch();({esports:amphitheater,zootampa:arboretum,itpos:systems,resume:archive,contact:posthouse}[s.id])(B,near,G,F,tr);// Wayfinding plaque is physically mounted beside the entrance.
  near.box(.07,.55,.07,'bronze',-.77,.24,.77,0,0,0,tr).box(.22,.045,.18,'stone',-.77,.045,.77,0,0,0,tr).box(1.37,.29,.035,'bronze',-.77,.57,.746,0,0,0,tr).box(1.37,.035,.05,'ivory',-.77,.715,.743,0,0,0,tr);
  near.finish(dress,'AboutSliceDetail_'+s.id);
  // All decorative static art is non-colliding; protect the actual physical
  // pillars separately so the existing turnstile/booth and legacy props work.
  const c=new THREE.Group();c.name='TerracePillarColliders_'+s.id;
  const positions=s.id==='resume'?[[-1.03,0],[1.03,0],[-.73,-.73],[.73,-.73],[0,-1.03]]:
    s.id==='zootampa'?[[-1.2,.42],[1.2,.42],[-1.2,-.32],[1.2,-.32]]:
    s.id==='posthouse'?[[-.80,.32],[.80,.32]]:s.id==='contact'?[[-.80,.32],[.80,.32]]:[[-1.0,-.45],[1.0,-.45]];
  c.userData.colliders=positions.map(([x,z])=>[...convert(tr,x,z),.18]);dress.add(c);
 }
 const arrivalT={pos:[5.45,0,-1.0],yaw:-1.48};
 // Open arrival terrace. Side columns leave a 1.25-unit-wide passage in the path.
 for(let sign of [-1,1]){pillar(B,D,sign*.89,.02,1.0,arrivalT,'iron');lamp(B,D,G,sign*1.13,-.25,arrivalT,.7);}
 // The title sits on a side-mounted low frame, never above the player path.
 const signT={pos:[5.48,0,1.46],yaw:1.9915926536};D.box(1.49,.35,.07,'charcoal',0,.45,-.025,0,0,0,signT);
 for(const j of [-1,1])D.box(.075,.36,.075,'bronze',j*.55,.18,-.03,0,0,0,signT);
 
 pave(F,D,angles);garden(B,D,G,F,dress,flora);flora.finish(dress,'AboutSliceDetail_RoseGarden',plantMat);
 B.finish(dress,'AboutSliceDetailLandmarks');F.finish(dress,'AboutSliceDetailTerracePaving',groundMat,true);
 D.finish(dress,'AboutSliceDetail_GardenAndPaving');G.finish(dress,'AboutSliceDetail_WarmLamps',glow);
 plaqueAtlas(dress);farSilhouettes(dress,angles);
}
export const ABOUT_SLICE={id:'about',radius:R,shape:SHAPE,perch:PERCH,spots:SPOTS,views:{esports:-2.08,zootampa:3.33,itpos:1.55,resume:1.03,contact:.24},paths,clearings,terrain,build};
