// The Keeper's Village: material-specific terrain painting and actual
// dry-laid fieldstone facing against the solid polygonal yard foundations.
// One shared surface texture, one merged masonry draw, no added lights.
import * as T from './vendor/three.module.min.js';
import {villageCourts,villageRoutes} from './signal-village-geometry.js';
import {makeHomeTurfSupport} from './home-turf-support.js';
let seed=71828;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
const rgb=v=>'rgb('+v+','+v+','+v+')';
export function villageSurfaceTexture(){
 const S=1024,pad=.035*S,span=.93*S,unit=span/38,cv=document.createElement('canvas');cv.width=cv.height=S;const c=cv.getContext('2d');
 const x=v=>pad+(v+19)*unit,z=v=>pad+(19-v)*unit;
 seed=77851;c.fillStyle='#fff';c.fillRect(0,0,S,S);c.fillStyle='#f1f1f1';c.fillRect(pad,pad,span,span);
 c.save();c.beginPath();c.rect(pad,pad,span,span);c.clip();
 // Broad translucent mineral/vegetation variation, not a noisy repeated grain.
 for(let i=0;i<2300;i++){const X=pad+rand()*span,Z=pad+rand()*span,r=2+rand()*13;const g=c.createRadialGradient(X,Z,0,X,Z,r);g.addColorStop(0,rand()<.6?'rgba(95,95,95,.055)':'rgba(255,255,255,.4)');g.addColorStop(1,'rgba(180,180,180,0)');c.fillStyle=g;c.fillRect(X-r,Z-r,r*2,r*2);}
 function poly(p){c.beginPath();p.forEach(([a,b],i)=>i?c.lineTo(x(a),z(b)):c.moveTo(x(a),z(b)));c.closePath();}
 function slabs(X,Y,W,H,step,alpha=.20){
  c.fillStyle='#e1e1e1';c.fillRect(X,Y,W,H);
  for(let j=0;j*step<H+step;j++){let xx=X-(j%2)*step*.64;while(xx<X+W){const ww=step*(1.2+rand()*.63),yy=Y+j*step,off=(rand()-.5)*step*.12;const v=222+Math.floor(rand()*31);
  c.beginPath();c.moveTo(xx+.6,yy+.7+off);c.lineTo(xx+ww-.8,yy+.7);c.lineTo(xx+ww-.5,yy+step-.6);c.lineTo(xx+.7,yy+step-.55);c.closePath();c.fillStyle=rgb(v);c.fill();c.strokeStyle='rgba(100,100,100,'+alpha+')';c.lineWidth=.65;c.stroke();xx+=ww;}}
 }
 for(const court of villageCourts){c.save();poly(court.poly);c.clip();const xs=court.poly.map(p=>x(p[0])),zs=court.poly.map(p=>z(p[1]));slabs(Math.min(...xs)-10,Math.min(...zs)-10,Math.max(...xs)-Math.min(...xs)+20,Math.max(...zs)-Math.min(...zs)+20,10+rand()*3,.22);if(court.garden){poly(court.garden);c.fillStyle='#ededed';c.fill();}c.restore();}
 // Road paint follows actual union of the graded road, with restrained
 // staggered granite slabs rather than invented cross-island lines.
 c.save();c.beginPath();c.rect(pad,pad,span,span);c.clip();
 for(const r of villageRoutes){c.save();c.beginPath();r.p.forEach((p,i)=>i?c.lineTo(x(p[0]),z(p[1])):c.moveTo(x(p[0]),z(p[1])));c.lineWidth=1.45*unit;c.lineCap='round';c.lineJoin='round';c.strokeStyle='#efefef';c.stroke();
 // Cross joints aligned to individual centreline segments.
 for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),nx=-dz/L,nz=dx/L;for(let d=.35;d<L-.18;d+=.42){const q=d/L,xx=a[0]+dx*q,zz=a[1]+dz*q;c.beginPath();c.moveTo(x(xx+nx*.66),z(zz+nz*.66));c.lineTo(x(xx-nx*.66),z(zz-nz*.66));c.strokeStyle='rgba(115,115,115,.27)';c.lineWidth=.7;c.stroke();}}
 c.restore();}c.restore();c.restore();
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;return tex;
}
export function villageMasonry(terrain){
 const support=makeHomeTurfSupport(terrain),P=[],C=[];const col=new T.Color();
 function tri(a,b,c,v){col.set(v);for(const p of [a,b,c]){P.push(...p);C.push(col.r,col.g,col.b);}}
 function quad(a,b,c,d,v){tri(a,b,c,v);tri(a,c,d,v);}
 const stones=['#9b9580','#8e8a76','#a5987d','#9a8b72','#b2a68d','#898879','#9b9e87'];seed=38192;let blocks=0,caps=0;
 for(const yard of villageCourts){if(yard.id==='signal-commons'||yard.id.endsWith('direct')||yard.id.endsWith('flank'))continue;
 const p=yard.poly,y=yard.h+.020;let area=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];area+=a[0]*b[1]-a[1]*b[0];}
 for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),n=area>0?[dz/L,-dx/L]:[-dz/L,dx/L];const q=(d,h,out)=>[a[0]+dx*d/L+n[0]*out,h,a[1]+dz*d/L+n[1]*out];
 const outside=d=>{const v=q(d,0,.12);return support.surface(v[0],v[2])??.02;};
 // Continuous recessed stone core, fitted to the actual side of the
 // solid terrace. Its shaded face joins blocks and coping visually.
 if(Math.min(outside(.08),outside(L*.5),outside(L-.08))<y-.09)quad(q(0,-.03,.009),q(L,-.03,.009),q(L,y-.02,.009),q(0,y-.02,.009),'#777762');
 // Courses rest on the real adjoining shelf; omit where the ramp actually
 // intersects this face. Interlock stone widths and joint offsets per row.
 for(let row=0;row<Math.ceil(y/.27);row++){const hi=y-.06-row*.27,lo=hi-.25;let d=row%2?-.30:0;while(d<L-.10){const w=.48+rand()*.36,A=Math.max(0,d)+.015,B=Math.min(L,d+w)-.014;d+=w;if(B-A<.10)continue;const g=Math.max(outside(A),outside((A+B)/2),outside(B));const bottom=Math.max(lo,g+.008);if(hi-bottom<.08)continue;
 const v=stones[Math.floor(rand()*stones.length)],r=.028+rand()*.035,inset=.035,bvl=.025;const u=q(A+inset,bottom+bvl,r),v0=q(B-inset,bottom+bvl,r),w0=q(B-inset,hi-bvl,r),t=q(A+inset,hi-bvl,r);
 quad(u,v0,w0,t,v);quad(q(A,bottom,.004),q(B,bottom,.004),v0,u,'#777565');quad(t,w0,q(B,hi,.003),q(A,hi,.003),'#b5ad92');blocks++;
 }}
 // A genuine shallow coping lip, with its upper plane continuous with
 // the yard; grounded in the solid terrace, no false elevated support.
 for(let d=0;d<L-.12;d+=.72){const A=d+.012,B=Math.min(L,d+.706);if(B-A<.1||Math.max(outside(A),outside((A+B)/2),outside(B))>y-.10)continue;
 const v=rand()<.20?'#969b79':'#b6ac90';quad(q(A,y+.024,-.17),q(B,y+.024,-.17),q(B,y+.024,.045),q(A,y+.024,.045),v);quad(q(A,y-.052,.042),q(B,y-.052,.042),q(B,y+.024,.045),q(A,y+.024,.045),'#9f9880');caps++;
 }
 }}
 // Build connected retaining courses along the true exposed graded-road
 // boundary. Join neighboring fragments into broad masonry units; no
 // projected texture or mesh over the walkable tread.
 const raw=terrain.userData.roadEdges||[],key=p=>p.map(v=>Math.round(v*1e4)).join(','),adj=new Map();
 for(const [i,e] of raw.entries())for(const p of e){const k=key(p);if(!adj.has(k))adj.set(k,[]);adj.get(k).push(i);}
 const used=new Set(),segments=[];
 for(let start=0;start<raw.length;start++){if(used.has(start))continue;const chain=[...raw[start]];used.add(start);
  for(let dir=0;dir<2;dir++){for(let n=0;n<raw.length;n++){const p=dir?chain[0]:chain.at(-1),next=(adj.get(key(p))||[]).find(i=>!used.has(i));if(next==null)break;used.add(next);const e=raw[next],q=key(e[0])===key(p)?e[1]:e[0];if(dir)chain.unshift(q);else chain.push(q);}}
  let anchor=chain[0],acc=0;for(let i=1;i<chain.length;i++){const a=chain[i-1],b=chain[i];acc+=Math.hypot(b[0]-a[0],b[2]-a[2]);if(acc<.47&&i<chain.length-1)continue;if(Math.hypot(b[0]-anchor[0],b[2]-anchor[2])>.24)segments.push([anchor,b]);anchor=b;acc=0;}
 }
 const faces=[];
 for(const [A,B]of segments){const dx=B[0]-A[0],dz=B[2]-A[2],L=Math.hypot(dx,dz),x=(A[0]+B[0])/2,z=(A[2]+B[2])/2,Y=(A[1]+B[1])/2;let n=[-dz/L,dx/L];
 const h1=support.surface(x+n[0]*.14,z+n[1]*.14)??.02,h2=support.surface(x-n[0]*.14,z-n[1]*.14)??.02;
 if(h2<h1)n=n.map(v=>-v);const h=Math.min(h1,h2);if(Y-h<.23)continue;faces.push({A,B,L,n,h,Y,extent:Y-h});
 }
 // Highest structural retaining sections receive first priority, with a
 // deterministic budget independent of the user's render quality.
 faces.sort((a,b)=>b.extent-a.extent);let rampBlocks=0;
 for(const {A,B,n,h,Y}of faces){if(P.length/9>4810)break;
  const q=(t,y,d)=>[A[0]+(B[0]-A[0])*t+n[0]*d,y,A[2]+(B[2]-A[2])*t+n[1]*d];
  quad(q(0,h-.035,.008),q(1,h-.035,.008),q(1,B[1]-.014,.008),q(0,A[1]-.014,.008),'#777762');
  const dy=B[1]-A[1];for(let row=0;row<Math.ceil((Y-h)/.29);row++){
   const a=A[1]-.035-row*.29,b=B[1]-.035-row*.29,low=Math.max(h+.015,Math.min(a,b)-.275);if(Math.min(a,b)-low<.065)continue;
   const v=stones[Math.floor(rand()*stones.length)],shift=row%2?.11:.018,loT=.022+shift*.35,hiT=.98-shift*.22,left=q(loT,low,.042),right=q(hiT,low,.042),topR=q(hiT,b,.048),topL=q(loT,a,.048);
   quad(left,right,topR,topL,v);quad(topL,topR,q(1,b+.022,.004),q(0,a+.022,.004),'#a29d80');rampBlocks++;
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('color',new T.Float32BufferAttribute(C,3));geo.computeVertexNormals();const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.96,metalness:0,side:T.DoubleSide,emissive:'#505a49',emissiveIntensity:.20});mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n#ifdef USE_COLOR\ntotalEmissiveRadiance += vColor.rgb * .31;\n#endif');};mat.customProgramCacheKey=()=>'keeper_masonry';
 const m=new T.Mesh(geo,mat);m.name='AiSliceDetailVillageStonework';m.userData.noCollide=true;m.userData.masonry={blocks,caps,rampBlocks,triangles:P.length/9};m.castShadow=false;m.receiveShadow=true;return m;
}
