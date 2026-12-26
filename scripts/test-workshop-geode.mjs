import assert from 'node:assert/strict';
import * as T from '../assets/world/vendor/three.module.min.js';
import {buildWorkshopGeode,workshopRockHit} from '../assets/world/workshop-geode.js';
import {makeWorkshopSwitchbackGeometry,WS_FORM,WS_PATHS,WS_SPOTS,WS_DOCKS,WS_SCENIC,WS_CENTERS} from '../assets/world/workshop-switchback.js';
import {makeHomeTurfSupport} from '../assets/world/home-turf-support.js';
const geo=makeWorkshopSwitchbackGeometry().geometry,s=makeHomeTurfSupport(geo),g=buildWorkshopGeode(WS_FORM,s.surface);assert(g);g.updateMatrixWorld(true);
const rock=g.children,cols=rock.flatMap(m=>m.userData.colliders),rows=[];
for(const m of rock){const idx=m.geometry.index,edges=new Map();for(let i=0;i<idx.count;i+=3)for(let j=0;j<3;j++){const a=idx.getX(i+j),b=idx.getX(i+(j+1)%3),k=a<b?a+','+b:b+','+a;edges.set(k,(edges.get(k)||0)+1);}assert([...edges.values()].every(v=>v===2),m.name+' nonmanifold');const ps=m.geometry.attributes.position;let embedded=0;for(let i=0;i<ps.count;i++){const y=s.surface(ps.getX(i),ps.getZ(i));if(y!=null&&ps.getY(i)<y-.12)embedded++;}assert(embedded>0,m.name+' no roots');rows.push({name:m.name,triangles:idx.count/3,embedded});}
let checked=0,obstructions=[];for(const [i,line] of WS_PATHS.entries())for(let j=1;j<line.length;j++){
 const a=line[j-1],b=line[j],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/.07);for(let k=0;k<=n;k++){
 const u=k/n,x=a[0]+(b[0]-a[0])*u,z=a[1]+(b[1]-a[1])*u,y=s.surface(x,z);checked++;const c=Math.min(...cols.map(([cx,cz,r])=>Math.hypot(x-cx,z-cz)-r));if(c<.13)obstructions.push({i,j,x,z,c});if(workshopRockHit(rock,new T.Vector3(x,y+.03,z),new T.Vector3(x,y+.08,z)))obstructions.push({i,j,x,z,mesh:true});}}
console.log(JSON.stringify({form:WS_FORM,rows,checked,blocked:obstructions.length,examples:obstructions.slice(0,12)},null,2));assert(!obstructions.length);
for(const [id,p]of [...Object.entries(WS_SPOTS),...Object.entries(WS_DOCKS),...Object.entries(WS_SCENIC)])assert(cols.every(([x,z,r])=>Math.hypot(x-p[0],z-p[1])>r+.15),id+' blocked');
const arch=rock[0],pos=arch.geometry.attributes.position,cz=WS_FORM==='E'?-7.45:-7.94,cx=WS_FORM==='E'?-.76:-1.42,y=s.surface(cx,cz);
// Ground passage open; a vertical ascent through the mantle is not.
assert(!workshopRockHit(rock,new T.Vector3(cx,y+.04,cz-.35),new T.Vector3(cx,y+.04,cz+.35)),'walkway unexpectedly closed');
assert(workshopRockHit(rock,new T.Vector3(cx,y+.05,cz),new T.Vector3(cx,y+4.25,cz)),'permeable ceiling');
assert(workshopRockHit(rock,new T.Vector3(cx,y+5,cz),new T.Vector3(cx,y+.1,cz)),'permeable roof');
console.log('PASS real floor remains separate, roof and ceiling reject swept avatar.');
import {CRESCENT_POS,routePoint} from '../assets/world/crescent-travel.js';
const w=CRESCENT_POS.workshop,ends={ai:{direct:[5.7,4.9,.14],scenic:[6.35,-5.5,.54]},about:{direct:[1.6718513545,-8.5925383569,.02],scenic:[12.0514,2.34485,.02]}};
for(const id of ['ai','about'])for(const kind of ['direct','scenic']){
 const p=(kind==='direct'?WS_DOCKS:WS_SCENIC)[id],a={x:w[0]+p[0],y:w[1]+s.surface(...p)+.005,z:w[2]+p[1]},q=ends[id][kind],b={x:CRESCENT_POS[id][0]+q[0],y:CRESCENT_POS[id][1]+q[2]+.005,z:CRESCENT_POS[id][2]+q[1]};
 let prev=null;for(let i=0;i<=160;i++){const s=routePoint(a,b,i/160,kind,'workshop',id),v=new T.Vector3(s.x-w[0],s.y-w[1],s.z-w[2]);if(prev)assert(!workshopRockHit(rock,prev,v),id+' '+kind+' approximate rock intersection at '+i);prev=v;}
}
console.log('PASS approximate existing four canonical trajectories against solid arch; actual runtime flights pending.');
