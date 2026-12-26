// Original Chesapeake-inspired catchment planting. Root sites derive from
// the measured native bed, not a random decoration scatter. Soft foliage
// has no hidden solid proxy; the same existing hard-tree roots remain solid.
import {reservoirBedAt,reservoirWetMask} from './data-reservoir.js';
const seg=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);};
export function catchmentPlants(plan,heightAt){
 const r=plan.reservoir,wet=reservoirWetMask(r),routes=plan.routes.flatMap(q=>q.p.slice(1).map((b,i)=>({a:q.p[i],b,w:q.kind==='main'?.78:q.kind==='dock'?.63:.68}))),roots=[...plan.stations.map(s=>[...s.pos.slice(0,2),s.r]),...Object.values(plan.city).map(c=>[...c.to,Math.hypot(...c.half)]),[...plan.park.slice(0,2),1.04]];
 const safe=(x,z,r=.09)=>!routes.some(q=>seg(x,z,q.a,q.b)<q.w+r)&&!roots.some(q=>Math.hypot(x-q[0],z-q[1])<q[2]+r);
 const out=[],bands=[{lo:3.62,hi:4.18,za:-4.20,zb:-3.25},{lo:5.12,hi:5.90,za:-4.38,zb:-3.18},{lo:4.22,hi:5.12,za:-3.45,zb:-2.98}];
 for(const [k,B] of bands.entries())for(let x=B.lo;x<B.hi;x+=.105)for(let z=B.za;z<B.zb;z+=.115){const y=reservoirBedAt(x,z),top=heightAt(x,z);if(y==null||top==null||top-y>.07||!safe(x,z,.06)||y<r.waterY-.17||y>r.waterY+.32)continue;const edges=[[.12,0],[-.12,0],[0,.12],[0,-.12]].map(([dx,dz])=>{const v=reservoirBedAt(x+dx,z+dz);return v!=null&&wet(x+dx,z+dz,v);});if(!edges.some(Boolean)||edges.every(Boolean))continue;
  // Sedge/reed/cattail patches preserve quiet open pool and visible inlet.
  const scale=.77+.21*Math.sin(x*17+z*13),reed=k!==2&&(Math.sin(x*11-z*9)>.05),cattail=reed&&Math.sin(x*29+z*17)>.73;out.push({x,z,y,scale,reed,cattail,band:k});
 }
 // Lower arrival and Tomorrow Park planting are contextual dry gardens:
 // distinct low sedges along the perimeter, not a second pile of assets.
 const dryBeds=[{x:-2.32,z:5.13,rx:.48,rz:.30},{x:1.76,z:2.97,rx:.35,rz:.36},{x:3.62,z:6.80,rx:.55,rz:.29},{x:5.05,z:-.8,rx:1.24,rz:1.19}];
 for(const [k,B]of dryBeds.entries())for(let a=0;a<Math.PI*2;a+=k===3?.24:.52){const x=B.x+Math.cos(a)*B.rx,z=B.z+Math.sin(a)*B.rz,y=heightAt(x,z);if(y==null||y<-.045||!safe(x,z,.085))continue;if([[.065,0],[-.065,0],[0,.065],[0,-.065]].some(([dx,dz])=>{const h=heightAt(x+dx,z+dz);return h==null||Math.abs(h-y)>.075;}))continue;out.push({x,z,y,scale:.65+.17*Math.sin(a*2.3+k),reed:false,cattail:false,band:3+k});}
 return out;
}
// Freshwater-marsh broadleaf colonies, inspired by pickerelweed/arrowhead
// forms. Native shallow-water edges only, not decorative mid-pool islands.
export function estuaryBroadleaves(plan,heightAt){const r=plan.reservoir,wet=reservoirWetMask(r),old=catchmentPlants(plan,heightAt),out=[];for(let z=-4.26;z<=-3.10;z+=.073)for(let x=3.82;x<=5.92;x+=.073){const y=reservoirBedAt(x,z),top=heightAt(x,z);if(y==null||top==null||top-y>.07||!wet(x,z,y)||y<r.waterY-.34||y>r.waterY-.025)continue;if(Math.abs(x-4.65)<.31&&z<-3.98)continue;if(old.some(q=>Math.hypot(q.x-x,q.z-z)<.082)||out.some(q=>Math.hypot(q.x-x,q.z-z)<.115))continue;const nearDry=[[.18,0],[-.18,0],[0,.18],[0,-.18]].some(([dx,dz])=>{const yy=reservoirBedAt(x+dx,z+dz);return yy!=null&&yy>r.waterY-.02;});if(!nearDry)continue;out.push({x,z,y,water:r.waterY,arrow:out.length%3!==1,flower:out.length%3===1,scale:.8+.18*Math.sin(x*21-z*11)});}
return out;}
// Sheltered shoulder vegetation, inspired by bluff-to-stable-slope plant
// transitions. Roots remain on actual gentle top faces; bare active cliff
// faces and all route/dock shoulders are intentionally left clear.
export function estuaryRimSites(plan,heightAt){const P=plan.outline,old=catchmentPlants(plan,heightAt),out=[],routes=plan.routes.flatMap(q=>q.p.slice(1).map((b,i)=>({a:q.p[i],b,w:q.kind==='main'?.83:q.kind==='dock'?.74:.72}))),roots=[...plan.stations.map(s=>[...s.pos.slice(0,2),s.r+.15]),...Object.values(plan.city).map(c=>[...c.to,Math.hypot(...c.half)+.1]),[...plan.park.slice(0,2),1.20],...Object.values(plan.docks).map(p=>[...p.slice(0,2),.65]),...Object.values(plan.scenicDocks).map(p=>[...p.slice(0,2),.65])];
const inside=(x,z)=>{let hit=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])hit=!hit;}return hit;};
for(let i=0;i<P.length;i+=3){const p=P[i],a=P[(i-1+P.length)%P.length],b=P[(i+1)%P.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<.01)continue;let nx=-dz/L,nz=dx/L;if(!inside(p[0]+nx*.30,p[1]+nz*.30)){nx=-nx;nz=-nz;}const x=p[0]+nx*.36,z=p[1]+nz*.36;if(!inside(x,z)||routes.some(q=>seg(x,z,q.a,q.b)<q.w+.16)||roots.some(q=>Math.hypot(x-q[0],z-q[1])<q[2]+.17)||old.some(q=>Math.hypot(x-q.x,z-q.z)<.25)||out.some(q=>Math.hypot(x-q.x,z-q.z)<.52))continue;const y=heightAt(x,z);if(y==null||y<.015||[[.12,0],[-.12,0],[0,.12],[0,-.12]].some(([a,b])=>{const h=heightAt(x+a,z+b);return h==null||Math.abs(h-y)>.065;}))continue;out.push({x,z,y,scale:.69+.27*Math.sin(i*1.9),color:i%4});}
return out.slice(0,28);}
