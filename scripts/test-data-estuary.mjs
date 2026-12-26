import * as T from '../assets/world/vendor/three.module.min.js';
import {DATA_ESTUARY_MESH_A} from '../assets/world/data-estuary-A-mesh.js';
import {DATA_ESTUARY_MESH_B} from '../assets/world/data-estuary-B-mesh.js';
import {DATA_ESTUARY_PLANS as plans} from '../assets/world/data-estuary-plan.js';
import {makeHomeTurfSupport} from '../assets/world/home-turf-support.js';
import {makeTrailPlanner} from '../assets/world/archipelago-route.js';
const dec=(s,C)=>new C(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
const shape=a=>1+.075*Math.cos(2*(a+.31))+.04*Math.cos(3*(a-.65))+.028*Math.sin(5*a-.3)-.10*Math.exp(-((Math.atan2(Math.sin(a+1.62),Math.cos(a+1.62))/.24)**2));
for(const id of ['A','B']){
 const plan=plans[id],built=id==='A'?DATA_ESTUARY_MESH_A:DATA_ESTUARY_MESH_B,g=new T.BufferGeometry(),v=dec(built.positions,Float32Array),ix=dec(built.faces,Uint16Array);
 g.setAttribute('position',new T.BufferAttribute(v,3));g.setIndex(new T.BufferAttribute(ix,1));g.computeVertexNormals();
 const support=makeHomeTurfSupport(g,{maxSlope:.65}),sites=[['arrival',plan.perch],['fraud',plan.fraud],...plan.stations.map(s=>[s.id,s.ring]),['park',plan.parkRing],...Object.entries(plan.docks).map(([k,v])=>[k+' direct',v]),...Object.entries(plan.scenicDocks).map(([k,v])=>[k+' scenic',v])];
 const cs=[...Object.entries(plan.city).filter(([n])=>n!=='CityBillboard').map(([,p])=>[...p.to,p.r]),...[-.46,.46].map(dx=>[plan.city.CityBillboard.to[0]+Math.cos(.35)*dx,plan.city.CityBillboard.to[1]-Math.sin(.35)*dx,.075]),...plan.stations.map(s=>[...s.pos.slice(0,2),s.r*.96]),[-1.17,5.18,.25],[1.53,5.18,.25],[plan.park[0]-.027,plan.park[1]-.22,.72],[...plan.park.slice(0,2),.72],[plan.park[0]+.027,plan.park[1]+.22,.72]];
 const paths=plan.routes.map(r=>r.p.map(p=>p.slice(0,2))),planner=makeTrailPlanner({radius:10.4,shape,paths,colliders:cs,terrain:support});
 let failed=[],count=0,blocked=[];
 for(const [k,p]of sites){if(!planner.clear(...p.slice(0,2)))blocked.push(k);}
 for(const [a,p]of sites)for(const [b,q]of sites)if(a!==b){count++;if(!planner.route(p.slice(0,2),q.slice(0,2)))failed.push([a,b])}
 let center=0,clear=0,missing=0,shoulders=0,shoulderMiss=0;
 for(const r of paths)for(let j=1;j<r.length;j++){const a=r[j-1],b=r[j],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),M=Math.ceil(len/.045),nx=-dz/len,nz=dx/len;for(let i=0;i<=M;i++){const x=a[0]+dx*i/M,z=a[1]+dz*i/M;center++;if(planner.clear(x,z))clear++;if(support.height(x,z)===null)missing++;for(const off of [-.65,-.35,.35,.65]){shoulders++;if(support.height(x+nx*off,z+nz*off)===null)shoulderMiss++;}}}
 console.log(JSON.stringify({variant:id,stations:sites.map(([name,p])=>({name,expected:p[2]+.02,actual:support.surface(...p.slice(0,2)),clear:planner.clear(...p.slice(0,2))})),count,failed,blocked,center,clear,missing,shoulders,shoulderMiss},null,2)); if(failed.length||blocked.length||clear!==center||missing||shoulderMiss)process.exitCode=1;
}
