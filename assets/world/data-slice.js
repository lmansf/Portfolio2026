// Signal Harbour / Data island — Wren, 24 Dec 2026.
// A city core retained from the original world, with six inhabited precincts
// in a landscaped island. The same path network describes both the paving and
// the walk graph. All detail is authored geometry; nothing external is loaded.
import { THREE } from './kit.js';
import { paintLit, coolShadow } from './models.js';
import { mergeGeometries } from './vendor/jsm/BufferGeometryUtils.js';

const R=8.6, TAU=Math.PI*2;
const shape=a=>1+.075*Math.cos(2*(a+.31))+.04*Math.cos(3*(a-.65))+.028*Math.sin(5*a-.3)-.10*Math.exp(-((Math.atan2(Math.sin(a+1.62),Math.cos(a+1.62))/.24)**2));
const perch=[.20,5.78];
const spots={
  fraud:[.35,-.25], attendance:[4.72,1.42], rfm:[-3.88,3.55],
  usl:[3.52,3.88], nowcast:[-4.72,-.35], 'roll-call':[3.72,-3.90],
  'owl-park-pipeline':[-3.38,-4.05]
};
// A crescent of legible districts, no two stations share a silhouette. Local
// +Z of every precinct looks down its short approach toward the visitor.
const precincts=[
 {id:'attendance',c:[6.13,1.65],radius:1.05,title:'FORECAST',subtitle:'ATTENDANCE',kind:'observatory'},
 {id:'rfm',c:[-5.20,4.55],radius:1.03,title:'MEMBER MOSAIC',subtitle:'SEGMENTATION',kind:'mosaic'},
 {id:'usl',c:[4.56,5.12],radius:.96,title:'MATCH DAY',subtitle:'USL · DEMAND',kind:'arena'},
 {id:'nowcast',c:[-6.28,-.60],radius:1.00,title:'NOWCAST',subtitle:'SIGNAL OBSERVATORY',kind:'gauge'},
 {id:'roll-call',c:[4.67,-5.38],radius:1.00,title:'BLUE SPRING',subtitle:'ROLL CALL',kind:'spring'},
 {id:'owl-park-pipeline',c:[-3.97,-5.27],radius:.97,title:'DATA ARCHITECTURE',subtitle:'OWL PARK · MEDALLION',kind:'medallion'}
];
// A civic network rather than a perimeter promenade: the principal north
// boulevard terminates at HQ. A generous cross-court branches west through
// the market and east toward the arena; service alleys lead to the two rear
// precincts and the HQ signal cut joins the forecast district. No closed
// circumferential street, and the bypass is a short intentional city block.
const court=[.18,2.76],westJ=[-2.85,3.10],westFork=[-3.80,.75],
      eastJ=[2.95,2.85],signalJ=[3.65,.62];
const streets=[
 {kind:'boulevard',line:[perch,[.20,4.94],[.14,3.82],court,[.35,1.52],spots.fraud]},
 {kind:'court',line:[court,[-1.20,2.92],westJ,spots.rfm]},
 {kind:'court',line:[court,[1.48,2.76],eastJ,spots.usl]},
 {kind:'promenade',line:[eastJ,[3.95,2.15],spots.attendance]},
 {kind:'market',line:[westJ,[-3.70,2.10],westFork,spots.nowcast]},
 {kind:'alley',line:[westFork,[-3.90,-1.50],[-3.90,-2.60],spots['owl-park-pipeline']]},
 {kind:'signal',line:[spots.fraud,[1.25,.38],[2.35,.48],signalJ,spots.attendance]},
 {kind:'garden',line:[signalJ,[4.25,-.65],[4.10,-2.05],spots['roll-call']]}
];
const civicNodes=streets.flatMap(s=>s.line).filter((p,i,all)=>all.findIndex(q=>q[0]===p[0]&&q[1]===p[1])===i);
const stationCircles=precincts.map(p=>[...p.c,p.radius]);
const norm=(x,z)=>Math.hypot(x,z);
const distanceSeg=(p,a,b)=>{const x=b[0]-a[0],z=b[1]-a[1],k=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*z)/Math.max(1e-8,x*x+z*z)));return norm(p[0]-a[0]-x*k,p[1]-a[1]-z*k)};
const safe=(a,b)=>{
  for(const c of stationCircles)if(distanceSeg(c,a,b)<c[2]+.46)return false;
  // The outer connection never traverses the crowded legacy city centre.
  if(distanceSeg([0,-.55],a,b)<3.58)return false;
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
function paths(angles=[]){return streetSpecs(angles).map(s=>s.line)}
function clearings(angles=[]){
 const out=[[0,-.38,3.7],[...perch,.68],...stationCircles.map(c=>[c[0],c[1],c[2]+.28])];
 for(const line of paths(angles))for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],n=Math.ceil(norm(b[0]-a[0],b[1]-a[1])/.28);for(let k=0;k<=n;k++){const t=k/n;out.push([a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t,.72])}}
 return out;
}
const P={slate:'#404b60',shade:'#222b3a',dark:'#303947',stone:'#66768a',edge:'#a2acb0',silver:'#c8d1cf',bronze:'#967a59',brass:'#c9ae75',patina:'#448d8a',glass:'#325d70',cyan:'#76dadd',warm:'#ffe1a6',plum:'#776c8f',moss:'#456e64',leaf:'#668d77',forest:'#34585b',sand:'#b6ad93',water:'#438b92'};
const C=k=>P[k]||k;
function rng(seed=91741){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
const solid=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.76,metalness:.10,emissive:0x29313b,emissiveIntensity:.12});
paintLit(solid,.22);coolShadow(solid,.016,.075,.36);
const glow=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});
let stoneGrain=null;
function architecturalTexture(){
 if(stoneGrain)return stoneGrain;
 const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d'),r=rng(1157);q.fillStyle='#c4c6bf';q.fillRect(0,0,256,256);
 const gray=['#9ea5a7','#b4b7b6','#dcdbcf','#8e999b','#e4dfd3'];
 for(let k=0;k<140;k++){let x=r()*256,y=r()*256,w=6+r()*35,h=3+r()*19;for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){const X=x+dx*256,Y=y+dy*256;if(X+w<0||X-w>256||Y+h<0||Y-h>256)continue;q.save();q.translate(X,Y);q.scale(1,h/w);const g=q.createRadialGradient(0,0,0,0,0,w);g.addColorStop(0,gray[k%gray.length]+'75');g.addColorStop(1,gray[k%gray.length]+'00');q.fillStyle=g;q.fillRect(-w,-w,w*2,w*2);q.restore()}}
 for(let j=0;j<3500;j++){q.fillStyle=j%4?'#69717535':'#f8f3df99';q.fillRect(r()*256,r()*256,.45+r()*1.5,.45+r()*1.5)}
 for(let j=0;j<29;j++){const x=r()*256,y=r()*256;q.strokeStyle=j%3?'#747a7b48':'#eee8d999';q.lineWidth=.42+r()*.5;q.beginPath();q.moveTo(x,y);q.quadraticCurveTo(x+15,y+(r()-.5)*2,x+25+r()*17,y+(r()-.5)*4);q.stroke()}
 stoneGrain=new THREE.CanvasTexture(c);stoneGrain.wrapS=stoneGrain.wrapT=THREE.RepeatWrapping;stoneGrain.colorSpace=THREE.SRGBColorSpace;stoneGrain.anisotropy=4;
 solid.map=stoneGrain;solid.bumpMap=stoneGrain;solid.bumpScale=.022;solid.needsUpdate=true;return stoneGrain;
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
   const c=document.createElement('canvas');c.width=c.height=512;const q=c.getContext('2d'),r=rng(72293);
   q.fillStyle='#879982';q.fillRect(0,0,512,512);
   const greens=['#9eac92','#728b78','#bdbea1','#8b9982','#526f68','#a39e80','#aab194'];
   for(let i=0;i<116;i++){let x=r()*512,y=r()*512,w=22+r()*73,h=7+r()*42,ang=r()*TAU;
    for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){const X=x+dx*512,Z=y+dz*512;if(X+w<0||X-w>512||Z+w<0||Z-w>512)continue;q.save();q.translate(X,Z);q.rotate(ang);q.scale(1,h/w);const g=q.createRadialGradient(0,0,0,0,0,w);g.addColorStop(0,greens[i%greens.length]+'88');g.addColorStop(1,greens[i%greens.length]+'00');q.fillStyle=g;q.fillRect(-w,-w,w*2,w*2);q.restore()}
   }
   // The tiny blades and flecks don't form repeated stars or brush streaks.
   for(let k=0;k<3400;k++){const x=r()*512,y=r()*512;q.strokeStyle=k%4?'#38574b36':'#d7d8b33c';q.lineWidth=.38+r()*.65;q.beginPath();q.moveTo(x,y);q.lineTo(x+2+r()*4,y-1-r()*3);q.stroke()}
   for(let k=0;k<600;k++){q.fillStyle=k%3?'#555e4c38':'#d9c6a670';q.fillRect(r()*512,r()*512,.6+r()*1.8,.7+r()*1.8)}
   meadowMap=new THREE.CanvasTexture(c);meadowMap.colorSpace=THREE.SRGBColorSpace;meadowMap.wrapS=meadowMap.wrapT=THREE.RepeatWrapping;meadowMap.anisotropy=4;
 }
 base.traverse(o=>{if(!o.isMesh||!o.userData.ground)return;const p=o.geometry.attributes.position,uv=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){uv[i*2]=p.getX(i)*.57;uv[i*2+1]=p.getZ(i)*.57;}
  o.geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2));o.material=new THREE.MeshStandardMaterial({map:meadowMap,vertexColors:!!o.geometry.attributes.color,roughness:.92});
 });
}
let pavementMat;
function pavement(){
 if(pavementMat)return pavementMat;
 const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d'),r=rng(72237);
 q.fillStyle='#cececc';q.fillRect(0,0,256,256);
 const shades=['#aaaeb1','#d8d1c7','#b6bbb9','#e8e4da','#b8c0c2'];
 for(let k=0;k<88;k++){let x=r()*256,y=r()*256,w=9+r()*50,h=5+r()*28;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const xx=x+a*256,yy=y+b*256;if(xx+w<0||xx-w>256||yy+h<0||yy-h>256)continue;q.save();q.translate(xx,yy);q.scale(1,h/w);const g=q.createRadialGradient(0,0,0,0,0,w);g.addColorStop(0,shades[k%5]+'77');g.addColorStop(1,shades[k%5]+'00');q.fillStyle=g;q.fillRect(-w,-w,w*2,w*2);q.restore()}}
 for(let k=0;k<3200;k++){const x=r()*256,y=r()*256;q.fillStyle=k%3?'#7c859027':'#faf9ed66';q.fillRect(x,y,.5+r()*1.7,.5+r()*1.7)}
 for(let k=0;k<23;k++){const y=k*11+r()*3;q.lineWidth=.38+r()*.55;q.strokeStyle=k%3?'#919b9b60':'#f9f1d8b0';q.beginPath();q.moveTo(0,y);q.bezierCurveTo(70,y+4*(r()-.5),170,y+4*(r()-.5),256,y);q.stroke()}
 for(let row=0;row<4;row++){const y=row*64,offset=row%2?32:0;for(let col=-1;col<4;col++){const x=col*96+offset;q.fillStyle=['#6b7c8412','#e6dfd516','#5c6e7916','#eee9dd12'][(row+col+4)%4];q.fillRect(x+1,y+1,94,62);q.strokeStyle='#6e79803a';q.lineWidth=1.0;q.strokeRect(x+.6,y+.6,95,63);q.strokeStyle='#eeeeec48';q.lineWidth=.65;q.beginPath();q.moveTo(x+2,y+2);q.lineTo(x+94,y+2);q.stroke()}}
 const tex=new THREE.CanvasTexture(c);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
 pavementMat=new THREE.MeshStandardMaterial({vertexColors:true,map:tex,bumpMap:tex,bumpScale:.012,roughness:.94,metalness:0,emissive:0x3a444c,emissiveIntensity:.12});paintLit(pavementMat,.30);return pavementMat;
}
class Batch{
 constructor(name,mat=solid,uv=mat===solid){this.name=name;this.mat=mat;this.uv=uv;this.arr=[];}
 geo(g,col,xyz=[0,0,0],rot=[0,0,0],scale=[1,1,1],world=null){
   if(g.index){const indexed=g;g=indexed.toNonIndexed();indexed.dispose();}
   g.scale(...scale);g.rotateX(rot[0]);g.rotateY(rot[1]);g.rotateZ(rot[2]);g.translate(...xyz);
   if(world){g.rotateY(world.yaw);g.translate(world.c[0],0,world.c[1]);}
   for(const k of Object.keys(g.attributes))if(!['position','normal'].includes(k))g.deleteAttribute(k);
   if(!g.attributes.normal)g.computeVertexNormals();
   const p=g.attributes.position,n=g.attributes.normal,cols=new Float32Array(p.count*3),uv=this.uv?new Float32Array(p.count*2):null,b=new THREE.Color(C(col)),tmp=new THREE.Color();
   for(let i=0;i<p.count;i++){let v=this.mat===glow?1:(.92+Math.max(0,n.getY(i))*.12-Math.max(0,-n.getY(i))*.18)*(1+Math.sin(p.getX(i)*19+p.getY(i)*12+p.getZ(i)*8)*.035);tmp.copy(b).multiplyScalar(v).toArray(cols,i*3);if(uv){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));if(ay>=ax&&ay>=az){uv[i*2]=p.getX(i)*.72;uv[i*2+1]=p.getZ(i)*.72}else if(ax>=az){uv[i*2]=p.getZ(i)*.78;uv[i*2+1]=p.getY(i)*.78}else{uv[i*2]=p.getX(i)*.78;uv[i*2+1]=p.getY(i)*.78}}}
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
function pose(p){const s=spots[p.id];return {c:p.c,yaw:Math.atan2(s[0]-p.c[0],s[1]-p.c[1])}}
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
 boulevard:{w:1.48,edge:'#b4b7a7',deck:'#70818e',rail:'brass',joint:.72},
 court:{w:1.19,edge:'#a9aa9f',deck:'#7a8182',joint:.63},
 promenade:{w:1.05,edge:'#9eaaa4',deck:'#596f7a',joint:.61},
 market:{w:.94,edge:'#b0ad99',deck:'#6d7775',joint:.56},
 alley:{w:.80,edge:'#929a91',deck:'#637875',joint:.70},
 signal:{w:.83,edge:'#8a98a1',deck:'#526a7d',rail:'cyan',joint:.59},
 garden:{w:.88,edge:'#9ca79a',deck:'#6a7f79',joint:.72},
 bridge:{w:1.08,edge:'#a4ada4',deck:'#5b727a',joint:.62}
};
function paving(B,ang){
 const block=[[-3.46,-.76],[-3.15,-2.41],[-1.72,-3.08],[1.79,-3.10],[2.52,-2.72],[3.46,-.98],[3.38,.80],[2.76,2.44],[1.61,2.54],[-1.42,2.55],[-2.80,1.91],[-3.45,.85]];
 flatPoly(B,block,'#535a66',.029);
 flatPoly(B,outset(block,.978),'#8a9390',.030);
 flatPoly(B,outset(block,.955),'#657582',.031);
 // The central civic court is an octagonal square, not a radial ring.
 const courtPad=clipCourt(court[0],court[1],1.52,.78,-.035);
 flatPoly(B,courtPad,'#a5aaa0',.035);
 flatPoly(B,outset(courtPad,.90,court),'#7f8889',.036);
 const specs=streetSpecs(ang);
 specs.forEach(({line,kind},i)=>{
   const style=STREET_STYLE[kind],w=style.w,y=.038+i*.00032,deck=w-.14;
   strip(B,line,w,style.edge,y);
   strip(B,line,deck,style.deck,y+.002);
   if(style.rail){
    const tint=style.rail==='brass'?'#c6b481':'#508d97';
    for(const side of [-1,1])strip(B,line,.023,tint,y+.004,side*(deck*.48-.02));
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
   strip(B,[at,v],.92,'#697782',.040);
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
   const pad=clipCourt(p[0],p[1],x,z,yaw);
   flatPoly(B,pad,'#a0a79a',.048);
   flatPoly(B,outset(pad,.86,p),'#788685',.049);
 }
 // Bronze-and-slate landing medallion. Its inner lines don't compete with
 // the true landing/project rings; they are just crafted civic paving.
 flatDisk(B,1.28,'#a2aaa5',...perch,.037,32);
 flatDisk(B,1.20,'#657985',...perch,.038,32);
 flatDisk(B,1.08,'#899995',...perch,.040,32);
 flatDisk(B,.92,'#586b79',...perch,.041,32);
 const compass=new THREE.RingGeometry(.78,.80,36);compass.rotateX(-Math.PI/2);B.geo(compass,'#bca477',[perch[0],.043,perch[1]]);
 flatDisk(B,.72,'#a18f79',...perch,.044,24);flatDisk(B,.61,'#657688',...perch,.045,24);flatDisk(B,.46,'#3f5263',...perch,.046,24);
 for(let k=0;k<12;k++){const a=k*TAU/12,dx=Math.sin(a),dz=Math.cos(a);const q=new THREE.PlaneGeometry(.028,.16);q.rotateX(-Math.PI/2);q.rotateY(a);B.geo(q,k%3===0?'#ba9d6b':'#849b9d',[perch[0]+dx*1.00,.047,perch[1]+dz*1.00])}
 // Three quieter bronze stone inserts frame the junction's axial sightline.
 for(const x of [-1.02,1.02]){
   const bar=new THREE.PlaneGeometry(.10,1.10);bar.rotateX(-Math.PI/2);
   B.geo(bar,'#b8a67c',[court[0]+x,.051,court[1]]);
 }

}
// Shared custom-sign atlas (one draw for six labels plus main gateway).
const signDefs=[];
function plaque(title,sub,x,y,z,w,h,yaw){signDefs.push({title,sub,x,y,z,w,h,yaw})}
function plaqueLocal(title,sub,p,x,y,z,w,h){const cos=Math.cos(p.yaw),sin=Math.sin(p.yaw);plaque(title,sub,p.c[0]+x*cos+z*sin,y,p.c[1]-x*sin+z*cos,w,h,p.yaw)}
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
 const col=variant%2?'#52766d':'#638d80';
 detail.sphere(.36*s,col,x,.97*s,z,[.97,1.25,.88],1);
 for(let k=0;k<3;k++){let a=k*TAU/3+variant*.6;detail.sphere(.22*s,k===1?'#7f9980':'#547a70',x+Math.sin(a)*.25*s,.80*s,z+Math.cos(a)*.23*s,[1.1,.75,.95],0)}
}
function parkDressing(legacy,mass,D,G,ang,cs){
 const rs=rng(1123),lines=paths(ang),centers=[],treeSites=[];
 const ok=(x,z,r)=>{
  if(norm(x,z)>R*shape(Math.atan2(z,x))*.88-r||norm(x,z+.2)<3.75+r)return false;
  if(stationCircles.some(c=>norm(x-c[0],z-c[1])<c[2]+r+.14))return false;
  if(lines.some(line=>line.slice(1).some((p,i)=>distanceSeg([x,z],line[i],p)<r+.68)))return false;
  if(centers.some(c=>norm(x-c[0],z-c[1])<c[2]+r+.30))return false;return true;
 };
 // Sculptural cypresses and planters around the edge, never in a route.
 const candidates=[[-7.0,2.05],[6.8,-1.4],[-5.8,-3.3],[-1.8,-6.3],[1.7,-6.35],[6.9,3.45],[4.9,5.1],[-1.55,6.65],[-6.9,3.5],[-.4,-6.45],[-6.0,1.65],[5.5,-4.0],[6.6,.18]];
 for(const [x,z] of candidates){if(!ok(x,z,.30))continue;centers.push([x,z,.3]);cs.push([x,z,.27]);const s=.82+rs()*.34;plantedGarden(mass,D,x,z,s,centers.length);treeSites.push([x,z,s]);if(centers.length>=8)break}
 // Fill the remaining landscaped coves with loose shrub groves on irregular
 // ellipses rather than repetition of the same circular tree stand.
 function bed(x,z,s,rot){
   const g=new THREE.CircleGeometry(.58*s,14);g.scale(1,.52,1);g.rotateX(-Math.PI/2);g.rotateY(rot);
   D.geo(g,'#556c5b',[x,.028,z]); 
   for(let k=0;k<5;k++){let a=k*TAU/5+rot,l=.19+.12*(k%2);D.sphere((.13+rs()*.065)*s,k%3===0?'#88a68e':k%3===1?'#517c70':'#7b9780',x+Math.cos(a)*l*s,.14*s,z+Math.sin(a)*l*.62*s,[1.3,.62,1],0)}
   // A few copper-bright flowers and rough stones at the bed's edge.
   for(let k=0;k<5;k++){let a=k*TAU/5+rot+.5,xx=x+Math.cos(a)*.44*s,zz=z+Math.sin(a)*.25*s;D.sphere(.057*s,k%2?'sand':'edge',xx,.054,zz,[1.3,.45,1],0);D.beam([xx,.035,zz],[xx+.035,.19*s,zz+.018],.015,'leaf',true);D.sphere(.025*s,k%2?'warm':'#d6a66d',xx+.035,.19*s,zz+.018,[1.2,.60,1],0)}
 }
 let extra=0;
 for(let k=0;k<280&&extra<14;k++){
   const a=rs()*TAU,r=4.07+rs()*3.10,x=Math.cos(a)*r,z=Math.sin(a)*r;
   const sz=.70+rs()*.42,rr=.32*sz;
   if(!ok(x,z,rr))continue;
   centers.push([x,z,rr]);cs.push([x,z,.17*sz]);bed(x,z,sz,rs()*TAU);extra++;
 }
 // Asymmetric low turf berms with unlit stone benches along the edges of
 // districts, not walkable route geometry.
 const benches=[[-2.5,5.42],[2.9,5.85],[-5.72,1.43],[6.22,3.3],[3.9,-5.25],[-1.3,-5.95]];
 for(const [x,z] of benches){if(!ok(x,z,.34))continue;centers.push([x,z,.34]);cs.push([x,z,.28]);const yaw=Math.atan2(-x,-z),T={c:[x,z],yaw},d=local(D,T);d.box(.55,.046,.22,'stone',0,.25,0);d.box(.52,.07,.04,'bronze',0,.315,-.095);for(const side of [-1,1]){d.box(.06,.22,.20,'shade',side*.21,.13,0);d.box(.055,.18,.045,'bronze',side*.23,.32,-.11)}}

 // Small garden beds, ivy-like shrubs and sculpted granite seating in quiet coves.
 const beds=[[-2.0,5.87],[6.5,3.3],[-5.92,2.0],[-1.30,-6.1],[1.72,-6.2],[5.4,-2.75],[-5.85,-2.75],[3.85,5.9]];
 for(const [x,z] of beds){if(!ok(x,z,.40))continue;centers.push([x,z,.40]);cs.push([x,z,.36]);mass.cyl(.35,.40,.16,'shade',x,.11,z,8);D.cyl(.355,.355,.048,'edge',x,.205,z,8);
  for(let j=0;j<5;j++){let a=j*TAU/5;D.sphere(.16,j%2?'#6f9481':'#426b66',x+Math.sin(a)*.15,.29+rs()*.055,z+Math.cos(a)*.15,[1.2,.66,1.1],0)}
 }
 // Warm lamps illuminate junctions without adding live lights. Place adjacent
 // to the promenade, always outside the walking width.
 const lamps=[];
 for(let j=0;j<civicNodes.length;j+=2){const [x,z]=civicNodes[j],l=norm(x,z),xx=x+(x/l)*.76,zz=z+(z/l)*.76;
  if(!ok(xx,zz,.13))continue;centers.push([xx,zz,.14]);cs.push([xx,zz,.12]);lamp(D,xx,zz,.57);G.cyl(.058,.058,.095,'warm',xx,.645,zz,6);lamps.push([xx,zz])
 }
 return treeSites;
}
function pavementJoints(parent,ang){
 const B=new Batch('DataSliceDetailPavingJoints',pavement(),true),G=new Batch('DataSliceDetailPathInlays',glow);
 for(const {line,kind} of streetSpecs(ang)){
   const style=STREET_STYLE[kind],spacing=style.joint,deck=style.w-.14;let segCursor=0;
   for(let i=1;i<line.length;i++){
     const a=line[i-1],b=line[i],dx=b[0]-a[0],dz=b[1]-a[1],L=norm(dx,dz),yaw=Math.atan2(dx,dz);
     for(let k=1;k<Math.ceil(L/spacing);k++){
       const t=k/(Math.ceil(L/spacing)),x=a[0]+dx*t,z=a[1]+dz*t;
       if(t*L<.32||(1-t)*L<.32)continue;
       // The pavement itself stays one perfectly flat collision-free ribbon.
       const g=new THREE.PlaneGeometry(Math.max(.35,deck-.09),.022);g.rotateX(-Math.PI/2);g.rotateY(yaw);
       B.geo(g,'#4c5864',[x,.051,z]);
       if(style.rail&&(segCursor+k)%3===0){const nx=dz/L,nz=-dx/L,o=deck*.37;for(const side of [-1,1]){
         G.box(.036,.008,.079,'#67a1a7',x+nx*side*o,.054,z+nz*side*o,yaw);
       }}
     }segCursor+=Math.ceil(L/spacing);
   }
 }
 B.finish(parent);G.finish(parent);
}

function landingGarden(D){
 // Deliberately below .2 units: an ornamental border, not blocking props.
 const rr=rng(71822);
 for(const [x,z] of [[-1.48,6.36],[-1.72,5.99],[-.99,6.78],[1.24,6.66],[1.65,6.23]]){
   const g=new THREE.CircleGeometry(.32,11);g.scale(1,.55,1);g.rotateX(-Math.PI/2);D.geo(g,'#607c6b',[x,.029,z]);
   const pp=[],ix=[];for(let j=0;j<9;j++){const a=rr()*TAU,rad=.07+rr()*.14,x0=x+Math.cos(a)*rad,z0=z+Math.sin(a)*rad*.65,h=.09+rr()*.11,dx=Math.cos(a),dz=Math.sin(a),w=.029;const i=pp.length/3;
     pp.push(x0-dz*w,.033,z0+dx*w,x0+dz*w,.033,z0-dx*w,x0+dx*.09,h+.035,z0+dz*.09,x0+dx*.04,.075,z0+dz*.04);ix.push(i,i+1,i+3,i,i+3,i+2,i+3,i+1,i+2);}
   const blade=new THREE.BufferGeometry();blade.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));blade.setIndex(ix);blade.computeVertexNormals();D.geo(blade,'#8ba48a');
   for(let j=0;j<3;j++){const a=rr()*TAU,rad=.09+rr()*.14,xx=x+Math.cos(a)*rad,zz=z+Math.sin(a)*rad*.6,h=.10+rr()*.07;D.beam([xx,.03,zz],[xx,h,zz],.012,'leaf',true);D.sphere(.023,j%2?'warm':'#c7d7ba',xx,h,zz,[1.2,.66,1.1],0);}
 }
}

function gateway(mass,D,G){
 // Signal Gate: slender asymmetrical skyline fins framing the first view.
 // A clear 2.0-unit aperture; the sideposts sit outside both walk lanes.
 const z=4.05,cx=.18;
 for(const side of [-1,1]){const x=cx+side*1.35;mass.box(.32,.13,.46,'shade',x,.095,z);mass.box(.25,1.48,.28,'stone',x,.88,z);
   mass.geo(new THREE.BoxGeometry(.11,1.14,.21),'dark',[x+side*.20,.79,z-.10],[0,0,-side*.14]);
   D.box(.045,1.29,.041,'bronze',x+side*.09,.92,z+.15);D.box(.07,1.30,.034,'glass',x-side*.055,.91,z+.16);G.box(.022,.94,.038,'cyan',x-side*.055,.92,z+.18);
   D.box(.33,.07,.32,'brass',x,1.57,z);
   mass.beam([x,1.65,z],[cx+side*.76,2.02,z],.19,'stone');
   D.beam([x,1.70,z+.033],[cx+side*.76,2.06,z+.033],.05,'brass');
 }
 mass.beam([cx-.76,2.02,z],[cx+.76,2.02,z],.18,'shade');
 D.box(1.48,.07,.20,'bronze',cx,2.09,z);
 D.box(1.18,.24,.07,'dark',cx,1.98,z+.13);
 G.box(1.36,.016,.029,'cyan',cx,1.82,z+.14);
 D.cyl(.12,.16,.055,'brass',cx,2.17,z,10);
 D.torus(.17,.021,'brass',cx,2.32,z,0,0,0,TAU,16);
 G.sphere(.068,'cyan',cx,2.32,z,[1,1,.44],1);
 plaque('SIGNAL HARBOUR','DATA · THE CENTRAL CITY',cx,1.98,z+.175,1.12,.196,0);
}
function farArchitecture(parent,trees=[]){
 const F=new Batch('DataSliceFar');
 for(const p of precincts){
  const q=local(F,pose(p));
  const c=p.kind;
  if(c==='observatory'){q.cyl(.82,.92,.19,'stone',0,.13,0,8);q.cyl(.58,.67,.65,'stone',0,.51,0,8);q.lathe([[.59,0],[.57,.14],[.44,.33],[.15,.48],[0,.50]],8,'patina',0,.845,0);q.cyl(.024,.024,.47,'bronze',0,1.67,0,5);q.torus(.35,.052,'bronze',0,1.80,0,0,0,-.34,TAU,9);}
  else if(c==='mosaic'){q.box(1.65,.19,1.10,'stone',0,.13,0);for(let i=0;i<3;i++){let x=(i-1)*.45,h=[.72,1.16,.91][i];q.box(.40,h+.23,.77,['patina','plum','#89735c'][i],x,.36+h/2,-.14);q.box(.46,.1,.80,'stone',x,.49+h,-.14)}}
  else if(c==='arena'){q.geo(new THREE.CylinderGeometry(.85,.9,.16,10),'stone',[0,.13,0],[0,0,0],[1,1,.82]);q.geo(new THREE.CylinderGeometry(.69,.73,.12,10),'patina',[0,.27,0],[0,0,0],[1,1,.78]);q.box(.77,.30,.18,'stone',0,.66,-.74);q.geo(arenaRoof(8),'dark');for(const x of [-.65,.65]){q.box(.06,.9,.06,'bronze',x,.64,-.45);q.box(.18,.10,.11,'warm',x,1.1,-.42)}}
  else if(c==='gauge'){q.cyl(.7,.82,.20,'stone',0,.125,0,8);q.cyl(.27,.42,.80,'stone',0,.79,0,6);q.torus(.51,.075,'bronze',0,1.29,0,0,0,0,TAU,10);q.cyl(.44,.44,.07,'glass',0,1.29,-.042,9,Math.PI/2)}
  else if(c==='spring'){q.geo(new THREE.CylinderGeometry(.79,.83,.18,12),'stone',[0,.18,0],[0,0,0],[1,1,.8]);q.geo(new THREE.CylinderGeometry(.68,.68,.026,12),'water',[0,.282,0],[0,0,0],[1,1,.8]);q.sphere(.44,'#a4b6b4',0,.42,0,[1.2,.50,.70],0);q.sphere(.20,'#aebeba',.36,.44,.04,[1,.8,.92],0);q.box(.16,.78,.18,'stone',-.68,.50,-.45);q.box(.16,.78,.18,'stone',.68,.50,-.45);q.torus(.68,.075,'stone',0,.90,-.45,0,0,0,Math.PI,7)}
  else{q.box(1.64,.19,1.08,'stone',0,.13,0);for(let i=0;i<3;i++){let x=(i-1)*.48,h=.55+i*.28,z=-.13-i*.09,co=['#957050','#a4b4bb','#caa866'][i];q.box(.38,h,.60,co,x,.25+h/2,z);q.box(.45,.075,.68,'stone',x,.28+h,z);q.cyl(.15,.15,.07,co,x,.39+h,z,6,Math.PI/2)}}
 }
 for(const side of [-1,1]){const x=.18+side*1.35;F.box(.30,1.65,.31,'stone',x,.85,4.05);F.beam([x,1.65,4.05],[.18+side*.76,2.02,4.05],.19,'stone');}
 F.beam([-.58,2.02,4.05],[.94,2.02,4.05],.19,'shade');F.torus(.17,.032,'bronze',.18,2.32,4.05,0,0,0,TAU,8);
 for(const [x,z,s] of trees){F.cyl(.022*s,.035*s,.82*s,'#655b53',x,.50*s,z,5);F.sphere(.38*s,'#638d80',x,.93*s,z,[.97,1.2,.9],0)}
 const m=F.finish(parent);if(m)m.visible=false;
}

function build(legacyDress,ang=[],{phone=false}={}){
 signDefs.length=0;architecturalTexture();
 // Keep every live city screen, HQ crow and drone. Remove redundant old
 // central vegetation after the enlargement; near/far city objects retain
 // their existing references, animation and collision metadata.
 const u=legacyDress.userData,city=u.city;
 if(city)for(const c of [...legacyDress.children])if(c!==city&&c!==u.hqCrow&&c!==u.drone&&!c.userData.noCollide)legacyDress.remove(c);
 const mass=new Batch('DataSliceDetailMass'),pav=new Batch('DataSlicePaving',pavement(),true),details=[],G=new Batch('DataSliceDetailGlow',glow),park=new Batch('DataSliceDetailPark');
 paving(pav,ang);
 const cs=[];
 for(const p of precincts){
   const T=pose(p),D=new Batch('DataSliceDetail'+p.kind),A=local(mass,T),d=local(D,T),g=local(G,T);
   art[p.kind](A,d,g);
   const signs={
      observatory:[0,.43,.706,.55,.157],mosaic:[0,.41,.477,.61,.15],arena:[0,.66,-.635,.65,.20],
      gauge:[0,.76,.303,.55,.14],spring:[0,.51,.613,.62,.172],medallion:[0,.44,.527,.77,.127]
   };
   plaqueLocal(p.title,p.subtitle,T,...signs[p.kind]);
   cs.push([...p.c,p.radius*.88]);
   details.push(D);
 }
 gateway(mass,park,G);cs.push([-1.17,4.05,.22],[1.53,4.05,.22]);
 const trees=parkDressing(legacyDress,mass,park,G,ang,cs);landingGarden(park);
 // Path stones, buildings, glow and signs are deliberately few merged draw
 // calls. Real colliders sit in a single explicit local group, independent of
 // whichever decorative layers are hidden for map/off-island rendering.
 mass.finish(legacyDress);pav.finish(legacyDress);for(const D of details)D.finish(legacyDress);park.finish(legacyDress);G.finish(legacyDress);signage(legacyDress);pavementJoints(legacyDress,ang);farArchitecture(legacyDress,trees);
 // Keep the hand-painted repeat texture and actual bevels at phone size.
 // Avoid derivative-based normal perturbation from the same grayscale
 // map on every fragment; desktop retains the original material.
 if(phone)for(const m of [solid,pavementMat]){m.bumpMap=null;m.needsUpdate=true;}
 const collider=new THREE.Group();collider.name='DataSliceColliders';collider.userData.colliders=cs;legacyDress.add(collider);
}
const views=Object.fromEntries([['fraud',.22],...precincts.map(p=>[p.id,pose(p).yaw])]);
export const DATA_SLICE={id:'data',radius:R,shape,perch,spots,paths,clearings,build,bakeR:10.1,views,terrainMaterial};
