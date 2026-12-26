import fs from 'node:fs';import assert from 'node:assert/strict';
globalThis.location={search:'?nomodels'};globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
const ctx=new Proxy({measureText:()=>({width:20}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),getImageData:()=>({data:new Uint8ClampedArray(4)})},{get:(o,k)=>k in o?o[k]:(()=>{})});
globalThis.document={createElement:()=>({style:{},getContext(){return ctx},setAttribute(){},addEventListener(){}})};
const {THREE:T}=await import('../assets/world/kit.js'),{islandBase,withTwilightSeed}=await import('../assets/world/twilight.js'),
 {ABOUT_SLICE}=await import('../assets/world/about-slice.js'),{makeHomeTurfSupport}=await import('../assets/world/home-turf-support.js'),
 {makeTrailPlanner}=await import('../assets/world/archipelago-route.js'),{createSafariTruck}=await import('../assets/world/safari-truck.js'),
 {EXPEDITION_SCENES,CHERRY_MARKER,SCREENS,fieldCoreState,collectHomeCore}=await import('../assets/world/home-safari-expedition.js'),
 {HOME_R,homeShape,HOME_DOCKS,HOME_SCENIC_DOCKS}=await import('../assets/world/home-headland.js');
const fixture=JSON.parse(fs.readFileSync(process.argv[2])).runs.after.geometry,road=fixture.road.map(q=>[q[0],q[2]]);
const angles=[Math.atan2(-22.1,4.3),Math.atan2(-10.1,-20.5)],paths=ABOUT_SLICE.paths(angles),clear=ABOUT_SLICE.clearings(angles);
const out={};
const base=withTwilightSeed(19091+4*827,()=>islandBase(HOME_R,4,'grass',{footprint:ABOUT_SLICE.shape,clear,lawn:true,meadow:false,nativeDetail:.40,nativeFarSpacing:.72,nativeNearSpacing:.40}));
const old=base.children.find(o=>o.isMesh&&o.userData.ground).geometry.clone();
ABOUT_SLICE.terrain(base);
const top=base.children.find(o=>o.isMesh&&o.userData.ground),baseline=makeHomeTurfSupport(top.geometry,{maxSlope:.65}),baselineTris=top.geometry.index.count/3;
top.geometry.dispose();top.geometry=old;
globalThis.location.search='?nomodels&safariExpedition=B';
let t=performance.now();ABOUT_SLICE.terrain(base);const terrainMs=performance.now()-t;const support=makeHomeTurfSupport(top.geometry,{maxSlope:.65});
top.updateMatrixWorld(true);
const S=[0];for(let i=0;i<road.length;i++){const a=road[i],b=road[(i+1)%road.length];S.push(S.at(-1)+Math.hypot(b[0]-a[0],b[1]-a[1]));}
let start=0,best=Infinity;for(let i=0;i<road.length;i++){const a=road[i],d=Math.hypot(a[0]+1.2,a[1]-3.6);if(d<best){best=d;start=S[i];}}
const L=S.at(-1);function point(s){s=(s%L+L)%L;let i=0;while(i+1<road.length&&S[i+1]<s)i++;const a=road[i],b=road[(i+1)%road.length],f=(s-S[i])/(S[i+1]-S[i]);return [a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1])];}
const N=Math.ceil(L/.045),spacing=L/N,levels=[],oldLevels=[],missing=[],gradeAt=[];let peakGrade=0,cross=0;
for(let i=0;i<=N;i++){
 const s=i*spacing,a=point(s),u=point(s-.1),v=point(s+.1),len=Math.hypot(v[0]-u[0],v[1]-u[1]),normal=[-(v[1]-u[1])/len,(v[0]-u[0])/len];
 const ys=[];for(const w of [-.76,-.36,0,.36,.76]){const x=a[0]+normal[0]*w,z=a[1]+normal[1]*w,y=support.height(x,z);if(y===null)missing.push([x,z,w]);ys.push(y);}
 if(i>0)for(let j=0;j<5;j++){if(ys[j]!==null&&levels[i-1][j]!==null){const g=Math.abs(ys[j]-levels[i-1][j])/spacing;if(g>peakGrade){peakGrade=g;gradeAt[0]=[a[0],a[1],i,j,ys[j],levels[i-1][j]];}}}
 for(let j=1;j<5;j++)if(ys[j]!==null&&ys[j-1]!==null)cross=Math.max(cross,Math.abs(ys[j]-ys[j-1])/(j===1||j===4?.40:.36));
 levels.push(ys);oldLevels.push(baseline.height(...a));
}
out.terrain={baselineTris,newTris:top.geometry.index.count/3,terrainMs,samples:N*5,missing:missing.length,peakGrade,cross,gradeAt,peakHeight:Math.max(...levels.map(q=>q[2]??0))};
console.log('native terrain',JSON.stringify(out.terrain));
const dress=new T.Group();t=performance.now();ABOUT_SLICE.build(dress,angles,{phone:true,heightAt:support.surface});out.artBuildMs=performance.now()-t;dress.updateMatrixWorld(true);
const newCols=dress.getObjectByName('SafariExpeditionSolids').userData.colliders,colliders=[...fixture.colliders,...newCols];
const roadMargin=newCols.map(([x,z,r])=>{const min=Math.min(...road.map(q=>Math.hypot(x-q[0],z-q[1])));return {x,z,r,margin:min-r-.96};});
out.roadMargin={min:Math.min(...roadMargin.map(q=>q.margin)),negative:roadMargin.filter(q=>q.margin<0)};
const planner=makeTrailPlanner({radius:HOME_R,shape:ABOUT_SLICE.shape,paths,colliders,terrain:support});
const goals=[...fixture.goals.map(q=>[q.name,q.p]),['cherry sample',CHERRY_MARKER],['upper outlook',[.2,20.55]]];
out.goals=goals.map(([name,p])=>({name,p,clear:planner.clear(...p),reachable:!!planner.route(ABOUT_SLICE.perch,p),y:support.height(...p),delta:(support.height(...p)??0)-(baseline.height(...p)??0)}));
out.newColliders=newCols.length;
console.log('new colliders',out.newColliders,'roadMargin',out.roadMargin,'goals',JSON.stringify(out.goals));
let nearTris=0,farTris=0;const meshes=[];dress.traverse(o=>{if(!o.isMesh||!o.geometry?.attributes.position)return;const tris=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;meshes.push([o.name,tris]);if(o.name.startsWith('AboutSliceFar'))farTris+=tris;else nearTris+=tris;});out.art={nearTris,farTris,meshes};console.log('actual near/far',nearTris,farTris);
// Rays into the real newly authored native foliage and top; no proxy masking.
// Existing career architecture not included, so only judge newly staged mask.
// Ignore a hit at the actual hero's immediate footprint.
const eyes=.64;const occluders=[top,...dress.children.filter(o=>o.isMesh&&o.name.startsWith('SafariExpeditionCrown'))];let rays=new T.Raycaster(),orig=new T.Vector3(),dir=new T.Vector3();
const sceneResults=[];
for(const q of EXPEDITION_SCENES){let blocked=0,reveal=0,aN=0,rN=0;let times=[];
 for(const [kind,from,until] of [['anticipation',q.t-10,q.t-3],['reveal',q.t-2.75,q.t+2.76]])for(let sec=from;sec<until;sec+=.5){
  const p=point(start+sec*.72),eye=support.surface(...p);const dx=q.p[0]-p[0],dz=q.p[1]-p[1],n=Math.hypot(dx,dz);if(eye===null)continue;
  let vis=0;
  for(const f of [-q.w,0,q.w]){
   const ex=q.p[0]-dz/n*f,ez=q.p[1]+dx/n*f,ey=(support.surface(...q.p)??.02)+q.h+(f===0?.12:-.06);
   orig.set(p[0],eye+eyes,p[1]);dir.set(ex-orig.x,ey-orig.y,ez-orig.z);const dist=dir.length();dir.normalize();rays.set(orig,dir);rays.far=dist-.25;
   const hits=rays.intersectObjects(occluders,false);const occ=hits.some(h=>h.object===top||SCREENS.some(a=>Math.hypot(h.point.x-a.p[0],h.point.z-a.p[1])<1.90));
   if(kind==='anticipation'){aN++;blocked+=occ?1:0;}else{rN++;reveal+=occ?0:1;}vis+=occ?0:1;
  }
  times.push([sec,kind,vis]);
 }
 sceneResults.push({id:q.id,anticipatoryHidden:blocked/aN,revealVisible:reveal/rN,counts:[aN,rN],times});
}
out.sceneResults=sceneResults;console.log('actual native geometry-only visibility',sceneResults.map(({id,anticipatoryHidden,revealVisible})=>({id,anticipatoryHidden,revealVisible})));
// Exact authored ride module on the candidate's real sampled native terrain.
const island=new T.Group();island.position.set(14,-3.7,18.5);const reduced={matches:false};
const exhibit=fixture.goals.filter(q=>!q.name.includes('direct')&&!q.name.includes('scenic')).map(q=>q.p);
const docks=[...fixture.goals.filter(q=>q.name.includes('direct')||q.name.includes('scenic')).map(q=>q.p),...Object.values(HOME_SCENIC_DOCKS),ABOUT_SLICE.perch];
const safari=createSafariTruck({island,index:4,radius:HOME_R,shape:homeShape,colliders,exhibits:exhibit,docks,obstaclePadding:.20,groundHeight:(x,z)=>{const h=support.height(x-island.position.x,z-island.position.z);return h===null?undefined:h+island.position.y;},reduce:reduced,contour:true});
if(safari.state.enabled){
 const sr=safari.state.route,delta=sr.length===road.length?Math.max(...sr.map((p,i)=>Math.hypot(p[0]-road[i][0],p[2]-road[i][1]))):Infinity;
 const player=safari.bedWorld();safari.land();const length=safari.state.length;let travel=0,last=safari.state.distance,secs=0,contact=0,deckErr=0,riderErr=0,miss=0;let landTests=0,landErr=0,landMiss=0;
 while(travel<length&&secs<92){
  safari.tick(1/30,player,true,true);const state=safari.state;travel+=(state.distance-last+length)%length;last=state.distance;secs+=1/30;
  if(!safari.riding)throw Error('rider fell during actual terrain lap');riderErr=Math.max(riderErr,player.distanceTo(safari.bedWorld()));
  const root=safari.root;
  if(Math.abs(Math.sin(secs*2))>.9 && Math.abs(root.rotation.x)>.018){
   safari.tick(0,player,true,true);
   for(const q of [[0,.36,-.43],[-.15,.36,.13],[.18,.36,.12],[.05,.537,.4]]){
    const p=root.localToWorld(new T.Vector3(...q)),a=root.localToWorld(new T.Vector3(q[0],q[1]+.07,q[2])),b=root.localToWorld(new T.Vector3(q[0],q[1]-.045,q[2])),hit=safari.landing(a.x,a.y,a.z,b.x,b.y,b.z);
    landTests++;if(!hit){landMiss++;continue;}landErr=Math.max(landErr,Math.hypot(hit.x-p.x,hit.y-p.y,hit.z-p.z));
   }
  }
  for(const q of [[0,.36,-.40],[-.15,.36,.13],[.18,.36,.12],[.05,.537,.4]]){
   const p=root.localToWorld(new T.Vector3(...q)),hit=safari.surface(p.x,p.z);if(!hit){miss++;continue;}deckErr=Math.max(deckErr,Math.abs(p.y-hit.y));
  }
  for(const [x,z]of [[-.33,.36],[.33,.36],[-.33,-.39],[.33,-.39]]){
   const w=root.localToWorld(new T.Vector3(x,.012,z)),h=support.surface(w.x-island.position.x,w.z-island.position.z);contact=Math.max(contact,Math.abs(w.y-island.position.y-h-.012));
  }
 }
 out.truck={enabled:true,length,delta,secs,travel,deckErr,riderErr,contact,miss,landTests,landErr,landMiss,roadTris:safari.state.roadTris,npcLayby:safari.npcLayby([-10.01182759365,3.07293185579])};
}else out.truck={enabled:false};
if(out.truck.enabled){
 const r=island.getObjectByName('SafariPerimeterLane'),p=r.geometry.attributes.position,ind=r.geometry.index;let min=Infinity,max=-Infinity,bad=0,n=0;
 for(let i=0;i<ind.count;i+=3){const a=ind.getX(i),b=ind.getX(i+1),c=ind.getX(i+2);for(const [u,v,w] of [[1/3,1/3,1/3],[.5,.5,0],[.5,0,.5],[0,.5,.5]]){
  const x=p.getX(a)*u+p.getX(b)*v+p.getX(c)*w,z=p.getZ(a)*u+p.getZ(b)*v+p.getZ(c)*w,y=p.getY(a)*u+p.getY(b)*v+p.getY(c)*w,h=support.surface(x,z);if(h===null){bad++;continue;}const e=y-h;min=Math.min(min,e);max=Math.max(max,e);bad+=e<.001||e>.035?1:0;n++;
 }}
 out.roadSurface={n,min,max,bad};console.log('real road surface',out.roadSurface);
}
console.log('physical ride',out.truck);
const store={v:null,getItem(){return this.v},setItem(_,v){this.v=v}};assert(!fieldCoreState(store).collected);assert(collectHomeCore(store));assert(fieldCoreState(store).collected);assert(!collectHomeCore(store));
out.corePersistence=store.v;
fs.writeFileSync(process.argv[3],JSON.stringify(out,null,2));
