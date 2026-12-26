// Original Keeper's coastal campus. One opaque atlas batch, exactly modeled
// terrain/structure contacts; dynamic relay/screens/bulbs stay their own roots.
import * as T from './vendor/three.module.min.js';
import {coastArt,coastDusk,coastFoundation,coastHarbor,coastMaterial,coastUV} from './coast-greybox.js';
import {mergeVertices} from './vendor/jsm/BufferGeometryUtils.js';
import {COAST_BAKE} from './coast-campus-bake.js';
import {COAST_HARBOR_BAKE} from './coast-harbor-bake.js';
import {SIGNAL_HERO_MESH} from './signal-hero-mesh-data.js';
const shade=new T.Vector3(-.58,.84,.38).normalize();
const RGB={limestone:'#eee3ca',plaster:'#e5e2d7',roof:'#86a6a3',timber:'#b8a08b',brass:'#e3c99c',dark:'#83918d',leaf:'#a9c198',moss:'#b2c7a3',terracotta:'#dab49a',white:'#ffffff'};
const C=(hex)=>new T.Color(RGB[hex]||hex);
class NativeBatch {
 constructor(){this.p=[];this.n=[];this.uv=[];this.col=[];this.owners=[];}
 authored(data){const dec=(s,C)=>new C(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),p=dec(data.positions,Int16Array),n=dec(data.normals,Int8Array),c=dec(data.colors,Uint8Array),index=dec(data.index,Uint16Array),uv=dec(data.uv,Uint16Array);for(const k of index){const i=k*3;for(let j=0;j<3;j++){this.p.push(p[i+j]*.001);this.n.push(n[i+j]/127);this.col.push(c[i+j]/255);}this.uv.push(uv[k*2]/65535,uv[k*2+1]/65535);}}
 add(g,matrix=new T.Matrix4(),tile=10,tint='#ffffff',owner=null,sourceMaterial=null){
  let geo=g.index?g.toNonIndexed():g.clone();geo.applyMatrix4(matrix);if(!geo.getAttribute('normal'))geo.computeVertexNormals();const p=geo.attributes.position,n=geo.attributes.normal,old=geo.attributes.color,uv=geo.attributes.uv,lo=new T.Vector3(Infinity,Infinity,Infinity),hi=new T.Vector3(-Infinity,-Infinity,-Infinity),v=new T.Vector3(),normal=new T.Vector3(),color=C(tint),start=this.p.length/9;
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);lo.min(v);hi.max(v);}const L=hi.clone().sub(lo),normalMat=sourceMaterial?.isMeshStandardMaterial;
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);normal.fromBufferAttribute(n,i).normalize();this.p.push(...v.toArray());this.n.push(...normal.toArray());let c=color.clone();if(old&&sourceMaterial?.vertexColors)c.multiply(new T.Color().fromBufferAttribute(old,i));if(sourceMaterial?.color)c.multiply(sourceMaterial.color);const k=sourceMaterial?.isMeshBasicMaterial?1:coastDusk()?.60+.29*Math.max(0,normal.dot(shade)):.70+.30*Math.max(0,normal.dot(shade));c.multiplyScalar(k);if(sourceMaterial?.emissive&&sourceMaterial.emissiveIntensity)c.add(sourceMaterial.emissive.clone().multiplyScalar(.12*sourceMaterial.emissiveIntensity));if(tile===5||tile===6)c.multiplyScalar(.31+.045*Math.sin(v.x*7.1+v.z*4.8)+.025*Math.cos(v.y*11.6-v.x*3.7));this.col.push(...c.toArray());
   // Project along the dominant world plane. Different elevation/width
   // material charts are deliberate; roof/arch use supplied primitive UVs.
   let u=0,w=0;if(tile===10){u=w=.5;}else if(uv&&/Cylinder|Icosahedron|Sphere/.test(g.type)){u=uv.getX(i);w=uv.getY(i);}else{const nx=Math.abs(normal.x),ny=Math.abs(normal.y),nz=Math.abs(normal.z);if(ny>=nx&&ny>=nz){u=(v.x-lo.x)/(L.x||1);w=(v.z-lo.z)/(L.z||1);}else if(nx>=nz){u=(v.z-lo.z)/(L.z||1);w=(v.y-lo.y)/(L.y||1);}else{u=(v.x-lo.x)/(L.x||1);w=(v.y-lo.y)/(L.y||1);}}
   // One mineral stone on narrow corners/jambs and individual voussoirs;
   // coursed stone on actual broad surfaces only. Foliage uses vertex
   // pigment, avoiding texture seams on faceted little crown lobes.
   const ax=Math.abs(normal.x),ay=Math.abs(normal.y),az=Math.abs(normal.z),dims=ay>=ax&&ay>=az?[L.x,L.z]:ax>=az?[L.z,L.y]:[L.x,L.y];
   const effective=tile===5||tile===6?10:tile===0&&Math.min(...dims)<.52?7:tile;this.uv.push(...coastUV(effective,effective===10?.5:u,effective===10?.5:w));
  }
  const end=this.p.length/9;if(owner)this.owners.push({start,end,owner});geo.dispose();
 }
 mesh(){let geo=new T.BufferGeometry();for(const [key,data,size]of [['position',this.p,3],['normal',this.n,3],['color',this.col,3],['uv',this.uv,2]])geo.setAttribute(key,new T.Float32BufferAttribute(data,size));if(coastFoundation()){const old=geo;geo=mergeVertices(old,1e-6);old.dispose();}geo.computeBoundingSphere();const m=new T.Mesh(geo,coastMaterial());m.name='AiCoastCampus';m.userData.noCollide=true;m.userData.terrainCameraSolid=true;m.userData.coastTriangles=this.p.length/9;m.castShadow=false;m.receiveShadow=false;const owners=this.owners,base=T.Mesh.prototype.raycast;m.raycast=function(ray,out){const hits=[];base.call(this,ray,hits);for(const h of hits){const o=owners.find(a=>h.faceIndex>=a.start&&h.faceIndex<a.end);if(o)h.object=o.owner;out.push(h)}};return m;}
}
const frame=(x,y,z,yaw=0)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw),new T.Vector3(1,1,1));
function triGeo(points,faces){const p=[];for(const f of faces)for(const i of f)p.push(...points[i]);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g;}
function modelVillage(b,heightAt,cols,far=false,crowns=null){
 let activeBatch=b;const add=(g,base,tile,tint,local=new T.Matrix4())=>{activeBatch.add(g,base.clone().multiply(local),tile,tint);g.dispose()};
 function B(base,x,y,z,w,h,d,tile,c){add(new T.BoxGeometry(w,h,d),base,tile,c,frame(x,y,z));}
 function cyl(base,x,y,z,rt,rb,h,tile,c,n=8){add(new T.CylinderGeometry(rt,rb,h,n),base,tile,c,frame(x,y,z));}
 function beam(base,a,d,r,tile,c,n=6){const v=new T.Vector3(...d).sub(new T.Vector3(...a)),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize()),m=new T.Matrix4().compose(new T.Vector3(...a).addScaledVector(v,.5),q,new T.Vector3(1,1,1));add(new T.CylinderGeometry(r,r*1.12,v.length(),n),base,tile,c,m);}
 const addCol=(base,x,z,r)=>{if(far)return;const p=new T.Vector3(x,0,z).applyMatrix4(base);cols.push([p.x,p.z,r]);};
 const wallCols=(base,a,d,r=.20)=>{const L=Math.hypot(d[0]-a[0],d[1]-a[1]),n=Math.ceil(L/(r*1.65));for(let k=0;k<=n;k++)addCol(base,a[0]+(d[0]-a[0])*k/n,a[1]+(d[1]-a[1])*k/n,r);};
 function hip(base,w,d,h,rise,tile,c,ridgeWidth=w*.54){const x=w/2,z=d/2,R=ridgeWidth/2,v=[[-x,h,-z],[x,h,-z],[x,h,z],[-x,h,z],[-R,h+rise,0],[R,h+rise,0]];add(triGeo(v,[[0,4,5],[0,5,1],[1,5,2],[2,5,4],[2,4,3],[3,4,0]]),base,tile,c);B(base,0,h-.04,0,w+.08,.10,d+.08,3,'timber');beam(base,[-R,h+rise,0],[R,h+rise,0],.045,4,'brass');}
 function gable(base,w,d,h,rise,tile,c){const x=w/2,z=d/2,v=[[-x,h,-z],[x,h,-z],[x,h,z],[-x,h,z],[0,h+rise,-z],[0,h+rise,z]];add(triGeo(v,[[0,5,4],[0,3,5],[4,2,1],[4,5,2]]),base,tile,c);add(triGeo([v[0],v[1],v[4],v[3],v[5],v[2]],[[0,2,1],[3,5,4]]),base,0,'limestone');beam(base,[0,h+rise,-z],[0,h+rise,z],.04,4,'brass');}
 function arch(base,cx,z,baseY,r,thick,depth,tile=0){const count=far?4:9;for(let j=0;j<count;j++){const a=Math.PI*j/count+.010,b0=Math.PI*(j+1)/count-.010;const f=(rad,t,zz)=>[cx+Math.cos(t)*rad,baseY+Math.sin(t)*rad,zz],A=f(r,a,z-depth/2),B0=f(r,b0,z-depth/2),C0=f(r+thick,b0,z-depth/2),D=f(r+thick,a,z-depth/2),E=f(r,a,z+depth/2),F=f(r,b0,z+depth/2),G=f(r+thick,b0,z+depth/2),H=f(r+thick,a,z+depth/2);add(triGeo([A,B0,C0,D,E,F,G,H],[[0,2,3],[0,1,2],[4,6,5],[4,7,6],[0,5,1],[0,4,5],[3,6,7],[3,2,6],[0,7,4],[0,3,7],[1,6,2],[1,5,6]]),base,tile,j===4?'#fff0d3':'limestone');}}
 const baseAt=(x,z,yaw=0)=>frame(x,(heightAt(x,z)??.02)-.018,z,yaw);
 function foundation(base,w,d){B(base,0,-.22,0,w,.46,d,8,'#c4c1ae');B(base,0,.04,0,w+.09,.11,d+.09,0,'limestone');}
 function chimney(base,x,z,y){B(base,x,y+.2,z,.30,.58,.30,9,'terracotta');B(base,x,y+.52,z,.39,.13,.39,0,'limestone');B(base,x,y+.60,z,.26,.055,.26,8,'dark');}
 function bays(base,w,d,h,n=2){const z=d/2-.13,each=w/n,r=each*.38;for(let i=0;i<n;i++){const cx=-w/2+each*(i+.5);arch(base,cx,z,h*.57,r,.12,.20);for(const xx of [cx-r-.06,cx+r+.06]){B(base,xx,h*.28,z,.17,h*.56,.22,0,'limestone');B(base,xx,.055,z,.29,.10,.32,8,'#e2d8bd');addCol(base,xx,z,.13);}}B(base,0,h-.08,z,w,.16,.25,3,'timber');}
 function loggia(x,z,yaw,w,d,h,kind){const base=baseAt(x,z,yaw);foundation(base,w,d);B(base,0,h*.5,-d/2+.12,w,h,.24,0,'plaster');for(const sg of [-1,1])B(base,sg*(w/2-.12),h*.43,0,.24,h*.86,d,0,'limestone');wallCols(base,[-w/2+.12,-d/2+.12],[w/2-.12,-d/2+.12]);for(const sg of [-1,1])wallCols(base,[sg*(w/2-.12),-d/2+.12],[sg*(w/2-.12),d/2-.24]);bays(base,w,d,h,kind==='exchange'?2:1);hip(base,w+.25,d+.21,h+.02,kind==='exchange'?.65:.44,2,'roof',w*.62);if(!far)for(const sg of [-1,1]){B(base,sg*(w*.34),.24,-d*.13,w*.23,.30,.50,3,'timber');B(base,sg*(w*.34),.43,-d*.13,w*.20,.07,.54,4,'brass');}if(kind==='exchange'){chimney(base,-w*.32,-d*.30,h+.30); // physical receiver dish and bench in open gallery
   cyl(base,.34,.55,.18,.16,.15,.12,4,'brass');beam(base,[.34,.56,.18],[.34,.83,.18],.045,4,'brass');const dish=new T.SphereGeometry(.28,far?6:10,far?3:5,0,Math.PI*2,0,Math.PI/2);dish.scale(1,.38,1);dish.rotateX(Math.PI*.62);add(dish,base,4,'brass',frame(.34,.88,.18));B(base,-.37,.74,-.39,.24,.40,.10,8,'dark');}else{cyl(base,0,.48,.09,.21,.16,.23,0,'limestone');beam(base,[0,.62,.09],[0,.91,.09],.04,4,'brass');cyl(base,0,.95,.09,.17,.12,.10,4,'brass');}}
 // Harbor composition: one actual open-sided signal exchange, with its
 // receiving apparatus on the opposite shelf. No roof over the public lane.
 // Original artisan quay: a single modeled settlement shell with deep
 // jambs, visibly recessed glazing, stone plinth and interlocked roof masses.
 // The signal workroom faces the actual ascending lane, no overhead span.
 function courseWall(base,cx,cz,w,h,d,axis=0){
  const m=base.clone().multiply(frame(cx,0,cz,axis));B(m,0,h/2,0,w,h,d,0,'#d6c7a6');
  // Integral battered stone base: three deliberately varied courses, returns
  // and coping; wall volume remains continuously solid behind the stones.
  const rows=far?1:3;
  for(let r=0;r<rows;r++){const y=.07+r*.13,step=far?w/3:.30,nt=Math.max(2,Math.round(w/step));for(let j=0;j<nt;j++){const span=w/nt,xx=-w/2+span*(j+.5),d0=d+.035+.025*(1-r/rows);B(m,xx,y,0,span-.016,.115,d0,7,((j+r)%3===0?'#c9b99a':'#d9ccad'));}}
  B(m,0,.41,0,w+.055,.08,d+.12,7,'#c7bea3');
 }
 function recessWindow(base,x,y,z,w,h,yaw=0,lit=false){
  const m=base.clone().multiply(frame(x,y,z,yaw)),edge=.055;
  B(m,0,0,.012,w+.09,h+.11,.045,8,'#46565d');
  B(m,0,0,.039,w,h,.045,lit?4:8,lit?'#c7aa6a':'#566d75');
  for(const sg of [-1,1])B(m,sg*(w/2+edge*.5),0,.083,edge,h+.13,.10,3,'#c2a47d');
  B(m,0,h/2+.03,.083,w+.16,edge,.11,3,'#b59c76');
  B(m,0,-h/2-.036,.10,w+.17,.074,.18,7,'#c7c0a6');
  if(!far){B(m,0,0,.10,.031,h,.06,3,'#ad9270');B(m,0,0,.10,w,.032,.06,3,'#ad9270');}
 }
 function copperDoor(base,x,z,w,h,yaw=0){
  const m=base.clone().multiply(frame(x,0,z,yaw));B(m,0,h/2,0,w+.12,h+.12,.11,8,'#5a5b59');
  B(m,0,h*.47,.07,w,h*.94,.10,3,'#a68061');
  for(const sg of [-1,1])B(m,sg*(w/2+.04),h*.52,.14,.09,h+.08,.16,0,'#e0cba4');
  B(m,0,h+.034,.15,w+.16,.11,.20,7,'#e1d0af');
  if(!far){for(let j=-1;j<=1;j++)B(m,j*w*.26,h*.48,.13,.018,h*.88,.028,11,'#86745d');B(m,0,h*.22,.17,w,.038,.05,4,'#a0a192');cyl(m,w*.33,h*.56,.15,.035,.035,.07,4,'brass',6);}
 }
 function harborHall(){const base=baseAt(.12,-4.55,0),w=2.43,d=2.94,h=1.67;foundation(base,w,d);
  // Deep shelter along west and north: two offset building masses, a dark
  // covered workshop facing the actual route, and a compact signal loft.
  courseWall(base,0,-d/2+.14,w,h,.28);courseWall(base,-w/2+.15,0,d,h,.30,Math.PI/2);
  wallCols(base,[-w/2+.15,-d/2+.14],[w/2-.12,-d/2+.14]);wallCols(base,[-w/2+.15,-d/2+.14],[-w/2+.15,d/2-.13]);
  const east=base.clone().multiply(frame(w/2-.13,0,0,Math.PI/2));
  // Big portal at the street-facing midpoint, two thick pier jambs and a
  // recessed rear workbench; actual open, no faux texture hole.
  for(const z of [-1.10,1.10]){B(east,z,.62,0,.35,1.24,.32,0,'#ded0b0');B(east,z,.07,0,.48,.13,.45,7,'#c5bd9e');B(east,z,1.25,0,.46,.11,.40,7,'#caba9a');addCol(east,z,0,.18);}
  arch(east,0,.02,1.15,.83,.22,.34);B(east,0,1.97,0,2.43,.18,.37,3,'#b89a74');
  // South bay is a stone front portal and one narrow door; the deep jamb
  // transitions into the dark timber-framed apparatus gallery.
  const front=base.clone().multiply(frame(0,0,d/2-.13));for(const sg of [-1,1]){B(front,sg*.85,.68,0,.40,1.36,.33,0,'#dfceb2');B(front,sg*.85,.10,0,.51,.19,.42,7,'#c4b99b');addCol(front,sg*.85,0,.18);}
  arch(front,0,0,1.12,.61,.22,.30);B(front,0,1.79,0,w,.20,.34,3,'#ac8e6b');
  // A proper raked eave and asymmetric layered slate roof by silhouette.
  hip(base,w+.34,d+.33,2.06,.66,1,'#a3b8b0',w*.48);
  const loft=base.clone().multiply(frame(-.20,0,-.46));B(loft,0,2.25,0,1.16,.62,1.43,3,'#c2a88a');for(const sg of [-1,1])recessWindow(loft,sg*.61,2.31,0,.69,.28,sg*Math.PI/2,true);gable(loft,1.38,1.64,2.57,.42,1,'#94b5ac');chimney(base,-w*.36,-d*.35,2.48);
  if(!far){for(const z of [-d*.35,0,d*.35])beam(base,[-w*.49,1.94,z],[w*.49,1.94,z],.04,3,'timber',5);recessWindow(base,-w*.48,1.15,-.35,.44,.55,-Math.PI/2,false);recessWindow(base,0,1.20,-d*.48,.84,.52,Math.PI,true);}
  // Visible hand-worked signal equipment: angled brass receiving dish,
  // dark workbench and a physical spool/lens rack rather than UI labels.
  B(base,.30,.25,.39,.98,.43,.70,3,'#9b795f');B(base,.30,.49,.39,1.08,.085,.77,7,'#b8b89d');cyl(base,.50,.61,.40,.26,.19,.16,4,'#d2b475');beam(base,[.50,.69,.40],[.50,1.07,.40],.058,4,'brass');const dish=new T.SphereGeometry(.43,far?8:16,far?3:6,0,Math.PI*2,0,Math.PI/2);dish.scale(1,.32,1);dish.rotateZ(-Math.PI*.32);add(dish,base,4,'#d8c58a',frame(.62,1.12,.40));const rim=new T.TorusGeometry(.40,.025,5,far?12:18);rim.rotateY(Math.PI*.56);add(rim,base,8,'#735b3e',frame(.67,1.12,.40));
  B(base,-.55,.26,.39,.70,.44,.65,3,'#8a715f');B(base,-.55,.51,.39,.79,.08,.73,4,'#b2b096');for(let j=0;j<(far?2:3);j++){cyl(base,-.75+j*.22,.60,.38,.09,.09,.11,4,'brass',8);B(base,-.77+j*.22,.52,.19,.15,.05,.16,3,'#a98b61');}
 }
 // Harbor landing silhouette: compact watch-house on the already raised
 // windbreak terrace, with grounded corner courses, open frontage toward
 // the landing and a long integrated low planter. No lane or air dock moved.
 function watchHouse(){const base=baseAt(-.82,4.98,.10),w=1.33,d=1.22,h=1.29;foundation(base,w,d);courseWall(base,0,-d/2+.13,w,h,.25);courseWall(base,-w/2+.12,0,d,h,.23,Math.PI/2);courseWall(base,w/2-.12,0,d,h,.23,Math.PI/2);wallCols(base,[-w/2+.12,-d/2+.13],[w/2-.12,-d/2+.13]);for(const sg of [-1,1])wallCols(base,[sg*(w/2-.12),-d/2+.13],[sg*(w/2-.12),d/2-.10]);B(base,0,.70,d/2-.12,w,h,.22,0,'#d9c6a2');copperDoor(base,.35,d/2+.025,.46,.83);recessWindow(base,-.39,.78,d/2+.025,.38,.42,0,true);gable(base,w+.24,d+.28,h+.10,.67,1,'#9eaca2');chimney(base,-.52,-.39,h+.44);recessWindow(base,.0,.93,-d/2-.02,.45,.42,Math.PI,false);recessWindow(base,w/2+.035,.91,.0,.50,.50,Math.PI/2,true);wallCols(base,[-w/2+.10,d/2-.12],[w/2-.10,d/2-.12]);}
 // Right hillside threshold: a roofed receiving instrument recess built into
 // the garden shelf. Framing is from genuine architecture and planting, not
 // a forced camera view or crossing the main lane.
 function gardenSignalShelter(){const base=baseAt(2.55,4.52,.04),w=1.14,d=.66,h=1.18;foundation(base,w,d);courseWall(base,0,-d/2+.09,w,h,.18);for(const sg of [-1,1])courseWall(base,sg*(w/2-.09),0,d,h,.18,Math.PI/2);wallCols(base,[-w/2+.09,-d/2+.09],[w/2-.09,-d/2+.09]);for(const sg of [-1,1])wallCols(base,[sg*(w/2-.09),-d/2+.09],[sg*(w/2-.09),d/2-.09]);for(const sg of [-1,1]){B(base,sg*.45,.47,d/2-.09,.20,.94,.21,7,'#dbc9a5');addCol(base,sg*.45,d/2-.09,.11);}arch(base,0,d/2-.08,.77,.31,.13,.21,7);hip(base,w+.20,d+.25,h+.04,.43,1,'#9eafa6',.60);B(base,0,.23,.00,.76,.40,.48,3,'#977b5e');B(base,0,.44,.00,.84,.08,.52,7,'#d2c29d');cyl(base,0,.58,.00,.17,.14,.18,4,'brass',9);const lens=new T.SphereGeometry(.22,far?8:12,far?4:6);lens.scale(1,.45,1);add(lens,base,4,'#ddc487',frame(0,.70,.00));}
 function harborReceiver(){const base=baseAt(5.38,-6.14,-Math.PI*.34);cyl(base,0,.12,0,.49,.57,.24,0,'limestone',10);cyl(base,0,.29,0,.39,.43,.12,8,'#d4cfbb',10);cyl(base,0,.44,0,.22,.29,.28,4,'brass',10);beam(base,[0,.55,0],[0,.90,0],.048,4,'brass');const dish=new T.SphereGeometry(.34,far?8:12,far?3:6,0,Math.PI*2,0,Math.PI/2);dish.scale(1,.44,1);dish.rotateX(Math.PI*.58);add(dish,base,4,'brass',frame(0,.91,0));const rim=new T.TorusGeometry(.32,.027,5,far?10:16);rim.rotateX(Math.PI*.08);add(rim,base,8,'dark',frame(0,.99,0));for(const sx of [-1,1]){B(base,sx*.51,.15,-.37,.29,.30,.30,0,'limestone');addCol(base,sx*.51,-.37,.13);}addCol(base,0,0,.38);}
 if(coastHarbor()){const hero=SIGNAL_HERO_MESH[far?'far':'near'];b.authored(hero);if(!far)cols.push(...hero.colliders);harborReceiver();}else{loggia(-.20,-4.86,0,2.54,2.05,1.18,'exchange');loggia(5.38,-6.14,-Math.PI/2,1.36,1.42,.92,'optical');}
 // Western village: distinct pitched timber net loft and roof lantern forge,
 // both behind real projects, at the cultivated terrace's ocean side.
 function loft(x,z,yaw,w,d,h,forge){const base=baseAt(x,z,yaw);foundation(base,w,d);B(base,0,h*.44,0,w-.15,h*.88,d-.12,0,'limestone');B(base,0,h*.78,d*.495,w-.08,.48,.09,3,'timber');for(let j=0;j<3;j++){const xx=(j-1)*w*.28;B(base,xx,h*.77,d*.548,w*.17,.23,.07,8,'dark');B(base,xx,h*.65,d*.596,w*.20,.055,.09,0,'limestone');}if(forge){hip(base,w+.20,d+.22,h+.03,.45,2,'roof',w*.65);B(base,0,h+.40,-.10,w*.52,.24,.40,1,'roof');B(base,0,h+.54,-.10,w*.60,.07,.54,4,'brass');chimney(base,w*.35,-d*.28,h+.21);}else {gable(base,w+.24,d+.28,h+.02,.55,1,'roof');B(base,0,h+.15,d*.51,.36,.31,.09,3,'timber');B(base,0,h+.15,d*.57,.25,.22,.08,8,'dark');}wallCols(base,[-w/2,-d/2],[w/2,-d/2]);wallCols(base,[-w/2,d/2],[w/2,d/2]);for(const sg of [-1,1])wallCols(base,[sg*w/2,-d/2],[sg*w/2,d/2]);}
 loft(-8.80,1.08,Math.PI/2,2.10,1.42,.91,false);loft(-8.78,-5.64,Math.PI/2,2.48,1.43,1.06,true);
 // Purposeful low orchard wall / integrated raised garden boundary. Follows
 // actual ground; no unsupported terrace veneer, no paving overlay.
 function gardenWall(points){for(let j=1;j<points.length;j++){const a=points[j-1],c=points[j],x=(a[0]+c[0])/2,z=(a[1]+c[1])/2,y=(heightAt(x,z)??.02),L=Math.hypot(c[0]-a[0],c[1]-a[1]),ang=Math.atan2(c[0]-a[0],c[1]-a[1]),m=frame(x,y-.11,z,ang);B(m,0,.16,0,.24,.50,L+.04,0,'limestone');B(m,0,.43,0,.35,.10,L+.07,7,'limestone');wallCols(m,[0,-L/2],[0,L/2],.14);}}
 if(!coastHarbor())gardenWall([[6.25,.45],[7.6,-.15],[9.2,.10],[10.55,.50]]);if(!coastFoundation())gardenWall([[6.9,-6.6],[8.04,-6.25],[9.42,-6.67]]);gardenWall([[-2.40,-10.0],[-2.1,-12.25],[-1.35,-13.7]]);
 // Wind-pruned maritime trees, not repeated cones: leaning trunks and
 // asymmetrical elliptical crowns in clustered grove/terrace composition.
 let seed=31011;const ran=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 function tree(x,z,h,kind=0){const base=baseAt(x,z,ran()*6.28),lean=(ran()-.5)*.42;const idx=z>-.9?0:(x>4.0?2:1),crownBatch=crowns?.[idx]||b;activeBatch=crownBatch;const crownAdd=(g,base,tile,c,local)=>{if(kind===2){const p=g.attributes.position;for(let j=0;j<p.count;j++){const q=p.getX(j),w=p.getZ(j),scale=1+.09*Math.sin(q*17+w*11+j*.03);p.setX(j,q*scale);p.setZ(j,w*scale);}g.computeVertexNormals();}crownBatch.add(g,base.clone().multiply(local),tile,c);g.dispose();};beam(base,[0,0,0],[lean,h*.73,.04],h*.053,11,'timber',6);if(kind!==1){const wind=kind===2?1.28:1;for(let j=0;j<(far?2:3);j++){let a=j*2.094+ran()*.5,rx=Math.cos(a)*h*.34*wind,rz=Math.sin(a)*h*.26;beam(base,[lean*.7,h*.50,.02],[lean+rx,h*.82,rz],h*.026,11,'timber',5);let g=new T.IcosahedronGeometry(1,far?0:1);g.scale(h*(.27+ran()*.06)*wind,h*(kind===2?.19:.24),h*.25);crownAdd(g,base,j%2?5:6,j%2?'#b8d0a1':'#d0dfbc',frame(lean+rx,h*.91+ran()*.08,rz));}let g=new T.IcosahedronGeometry(1,far?0:1);g.scale(h*.34*wind,h*.26,h*.29);crownAdd(g,base,6,'#b8d0a1',frame(lean,h*1.06,0));}else{for(let j=0;j<4;j++){const y=h*(.32+j*.23),r=h*(.24-j*.033),g=new T.IcosahedronGeometry(1,0);g.scale(r,h*.28,r*.83);crownAdd(g,base,j%2?6:5,j%2?'#b1c29b':'#9faf86',frame(lean*y/h,y,0));}}addCol(base,0,0,.15);activeBatch=b;}
 const trees=coastHarbor()?[[-1.55,7.28,1.50,2],[-3.55,7.02,1.43,1],[3.43,6.94,1.18,0],[6.95,2.85,1.82,2],[6.75,1.62,1.55,0],[8.60,.68,1.36,0],[-9.50,.20,1.45,0],[-9.10,-2.75,1.35,1],[-8.80,-8.0,1.45,0],[-1.90,-11.2,1.75,0],[-.95,-13.5,1.42,1],[2.95,-13.35,1.45,0],[7.20,-7.38,1.62,2],[9.10,-7.57,1.36,0],[9.45,-6.8,1.25,1],[7.05,-15.0,1.30,1]]:[[6.14,2.12,1.85,0],[7.3,1.15,1.55,1],[8.6,.65,1.25,0],[10.9,2.45,1.42,1],[8.85,3.55,1.25,0],[-9.5,.2,1.45,0],[-9.10,-2.75,1.35,1],[-8.80,-8.0,1.45,0],[-1.9,-11.2,1.75,0],[-.95,-13.5,1.42,1],[2.95,-13.35,1.45,0],[7.0,-7.55,1.55,0],[9.15,-7.57,1.35,0],[9.45,-6.7,1.25,1],[7.05,-15.0,1.3,1]];for(const a of trees)tree(...a);
 function shrub(x,z,s,t=0){const base=baseAt(x,z,ran()*6.28);const idx=z>-.9?0:(x>4.0?2:1);activeBatch=crowns?.[idx]||b;for(let j=0;j<(far?1:3);j++){const a=ran()*6.28,r=s*(.13+ran()*.28),g=new T.IcosahedronGeometry(1,0);g.scale(s*(.30+ran()*.13),s*(.23+ran()*.19),s*(.30+ran()*.13));add(g,base,t?5:6,t?'#b6c8a3':'#c3d1ac',frame(Math.cos(a)*r,s*.22,Math.sin(a)*r));}activeBatch=b;}
 const beds=coastHarbor()?[[-1.26,7.10,.46],[-3.45,7.15,.55],[-1.40,7.56,.40],[3.38,6.87,.55],[6.3,2.78,.75],[7.8,1.70,.82],[-9.3,2.0,.65],[-9.35,-4.5,.65],[-8.5,-7.9,.8],[-1.5,-12.0,.95],[2.9,-13.8,.8],[7.5,-7.65,.75],[9.4,-8.0,.6],[6.7,-14.7,.55]]:[[5.5,1.35,.9],[8.6,2.5,1.5],[10.6,1.75,1.3],[7.0,3.6,.75],[-9.3,2.0,.65],[-9.35,-4.5,.65],[-8.5,-7.9,.8],[-1.5,-12.0,.95],[2.9,-13.8,.8],[7.6,-7.5,.9],[9.4,-8.0,.6],[6.7,-14.7,.55],[8.4,-15.8,.45]];
 for(const [x,z,r]of beds)for(let j=0;j<(far?2:5);j++){let ang=ran()*6.28,k=r*Math.sqrt(ran()),s=.28+ran()*.27;shrub(x+Math.cos(ang)*k,z+Math.sin(ang)*k,s,j%2);}
}
export function addCoastCampus(group,heightAt){if(!coastArt())return;const b=new NativeBatch(),f=new NativeBatch(),cols=[],crowns=coastHarbor()?[new NativeBatch(),new NativeBatch(),new NativeBatch()]:null;modelVillage(b,heightAt,cols,false,crowns);modelVillage(f,heightAt,[],true);const root=new T.Group();root.name='AiCoastCampusRoot';root.userData.colliders=cols;root.userData.nativeBatch=b;root.userData.farBatch=f;root.userData.crownBatches=crowns;root.userData.authoredVertexCount=b.p.length/3;group.add(root);}
// Finalize once, after the legacy scene's focal plinth has been authored.
// Preserve each interactive target as a visible, geometry-free token. The
// single mesh raycast returns the original root identity for a hit triangle;
// switch/light/screens remain untouched. No duplicate pick geometry.
export function finishCoastCampus(isle){if(!coastArt()||!isle)return;const root=isle.getObjectByName('AiCoastCampusRoot');if(!root)return;const b=root.userData.nativeBatch,f=root.userData.farBatch;isle.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),selected=[];
 isle.traverse(o=>{if(!o.isMesh||!o.visible||Array.isArray(o.material))return;const n=o.name;let p=o.parent,owner=null;while(p&&p!==isle){if(p.userData.lantern){owner=p;break;}p=p.parent;}
  if(owner&&/^(LanternStatic|LanternLampStatic)$/.test(n))selected.push({o,owner});else if(/^(AiLegacyWorldBaked|AiLegacyRelayBaked|RelayCourtyardsolid|FocalPlinth|CityPlanter)$/.test(n)){let target=null;if(o.userData.toy||n==='RelayCourtyardsolid'){target=new T.Group();target.name='CoastRelayPick';target.userData.toy='swarm';root.add(target);}selected.push({o,owner:target});}});
 for(const {o,owner}of selected){const matrix=inv.clone().multiply(o.matrixWorld);b.add(o.geometry,matrix,10,'#ffffff',owner,o.material);if(!/^(LanternStatic|LanternLampStatic|FocalPlinth|CityPlanter)$/.test(o.name))f.add(o.geometry,matrix,10,'#ffffff',null,o.material);o.parent.remove(o);}
 const applyHarborBake=m=>{if(!coastHarbor()||!COAST_HARBOR_BAKE[m.name])return;const bytes=Uint8Array.from(atob(COAST_HARBOR_BAKE[m.name]),c=>c.charCodeAt(0)),color=m.geometry.attributes.color;const n=bytes.length===color.count?color.count:0;m.userData.coastBake={applied:n,source:bytes.length,full:n===color.count};for(let i=0;i<n;i++){const f=bytes[i]/255;color.setXYZ(i,color.getX(i)*f,color.getY(i)*f,color.getZ(i)*f);}color.needsUpdate=true;};
 const near=b.mesh(),distant=f.mesh();near.name='AiSliceDetailCoastCampus';distant.name='AiSliceFarCoastCampus';if(coastDusk()&&!coastFoundation()){const bytes=Uint8Array.from(atob(COAST_BAKE[near.name]),c=>c.charCodeAt(0)),color=near.geometry.attributes.color;const n=bytes.length===color.count?color.count:root.userData.authoredVertexCount===29394?Math.min(29394,color.count):0;near.userData.coastBake={applied:n,source:bytes.length,full:n===color.count};for(let i=0;i<n;i++){const m=bytes[i]/255;color.setXYZ(i,color.getX(i)*m,color.getY(i)*m,color.getZ(i)*m);}color.needsUpdate=true;}applyHarborBake(near);applyHarborBake(distant);distant.visible=false;distant.userData.terrainCameraSolid=false;distant.raycast=()=>{};root.add(near,distant);let crownTriangles=0;if(root.userData.crownBatches)root.userData.crownBatches.forEach((batch,i)=>{if(!batch.p.length)return;const m=batch.mesh();m.name='AiSliceDetailCoastTreeCrown'+i;applyHarborBake(m);m.userData.coastCanopy=true;m.userData.terrainCameraSolid=false;m.userData.noCollide=true;root.add(m);crownTriangles+=batch.p.length/9;});root.userData.batchStats={nearTriangles:b.p.length/9+crownTriangles,crownTriangles,farTriangles:f.p.length/9,mergedParts:selected.length,ownerCount:b.owners.length};delete root.userData.nativeBatch;delete root.userData.farBatch;delete root.userData.crownBatches;
}
