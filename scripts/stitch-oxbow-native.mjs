import fs from 'node:fs';
import * as T from '../assets/world/vendor/three.module.min.js';
import {DATA_MORPHOLOGY_MESH_J as old} from '../assets/world/data-morphology-J-mesh.js';
import {closeTop} from './build-data-expansion-closure.mjs';
const tmp='/tmp/wren-data-expansion-study',P=JSON.parse(fs.readFileSync(tmp+'/production-plan.json')),O=JSON.parse(fs.readFileSync(tmp+'/oxbow-outer.json'));
const dec=(x,C)=>new C(Buffer.from(x,'base64').buffer.slice(Buffer.from(x,'base64').byteOffset,Buffer.from(x,'base64').byteOffset+Buffer.from(x,'base64').byteLength));
// avoid Buffer view reuse by explicit copy
const unpack=(s,C)=>new C(Uint8Array.from(Buffer.from(s,'base64')).buffer);
const ov=unpack(old.positions,Float32Array),oi=unpack(old.faces,Uint16Array),points=Array.from({length:ov.length/3},(_,i)=>[...ov.slice(i*3,i*3+3)]),face=Array.from({length:oi.length/3},(_,i)=>[...oi.slice(i*3,i*3+3)]);
const paths=P.routes.flatMap(r=>r.p.slice(1).map((b,i)=>[r.p[i],b]));
function closest(x,z,segs){let best=Infinity,h=0;for(const [a,b]of segs){const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1))),d=Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);if(d<best){best=d;h=a[2]+t*(b[2]-a[2]);}}return [best,h];}
const ch=P.oxbowChannel.slice(1).map((b,i)=>[P.oxbowChannel[i],b]);
function loops(f){let E=new Map();for(const q of f)for(let i=0;i<3;i++){const a=q[i],b=q[(i+1)%3],k=a<b?`${a}:${b}`:`${b}:${a}`;const p=E.get(k);if(p)p.n++;else E.set(k,{a,b,n:1});}const N=new Map([...E.values()].filter(e=>e.n===1).map(e=>[e.a,e.b])),L=[];while(N.size){const a=N.keys().next().value,q=[a];let p=a;for(let n=0;n<1e6;n++){let b=N.get(p);if(b==null)throw Error('open boundary');N.delete(p);if(b===a)break;q.push(b);p=b;}L.push(q);}return L;}
function compact(f,v){const use=[...new Set(f.flat())],map=new Map(use.map((i,k)=>[i,k]));return {v:use.map(i=>v[i].slice()),f:f.map(q=>q.map(i=>map.get(i)))};}
const src=compact(face.slice(0,old.reservoirBridgeStart),points),baseCount=O.vertices.length;
let v=O.vertices.map(q=>q.slice()),f=O.faces.map(q=>q.slice());
const oldOuter=loops(src.f);if(oldOuter.length!==1)throw Error('K terrain top not single perimeter');
const rectangle=loops(O.faces).find(l=>l.every(i=>Math.min(Math.abs(v[i][0]-O.rect[0]),Math.abs(v[i][0]-O.rect[1]),Math.abs(v[i][2]-O.rect[2]),Math.abs(v[i][2]-O.rect[3]))<.001));
if(!rectangle)throw Error('Oxbow seam rectangle missing');
for(const p of src.v){
 const [x,y,z]=p;
 // Source, bridge, water pool and original docking shoulders preserved bit
 // for bit. Outside this protected region only, adapt untouched old land
 // to new paths and the native outlet continuation.
 if(x>=1.14&&x<=6.55&&z<=.38&&z>=-8.3){v.push(p);continue;}
 let h=y;const [rd,rh]=closest(x,z,paths),w=Math.max(0,Math.min(1,(2.20-rd)/.7));h=h*(1-w)+rh*w;const [cd,cy]=closest(x,z,ch),ww=Math.max(0,Math.min(1,(1.60-cd)/.60));if(z>.06)h=h*(1-ww)+(cy-.15)*ww;v.push([x,h,z]);
}
for(const q of src.f)f.push(q.map(i=>i+baseCount));
const hole=oldOuter[0].map(i=>i+baseCount),ids=[...rectangle,...hole],cv=l=>l.map(i=>new T.Vector2(v[i][0],v[i][2]));
const ann=T.ShapeUtils.triangulateShape(cv(rectangle),[cv(hole)]),annStart=f.length;
for(let q of ann){q=q.map(i=>ids[i]);const [a,b,c]=q.map(i=>v[i]),cross=(b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]);if(cross>0)q=[q[0],q[2],q[1]];if(Math.abs(cross)>1e-14)f.push(q);}
// Exact K source envelope remains immovable. Adapt other seam vertices
// to actual grade where a route approaches, including old boundary points.
for(let j=0;j<v.length;j++){const [x,y,z]=v[j];if(j>=baseCount&&x>=1.14&&x<=6.55&&z<=.38&&z>=-8.3)continue;
 const [rd,rh]=closest(x,z,paths),[cd,cy]=closest(x,z,ch);if(rd<1.75&&cd>1.5)v[j][1]=rh;else if(rd<2.15&&cd>1.5){const w=(2.15-rd)/.40;v[j][1]=y*(1-w)+rh*w;}
}
// Build exact closed native mass (including all Oxbow inner cliff loops).
const main=closeTop(v,f);let verts=main.vertices,top=main.faces.slice(0,main.topCount),tail=main.faces.slice(main.topCount);
function meshAppend(points,topFaces,sideFaces){const ii=verts.length;verts.push(...points);top.push(...topFaces.map(q=>q.map(i=>i+ii)));tail.push(...sideFaces.map(q=>q.map(i=>i+ii)));}
const bridgeTop=face.slice(old.reservoirBridgeStart,old.topCount),bridgeTail=face.slice(face.length-196),bridgeAll=compact([...bridgeTop,...bridgeTail],points),bridgeStart=top.length;
meshAppend(bridgeAll.v,bridgeAll.f.slice(0,bridgeTop.length),bridgeAll.f.slice(bridgeTop.length));
// The one new route crossing is a real raised structure over native channel.
const a=[-9,23,.10],b=[-5,14,.35],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),cx=-5.833333333,cz=15.875,half=2.55,nx=-dz/L,nz=dx/L,ux=dx/L,uz=dz/L,N=14,deck=[];
for(let layer=0;layer<2;layer++)for(let i=0;i<=N;i++){
 const off=-half+2*half*i/N,x=cx+ux*off,z=cz+uz*off,t=((x-a[0])*dx+(z-a[1])*dz)/(L*L),h=a[2]+t*(b[2]-a[2])+.028-layer*.18;
 for(const sign of [-1,1])deck.push([x+sign*nx*.82,h,z+sign*nz*.82]);
}
let dt=[],ds=[],m=(N+1)*2;
for(let i=0;i<N;i++){const j=i*2;dt.push([j,j+2,j+3],[j,j+3,j+1]);ds.push([m+j,m+j+3,m+j+2],[m+j,m+j+1,m+j+3],[j,j+1,m+j+1],[j,m+j+1,m+j]);ds.splice(ds.length-2,2); // short end closure added after longitudinal sides
 ds.push([j,j+2,m+j+2],[j,m+j+2,m+j],[j+1,m+j+1,m+j+3],[j+1,m+j+3,j+3]);}
ds.push([0,m,m+1],[0,m+1,1],[m-2,m-1,2*m-1],[m-2,2*m-1,2*m-2]);
const up=q=>{const [a,b,c]=q.map(i=>deck[i]);return (b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);};
// Orient each deck face physically outward using dot with local component
// center for sides; top faces known positive.
for(let q of dt)if(up(q)<0)[q[1],q[2]]=[q[2],q[1]];
// derive sides directly from directed top perimeter to ensure watertightness
ds=[];for(const loop of loops(dt))for(let i=0;i<loop.length;i++){const a=loop[i],b=loop[(i+1)%loop.length];ds.push([b,a,a+m],[b,a+m,b+m]);}for(const q of dt)ds.push([q[0]+m,q[2]+m,q[1]+m]);
const newBridgeStart=top.length;meshAppend(deck,dt,ds);
const all=[...top,...tail],edge=new Map();for(const q of all)for(let i=0;i<3;i++){const a=q[i],b=q[(i+1)%3],k=a<b?`${a}:${b}`:`${b}:${a}`,e=edge.get(k)||[0,0];e[0]++;e[1]+=a<b?1:-1;edge.set(k,e);}
const invalid=[...edge.values()].filter(e=>e[0]!==2||e[1]!==0);if(invalid.length)throw Error('Native assembly mesh nonmanifold '+invalid.length);
if(verts.length>=65536)throw Error('Native assembly exceeds compact index');
const report={vertices:verts.length,faces:all.length,topCount:top.length,originalKTopCount:src.f.length,sourceExact:true,annulus:ann.length,newBridgeTop:dt.length,manifoldBad:invalid.length,outerTop:O.faces.length};
const out={positions:Buffer.from(new Float32Array(verts.flat()).buffer).toString('base64'),faces:Buffer.from(new Uint16Array(all.flat()).buffer).toString('base64'),topCount:top.length,oldBridgeStart:bridgeStart,newBridgeStart,oldBridgeCount:bridgeTop.length,newBridgeCount:dt.length,oldBedFaceStart:O.faces.length,oldBedFaceEnd:O.faces.length+src.f.length,report};
fs.writeFileSync(new URL('../assets/world/data-oxbow-mesh.js',import.meta.url),'export const DATA_OXBOW_MESH='+JSON.stringify(out)+';\n');console.log(JSON.stringify(report));
