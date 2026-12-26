// Exact native G catchment: clip water against real authored ground triangles.
// A single opaque surface, explicitly non-walkable where visibly wet; the
// actual raised bridge remains native ground above it.
import * as T from './vendor/three.module.min.js';
import {dataCatchmentArt,dataMunicipalArt} from './data-art-mode.js';
import {surfaceAtlas} from './data-estuary-terrain.js';
import {catchmentWaterUv} from './data-civic-chart-uv.js';
import {makeHomeTurfSupport} from './home-turf-support.js';
import {DATA_MORPHOLOGY_MESH_G as mesh} from './data-morphology-G-mesh.js';
const N=48,dec=(s,C)=>new C(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
function polygon(r){return Array.from({length:N},(_,i)=>{const a=i*Math.PI*2/N;return [r.center[0]+Math.cos(a)*r.radius[0],r.center[1]+Math.sin(a)*r.radius[1]];});}
const edge=(a,b,x,z)=>(b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0]);
export function reservoirWetMask(r){const P=polygon(r);return(x,z,y)=>y<r.waterY-.012&&P.every((a,i)=>edge(a,P[(i+1)%P.length],x,z)>=-1e-8);}
const clip=(p,f)=>{if(!p.length)return p;const o=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],va=f(a),vb=f(b);if(va>=0)o.push(a);if((va>=0)!=(vb>=0)){const t=va/(va-vb);o.push(a.map((x,j)=>x+(b[j]-x)*t));}}return o;};
export function reservoirWater(plan,parent){const r=plan.reservoir,P=polygon(r),v=dec(mesh.positions,Float32Array),ix=dec(mesh.faces,Uint16Array),p=[],c=[],indices=[];const colors=(dataCatchmentArt?['#a7bbb3','#c4d4ca','#dddcc0']:['#4f8984','#71a39a','#9ebeb0']).map(x=>new T.Color(x));let area=0;
 for(let i=0;i<mesh.reservoirBridgeStart*3;i+=3){let poly=[...ix.subarray(i,i+3)].map(j=>Array.from(v.subarray(j*3,j*3+3)));if(poly.every(q=>q[1]>r.waterY))continue;poly=clip(poly,q=>r.waterY-q[1]);for(let j=0;j<P.length&&poly.length;j++)poly=clip(poly,q=>edge(P[j],P[(j+1)%P.length],q[0],q[2]));if(poly.length<3)continue;
  const start=p.length/3;for(const q of poly){p.push(q[0],r.waterY+.008,q[2]);const depth=Math.max(0,r.waterY-q[1]);const col=colors[0].clone().lerp(colors[2],Math.max(0,1-depth/(dataCatchmentArt?.28:.17))*(dataCatchmentArt?.38:.74));col.multiplyScalar(.97+.035*Math.sin(q[0]*37+q[2]*18));if(dataMunicipalArt){const shade=Math.exp(-(((q[0]-4.12)**2/.245**2)+((q[2]+4.04)**2/.25**2)));col.multiplyScalar(1-shade*.23);}c.push(col.r,col.g,col.b);}
  for(let j=1;j<poly.length-1;j++){indices.push(start,start+j,start+j+1);area+=Math.abs((poly[j][0]-poly[0][0])*(poly[j+1][2]-poly[0][2])-(poly[j][2]-poly[0][2])*(poly[j+1][0]-poly[0][0]))*.5;}
 }
 // Actual outlet curtain joins the retained pool to the low native rill
 // through the small bridge aperture. It is not a second surface or draw.
 const [ox,oz]=r.outlet[0],oh=reservoirBedAt(ox,oz);if(oh!=null&&oh<r.waterY-.06){const j=p.length/3;for(const [x,y,z,col]of [[ox-.11,r.waterY+.008,oz-.06,2],[ox+.11,r.waterY+.008,oz-.06,2],[ox-.08,oh+.025,oz+.025,0],[ox+.08,oh+.025,oz+.025,1]]){p.push(x,y,z);const q=colors[col];c.push(q.r,q.g,q.b);}indices.push(j,j+2,j+1,j+1,j+2,j+3);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(indices);if(dataCatchmentArt){const uv=[];for(let i=0;i<p.length;i+=3)uv.push(...catchmentWaterUv(p[i],p[i+2]));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));}g.computeBoundingSphere();const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,...(dataCatchmentArt&&typeof document!=='undefined'?{map:surfaceAtlas()}:{})}));m.name='DataReservoirWater';m.userData.noCollide=true;parent?.add(m);return {mesh:m,area,triangles:indices.length/3};
}
// Stone balustrades, actual grounded at the native deck, opening at both
// ends. They are also physical collision proxies; no invisible boundary.
export function reservoirRails(plan){const q=plan.reservoir.bridge,dx=q.b[0]-q.a[0],dz=q.b[1]-q.a[1],L=Math.hypot(dx,dz),nx=-dz/L,nz=dx/L,n=Math.ceil(L/.25),out=[];for(const side of [-1,1])for(let i=1;i<n-1;i++){const t=(i+.5)/n,x=q.a[0]+dx*t+nx*side*(q.width*.5-.045),z=q.a[1]+dz*t+nz*side*(q.width*.5-.045),k=t*(q.profile.length-1),h=Math.floor(k),y=q.profile[h]+(q.profile[Math.min(h+1,q.profile.length-1)]-q.profile[h])*(k-h);out.push({x,z,y,len:L/n+.018,yaw:-Math.atan2(dz,dx),r:Math.hypot(L/n*.51,.055),side,i});}return out;}

let bed;
export function reservoirBedAt(x,z){if(!bed){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(dec(mesh.positions,Float32Array),3));g.setIndex(new T.BufferAttribute(dec(mesh.faces,Uint16Array).slice(0,mesh.reservoirBridgeStart*3),1));bed=makeHomeTurfSupport(g,{maxSlope:.65});}return bed.surface(x,z);}
// Visible spring ribbon from the actual dome-side rock slope to the broad
// pond, stopping at water level. Each vertex is grounded on native bed.
export function reservoirSpring(plan,parent){if(dataMunicipalArt)return municipalSpring(plan,parent);const r=plan.reservoir,p=[],c=[],ix=[],rows=[];let x=4.65;for(let z=-4.35;z<=-4.15;z+=.045){const y=reservoirBedAt(x,z);if(y==null)continue;const yy=Math.max(y+.023,r.waterY+.012);const joins=rows.length&&yy<=r.waterY+.013;const row=p.length/3;for(let j=-2;j<=2;j++){let xx=x+j*.093,h=reservoirBedAt(xx,z);if(h==null||h>y+.13||h<y-.18){xx=x+j*.045;h=reservoirBedAt(xx,z)??y;}p.push(xx,Math.max(h+.023,r.waterY+.012),z);const col=new T.Color(dataCatchmentArt?(j===0?'#a5beb2':'#71968b'):(j===0?'#b4d0c0':'#6ca7a0'));c.push(col.r,col.g,col.b);}if(row>=5)for(let j=0;j<4;j++){let a=row+j;ix.push(a-5,a,a-4,a-4,a,a+1);}rows.push([x,y,z]);if(joins)break;}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeBoundingSphere();const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));m.name='DataReservoirSpring';m.userData.noCollide=true;parent?.add(m);return{rows,triangles:ix.length/3};}

export function reservoirHeadwall(plan,heightAt){const x=4.65,z=-4.35,sites=[];for(const side of [-1,1]){const xx=x+side*.235,zz=z-.035,y=heightAt(xx,zz);if(y!=null)sites.push({x:xx,z:zz,y});}if(sites.length!==2)return null;return {x,z,sites,spring:Math.max(...sites.map(s=>s.y),reservoirBedAt(x,z)??0)+.14};}

// Physically sampled waterfall curtain: uniform rows avoid the jagged
// detached white facets of the prior ragged per-vertex water ribbon.
export function municipalSpring(plan,parent){const r=plan.reservoir,ps=[],cs=[],ix=[],rows=[];let prior=Infinity;for(let z=-4.46;z<=-4.225;z+=.012){const x=4.65,w=.063;const bed=[-1,-.5,0,.5,1].map(j=>reservoirBedAt(x+j*w,z));if(bed.some(y=>y==null))continue;const y=Math.max(r.waterY+.014,Math.max(...bed)+.016);if(y>prior+.015)continue;prior=y;let n=ps.length/3;for(let i=0;i<5;i++){const c=new T.Color(i===0||i===4?'#6d9890':i===2?'#b1d5c8':'#86b9ac');ps.push(x+(i-2)*w/2,y,z);cs.push(c.r,c.g,c.b);}if(n)for(let i=0;i<4;i++){const a=n+i;ix.push(a-5,a,a-4,a-4,a,a+1);}rows.push({x,y,z,minGroundClearance:y-Math.max(...bed)});if(y<=r.waterY+.015)break;}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setAttribute('color',new T.Float32BufferAttribute(cs,3));g.setIndex(ix);g.computeBoundingSphere();const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));m.name='DataReservoirSpring';m.userData.noCollide=true;parent?.add(m);return{rows,triangles:ix.length/3,mesh:m};}
