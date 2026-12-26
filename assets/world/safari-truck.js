// Rosestone Terrace safari: a tiny open-top safari runabout, built in the
// existing Lantern Twilight palette, one merged body + one instanced wheel draw.
// The route is solved against the final island's actual static props, rings and
// docks. Only the passenger deck is a platform; terrain/pathfinding stays intact.
import * as THREE from './vendor/three.module.min.js';
import { mergeGeometries } from './vendor/jsm/BufferGeometryUtils.js';
const TWO=Math.PI*2, BODY_CLEAR=.76, DECK_Y=.36;
// One continuous physical floor under BOTH the passenger bed and open cab.
const DECK={minX:-.295,maxX:.295,minZ:-.56,maxZ:.19};
const HOOD={minX:-.268,maxX:.268,minZ:.19,maxZ:.58,y:.537};
export function safariPlatformAt(x,z){
  if(x>=DECK.minX&&x<=DECK.maxX&&z>=DECK.minZ&&z<=DECK.maxZ)return {y:DECK_Y,zone:z>.025?'cabin':'bed'};
  if(x>=HOOD.minX&&x<=HOOD.maxX&&z>=HOOD.minZ&&z<=HOOD.maxZ)return {y:HOOD.y,zone:'hood'};
  return null;
}
export const SAFARI_CAMPFIRE=[.85,4.18,1.20];
const WHEEL_R=.143;
const color=new THREE.Color();
function buildGeometry(draw){
  const parts=[];
  const add=(g,x,y,z,c,rx=0,ry=0,rz=0)=>{
    if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);if(rz)g.rotateZ(rz);
    g.translate(x,y,z);
    if(g.index){const p=g.toNonIndexed();g.dispose();g=p;}
    // BufferGeometryUtils requires matching attribute sets.
    const a=g.attributes.position,cols=new Float32Array(a.count*3);color.set(c);
    for(let i=0;i<a.count;i++){cols[i*3]=color.r;cols[i*3+1]=color.g;cols[i*3+2]=color.b;}
    g.setAttribute('color',new THREE.BufferAttribute(cols,3));g.deleteAttribute('uv');parts.push(g);
  };
  const box=(w,h,d,x,y,z,c,rx=0,ry=0,rz=0)=>add(new THREE.BoxGeometry(w,h,d),x,y,z,c,rx,ry,rz);
  const cyl=(r0,r1,h,n,x,y,z,c,rx=0,ry=0,rz=0)=>add(new THREE.CylinderGeometry(r0,r1,h,n,1,false),x,y,z,c,rx,ry,rz);
  draw(box,cyl);
  const merged=mergeGeometries(parts,false);parts.forEach(g=>g.dispose());
  merged.computeBoundingBox();merged.computeBoundingSphere();return merged;
}
export function makeModel(){
  const g=new THREE.Group();g.name='SafariTruck';g.userData.safariTruck=true;g.userData.noCollide=true;
  const sage='#648778', dark='#374b45', brass='#b89365', cream='#e2cb98', tan='#b2895e', rubber='#293139', metal='#4a5452', rust='#9f604d';
  const geo=buildGeometry((b,c)=>{
    // Robust ladder rails and flat-recessed passenger deck, never a solid slab through the seats.
    b(.54,.085,1.13,0,.22,-.005,dark);
    // Visible, continuous cabin-to-bed floor (not the former missing cab strip).
    b(.60,.07,.75,0,DECK_Y-.035,-.185,tan);
    // floor slats and cabin threshold
    for(let i=0;i<7;i++)b(.57,.012,.092,0,DECK_Y-.006,-.50+i*.101,i%2?'#a98258':tan);
    b(.56,.013,.032,0,DECK_Y-.006,.035,sage);
    // bonnet, inset radiator, slatted grill and angled warm trim
    b(.55,.20,.40,0,.405,.39,sage);
    b(.537,.035,.39,0,.52,.385,'#91a18a');
    b(.45,.145,.025,0,.405,.598,dark);
    for(let i=0;i<5;i++)b(.045,.107,.018,-.145+i*.073,.407,.614,brass);
    b(.56,.047,.08,0,.275,.625,metal);b(.6,.036,.055,0,.271,-.63,metal);
    for(const s of [-1,1]){
      // Faceted mudguards, wheel arches left open; running boards under the body.
      b(.125,.06,.38,s*.33,.31,.365,sage);
      b(.125,.06,.37,s*.33,.30,-.39,sage);
      b(.115,.043,.45,s*.335,.245,-.03,metal);
      c(.057,.057,.035,10,s*.22,.49,.602,cream,Math.PI/2);
      c(.033,.033,.016,8,s*.22,.49,.625,'#ffdf9d',Math.PI/2);
      // Recessed side benches. Wood grain seams in geometry, not a texture.
      b(.048,.095,.48,s*.285,.405,-.25,sage);
      // Keep the rear wooden bench trim, but leave the usable floor open.
      b(.060,.025,.46,s*.276,.373,-.26,tan);
      b(.035,.085,.46,s*.305,.51,-.26,dark);
      b(.032,.028,.52,s*.309,.59,-.25,brass);
      for(const z of [-.49,-.22,.00])b(.031,.12,.031,s*.309,.53,z,brass);
      // Tail marker and tiny painted fender accents.
      b(.07,.045,.025,s*.22,.43,-.584,rust);
      b(.092,.023,.22,s*.32,.348,.37,'#9fa88d');
    }
    // Open cab: tiny old-fashioned driver seat and open, thin windscreen frame.
    // Side-mounted low cushion; the central steering-wheel footwell is clear.
    b(.11,.034,.12,-.237,.377,.082,tan);
    b(.026,.10,.13,-.287,.42,.082,dark);
    b(.46,.045,.04,0,.56,.218,dark);
    for(const s of [-1,1])b(.028,.23,.030,s*.225,.655,.22,brass,.10);
    b(.48,.029,.031,0,.76,.205,brass);
    c(.071,.071,.019,10,-.14,.57,.212,metal,1.05);
    c(.035,.035,.021,8,-.14,.57,.201,dark,1.05);
    // Low tailgate and spare mounted on rear; accessible over the open sides.
    b(.48,.078,.05,0,.402,-.55,sage);b(.43,.026,.06,0,.45,-.55,brass);
    c(.104,.104,.055,12,.047,.42,-.626,rubber,Math.PI/2);
    c(.054,.054,.061,10,.047,.42,-.648,brass,Math.PI/2);
  });
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.79,metalness:.04,emissive:0x334742,emissiveIntensity:.14});
  const body=new THREE.Mesh(geo,mat);body.name='SafariTruckBody';body.userData.noCollide=true;g.add(body);
  const wheelGeo=buildGeometry((b,c)=>{
    c(WHEEL_R,WHEEL_R,.105,12,0,0,0,rubber,0,0,Math.PI/2);
    c(.095,.095,.116,10,0,0,0,metal,0,0,Math.PI/2);
    c(.064,.064,.125,10,0,0,0,brass,0,0,Math.PI/2);
    c(.029,.029,.137,8,0,0,0,dark,0,0,Math.PI/2);
    for(let i=0;i<10;i++){const a=i*TWO/10;b(.106,.019,.031,0,Math.cos(a)*.137,Math.sin(a)*.137,rubber,a);}
  });
  const wheels=new THREE.InstancedMesh(wheelGeo,mat,4);wheels.name='SafariTruckWheels';wheels.userData.noCollide=true;wheels.frustumCulled=false;g.add(wheels);
  return {g,body,wheels};
}
// Radial dynamic program: a closed perimeter lane, favor the outer shore
// while reserving clearance across every segment. Never force an unsafe route.
export function planSafariLoop(radius,shape,obstacles){
  const N=64, step=.18, minR=2.55, maxR=radius*1.13, M=Math.floor((maxR-minR)/step)+1;
  const a=(i,j)=>[Math.cos(i*TWO/N)*(minR+step*j),Math.sin(i*TWO/N)*(minR+step*j)];
  function valid(x,z){
    for(const [cx,cz,r] of obstacles)if((x-cx)**2+(z-cz)**2<(r+BODY_CLEAR)**2)return false;
    // Shape changes by angle; sample shoulder of the truck against actual walkable ground.
    for(let k=0;k<8;k++){const xx=x+BODY_CLEAR*Math.cos(k*TWO/8),zz=z+BODY_CLEAR*Math.sin(k*TWO/8);
      if(Math.hypot(xx,zz)>radius*.90*shape(Math.atan2(zz,xx))-.035)return false;}
    return true;
  }
  const pts=Array.from({length:N},(_,i)=>Array.from({length:M},(_,j)=>{const p=a(i,j);return valid(...p)?p:null;}));
  const segments=Array.from({length:N},()=>Array.from({length:M},()=>[]));
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){
    const p=pts[i][j];if(!p)continue;
    for(let k=Math.max(0,j-4);k<=Math.min(M-1,j+4);k++){
      const q=pts[(i+1)%N][k];if(q&&[.25,.5,.75].every(t=>valid(p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1]))))segments[i][j].push(k);
    }
  }
  let best=Infinity,path=null;
  for(let start=0;start<M;start++){
    if(!pts[0][start])continue;
    let costs=Array(M).fill(Infinity);costs[start]=0;
    const prev=[];
    for(let i=0;i<N-1;i++){
      const next=Array(M).fill(Infinity),parents=Array(M).fill(-1);
      for(let j=0;j<M;j++)if(Number.isFinite(costs[j]))for(const k of segments[i][j]){
        const r=minR+k*step,target=radius*.72;
        const score=costs[j]+(r-target)**2*.5+(j-k)**2*.15;
        if(score<next[k]){next[k]=score;parents[k]=j;}
      }
      costs=next;prev.push(parents);
    }
    for(let end=0;end<M;end++)if(costs[end]<best&&segments[N-1][end].includes(start)){
      best=costs[end];let j=end;const out=[pts[N-1][end]];for(let i=N-2;i>=0;i--){j=prev[i][j];out.push(pts[i][j]);}path=out.reverse();
    }
  }
  if(!path)return null;
  const curve=new THREE.CatmullRomCurve3(path.map(p=>new THREE.Vector3(p[0],0,p[1])),true,'centripetal');
  const points=curve.getSpacedPoints(360).slice(0,-1);
  if(points.every(p=>valid(p.x,p.z)))return {points,valid,smooth:true};
  // Straight segments were individually checked; dense samples preserve safety.
  const coarse=[];for(let i=0;i<path.length;i++){const p=path[i],q=path[(i+1)%path.length],n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/.07);for(let k=0;k<n;k++)coarse.push(new THREE.Vector3(p[0]+(q[0]-p[0])*k/n,0,p[1]+(q[1]-p[1])*k/n));}
  if(coarse.every(p=>valid(p.x,p.z)))return {points:coarse,valid,smooth:false};
  return null;
}
// Clip the sloped lane triangles to the SAME native .65u triangular terrain
// lattice. The old flat road's three-point interpolation left small buried
// patches at convex crests. New road vertices are sampled on actual support;
// only genuinely nonplanar triangles need clipping. No depth offset cheat.
function conformSafariRoad(source,sample){
 const p=source.attributes.position,c=source.attributes.color,I=source.index,S=.65,V=[],C=[],J=[],vertices=new Map();
 const q=i=>[p.getX(i),p.getY(i),p.getZ(i),c.getX(i),c.getY(i),c.getZ(i)];
 const lerp=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
 const side=(p,a,b)=>(b[0]-a[0])*(p[2]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
 function clip(poly,a,b){const out=[];for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length],s=side(p,a,b),t=side(q,a,b),inside=s>=-1e-9,next=t>=-1e-9;if(inside)out.push(p);if(inside!==next)out.push(lerp(p,q,s/(s-t)));}return out;}
 const at=p=>sample(p[0],p[2])+.009;
 function put(p){const y=at(p),key=[p[0],y,p[2],...p.slice(3)].map(x=>Math.round(x*1e7)).join(',');if(vertices.has(key))return vertices.get(key);const i=V.length/3;vertices.set(key,i);V.push(p[0],y,p[2]);C.push(...p.slice(3));return i;}
 function emit(poly){if(poly.length<3)return;const a=put(poly[0]);for(let i=1;i<poly.length-1;i++){const b=put(poly[i]),c=put(poly[i+1]);if(a!==b&&b!==c&&c!==a)J.push(a,b,c);}}
 for(let i=0;i<I.count;i+=3){const poly=[q(I.getX(i)),q(I.getX(i+1)),q(I.getX(i+2))],a=poly[0],b=poly[1],d=poly[2],mid=[lerp(a,b,.5),lerp(b,d,.5),lerp(d,a,.5),lerp(lerp(a,b,.5),d,1/3)];
  // Same edge test on both adjacent triangles ensures a real shared seam.
  if(mid.every(p=>Math.abs(at(p)-p[1])<.0012)){emit(poly);continue;}
  const xs=poly.map(p=>p[0]),zs=poly.map(p=>p[2]),xa=Math.floor(Math.min(...xs)/S),xb=Math.floor(Math.max(...xs)/S),za=Math.floor(Math.min(...zs)/S),zb=Math.floor(Math.max(...zs)/S);
  for(let iz=za;iz<=zb;iz++)for(let ix=xa;ix<=xb;ix++){const x=ix*S,z=iz*S,A=[x,z],B=[x+S,z],C=[x+S,z+S],D=[x,z+S];for(const [a,b,c]of [[A,B,C],[A,C,D]]){let Q=clip(poly,a,b);if(Q.length<3)continue;Q=clip(Q,b,c);if(Q.length<3)continue;Q=clip(Q,c,a);emit(Q);}}
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(J);g.computeVertexNormals();g.computeBoundingSphere();return g;
}
export function createSafariTruck({island,index,radius,shape,colliders,exhibits,docks,groundHeight,reduce,obstaclePadding=0,contour=false}){
  const obstacles=[...colliders,...exhibits.map(p=>[p[0],p[1],.48]),...docks.map(p=>[p[0],p[1],.65]),SAFARI_CAMPFIRE].map(([x,z,r])=>[x,z,r+obstaclePadding]);
  const route=planSafariLoop(radius,shape,obstacles);
  const off={root:null,riding:false,boarding:false,tick(){},release(){},land(){},leave(){},cancelBoard(){},surface(){return null},landing(){return null},blocks(){return false},owns(){return false},requestBoard(){return false},bedWorld(){return new THREE.Vector3()},boardWorld(){return new THREE.Vector3()},get state(){return {enabled:false,obstacles}}};
  if(!route)return off;
  // Quiet narrow gravel lane integrates the new open perimeter with the planted
  // centre; subtly worn wheel bands, not a painted race-track or UI line.
  const roadPts=route.points.filter((_,i)=>i%Math.max(1,Math.floor(route.points.length/120))===0);
  const widths=[-.70,-.56,-.39,-.27,.27,.39,.56,.70],palette=['#82906d','#a49a77','#988461','#b0a07c','#b0a07c','#988461','#a49a77','#82906d'];
  const rv=[],rc=[],ri=[],tangent=new THREE.Vector3();
  for(let i=0;i<roadPts.length;i++){
    const p=roadPts[i],prev=roadPts[(i+roadPts.length-1)%roadPts.length],next=roadPts[(i+1)%roadPts.length];
    tangent.subVectors(next,prev).normalize();
    for(let j=0;j<widths.length;j++){const x=p.x-tangent.z*widths[j],z=p.z+tangent.x*widths[j],height=groundHeight(island.position.x+x,island.position.z+z);
      rv.push(x,(Number.isFinite(height)?height-island.position.y:.02)+.009,z);color.set(palette[j]);rc.push(color.r,color.g,color.b);}
    for(let j=0;j<widths.length-1;j++){const a=i*widths.length+j,b=((i+1)%roadPts.length)*widths.length+j;ri.push(a,a+1,b,a+1,b+1,b);}
  }
  let rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute(rv,3));rg.setAttribute('color',new THREE.Float32BufferAttribute(rc,3));rg.setIndex(ri);rg.computeVertexNormals();
  if(contour){const flat=rg;rg=conformSafariRoad(flat,(x,z)=>{const y=groundHeight(island.position.x+x,island.position.z+z);return Number.isFinite(y)?y-island.position.y:.02;});flat.dispose();}
  const road=new THREE.Mesh(rg,new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:THREE.DoubleSide}));road.name='SafariPerimeterLane';road.userData.noCollide=true;road.raycast=()=>{};island.add(road);
  const {g,body,wheels}=makeModel();island.add(g);
  const pts=route.points,S=[0];for(let i=0;i<pts.length;i++)S.push(S[i]+pts[i].distanceTo(pts[(i+1)%pts.length]));
  const length=S[S.length-1],base=new THREE.Vector3(),tail=new THREE.Vector3(),ahead=new THREE.Vector3(),local=new THREE.Vector3(),rideLocal=new THREE.Vector3(),prevWorld=new THREE.Vector3();
  const matrix=new THREE.Matrix4(),rotation=new THREE.Quaternion(),axis=new THREE.Vector3(1,0,0),one=new THREE.Vector3(1,1,1),wheelP=new THREE.Vector3();
  const wheelLoc=[[-.33,.155,.36],[.33,.155,.36],[-.33,.155,-.39],[.33,.155,-.39]];
  let speed=0,distance=0,spin=0,riding=false,boarding=false,boardT=0,enabled=true,odometer=0,npcStop=null;
  const boardGoal=new THREE.Vector3(0,DECK_Y,-.24);
  const priorInverse=new THREE.Matrix4(),currentInverse=new THREE.Matrix4();
  const sweepStart=new THREE.Vector3(),sweepEnd=new THREE.Vector3(),sweepHit=new THREE.Vector3();
  function sample(d,out){d=((d%length)+length)%length;let lo=0,hi=pts.length;while(lo+1<hi){const k=(lo+hi)>>1;if(S[k]<=d)lo=k;else hi=k;}
    const f=(d-S[lo])/Math.max(.00001,S[lo+1]-S[lo]);return out.lerpVectors(pts[lo],pts[(lo+1)%pts.length],f);}
  // Begin on a clear part of the outer promenade near ZooTampa, not in its ring.
  let closest=Infinity;for(let i=0;i<pts.length;i++){const d=Math.hypot(pts[i].x+1.2,pts[i].z-3.6);if(d<closest){closest=d;distance=S[i];}}
  function place(){
    sample(distance,base);sample(distance-.12,tail);sample(distance+.12,ahead);
    const y=groundHeight(island.position.x+base.x,island.position.z+base.z);
    const yaw=Math.atan2(ahead.x-tail.x,ahead.z-tail.z);
    g.position.set(base.x,Number.isFinite(y)?y-island.position.y:.02,base.z);
    if(contour){
      // Match the real four ground-contact samples instead of just lifting
      // a level chassis up a painted slope. Small residual road curvature is
      // shared across both axles; yaw still follows the exact original lane.
      const c=Math.cos(yaw),s=Math.sin(yaw),ys=wheelLoc.map(([x,_,z])=>groundHeight(island.position.x+base.x+x*c+z*s,island.position.z+base.z-x*s+z*c));
      if(ys.every(Number.isFinite)){
        const front=(ys[0]+ys[1])*.5,back=(ys[2]+ys[3])*.5,left=(ys[0]+ys[2])*.5,right=(ys[1]+ys[3])*.5;
        g.position.y=(front+back)*.5-island.position.y;
        g.rotation.set(-Math.atan2(front-back,.75),yaw,Math.atan2(right-left,.66),'YXZ');
      }else g.rotation.set(0,yaw,0,'YXZ');
    }else g.rotation.y=yaw;
    g.updateMatrixWorld(true);
    rotation.setFromAxisAngle(axis,spin);
    for(let i=0;i<4;i++){wheelP.set(...wheelLoc[i]);matrix.compose(wheelP,rotation,one);wheels.setMatrixAt(i,matrix);}wheels.instanceMatrix.needsUpdate=true;
  }
  place();g.updateWorldMatrix(true,false);currentInverse.copy(g.matrixWorld).invert();priorInverse.copy(currentInverse);
  function getLocal(x,z,out=local){return g.worldToLocal(out.set(x,island.position.y+g.position.y+DECK_Y,z));}
  // Intersect the actual pitched/rolled local support plane with a world-Y
  // ray. The former flat addition y=base+deck would make an owl float or
  // sink on slopes and would miss the cab/hood transition.
  function surface(x,z){
    if(!contour){const p=getLocal(x,z),h=safariPlatformAt(p.x,p.z);return h?{y:island.position.y+g.position.y+h.y,isle:index,zone:h.zone}:null;}
    const e=currentInverse.elements,ref=island.position.y+g.position.y;
    local.set(x,ref,z).applyMatrix4(currentInverse);if(Math.abs(e[5])<.1)return null;
    for(const y of [HOOD.y,DECK_Y]){
      const dy=(y-local.y)/e[5],h=safariPlatformAt(local.x+dy*e[4],local.z+dy*e[6]);
      if(h&&Math.abs(h.y-y)<.001)return {y:ref+dy,isle:index,zone:h.zone};
    }
    return null;
  }
  function contains(x,z){return !!surface(x,z);}
  function bodyDist(x,z){const p=getLocal(x,z);return Math.max(Math.abs(p.x)-.37,Math.abs(p.z)-.66);}
  // A genuine downward crossing of visible support, including sweeping across
  // its edge between frames. Resolve the actual impact point, never teleport
  // from a nearby miss to the interior or board a walker underneath.
  function landing(ax,ay,az,bx,by,bz){
    if(by>=ay)return null;
    // Relative sweep against both saved poses. The truck (and floating
    // island) moved while the player fell; testing only the final pose can
    // miss a real rear-edge landing at the low-FPS 50ms frame cap.
    const e=g.matrixWorld.elements;if(Math.min(Math.hypot(ax-e[12],az-e[14]),Math.hypot(bx-e[12],bz-e[14]))>1.3)return null;
    sweepStart.set(ax,ay,az).applyMatrix4(priorInverse);
    sweepEnd.set(bx,by,bz).applyMatrix4(currentInverse);
    if(sweepEnd.y>=sweepStart.y)return null;
    for(const plane of [HOOD.y,DECK_Y]){
      if(sweepStart.y<plane-.015||sweepEnd.y>plane+.005)continue;
      const t=Math.max(0,Math.min(1,(sweepStart.y-plane)/(sweepStart.y-sweepEnd.y)));
      sweepHit.lerpVectors(sweepStart,sweepEnd,t);
      const h=safariPlatformAt(sweepHit.x,sweepHit.z);
      if(!h||Math.abs(h.y-plane)>.001)continue;
      // Carry the point of contact through the remaining fraction of this
      // frame, not a teleport to the truck's middle.
      sweepHit.y=plane;sweepHit.applyMatrix4(g.matrixWorld);
      return {y:sweepHit.y,isle:index,zone:h.zone,x:sweepHit.x,z:sweepHit.z};
    }
    return null;
  }
  function capturePose(){g.updateWorldMatrix(true,false);currentInverse.copy(g.matrixWorld).invert();}
  function release(){riding=false;boarding=false;boardT=0;}
  function npcLayby(point,side=-1,offset=1.05,along=-.30){
    let at=-1,best=Infinity;for(let i=0;i<pts.length;i++){const d=Math.hypot(pts[i].x-point[0],pts[i].z-point[1]);if(d<best){best=d;at=i;}}
    if(at<0||best>.45)return null;const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();sample(S[at],a);sample(S[at]-.12,b);sample(S[at]+.12,c);const yaw=Math.atan2(c.x-b.x,c.z-b.z),x=side*offset,z=along;
    return {distance:S[at],point:[a.x,a.z],yaw,wait:[a.x+x*Math.cos(yaw)+z*Math.sin(yaw),a.z-x*Math.sin(yaw)+z*Math.cos(yaw)]};
  }
  function requestNpcStop(owner,target,minTravel=0){
    if(!owner||!Number.isFinite(target)||reduce.matches||npcStop&&npcStop.owner!==owner)return false;
    if(npcStop?.owner===owner)return true;
    const d=((target-distance+length)%length+length)%length;
    let goal=odometer+d;while(goal<odometer+Math.max(0,minTravel)-.015)goal+=length;
    // A second request at the same stop is always a real next circuit.
    npcStop={owner,target:((target%length)+length)%length,goal,stopped:false,dwell:0};return true;
  }
  function releaseNpcStop(owner){if(npcStop?.owner!==owner)return false;npcStop=null;return true;}
  function tick(dt,player,active,canCarry){
    priorInverse.copy(currentInverse);
    if(!active){release();speed=0;capturePose();return;}
    if(!canCarry&&riding)riding=false;
    g.updateMatrixWorld(true);
    if(riding)g.worldToLocal(rideLocal.copy(player));
    if(boarding){boardT-=dt;if(boardT<=0)boarding=false;}
    g.getWorldPosition(prevWorld);
    const dist=Math.hypot(player.x-prevWorld.x,player.z-prevWorld.z);
    const nearZoo=Math.hypot(base.x+1.2,base.z-3.6)<4.9;
    let desired=reduce.matches||boarding||(!riding&&dist<1.05&&Math.abs(player.y-prevWorld.y)<.9)?0:nearZoo?.46:.72;
    if(npcStop?.stopped){npcStop.dwell+=dt;if(npcStop.dwell>4.8)npcStop=null;else desired=0;}
    const gap=npcStop?Math.max(0,npcStop.goal-odometer):Infinity;
    if(npcStop&&!npcStop.stopped&&gap<1.4)desired=Math.min(desired,Math.max(.11,gap*2.5));
    speed+=(desired-speed)*Math.min(1,dt*5);
    // +Z is the truck nose and the axle is +X: forward travel rotates
    // the top tread toward +Z and the contact patch toward -Z.
    let d=speed*dt;
    if(npcStop){if(npcStop.stopped){d=0;speed=0;}else if(d>=gap||gap<.018){d=gap;speed=0;npcStop.stopped=true;npcStop.dwell=0;distance=npcStop.target;odometer=npcStop.goal;spin+=d/WHEEL_R;d=0;}}
    distance=(distance+d)%length;odometer+=d;spin+=d/WHEEL_R;place();capturePose();
    if(riding){g.localToWorld(player.copy(rideLocal));const support=surface(player.x,player.z);if(support)player.y=support.y;else riding=false;}
  }
  return {root:g,index,route,obstacles,get riding(){return riding;},get boarding(){return boarding;},
    tick,release,surface,contains,landing,npcLayby,requestNpcStop,releaseNpcStop,
    get passengerState(){return {distance,length,odometer,speed,stop:npcStop?{...npcStop}:null};},
    land(){riding=true;boarding=false;boardT=0;},
    cancelBoard(){boarding=false;boardT=0;},
    leave(){riding=false;},
    owns(o){for(let q=o;q;q=q.parent)if(q===g)return true;return false;},
    bedWorld(out=new THREE.Vector3()){return g.localToWorld(out.set(0,DECK_Y,-.24));},
    boardWorld(out=new THREE.Vector3()){return g.localToWorld(out.copy(boardGoal));},
    requestBoard(player,hit){
      if(riding)return false;
      if(hit){const p=g.worldToLocal(local.copy(hit));boardGoal.set(Math.max(-.17,Math.min(.17,p.x)),DECK_Y,Math.max(-.45,Math.min(.115,p.z)));}
      else boardGoal.set(0,DECK_Y,-.24);
      const p=this.boardWorld();if(Math.hypot(player.x-p.x,player.z-p.z)>1.85)return false;
      boarding=true;boardT=3.2;return true;
    },
    blocks(x,z,ox,oz){return !riding&&bodyDist(x,z)<.095&&bodyDist(x,z)<bodyDist(ox,oz)-.0001;},
    get state(){return {enabled,riding,boarding,length,speed,distance,odometer,npcStop:npcStop?{...npcStop}:null,world:g.getWorldPosition(new THREE.Vector3()).toArray(),bed:this.bedWorld().toArray(),route:pts.map(p=>p.toArray()),obstacles,smooth:route.smooth,roadTris:rg.index.count/3,tris:body.geometry.attributes.position.count/3+wheels.geometry.attributes.position.count/3*4};}
  };
}
