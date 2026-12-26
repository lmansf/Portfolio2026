// Oxbow Reserve native surface. A single closed indexed terrain, exact
// municipal source patch and old bridge, one newly supported crossing.
// Large terrain is static, coarse away from the exact source; no new lights.
import * as T from './vendor/three.module.min.js';
import {mergeVertices} from './vendor/jsm/BufferGeometryUtils.js';
import {makeHomeTurfSupport} from './home-turf-support.js';
import {civicChartForTriangle,civicChartUv,estuaryRockUv} from './data-civic-chart-uv.js';
import {DATA_OXBOW_MESH as M} from './data-oxbow-mesh.js';
import {DATA_OXBOW_PLAN as P} from './data-oxbow-plan.js';
const dec=(s,C)=>new C(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),V=()=>dec(M.positions,Float32Array),I=()=>dec(M.faces,Uint16Array);
const routes=P.routes.flatMap(r=>r.p.slice(1).map((b,i)=>[r.p[i],b])),channel=P.oxbowChannel.slice(1).map((b,i)=>[P.oxbowChannel[i],b]);
function near(x,z,segs){let d=Infinity,h=0;for(const [a,b] of segs){const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1))),r=Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);if(r<d){d=r;h=a[2]+t*(b[2]-a[2]);}}return [d,h];}
export const oxbowRadius=a=>{const n=P.nativeRadii.length,u=((a+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)/(Math.PI*2)*n,j=Math.floor(u),f=u-j;return ((1-f)*P.nativeRadii[j]+f*P.nativeRadii[(j+1)%n])/P.radius;};
export function oxbowWet(x,z,y){if(z<.08&&x>1&&x<7)return false;const [d,h]=near(x,z,channel);return d<.78&&y<h+.04;}
const light=new T.Vector3(-.6,.88,.50).normalize(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),u=new T.Vector3(),w=new T.Vector3(),n=new T.Vector3(),tmp=new T.Color();
export function dataOxbowTerrain(base,atlas){
 const v=V(),ix=I(),p=new Float32Array(ix.length*3),col=new Float32Array(p.length),uv=new Float32Array(ix.length*2);
 const grass=new T.Color('#70886b'),dry=new T.Color('#859572'),path=new T.Color('#c4b697'),rock=new T.Color('#736d5d'),wet=new T.Color('#5f8277'),bank=new T.Color('#8b9273');
 for(let j=0;j<ix.length;j+=3){
  a.fromArray(v,ix[j]*3);b.fromArray(v,ix[j+1]*3);c.fromArray(v,ix[j+2]*3);n.crossVectors(u.subVectors(b,a),w.subVectors(c,a)).normalize();
  const fi=j/3,top=fi<M.topCount,deck=fi>=M.oldBridgeStart&&fi<M.topCount,steep=top&&(n.y<.838443616||Math.min(a.y,b.y,c.y)<-.045),oldSource=fi>=M.oldBedFaceStart&&fi<M.oldBedFaceEnd&&[a,b,c].every(q=>q.x>=1.14&&q.x<=6.55&&q.z<=.38&&q.z>=-8.3)||fi>=M.oldBridgeStart&&fi<M.oldBridgeStart+M.oldBridgeCount;
  const shade=.69+.31*Math.max(0,n.dot(light)),chart=oldSource&&top&&!steep?civicChartForTriangle(a,b,c):null;
  for(let k=0;k<3;k++){
   const idx=ix[j+k]*3,x=v[idx],y=v[idx+1],z=v[idx+2];p.set(v.subarray(idx,idx+3),(j+k)*3);
   if(chart){tmp.setScalar(shade);uv.set(civicChartUv(chart,x,z),(j+k)*2);}
   else if(!top||steep&&!deck){let band=.5+.5*Math.sin(y*6.4+x*.21+z*.28+.23*Math.sin(x*.4+z*.7));tmp.copy(rock).lerp(bank,band*.34).multiplyScalar(.76+.24*Math.max(0,n.dot(light)));uv.set(oldSource?estuaryRockUv(x,y,z):[.998,.002],(j+k)*2);}
   else {const [rd]=near(x,z,routes),[cd]=near(x,z,channel);tmp.copy(grass).lerp(dry,.18+.13*Math.sin(x*.19+z*.31));if(cd<1.45)tmp.lerp(wet,Math.max(0,1-cd/1.45)*.8);if(deck)tmp.copy(path);else if(rd<1.12)tmp.lerp(path,Math.max(0,Math.min(1,(1.12-rd)/.38)));tmp.multiplyScalar(shade*(.98+.025*Math.sin(x*3.7+z*2.8)));uv.set([.998,.002],(j+k)*2);}
   tmp.toArray(col,(j+k)*3);
  }
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(col,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.computeVertexNormals();let old=g;g=mergeVertices(g,1e-6);old.dispose();g.computeBoundingSphere();g.userData.authoritativeTopCount=M.topCount;
 const m=base.children.find(o=>o.isMesh&&o.userData.ground);m.geometry.dispose();m.geometry=g;m.name='DataEstuaryTerrain';m.material=new T.MeshBasicMaterial({vertexColors:true,map:atlas,color:'#ffffff'});m.userData.coastOwnBake=true;m.castShadow=false;m.receiveShadow=false;for(const q of [...base.children])if(q!==m)base.remove(q);base.userData.underLod=null;return m;
}
// Use only bed faces when generating stream, so water always remains below
// the actual raised route deck. Existing municipal pool/sluice remains exact.
let bed;export function oxbowBedAt(x,z){if(!bed){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(V(),3));g.setIndex(new T.BufferAttribute(I().slice(0,M.oldBridgeStart*3),1));bed=makeHomeTurfSupport(g,{firmNativeTop:true,authoritativeTopCount:M.oldBridgeStart});}return bed.surface(x,z);}
export function oxbowWater(parent){
 const P0=P.oxbowChannel,ps=[],cols=[],ix=[];let prev=null,samples=0,missing=0,missingSites=[];
 const col0=new T.Color('#559c9a'),col1=new T.Color('#83b2a9');
 for(let j=1;j<P0.length;j++){
  const a=P0[j-1],b=P0[j],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),nx=-dz/L,nz=dx/L,N=Math.ceil(L/.22);
  for(let k=0;k<=N;k++){const t=k/N,x=a[0]+t*dx,z=a[1]+t*dz;if(z<.05&&x>1&&x<7)continue;const y=a[2]+t*(b[2]-a[2])+.008,row=[];let good=true;
   // The water stays at a single descending longitudinal datum. Narrow each
   // bank-side sample into the actual wet cross section rather than let water
   // climb dry rock or float above its bed.
   const width=side=>{for(let w=.63;w>=.045;w-=.035){const h=oxbowBedAt(x+side*nx*w,z+side*nz*w),h2=oxbowBedAt(x+side*nx*w*.5,z+side*nz*w*.5);if(h!=null&&h2!=null&&Math.max(h,h2)+.008<=y&&y-Math.min(h,h2)<=.18)return w;}return .04;};
   const left=width(-1),right=width(1);
   for(const s of [-1,-.5,0,.5,1]){const q=s*(s<0?left:right),xx=x+q*nx,zz=z+q*nz,bed=oxbowBedAt(xx,zz);samples++;if(bed==null||bed+.006>y||y-bed>.18){good=false;missing++;missingSites.push({x:xx,z:zz,bed,y});break;}row.push([xx,y,zz]);}
   if(!good){prev=null;continue;}const id=ps.length/3;for(let i=0;i<5;i++){ps.push(...row[i]);col0.clone().lerp(col1,.18+.22*Math.sin((j*11+k+i)*.41)).toArray(cols,cols.length);}
   if(prev!==null){for(let i=0;i<4;i++)ix.push(prev+i,id+i,id+i+1,prev+i,id+i+1,prev+i+1);}prev=id;
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.setIndex(ix);g.computeBoundingSphere();const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));m.name='DataOxbowStream';m.userData.noCollide=true;m.raycast=()=>{};m.castShadow=false;m.receiveShadow=false;parent.add(m);return {samples,missing,missingSites,triangles:ix.length/3};
}
