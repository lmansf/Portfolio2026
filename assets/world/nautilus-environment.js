// Rooted, deliberately placed coastal vegetation and real low overlook coping.
// Authored as one opaque baked vertex-color batch. No plant cards, alpha
// overdraw, runtime lights, decorative floating objects, or per-rock draws.
import * as T from './vendor/three.module.min.js';
import {mergeGeometries} from './vendor/jsm/BufferGeometryUtils.js';
import {spreadPoint,spacingMode} from './signal-village-spacing.js';
import {spatialLayout as L} from './spatial-village-layout.js';
import {nautilusArt,signalQuayArt,signalTerraceArt,signalPanoramaArt,signalRidgewatchArt,signalFieldworkArt,signalWindwardArt,signalEmberstoneArt,signalCoastlineArt} from './nautilus-art-mode.js';
const color=c=>new T.Color(c);
const light=new T.Vector3(-.58,.72,.38).normalize(),v=new T.Vector3(),q=new T.Quaternion();
const U=new T.Vector3(0,1,0);
const palette=['#4D765F','#638B70','#72977B','#829D78','#B4AB75'];
function dist(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],t=T.MathUtils.clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);}
function rng(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}}
export function addNautilusEnvironment(parent,heightAt){
 if(!nautilusArt()||!heightAt)return null;
 const windward=signalWindwardArt(),emberstone=signalEmberstoneArt(),coastline=signalCoastlineArt();
 const geos=[],colliders=[],sites=[],R=rng(873191),paths=L.villageRoutes.flatMap(r=>r.p.slice(1).map((b,i)=>[r.p[i],b]));
 function add(g,c,x=0,y=0,z=0,rot=[0,0,0],scale=[1,1,1]){
  g.scale(...scale);g.rotateX(rot[0]);g.rotateY(rot[1]);g.rotateZ(rot[2]);g.translate(x,y,z);if(!g.attributes.normal)g.computeVertexNormals();const a=g.index?g.toNonIndexed():g;if(a!==g)g.dispose();
  const P=a.attributes.position,N=a.attributes.normal,C=new Float32Array(P.count*3),base=color(c);
  for(let k=0;k<P.count;k++){v.fromBufferAttribute(N,k).normalize();const f=.72+.28*Math.max(0,v.dot(light));base.clone().multiplyScalar(f).toArray(C,k*3);}
  a.setAttribute('color',new T.BufferAttribute(C,3));for(const k of Object.keys(a.attributes))if(!['position','normal','color'].includes(k))a.deleteAttribute(k);geos.push(a);
 }
 function beam(a,b,r1,r2,c){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),D=B.clone().sub(A),M=A.clone().add(B).multiplyScalar(.5),g=new T.CylinderGeometry(r2,r1,D.length(),6);q.setFromUnitVectors(U,D.normalize());g.applyQuaternion(q);add(g,c,...M.toArray());
 }
 function leaf(x,y,z,angle,len,width,up,c){
  const d=new T.Vector3(Math.cos(angle),0,Math.sin(angle)),s=new T.Vector3(-d.z,0,d.x);
  const p=[x,y,z],m=[x+d.x*len*.50+s.x*width,y+up*.6,z+d.z*len*.50+s.z*width],n=[x+d.x*len*.50-s.x*width,y+up*.6,z+d.z*len*.50-s.z*width],r=[x+d.x*len*.56,y+up*.78,z+d.z*len*.56],t=[x+d.x*len,y+up,z+d.z*len],g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([...p,...m,...r,...p,...r,...n,...r,...m,...t,...r,...t,...n],3));g.computeVertexNormals();add(g,c);
 }
 function ground(x,z){const h=heightAt(x,z);return Number.isFinite(h)?h:null;}
 function safe(x,z){const h=ground(x,z);if(h===null)return false;if(Math.min(...paths.map(([a,b])=>dist(x,z,a,b)))<1.05)return false;
  if(L.villageStations.some(s=>Math.hypot(x-s.pos[0],z-s.pos[1])<1.38*s.scale||Math.hypot(x-s.ring[0],z-s.ring[1])<.65))return false;
  if(Math.hypot(x,z)<2.45||Math.hypot(x-L.villageRobot[0],z-L.villageRobot[1])<1.05)return false;
  for(const p of [...Object.values(L.villageDocks),...Object.values(L.villageScenicDocks)])if(Math.hypot(x-p[0],z-p[1])<.78)return false;
  return [[.16,0],[-.16,0],[0,.16],[0,-.16]].every(([a,b])=>{const q=ground(x+a,z+b);return q!==null&&Math.abs(q-h)<.21;});
 }
 function scrub(x,z,s,seed){
  const y=ground(x,z);if(y===null)return;const rand=rng(seed);
  // Three-to-six uneven lance-shaped salt-tolerant leaves per small clump,
  // with a dark actual contact root and subtle olive tips.
  const n=5+Math.floor(rand()*3);
  for(let i=0;i<n;i++){const a=i*2*Math.PI/n+rand()*.4,L=(.20+rand()*.23)*s,H=(.13+rand()*.22)*s,W=(.035+rand()*.028)*s;leaf(x,y+.008,z,a,L,W,H,palette[(seed+i)%palette.length]);}
  add(new T.IcosahedronGeometry(.09*s,0),'#3E5C4B',x,y+.028*s,z,[0,rand()*6,0],[.9,.48,.9]);
  sites.push([x,z,y]);
 }
 // Original botanical mesh kit informed by coastal wind/salt-tolerant
 // plants: folded curved leaves and small seedpanicles on rooted stems.
 // Opaque geometry, one existing static vertex-color batch, no alpha or light.
 function curvedBlade(x,y,z,a,L,H,W,col){
   const d=[Math.cos(a),Math.sin(a)],side=[-d[1],d[0]],pts=[];
   for(let i=0;i<=3;i++){const t=i/3,reach=L*(.18*t+.82*t*t),height=H*(.95*Math.sin(t*1.58)-.12*t*t),wid=W*Math.sin(Math.PI*t)*(.95-.25*t);pts.push([[x+d[0]*reach+side[0]*wid,y+height,z+d[1]*reach+side[1]*wid],[x+d[0]*reach,y+height+wid*.22,z+d[1]*reach],[x+d[0]*reach-side[0]*wid,y+height,z+d[1]*reach-side[1]*wid]]);}
   const P=[];for(let i=0;i<3;i++)for(let j=0;j<2;j++){const A=pts[i][j],B=pts[i][j+1],C=pts[i+1][j+1],D=pts[i+1][j];if(i>0)P.push(...A,...B,...C);if(i<2)P.push(...A,...C,...D);}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();add(g,col);
 }
 function inkLeaf(x,y,z,a,L,W,H,col){
   const d=[Math.cos(a),Math.sin(a)],s=[-d[1],d[0]],v=(t,w,yy)=>[x+d[0]*L*t+s[0]*W*w,y+yy,z+d[1]*L*t+s[1]*W*w];const p=v(0,0,0),a0=v(.26,.74,H*.4),b0=v(.60,1,H*.72),tip=v(1,0,H),c=v(.60,-1,H*.72),e=v(.26,-.74,H*.4),m=v(.51,0,H*.65+.012);const P=[];for(const [a,b]of[[p,a0],[a0,b0],[b0,tip],[tip,c],[c,e],[e,p]])P.push(...a,...b,...m);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();add(g,col);
 }
 function oatClump(x,z,s,seed){
   const y=ground(x,z);if(y===null)return;const rand=rng(seed),wind=.62;
   for(let i=0;i<7;i++){const a=wind+(i-3)*.57+rand()*.20,H=(.27+rand()*.18)*s,L=(.23+rand()*.18)*s;curvedBlade(x,y+.013,z,a,L,H,.017*s,['#506F54','#6C8761','#8E9968','#83915E'][i%4]);}
   for(let k=0;k<3;k++){const a=wind+(k-1)*.27,dx=Math.cos(a),dz=Math.sin(a),H=(.46+k*.06)*s;const root=[x,y+.02,z],mid=[x+dx*.08*s,y+H*.56,z+dz*.08*s],tip=[x+dx*.19*s,y+H,z+dz*.19*s];beam(root,mid,.007*s,.005*s,'#78805A');beam(mid,tip,.006*s,.003*s,'#9D9A65');for(let j=0;j<4;j++){const t=j*.14,xx=tip[0]-dx*t*.12*s,zz=tip[2]-dz*t*.12*s,yy=tip[1]-t*.26*s;const k2=j%2===0?1:-1;inkLeaf(xx,yy,zz,a+k2*.80,.060*s,.019*s,.028*s,['#B6AA71','#C4B481','#A49D6B','#BEAF77'][j]);}}
   sites.push([x,z,y,'coastline-sea-oat']); 
 }
 function inkberry(x,z,s,seed){
   const y=ground(x,z);if(y===null)return;const rand=rng(seed);
   // Real dark root mound and low branching waxy-leaf silhouette, not ico foliage.
   add(new T.IcosahedronGeometry(.11*s,0),'#3E5444',x,y+.045*s,z,[0,.2,0],[1.4,.48,1.05]);
   for(let k=0;k<4;k++){const a=k*1.55+rand()*.30,dx=Math.cos(a),dz=Math.sin(a),tip=[x+dx*.15*s,y+(.15+.045*k)*s,z+dz*.15*s];beam([x,y+.035,z],tip,.018*s,.010*s,'#5B6149');
    for(let j=0;j<4;j++){const b=a+(j-1.5)*.72,base=[tip[0]-dx*.025*s,tip[1]-(j%2)*.035*s,tip[2]-dz*.025*s];inkLeaf(...base,b,.13*s,.047*s,.065*s,['#315A49','#3D6B52','#5C7F57','#70905F'][(j+k)%4]);}
   }sites.push([x,z,y,'coastline-inkberry']);
 }
 function tree(x,z,seed,s=1){
  const y=ground(x,z);if(y===null)return;const rand=rng(seed);
  // Wind-shaped rooted coastal trees replace the two old potted props.
  // Roots flare and end on measured ground, not suspended above it.
  add(new T.CylinderGeometry(.095*s,.19*s,.15*s,7),'#715E43',x,y+.075*s,z,[0,.2,0]);
  const trunk=[[x,y+.09*s,z],[x+.07*s,y+.38*s,z-.035*s],[x+.15*s,y+.69*s,z-.06*s],[x+.20*s,y+.93*s,z-.10*s]];
  for(let i=1;i<trunk.length;i++)beam(trunk[i-1],trunk[i],(.087-i*.013)*s,(.073-i*.013)*s,'#79694C');
  for(let j=0;j<4;j++){const a=j*1.59+rand()*.22,base=trunk[1],end=[x+.23*s*Math.cos(a),y+(.63+rand()*.18)*s,z+.23*s*Math.sin(a)];beam(base,end,.043*s,.024*s,'#71674C');for(let k=0;k<3;k++){
   const a2=a+k*1.8,dx=.14*s*Math.cos(a2),dz=.14*s*Math.sin(a2);add(new T.IcosahedronGeometry((.17+rand()*.08)*s,0),palette[j%3],end[0]+dx,end[1]+.09*s+rand()*.1*s,end[2]+dz,[rand()*.5,a2,rand()*.5],[1.05,.72,.87]);
  }}
  add(new T.IcosahedronGeometry(.28*s,1),'#5F896A',x+.19*s,y+.94*s,z-.11*s,[.1,.3,.15],[1.12,.68,.91]);
  colliders.push([x,z,.27]);sites.push([x,z,y,'tree']);
 }
 // Contiguous low coping on the real inside edge of the overlook. Each
 // stone is physically measured and seated; rounded ends follow the arc.
 function stone(x,z,w,h,d,seed){const y=ground(x,z);if(y===null)return;const k=.05,rx=w/2,rz=d/2,A=[[-rx+k,-rz],[rx-k,-rz],[rx,-rz+k],[rx,rz-k],[rx-k,rz],[-rx+k,rz],[-rx,rz-k],[-rx,-rz+k]],P=[],I=[];
  for(const [yy,sc]of [[-.018,1],[h-.04,1],[h,.80]])for(let i=0;i<8;i++){const a=A[i],dv=.011*Math.sin(i*2.6+seed*1.7);P.push(a[0]*sc+x,yy+y+(yy>0?dv:0),a[1]*sc+z);}
  for(let j=0;j<2;j++)for(let i=0;i<8;i++){const a=j*8+i,b=j*8+(i+1)%8,c=b+8,e=a+8;I.push(a,e,c,a,c,b);}for(let i=1;i<7;i++)I.push(0,i,i+1,16,16+i+1,16+i);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();add(g,['#879386','#9FAD98','#9CA99A','#819184'][seed%4]);colliders.push([x,z,Math.hypot(w,d)*.47]);sites.push([x,z,y,'coping']);
 }
 if(!signalTerraceArt())for(const [i,p]of [[0,[1.75,-5.51]],[1,[1.62,-5.30]],[2,[1.57,-5.07]],[3,[1.64,-4.84]],[4,[1.77,-4.64]]])stone(p[0],p[1],.30,.22,.29,34+i);
 for(const [i,p]of L.treePos.entries())tree(...p,740+i,.86+i*.11);
 // Hand-placed plant bands follow the actual rooted coastline and crescent
 // outer rim. Deterministic local variation only within each meant bed.
 const zones=[[-5.0,1.65,.48,4],[-4.9,3.86,.45,3],[2.18,6.20,.40,4],[4.30,6.63,.42,3],[5.46,-1.28,.44,4],[5.58,-3.88,.48,4],[5.74,-6.88,.53,6],[3.47,-9.11,.46,6],[.12,-10.62,.47,7],[-2.53,-9.77,.49,5],[-6.02,-6.30,.40,5],[-2.70,-5.72,.33,4],[1.77,-5.63,.25,2]];
 let n=0;
 for(const [x0,z0,r,count]of zones)for(let i=0;i<count;i++){
  const [x,z]=spreadPoint(x0,z0),a=R()*Math.PI*2,t=r*Math.sqrt(R()),xx=x+Math.cos(a)*t,zz=z+Math.sin(a)*t;
  if(!safe(xx,zz))continue;scrub(xx,zz,1.03+R()*.40,1000+n++);
 }
 // Three purposeful fuller coastal shrubs mark the quiet pocket, upper
 // archive garden and ravine turn. Filter the real physical edge first.
 for(const [i,zone]of [[0,[2.05,6.12]],[1,[5.57,-6.95]],[2,[.05,-10.70]],[3,[-5.81,-6.35]]]){
   const [x,z]=spreadPoint(...zone);if(!safe(x,z))continue;const y=ground(x,z);
   if(coastline&&(i===0||i===1)){if(i===0){oatClump(x,z,.91,873);oatClump(x+.18,z-.10,.72,876);}else{inkberry(x,z,1.1,910);inkberry(x+.15,z+.08,.74,912);}continue;}
   for(let j=0;j<5;j++){let a=j*2.4,dx=.15*Math.cos(a),dz=.15*Math.sin(a);add(new T.IcosahedronGeometry(.16+(j%2)*.04,0),palette[(i+j)%3],x+dx,y+.13+(j%3)*.06,z+dz,[.2,a,.13],[1,.72,.88]);}
   sites.push([x,z,y,'bush']);
 }
 if(signalQuayArt()){
  // SIGNAL QUAY: one continuous structural grammar around the real lower
  // village. Actual ground-surveyed ribbons connect cut rock, carved stone
  // footing, upper ashlar body and chamfered cornice. Not loose props.
  function wallBand(points,h,width,id,nativeNew=false){
   if(spacingMode&&!nativeNew)points=points.map(([x,z])=>spreadPoint(x,z));
   const nodes=[];for(let i=0;i<points.length;i++){
    const [x,z]=points[i],y=ground(x,z);if(y===null)return false;
    const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],D=new T.Vector2(b[0]-a[0],b[1]-a[1]).normalize();nodes.push({x,y,z,nx:-D.y,nz:D.x});
   }
   // Precisely grounded continuous strip; outer footing is deeper than the
   // top walk, and the actual bevel connects all faces at every return.
   const wind=windward&&/^(watchers|panorama-outer|emberstone-court)/.test(id);
   const prof=wind?[[-width*.57,-.105],[-width*.53,.020],[-width*.43,.06],[-width*.38,h-.065],[-width*.53,h-.045],[-width*.47,h],[width*.47,h],[width*.53,h-.045],[width*.38,h-.065],[width*.43,.06],[width*.53,.020],[width*.57,-.105]]:[[-width*.57,-.06],[-width*.50,.03],[-width*.39,h-.08],[-width*.54,h-.055],[-width*.49,h],[width*.49,h],[width*.54,h-.055],[width*.39,h-.08],[width*.50,.03],[width*.57,-.06]];
   const P=[],I=[],F=[];for(const n of nodes)for(const [w,y]of prof)P.push([n.x+n.nx*w,n.y+y,n.z+n.nz*w]);
   const M=prof.length,field=signalFieldworkArt()&&/^(watchers|panorama-outer)/.test(id),cols=wind?['#46544F','#56615A','#697267','#4E635F','#A5A18C','#C0AE85','#9E9475','#6F776A','#4E635F','#697267','#56615A','#46544F']:field?['#5A6055','#72796A','#989B83','#B0A484','#D1C29E','#B0A484','#989B83','#72796A','#5A6055','#565A50']:['#635F51','#788171','#9D9B82','#C0B69B','#D1C2A4','#C0B69B','#9D9B82','#788171','#635F51','#605D50'];
   function face(a,b,c,col){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...P[a],...P[b],...P[c]],3));g.computeVertexNormals();add(g,col);}
   for(let j=0;j<nodes.length-1;j++)for(let k=0;k<M;k++){const e=(k+1)%M,a=j*M+k,b=j*M+e,c=(j+1)*M+e,d=(j+1)*M+k;face(a,b,c,cols[k]);face(a,c,d,cols[k]);}
   for(const j of [0,nodes.length-1])for(let k=1;k<M-1;k++){const a=j*M;face(a,a+k,a+k+1,'#9A9A82');}
   // Small fitted ashlar relief seams are attached to actual backed wall,
   // never disconnected blocks. Use only focal visitor-facing side.
   for(let i=1;i<nodes.length;i++){const a=nodes[i-1],b=nodes[i],dx=b.x-a.x,dz=b.z-a.z,Ln=Math.hypot(dx,dz),steps=Math.max(1,Math.ceil(Ln/.25));
    for(let j=0;j<=steps;j++){const t=j/steps,x=a.x+dx*t,z=a.z+dz*t,y=a.y+(b.y-a.y)*t;colliders.push([x,z,width*.56]);}
    for(let j=1;j<steps;j++){const t=j/steps,x=a.x+dx*t,z=a.z+dz*t,y=a.y+(b.y-a.y)*t,angle=Math.atan2(dx,dz);if(wind){const k=(j+i)%3;add(new T.BoxGeometry(.010,h*.36,.012),'#4B554E',x+a.nx*width*.412,y+h*.35,z+a.nz*width*.412,[0,angle,0]);if(k===0)add(new T.BoxGeometry(.11,.012,.016),'#9D9E81',x+a.nx*width*.416,y+h*.58,z+a.nz*width*.416,[0,angle,0]);}else add(new T.BoxGeometry(.014,h*.56,.018),'#716E60',x+a.nx*width*.40,y+h*.36,z+a.nz*width*.40,[0,angle,0]);}
   }
   if(wind&&id==='watchers-vista-sill')for(const node of [nodes[0],nodes.at(-1)]){const {x,z,y}=node;add(new T.BoxGeometry(width*.98,h*.52,width*.95),'#62736A',x,y+h*.28,z);add(new T.BoxGeometry(width*.94,.070,width*.94),'#AF9C73',x,y+h+.023,z);add(new T.BoxGeometry(width*.72,.018,width*.72),'#607971',x,y+h+.066,z);}
   sites.push([points[0][0],points[0][1],nodes[0].y,id]);return true;
  }
  // Asymmetric curved entry wall opens toward working courtyard, anchors a
  // rooted low garden pocket and frames arrival without hiding Beacon.
  wallBand([[2.20,6.45],[2.05,6.00],[2.13,5.47],[2.52,4.96]],.36,.32,'arrival-quay');
  // Query inlet retaining edge, shortened to preserve the actual direct dock
  // clearance. Shipwright back wall is part of the same stone language.
  wallBand([[-5.10,1.60],[-5.43,1.98],[-5.55,2.65]],.31,.28,'query-quay');
  wallBand([[5.55,-2.2],[5.75,-1.5],[5.55,-.6]],.38,.34,'shipwright-quay');
  wallBand([[-2.15,-.5],[-2.2,-1.1],[-1.85,-1.8]],.25,.28,'exchange-quay');
  if(spacingMode){
   // Low physical back/side returns define separate open precincts without
   // introducing any new toy, block or interaction. Every wall node and
   // shoulder is surveyed against actual terrain and live route centers.
   const pts=(p,front,rx,rz)=>[-1.08,-.72,-.36,0,.36,.72,1.08].map(a=>[p[0]-front*rx*Math.cos(a),p[1]+rz*Math.sin(a)]);
   for(const [id,center,front,rx,rz] of [['expanded-query-court',L.villageStations[0].pos,1,4.15,4.9],['expanded-crew-court',L.villageRobot,1,4.25,4.7],['expanded-factory-court',L.villageStations[1].pos,-1,4.25,4.8]]){
    let run=[],j=0;const commit=()=>{if(run.length>=2)wallBand(run,.29,.31,id+'-'+j++,true);run=[];};
    const points=pts(center,front,rx,rz);for(let i=0;i<points.length;i++){
     const p=points[i],a=points[Math.max(0,i-1)],ok=safe(...p)&&(i===0||Array.from({length:7},(_,k)=>safe(a[0]+(p[0]-a[0])*k/6,a[1]+(p[1]-a[1])*k/6)).every(Boolean));
     if(!ok){commit();continue;}if(!run.length&&i>0&&safe(...a))run.push(a);run.push(p);
    }commit();for(const [i,p] of [points[0],points.at(-1)].entries())if(safe(...p))oatClump(p[0],p[1],.82,2230+i);
   }
  }

  if(signalTerraceArt()){
   // One quiet Academy garden / summit room: continuous slender parapet,
   // masonry beds with live terrain contact, low silhouette and return.
   wallBand([[1.75,-5.51],[1.62,-5.30],[1.57,-5.07],[1.64,-4.84],[1.77,-4.64]],.18,.24,'ravine-coping');
   wallBand([[3.32,-9.68],[3.57,-9.28],[3.66,-8.90],[3.52,-8.53]],.27,.26,'academy-east-garden');
   wallBand([[-.10,-10.55],[-.27,-10.10],[-.43,-9.63],[-.53,-9.22]],.25,.25,'academy-west-garden');
   wallBand([[-5.78,-8.92],[-5.28,-9.33],[-4.79,-9.66],[-4.26,-9.90]],.25,.28,'upper-orchard-bank');
   wallBand([[-6.02,-5.93],[-6.40,-5.5],[-6.42,-5.0],[-6.04,-4.66]],.27,.25,'beacon-west-parapet');
   if(emberstone){
    // Actual maritime working court: low grounded continuous retaining
    // wall wraps only the outer back of the beacon platform, leaving
    // ring/front and principal path completely open. Native support at
    // every node; no duplicate project, no new roof or light.
    wallBand([[-2.70,-5.76],[-2.40,-5.72],[-2.05,-5.65],[-1.80,-5.50],[-1.60,-5.25],[-1.35,-4.90],[-1.30,-4.60],[-1.35,-4.15],[-1.65,-3.80],[-2.20,-3.40],[-2.70,-3.25]],.22,.22,'emberstone-court-retaining');
    // One coastal shelter bed outside actual foundation. Tiny rooted
    // dark green masses physically bounded by the retaining corner,
    // with warm straw tips, rather than repeated pots.
    for(const [i,p]of [[0,[-2.65,-5.95]],[1,[-1.17,-4.60]],[2,[-2.72,-3.10]]]){
      const [x,z]=p,y=ground(x,z);if(y===null||paths.some(([a,b])=>dist(x,z,a,b)<1.0))continue;
      if(coastline){if(i===1)inkberry(x,z,.92,970+i);else oatClump(x,z,.72,980+i);continue;}
      for(let k=0;k<3;k++){const a=k*2.25+i*.7,xx=x+Math.cos(a)*.084,zz=z+Math.sin(a)*.084,yy=ground(xx,zz);if(yy===null)continue;add(new T.IcosahedronGeometry(.095+(k%2)*.027,0),['#315344','#496C50','#647E5F'][k],xx,yy+.065,zz,[.08,a,.10],[1.4,.59,.84]);leaf(xx,yy+.06,zz,a+.4,.15,.025,.11,'#8C956A');}
      sites.push([x,z,y,'emberstone-rooted-court-bed']);
    }
   }
   if(signalPanoramaArt()){
    // Real physical separation between the wide native road and carved
    // inaccessible inner bank, and backed low parapet on the new platform.
    wallBand([[-1.58,-6.86],[-1.32,-6.80],[-1.05,-6.70],[-.82,-6.65]],.24,.22,'inner-ridge-guard');
    if(signalRidgewatchArt()){if(signalFieldworkArt())wallBand([[5.95,-9.15],[6.02,-9.34],[6.05,-9.45]],.30,.28,'panorama-outer-field-sill');else wallBand([[5.95,-9.15],[5.85,-9.55]],.26,.24,'panorama-outer-coping-east');wallBand([[4.70,-10.05],[4.35,-9.95]],.26,.24,'panorama-outer-coping-west');}else wallBand([[5.95,-9.15],[5.85,-9.55],[5.50,-9.88],[5.10,-10.05],[4.70,-10.05],[4.35,-9.95]],.26,.24,'panorama-outer-coping');
    wallBand([[3.25,-8.55],[3.13,-8.92],[3.18,-9.28]],.29,.22,'panorama-sighting-edge');
    if(signalRidgewatchArt()){
      // Sparse real geological edge structure on the actual high crest.
      // Ground-seated stone sill is the optical aperture; no tower or token prop.
      wallBand([[1.0,-13.0],[1.5,-12.5],[2.0,-12.5],[2.5,-12.5],[3.0,-13.0]],.25,.24,'watchers-vista-sill');
      wallBand([[5.48,-12.0],[5.47,-12.45],[5.47,-12.90]],.21,.21,'watchers-lower-cliff-guard');
      wallBand([[5.47,-14.0],[5.46,-14.47],[5.46,-14.94]],.21,.21,'watchers-upper-cliff-guard');
      if(signalFieldworkArt()){
        // Field survey relief integrated into the existing short eastern
        // windbreak at the real first foot of the ascent. This is a physical
        // carved miniature of the actual route (not a new project/panel).
        // Real muted brass datum marks fitted into the existing stone caps
        // at two physical bearings up the route. No floating marker or text.
        for(const [bx,bz] of [[5.47,-12.45],[5.46,-14.47]]){const by=ground(bx,bz);if(by!==null)for(const k of [-1,0,1])add(new T.BoxGeometry(.095,.009,.026),'#A98F5D',bx,by+.218,bz+k*.044);}
        const x=6.05,z=-9.45,y=ground(x,z),yaw=Math.atan2(-1.65,.65),c=Math.cos(yaw),s=Math.sin(yaw);
        if(y!==null){
          const pt=(u,h,v)=>[x+c*u+s*v,y+h-.24*v,z-s*u+c*v];
          function blockMap(w,h,d,col,u,yy,v,pitch=.235){add(new T.BoxGeometry(w,h,d),col,...pt(u,yy,v),[pitch,yaw,0]);}
          if(windward){
            // The instrument is bolted to a fitted ashlar pedestal, with
            // an actual recessed bronze face and a continuous grounded foot.
            add(new T.BoxGeometry(.44,.13,.36),'#4A5D55',x,y+.023,z,[0,yaw,0]);add(new T.BoxGeometry(.38,.26,.31),'#718074',x,y+.17,z,[0,yaw,0]);add(new T.BoxGeometry(.43,.08,.35),'#A99B7A',x,y+.313,z,[0,yaw,0]);
            blockMap(.49,.10,.42,'#536C69',0,.385,0,0);blockMap(.57,.10,.49,'#7C8D7C',0,.432,0);blockMap(.59,.055,.68,'#BBA579',0,.49,0);blockMap(.52,.025,.60,'#294F50',0,.525,0);
            for(const u of [-.13,.13])blockMap(.019,.044,.020,'#B3A078',u,.38,.217,0);
          }else{stone(x,z,.48,.32,.40,62);blockMap(.52,.15,.38,'#807968',0,.30,0,0);blockMap(.57,.12,.49,'#9A9075',0,.39,0);blockMap(.59,.055,.68,'#BDAE8D',0,.49,0);blockMap(.52,.025,.60,'#426061',0,.525,0);}
          for(const uu of [-.265,.265])blockMap(.025,.025,.62,'#B39862',uu,.548,0);for(const vv of [-.31,.31])blockMap(.54,.025,.025,'#B39862',0,.548,vv);
          const map=p=>[.033*p[0],.025*(p[1]+5.5)];
          const show=(id,col,r)=>{const path=L.villageRoutes.find(a=>a.id===id)?.p||[];for(let i=1;i<path.length;i++){const a=map(path[i-1]),b=map(path[i]),dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<.001)continue;const nx=-dz/L*r,nz=dx/L*r,q=[pt(a[0]+nx,.541,a[1]+nz),pt(b[0]+nx,.541,b[1]+nz),pt(b[0]-nx,.541,b[1]-nz),pt(a[0]-nx,.541,a[1]-nz)],g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...q[0],...q[2],...q[1],...q[0],...q[3],...q[2]],3));g.computeVertexNormals();add(g,col);}};
          show('story-spiral','#C7AE75',.009);show('panorama-terrace','#9CB7A5',.007);show('watchers-ridge','#C7AE75',.009);
          // Actual working relay, archive and beacon relief on the carved
          // stone chart. One readable connected sequence, no invented story.
          for(const [id,p,co]of [['loom',[0,0],'#D3BD89'],['archive',[1.5,-9.55],'#D9C8A4'],['beacon',[-2.8,-4.5],'#93624E'],['crest',[1.9,-13.5],'#D2B56F']]){
           const [u,v]=map(p);if(id==='beacon'){add(new T.CylinderGeometry(.016,.024,.064,6),co,...pt(u,.57,v),[.02,0,0]);add(new T.CylinderGeometry(.021,.021,.019,6),'#F0D595',...pt(u,.609,v));}
           else if(id==='archive'){blockMap(.046,.018,.032,co,u,.550,v);blockMap(.009,.021,.036,'#796B51',u,.562,v);}
           else add(new T.CylinderGeometry(.024,.025,.018,8),co,...pt(u,.548,v),[.235,yaw,0]);
          }
          colliders.push([x,z,.32]);sites.push([x,z,y,'physical-field-survey-relief']);
        }
      }
      // Wind-sheltered native pockets, staggered clustered plant masses
      // distinct from the quiet lower Academy courtyard. No foliage at the aperture.
      const beds=signalFieldworkArt()?[[.52,-13.5],[3.48,-13.55],[1.46,-15.55],[3.98,-18.35],[5.00,-14.0],[5.02,-11.5]]:[[.53,-13.53],[3.48,-13.53],[3.13,-14.54],[1.45,-17.50],[4.00,-15.50],[4.00,-18.48],[5.00,-14.0],[7.50,-11.0]];
      for(const [i,[x,z]] of beds.entries()){
       if(!safe(x,z))continue;const y=ground(x,z),rich=signalFieldworkArt();
       // Deliberately low wind-combed olive clumps with anchored quarry
       // stones and overlapping leaves. One planting pocket, never scatter.
       for(let j=0;j<(rich?5:4);j++){
        const a=j*2.4+i*.8,xx=x+Math.cos(a)*(rich?.18:.16),zz=z+Math.sin(a)*(rich?.18:.16),yy=ground(xx,zz);if(yy===null||!safe(xx,zz))continue;
        add(new T.IcosahedronGeometry(rich?.13+.016*j:.14+.033*j,0),windward?['#253E36','#365749','#54765F','#5D7856','#6D8157'][j]:['#445F4B','#57734D','#72855B','#819061','#6C7852'][j],xx,yy+.075,zz,[.12,a,.18],[1.25,.58,.82]);
        if(windward){for(let k=0;k<3;k++)leaf(xx,yy+.06,zz,a+.51*k+.4,.28+.04*(k%3),.052+.008*(k%2),.15+.035*(k%3),['#426958','#64836A','#809266'][k]);}
        else if(rich){for(let k=0;k<4;k++)leaf(xx,yy+.07,zz,a+.64*k+.3,.20+.04*(k%3),.034+.008*(k%2),.11+.045*(k%3),['#678253','#79895B','#9A9A66','#55815B'][k]);}
        else if(j%2===0)leaf(xx,yy+.015,zz,a,.26,.05,.16,'#A3A36A');
       }
       if(rich)add(new T.IcosahedronGeometry(.14,0),'#72796C',x,y+.04,z,[.13,i*.71,.24],[1.2,.5,.9]);
       if(windward&&(i===2||i===4||i===5)){
        // One low, asymmetric wind-pruned coastal cypress in each existing
        // already surveyed pocket. Canopy grows leeward, below normal sightline.
        // Actual root sleeve, branching trunk and overlapping dense boughs.
        const dir=.62+i*.16,dx=Math.cos(dir),dz=Math.sin(dir),tr=[[x,y+.025,z],[x+dx*.06,y+.20,z+dz*.06],[x+dx*.19,y+.36,z+dz*.19]];
        const r0=.085;add(new T.CylinderGeometry(.055,r0,.10,7),'#655946',x,y+.038,z);
        beam(tr[0],tr[1],.061,.042,'#645747');beam(tr[1],tr[2],.046,.022,'#71614D');
        for(let k=0;k<3;k++){const a=dir+(k-1)*.82,ex=x+Math.cos(a)*(.17+k*.05),ez=z+Math.sin(a)*(.17+k*.05),ey=y+.27+k*.055;beam(tr[1],[ex,ey,ez],.027,.014,'#685D49');add(new T.IcosahedronGeometry(.17+(k===1?.045:0),0),['#315341','#42694F','#54785B'][k],ex,ey+.035,ez,[.05,a,.16],[1.42,.62,.84]);}
        add(new T.IcosahedronGeometry(.19,0),'#486C50',tr[2][0],tr[2][1]+.055,tr[2][2],[.14,dir,.11],[1.37,.63,.81]);
        colliders.push([x,z,.12]);sites.push([x,z,y,'windward-dwarf-cypress']);
       }
       sites.push([x,z,y,'ridge-coastal-bed']);
      }
    }

    // Optical instrument fitted to stone edge and aimed toward the actual
    // beacon, an environmental sighting device, not a duplicate interaction.
    const x=signalRidgewatchArt()?1.5:3.25,z=signalRidgewatchArt()?-12.5:-8.55,y=ground(x,z);if(y!==null){const dx=-2.8-x,dz=-4.5-z,Ln=Math.hypot(dx,dz),a=[x-dx/Ln*.15,y+.43,z-dz/Ln*.15],b=[x+dx/Ln*.31,y+.51,z+dz/Ln*.31];
      if(windward){beam([x,y+.25,z],[x,y+.43,z],.13,.062,'#59695A');beam([x,y+.36,z],[x,y+.45,z],.095,.095,'#BA9D65');beam(a,b,.064,.098,'#385E60');const v0=[b[0]+dx/Ln*.012,b[1]+.003,b[2]+dz/Ln*.012],v1=[b[0]+dx/Ln*.025,b[1]+.006,b[2]+dz/Ln*.025];beam(v0,v1,.078,.078,'#243D43');for(const d of [.15,.24]){const A=[a[0]+dx/Ln*d,a[1]+d*.17,a[2]+dz/Ln*d],B=[A[0]+dx/Ln*.025,A[1]+.004,A[2]+dz/Ln*.025];beam(A,B,.092,.092,'#AA985F');}}
      else {beam([x,y+.26,z],[x,y+.43,z],.10,.065,'#706A54');beam(a,b,.07,.105,'#577379');}beam([a[0],a[1],a[2]],[a[0]+dx/Ln*.075,a[1]+.008,a[2]+dz/Ln*.075],.084,.084,'#AA905F');beam([b[0]-dx/Ln*.06,b[1]-.01,b[2]-dz/Ln*.06],b,.113,.113,'#BB9D66');
      colliders.push([x,z,.18]);sites.push([x,z,y,'panorama-sighting-optic']);
    }
   }
   // Purposeful low folded coastal groundcover and dwarf flowering shrubs,
   // each group seated on measured ground. No repeated token crystal plants.
   const beds=[[3.64,-9.27,.22],[3.78,-8.91,.32],[-.56,-9.79,.30],[-.53,-9.33,.27],[-4.76,-9.58,.38],[-4.35,-9.88,.36],[-5.35,-9.20,.32],[5.20,-7.68,.40],[5.55,-7.83,.32],[-6.28,-5.63,.30],[-6.22,-4.97,.30],[1.57,-5.22,.18]];
   for(const [i,[x,z,r]] of beds.entries()){
    const yy=ground(x,z);if(yy===null||!safe(x,z))continue;const rand=rng(1104+i);for(let k=0;k<4;k++){
     const a=k*2.39+i*.9,xx=x+Math.cos(a)*r*.55,zz=z+Math.sin(a)*r*.55,y=ground(xx,zz);if(y===null||!safe(xx,zz))continue;
     add(new T.IcosahedronGeometry(.14+rand()*.065,0),['#49674E','#5B7652','#6D8559','#7C8655'][k],xx,y+.105,zz,[.1,k*.78,.2],[1.1,.74,.92]);
     if(k===1||k===3)leaf(xx,y+.03,zz,a+.4,.22,.045,.19,'#A9A56D');
    }sites.push([x,z,yy,'terrace-plant-bed']);
   }
  }
  // Physically seated feeder trough at rear of the actual Quack model. Its
  // top aligns with the existing water plane; static architectural feed,
  // not a new fake live query. The actual water wheel/ducks are untouched.
  const Q=L.villageStations.find(s=>s.id==='quack-query').pos,dx=Q[0]+3.8,dz=Q[1]-2.7;const y=ground(-4.93+dx,2.70+dz);if(y!==null&&ground(-5.23+dx,2.70+dz)!==null&&ground(-4.60+dx,2.70+dz)!==null){
   const bottom=y+.018,top=ground(L.villageStations[0].pos[0],L.villageStations[0].pos[1])+.30;
   const H=Math.max(.12,top-bottom);add(new T.BoxGeometry(.66,H,.36),'#87958A',-4.91+dx,bottom+H*.5,2.70+dz);
   add(new T.BoxGeometry(.61,.012,.22),'#4E8182',-4.91+dx,top+.007,2.70+dz);
   for(const z of [2.53,2.87]){add(new T.BoxGeometry(.69,.11,.075),'#B3AA8F',-4.91+dx,top+.03,z+dz);add(new T.BoxGeometry(.71,.025,.09),'#BC9B66',-4.91+dx,top+.096,z+dz);}
   for(const x of [-5.17,-4.92,-4.67])colliders.push([x+dx,2.70+dz,.19]);
   sites.push([-4.91+dx,2.70+dz,y,'query-feed']);
  }
  // Rooted planted pockets in the actual new arrival wall return, low
  // layered scrub and contact clumps instead of free-standing pots.
  for(const [i,[x0,z0]]of [[0,[2.32,6.30]],[1,[2.24,5.95]],[2,[2.37,5.56]],[3,[5.57,-1.76]],[4,[-5.30,2.15]]]){
   const [x,z]=spreadPoint(x0,z0);if(safe(x,z)){if(coastline&&i===4){inkberry(x,z,.95,620);continue;}scrub(x,z,1.35,600+i);const y=ground(x,z);add(new T.IcosahedronGeometry(.18,0),palette[i%3],x,y+.11,z,[.1,i*.9,.15],[1.2,.60,.90]);}
  }
 }
 const mesh=new T.Mesh(mergeGeometries(geos),new T.MeshBasicMaterial({vertexColors:true,color:'#ffffff',side:T.DoubleSide}));geos.forEach(g=>g.dispose());mesh.name='AiNautilusRootedEnvironment';mesh.castShadow=false;mesh.receiveShadow=false;mesh.userData.noCollide=true;mesh.geometry.computeBoundingSphere();
 const group=new T.Group();group.name='AiNautilusEnvironment';group.userData.colliders=colliders;group.userData.nautilusEnvironment={triangles:mesh.geometry.attributes.position.count/3,sites,colliders,plants:n};group.add(mesh);parent.add(group);return group;
}
