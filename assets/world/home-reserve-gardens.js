// Rosestone's outer garden: five differently composed plant rooms connected by
// a quiet pedestrian walk, not plot markers or a ring of cloned hedges.
// Each room is authored in its own local frame and can be removed intact when
// it is replaced by a future exhibit. Existing reserve centres remain clear.
import { THREE } from './kit.js';
import { HOME_RESERVE } from './home-headland.js';
import { buildGardenCenter,gardenCenterLayout } from './home-garden-centers.js';

const ROAD_POINTS=[[4.3476,9.5246],[-1.1578,10.4058],[-5.7595,8.7435],[7.9767,6.7818],[-8.5350,6.0642]];
// A walk is deliberately open at both ends, and bends independently of the
// safari road. It leaves room for the visitor to turn towards an individual
// garden and preserves large, unobstructed views across the verge.
export const GARDEN_WALK=[[-9.68,6.82],[-8.72,8.80],[-6.66,10.16],[-4.30,11.80],[-1.41,12.12],[1.70,12.17],[5.07,11.23],[7.38,10.20],[9.13,7.82]];
const ROOM_WALK=[6,4,2,8,0];
const rooms=[
 // Orchard meadow: an irregular high outer crescent and a smaller, warm
 // flowering island at the east shoulder. No oversized centre decoration.
 {beds:[{p:[[-.84,.05],[-.75,.42],[-.46,.72],[-.10,.87],[.29,.80],[.56,.57],[.69,.34],[.48,.27],[.31,.47],[-.10,.58],[-.39,.47],[-.57,.18]],count:13,pal:0},
        {p:[[.54,-.30],[.75,-.24],[.86,-.04],[.78,.15],[.57,.10],[.51,-.08]],count:4,pal:1}],
   anchors:[[-.40,.65,.30,0],[.32,.68,.25,0],[.74,-.04,.18,1]]},
 // Lavender/cream meadow: two separate, offset beds form a framed view
 // through the middle. Richer foliage lives to the back, never in the core.
 {beds:[{p:[[-.88,.04],[-.78,.34],[-.47,.58],[-.25,.80],[-.05,.76],[-.18,.55],[-.38,.34],[-.55,.07]],count:9,pal:2},
        {p:[[.10,.65],[.38,.81],[.62,.67],[.78,.39],[.82,.09],[.62,.02],[.51,.30],[.30,.46]],count:9,pal:3}],
   anchors:[[-.35,.64,.27,2],[.44,.64,.28,3]]},
 // Woodland fern nook: sweeping diagonal bed and a shorter rocky pocket.
 {beds:[{p:[[-.75,-.12],[-.82,.16],[-.66,.48],[-.33,.76],[.08,.82],[.28,.60],[.01,.53],[-.28,.43],[-.53,.15]],count:11,pal:4},
        {p:[[.54,.17],[.76,.21],[.86,.42],[.62,.65],[.47,.48],[.40,.29]],count:5,pal:5}],
   anchors:[[-.38,.58,.28,4],[.65,.38,.23,5]]},
 // Sunlit saffron garden: a low, deliberately irregular two-colour border
 // leaves the neighbouring vista completely open.
 {beds:[{p:[[-.77,.08],[-.64,.41],[-.27,.77],[.06,.82],[.20,.61],[-.08,.54],[-.35,.33],[-.48,.03]],count:9,pal:1},
        {p:[[.49,.07],[.70,.14],[.86,.01],[.80,-.29],[.58,-.36],[.49,-.16]],count:5,pal:0}],
   anchors:[[-.34,.61,.24,1],[.70,-.12,.18,0]]},
 // Small silver/herb nook: one off-centre crescent, not a miniature copy
 // of the bigger rooms. Its other side opens to the winding footpath.
 {beds:[{p:[[-.84,.03],[-.70,.44],[-.44,.70],[-.08,.83],[.21,.63],[.04,.48],[-.31,.38],[-.47,.04]],count:7,pal:2}],
   anchors:[[-.40,.54,.22,2]]}
];
const PALS=[
 {soil:'#70664e',fol:['#365a38','#497442','#6b8d4b'],flowers:['#ad3450','#ce5a60','#dfa18a'],stone:'#b4a17e'},
 {soil:'#70664e',fol:['#45613a','#677e40','#3c5f41'],flowers:['#d47726','#e6a93e','#ba4b39'],stone:'#b4a17e'},
 {soil:'#68745c',fol:['#3f685c','#5b8070','#537267'],flowers:['#654586','#9872a8','#b795c1'],stone:'#b6b0a0'},
 {soil:'#6d7250',fol:['#426039','#547743','#6e8747'],flowers:['#baa05c','#e1c78c','#c79569'],stone:'#b8a58c'},
 {soil:'#5f6d46',fol:['#214e36','#356749','#527a46'],flowers:['#a77a3d','#d0a458','#928247'],stone:'#9e9a82'},
 {soil:'#67755d',fol:['#355a4d','#4f7462','#608271'],flowers:['#a8557b','#aa7592','#bdaca1'],stone:'#b4a996'}
];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function frame(i){
 const [x,z,r]=HOME_RESERVE[i],P=ROAD_POINTS[i],d=Math.hypot(x-P[0],z-P[1]),ox=(x-P[0])/d,oz=(z-P[1])/d;
 return {x,z,r,ox,oz,tx:-oz,tz:ox,at:(u,v)=>[x+r*(-oz*u+ox*v),z+r*(ox*u+oz*v)]};
}
function polyInside(x,z,p){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;}
function smoothClosed(p,s=3){
 const q=[];for(let i=0;i<p.length;i++){const a=p[(i+p.length-1)%p.length],b=p[i],c=p[(i+1)%p.length],d=p[(i+2)%p.length];for(let j=0;j<s;j++){
 const t=j/s,t2=t*t,t3=t2*t;q.push([0,1].map(k=>.5*((2*b[k])+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(-a[k]+3*b[k]-3*c[k]+d[k])*t3)));
 }}return q;
}
function flat(batch,pts,c,y){
 const s=new THREE.Shape();for(let i=0;i<pts.length;i++){const [x,z]=pts[i];i?s.lineTo(x,-z):s.moveTo(x,-z);}s.closePath();
 batch.geom(new THREE.ShapeGeometry(s),c,0,y,0,-Math.PI/2,0,0);
}
function smoothOpen(p){
 const q=[];for(let i=0;i<p.length-1;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)];for(let j=0;j<4;j++){
 const t=j/4,t2=t*t,t3=t2*t;q.push([0,1].map(k=>.5*((2*b[k])+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(-a[k]+3*b[k]-3*c[k]+d[k])*t3)));
 }}q.push(p.at(-1));return q;
}
function strip(batch,p,w,c,y){
 const pts=smoothOpen(p),left=[],right=[];for(let i=0;i<pts.length;i++){let a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],v=pts[i],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,dx=-(b[1]-a[1])/d,dz=(b[0]-a[0])/d;left.push([v[0]+dx*w*.5,v[1]+dz*w*.5]);right.push([v[0]-dx*w*.5,v[1]-dz*w*.5]);}flat(batch,left.concat(right.reverse()),c,y);
}
// Individually fitted cut-stone slabs across a shared smooth edge. The
// underlay is continuous, the joints shallow and low contrast, and no
// disconnected polygons cross at bends or at the road's end.
function gardenWalkSurface(B,F,path,far){
 strip(F,path,.59,'#8d8a6e',.035);
 if(far){strip(B,path,.45,'#d5c5a6',.044);return;}
 const P=smoothOpen(path),edges=P.map((q,i)=>{
 const norm=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [-(b[1]-a[1])/L,(b[0]-a[0])/L];};
 const a=i?norm(P[i-1],q):norm(q,P[i+1]),b=i<P.length-1?norm(q,P[i+1]):a,dx=a[0]+b[0],dz=a[1]+b[1],L=Math.hypot(dx,dz)||1,n=[dx/L,dz/L];
 const end=Math.min(1,i/3,(P.length-1-i)/3),w=.37+.10*end+.014*Math.sin(i*.71),k=Math.min(w*.75,w*.5/Math.max(.50,n[0]*b[0]+n[1]*b[1]));
 return [[q[0]-n[0]*k,q[1]-n[1]*k],[q[0]+n[0]*k,q[1]+n[1]*k]];
 });
 const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],colors=['#d5c5a6','#d0bda0','#c1b393','#d5c5a6','#d0bda0'];
 for(let i=1;i<P.length;i++){
 const L=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);if(L<.045)continue;const N=Math.max(1,Math.ceil(L/.41));
 const point=(t,v)=>lerp(lerp(edges[i-1][0],edges[i][0],t),lerp(edges[i-1][1],edges[i][1],t),v);
 for(let j=0;j<N;j++){const t0=j/N+.003/L,t1=(j+1)/N-.003/L,mid=.50+Math.sin((i+j)*1.71)*.09;
 for(const [k,a,b] of [[0,0,mid],[1,mid,1]])flat(B,[point(t0,a+.013),point(t1,a+.013),point(t1,b-.013),point(t0,b-.013)],colors[(i+j+k*2)%colors.length],.044);
 }}
}
function gardenThreshold(B,F,A,i,far){
 const c=gardenCenterLayout(A,i);if(!c)return;
 const P=GARDEN_WALK[ROOM_WALK[i]],dx=c.entry[0]-P[0],dz=c.entry[1]-P[1],L=Math.hypot(dx,dz);if(L<.20)return;
 const x=dx/L,z=dz/L,at=(d,w)=>[P[0]+x*d-z*w,P[1]+z*d+x*w],lo=.18,hi=L+.035;
 // One connected, walkable branch joins the court to the main promenade.
 // The two joins slightly underlap higher slab surfaces, not coplanar tops.
 flat(F,[at(.26,-.18),at(hi,-.15),at(hi,.15),at(.26,.18)],'#8d8a6e',.039);
 flat(B,[at(lo,-.14),at(hi,-.12),at(hi,.12),at(lo,.14)],'#d0bda0',.043);
 if(!far&&hi-lo>.40){const t=(hi+lo)*.5;flat(B,[at(t-.005,-.14),at(t+.005,-.14),at(t+.005,.14),at(t-.005,.14)],'#a79d83',.045);}
}
function samplePlants(poly,count,seed){
 const samples=[],bb=[Math.min(...poly.map(p=>p[0])),Math.max(...poly.map(p=>p[0])),Math.min(...poly.map(p=>p[1])),Math.max(...poly.map(p=>p[1]))];
 let s=seed;const rnd=()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;
 // Jittered candidate search, with a minimum spacing from the protected
 // open lawn. No per-frame random numbers or individual plant objects.
 for(let j=0;j<1000&&samples.length<count;j++){
 const u=bb[0]+rnd()*(bb[1]-bb[0]),v=bb[2]+rnd()*(bb[3]-bb[2]),rad=Math.hypot(u,v);
 if(rad<.60||rad>.93||!polyInside(u,v,poly)||samples.some(p=>Math.hypot(p[0]-u,p[1]-v)<.088))continue;
 samples.push([u,v,rnd(),rnd()]);
 }return samples;
}
function shrub(B,fl,p,size,pal,seed,far=false){
 const [x,z]=p,s=size,k=PALS.indexOf(pal);
 B.ico(s,pal.fol[0],x,s*.57,z,[1.08,.81,.91],0);
 // Distinct planted silhouettes: rose/flowering shrub, herb and lavender
 // spires, fern fans and saffron upright stems. They're garden specimens,
 // not five copies of a round rock. The far silhouette is one broad mass.
 if(k===0||k===3){
  B.cyl(s*.066,s*.085,s*1.38,'darkwood',x,s*.80,z,5);
  if(far){B.ico(s*.87,pal.fol[1],x,s*1.72,z,[1.35,.85,.95],0);return;}
  fl.ico(s*.86,pal.fol[1],x,s*1.64,z,[1.2,.91,.97],0);
  fl.ico(s*.65,pal.fol[2],x+s*.55,s*1.49,z+s*.12,[.88,.83,.95],0);
  fl.ico(s*.64,pal.fol[0],x-s*.50,s*1.40,z-s*.12,[1,.8,.95],0);
  for(let j=0;j<7;j++){const a=j*2.4+seed,rad=s*.69;fl.geom(new THREE.OctahedronGeometry(s*.25,0),pal.flowers[j%3],x+rad*Math.cos(a),s*(1.75+(j%3)*.14),z+rad*Math.sin(a),0,a,0,[1.16,.73,1.06]);}
  return;
 }
 if(k===4||k===5){
  const n=far?3:6;for(let j=0;j<n;j++){
   const a=j*2*Math.PI/n+seed,dx=Math.sin(a),dz=Math.cos(a),L=s*(1.2+(j%2)*.32),h=s*(1.4+(j%3)*.22);
   // Pointed folded fern: a central ridge and two swept sides, six facets.
   const P=[x,.065,z,x+dx*L*.48,h*.76,z+dz*L*.48,x+dx*L,h*.54,z+dz*L,
   x+dx*L*.50+dz*s*.28,h*.56,z+dz*L*.50-dx*s*.28,
   x+dx*L*.50-dz*s*.28,h*.56,z+dz*L*.50+dx*s*.28],I=[0,3,1,0,1,4,1,3,2,1,2,4,0,1,3,0,4,1,1,2,3,1,4,2];
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setIndex(I);const faces=geo.toNonIndexed();geo.dispose();faces.computeVertexNormals();
   (far?B:fl).geom(faces,pal.fol[j%3]);
  }return;
 }
 // Slender herb/saffron blooms have upright stems and an elongated spike,
 // and their silhouettes can be recognized from the slow-moving vehicle.
 for(let j=0;j<(far?3:6);j++){const a=j*2.399+seed,px=x+s*.67*Math.cos(a),pz=z+s*.67*Math.sin(a),h=s*(1.2+.6*(j%3)/2);
  (far?B:fl).geom(new THREE.ConeGeometry(s*.17,h,5,1),pal.fol[j%3],px,h*.53,pz,.12*Math.cos(a),0,.12*Math.sin(a));
  (far?B:fl).geom(new THREE.OctahedronGeometry(s*.26,0),pal.flowers[j%3],px,h*.92,pz,0,a,0,[.62,1.32,.62]);
 }
}
function bed(F,B,fl,A,b,index,far){
 const pal=PALS[b.pal],poly=smoothClosed(b.p,3),pts=poly.map(q=>A.at(...q));
 // Blended mulch border and irregular herbaceous foliage mass. Unlike
 // isolated tiny blossoms on bare earth, the broad planted swath reads
 // continuously from the Safari lane and in the small map.
 flat(F,pts,pal.soil,.035);
 const samples=samplePlants(poly,far?4:Math.ceil(b.count*1.20),28001+index*173+b.pal*331);
 if(far){for(const [u,v,q,w] of samples){const [x,z]=A.at(u,v),rad=clamp(A.r*.10,.12,.25);B.ico(rad,pal.fol[q>.5?1:0],x,rad*.61,z,[1.18,.62,.95],0);}return;}
 for(let j=0;j<3;j++){const q=poly[(j*5+index*3)%poly.length],p=A.at(q[0]*.97,q[1]*.97);fl.ico(.078+(.015*(j%2)),pal.stone,p[0],.065,p[1],[1.4,.52,.88],0);}
 samples.forEach(([u,v,q,w],j)=>{
 const [x,z]=A.at(u,v),s=clamp(A.r*.081,.12,.22)*(.87+q*.27),h=s*(.66+w*.37);
 if((j+index)%3===0||b.pal===1||b.pal===2){const stem=h*1.55;fl.geom(new THREE.ConeGeometry(s*.52,stem,5),pal.fol[j%3],x,.049+stem*.48,z,0,j*.4,0,[.75,1,.75]);fl.geom(new THREE.OctahedronGeometry(s*.53,0),pal.flowers[(j+index)%3],x,.045+stem*.93,z,0,j*.3,0,[.93,1.07,.93]);}
 else{fl.ico(s,pal.fol[j%3],x,.05+h*.49,z,[1.18,.64,1.02],0);fl.geom(new THREE.OctahedronGeometry(s*.53,0),pal.flowers[(j+index)%3],x+s*.13,.05+h*.88,z-s*.08,0,j*.3,0,[1.1,.68,1]);}
 });
}
// Exported plan is geometric evidence for the actual road/core QA; no public
// labels, game tasks, personal details or additional navigation state.
export function gardenLayout(){
 return rooms.map((room,i)=>{const A=frame(i);return {center:[A.x,A.z],radius:A.r,core:A.r*(i>=3?.43:.48),open:A.at(0,-.50),walk:GARDEN_WALK[ROOM_WALK[i]],centerpiece:gardenCenterLayout(A,i),beds:room.beds.map(b=>smoothClosed(b.p,3).map(q=>A.at(...q))),anchors:room.anchors.map(([u,v,s])=>[...A.at(u,v),s*(i<2?1.15:1)])};});
}
const DRIFTS=[
 {p:[[1.15,15.25],[1.86,15.78],[2.67,15.79],[3.24,15.43],[2.68,15.10],[1.80,15.03]],pal:0},
 {p:[[-5.94,13.74],[-5.48,14.30],[-4.73,14.64],[-4.04,14.35],[-4.14,13.89],[-4.83,13.68]],pal:4},
 {p:[[9.28,11.41],[9.89,11.99],[10.58,11.96],[10.88,11.51],[10.24,11.17],[9.64,11.08]],pal:1}
];
function drifts(B,F,fl,far){DRIFTS.forEach((d,i)=>{const pal=PALS[d.pal],poly=smoothClosed(d.p,2);flat(F,poly,pal.soil,.035);
 const count=far?3:8;for(let j=0;j<count;j++){const t=(j+.5)/count,x=d.p[0][0]*(1-t)+d.p[3][0]*t,z=d.p[0][1]*(1-t)+d.p[3][1]*t;
 const mx=poly.reduce((a,p)=>a+p[0],0)/poly.length,mz=poly.reduce((a,p)=>a+p[1],0)/poly.length;
 const px=x*.64+mx*.36,pz=z*.64+mz*.36+.10*Math.sin(j*2.3);B.ico(.19,pal.fol[j%3],px,.135,pz,[1.12,.73,.97],0);if(!far&&j%2===0)fl.geom(new THREE.OctahedronGeometry(.078,0),pal.flowers[j%3],px,.244,pz,0,j*.3,0,[1,.68,1]);}
 });}
export function buildReserveGardens(B,F,flora,far=false,dress=null){
 // Narrow footpath separate from main road. A wider earth shoulder under a
 // quieter limestone centre reads like worn garden gravel at safari distance.
 const west=frame(4),east=frame(3),W=ROAD_POINTS[4],E=ROAD_POINTS[3];
 const walk=[[W[0]+west.ox*.95,W[1]+west.oz*.95],...GARDEN_WALK,[E[0]+east.ox*.95,E[1]+east.oz*.95]];
 gardenWalkSurface(B,F,walk,far);
 rooms.forEach((room,i)=>{
  const A=frame(i);
  room.beds.forEach((b,j)=>bed(F,B,flora,A,b,i*2+j,far));
  room.anchors.forEach(([u,v,s,p],j)=>shrub(B,flora,A.at(u,v),s*(i<2?1.15:1),PALS[p],i+j,far));
  gardenThreshold(B,F,A,i,far);
  buildGardenCenter(B,F,flora,A,i,far);
 });
 drifts(B,F,flora,far);
 if(!far&&dress){const groups=new THREE.Group();groups.name='RemovableGardenCenterColliders';groups.userData.colliders=rooms.flatMap((_,i)=>gardenCenterLayout(frame(i),i)?.colliders||[]);dress.add(groups);}
}
