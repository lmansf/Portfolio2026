// Opt-in lower village spacing on the exact accepted Nautilus ridge. The
// continuous monotone map acts on actual native triangle vertices and on
// authored courtyard/path coordinates; the upper island/Beacon/Academy
// remain byte-identical in position. Rigid interactive assets stay unscaled.
const q=typeof location==='undefined'?new URLSearchParams(process.env.SIGNAL_SPACING_QUERY??''):new URLSearchParams(location.search);
export const spacingMode=q.get('morph')==='nautilus'&&['ridgewatch','nautilusArt','quay','terrace','panorama','fieldwork','windward','emberstone','coastline'].every(k=>q.get(k)==='on')&&['fan','longshore'].includes(q.get('villageSpace'))?q.get('villageSpace'):null;
const sm=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};
export function spreadPoint(x,z,mode=spacingMode){
 if(!mode)return[x,z];
 const band=x<0?sm(-2.65,0,z):sm(-3.75,-.85,z);
 // Keep the western beacon rock undisturbed; the eastern neck gains real
 // longitudinal room so native walking shoulders retain their width.
 const X=x*(1+(mode==='fan'?3.55:2.7)*band);
 const east=sm(.2,3.0,x),eastGain=mode==='fan'?1.65:1.40;
 const Z=z+(mode==='fan'?3.35:4.8)*Math.max(0,z)+eastGain*east*Math.max(0,z+3.3);
 return[X,Z];
}
// A tiny pre-existing boundary sliver needs a 0.026u outward correction
// under both large coordinate maps, preserving native shared topology.
export function spreadMeshPoint(x,z,index,mode=spacingMode){const p=spreadPoint(x,z,mode);if(mode&&index===1763)p[0]+=.026;return p;}
// Regraded narrow outer lip beyond the walkable neck. This is deliberately
// exposed stone rather than painted turf; movement stops at steep rock.
export const spacingRockFaces=new Set([3055,3106,3107]);
const tr=(p,mode)=>[...spreadPoint(p[0],p[1],mode),...p.slice(2)];
function rigid(center,oldCenter,oldPoint){return[center[0]+oldPoint[0]-oldCenter[0],center[1]+oldPoint[1]-oldCenter[1],...oldPoint.slice(2)];}
export function spreadVillageLayout(L,mode=spacingMode){
 if(!mode)return L;
 const oldStations=L.villageStations,stations=oldStations.map(s=>({...s,pos:tr(s.pos,mode),ring:tr(s.ring,mode)}));
 for(const id of ['quack-query','software-factory']){const old=oldStations.find(s=>s.id===id),now=stations.find(s=>s.id===id);now.ring=rigid(now.pos,old.pos,old.ring);}
 const robot=tr(L.villageRobot,mode),robotApproach=rigid(robot,L.villageRobot,L.villageRobotApproach),oldQ=oldStations.find(s=>s.id==='quack-query'),newQ=stations.find(s=>s.id==='quack-query'),quackApproach=rigid(newQ.pos,oldQ.pos,L.villageQuackApproach);
 const dense=r=>{const result=[];for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.18));for(let j=0;j<n;j++){const p=a.map((v,k)=>v+(b[k]-v)*j/n);result.push(tr(p,mode));}}result.push(tr(r.p.at(-1),mode));const reduce=(p)=>{if(p.length<3)return p;const a=p[0],b=p.at(-1),dx=b[0]-a[0],dz=b[1]-a[1],dd=dx*dx+dz*dz;let far=0,k=-1;for(let j=1;j<p.length-1;j++){const u=Math.max(0,Math.min(1,((p[j][0]-a[0])*dx+(p[j][1]-a[1])*dz)/(dd||1))),d=Math.hypot(p[j][0]-a[0]-dx*u,p[j][1]-a[1]-dz*u);if(d>far){far=d;k=j;}}return far>.035?[...reduce(p.slice(0,k+1)).slice(0,-1),...reduce(p.slice(k))]:[a,b];};return reduce(result);};
 const mapPts=L.villageRoutes.map(r=>({...r,p:r.id==='relay-approach'?[tr(r.p[0],mode),...r.p]:dense(r)}));
 // Keep the original native projected road center intact and add the short
 // walk into each enlarged paved yard toward the unscaled real model.
 for(const [id,a,b] of [['crew-yard',tr(L.villageRobotApproach,mode),robotApproach],['query-yard',tr(L.villageQuackApproach,mode),quackApproach],['factory-yard',tr(oldStations[1].ring,mode),stations[1].ring]])mapPts.push({id,p:[a,b]});
 return {...L,villageOutline:L.villageOutline.map(p=>tr(p,mode)),villageRadius:mode==='fan'?37:43,villagePerch:tr(L.villagePerch,mode),villageStations:stations,villageRobot:robot,villageQuackApproach:quackApproach,villageRobotApproach:robotApproach,villageDocks:Object.fromEntries(Object.entries(L.villageDocks).map(([k,v])=>[k,tr(v,mode)])),villageScenicDocks:Object.fromEntries(Object.entries(L.villageScenicDocks).map(([k,v])=>[k,tr(v,mode)])),villageCourts:L.villageCourts.map(c=>({...c,poly:c.poly.map(p=>tr(p,mode))})),villageRoutes:mapPts,main:mapPts[0].p,treePos:L.treePos.map(p=>tr(p,mode)),lamp:tr(L.lamp,mode)};
}
