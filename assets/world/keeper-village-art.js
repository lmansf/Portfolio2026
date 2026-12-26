// The Keeper's Village: material-specific terrain painting and actual
// dry-laid fieldstone facing against the solid polygonal yard foundations.
// One shared surface texture, one merged masonry draw, no added lights.
import * as T from './vendor/three.module.min.js';
import {villageCourts,villageRoutes,villageCharts,villageLandShelves} from './signal-village-geometry.js';
import {makeHomeTurfSupport} from './home-turf-support.js';
let seed=71828;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
const rgb=v=>'rgb('+v+','+v+','+v+')';
export function villageSurfaceTexture(){
 const {size:S,padding:P,charts}=villageCharts,cv=document.createElement('canvas');cv.width=cv.height=S;const c=cv.getContext('2d');
 seed=77851;c.fillStyle='#ededeb';c.fillRect(0,0,S,S);
 // The chart and geometry share one metric coordinate system. Slab joints
 // are on their own real surfaces, not painted back through a road mask.
 for(const r of Object.values(charts)){const {x,y,w,h,d}=r,X=x+P,Y=y+P,W=w-P*2,H=h-P*2;c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  if(r.kind==='wall'){c.fillStyle='#fff';c.fillRect(x,y,w,h);c.restore();continue;}
  if(r.kind==='turf'){c.fillStyle='#ededeb';c.fillRect(x,y,w,h);for(let i=0;i<680;i++){const px=X+rand()*W,pz=Y+rand()*H,R=1.5+rand()*7,g=c.createRadialGradient(px,pz,0,px,pz,R);g.addColorStop(0,rand()<.62?'rgba(96,96,94,.08)':'rgba(255,255,252,.30)');g.addColorStop(1,'rgba(180,180,180,0)');c.fillStyle=g;c.fillRect(px-R,pz-R,R*2,R*2);}c.restore();continue;}
  const road=r.kind==='road';c.fillStyle=road?'#c7c6c0':'#c4c3be';c.fillRect(x,y,w,h);
  // Uneven hand-fitted slate/limestone pieces. Real-world 0.45–0.76u
  // courses, 0.31–0.43u transverse width, restrained bevel and chipped
  // corners. The same style continues where independently packed charts meet.
  let row=0,yy=Y-d*.40;
  while(yy<Y+H+P){const hh=d*(.32+rand()*.115),offset=(row%2)*d*.29;let xx=X-offset-d*.65;
   while(xx<X+W+P){const ww=d*(.44+rand()*.30),j=d*.021,corner=d*(.022+rand()*.025),v=213+Math.floor(rand()*30),vv=Math.min(252,v+8);
    c.beginPath();c.moveTo(xx+j+corner,yy+j);c.lineTo(xx+ww-j-corner,yy+j);c.lineTo(xx+ww-j,yy+j+corner);c.lineTo(xx+ww-j,yy+hh-j-corner);c.lineTo(xx+ww-j-corner,yy+hh-j);c.lineTo(xx+j+corner,yy+hh-j);c.lineTo(xx+j,yy+hh-j-corner);c.lineTo(xx+j,yy+j+corner);c.closePath();c.fillStyle=rgb(v);c.fill();
    // A single warm-facing highlight and one dark bevel, rather than noisy
    // crosshatching. The base colors still determine the stone palette.
    c.strokeStyle='rgba(255,255,252,.42)';c.lineWidth=Math.max(.42,d*.018);c.beginPath();c.moveTo(xx+j+corner,yy+j+.4);c.lineTo(xx+ww-j-corner,yy+j+.4);c.stroke();
    c.strokeStyle='rgba(92,91,85,.28)';c.lineWidth=Math.max(.42,d*.016);c.beginPath();c.moveTo(xx+j,yy+hh-j-.3);c.lineTo(xx+ww-j-corner,yy+hh-j-.3);c.stroke();
    if(rand()<.32){c.strokeStyle='rgba(140,139,130,.12)';c.lineWidth=.55;c.beginPath();c.moveTo(xx+ww*.23,yy+hh*.37);c.lineTo(xx+ww*.44,yy+hh*.49);c.lineTo(xx+ww*.68,yy+hh*.43);c.stroke();}
    xx+=ww;
   }yy+=hh;row++;
  }
  c.restore();
 }
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;return tex;
}
export function villageMasonry(terrain,{phone=false}={}){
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
 }
 // Integrate corner coping returns into the actual court polygon. The
 // adjacent stone strips meet behind a genuine chamfer, not open holes.
 for(let i=0;i<p.length;i++){
  const A=p[(i+p.length-1)%p.length],B=p[i],D=p[(i+1)%p.length],normal=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);return area>0?[dz/L,-dx/L]:[-dz/L,dx/L];},a=normal(A,B),b=normal(B,D),sx=a[0]+b[0],sz=a[1]+b[1],L=Math.hypot(sx,sz);if(L<.40)continue;
  const q=(n,d,h)=>[B[0]+n[0]*d,h,B[1]+n[1]*d],m=[sx/L,sz/L],dot=m[0]*a[0]+m[1]*a[1];if(dot<.45)continue;
  const outside=n=>{const Q=q(n,.15,0);return support.surface(Q[0],Q[2])??.02;};if(Math.max(outside(a),outside(b))>y-.10)continue;
  const u=q(a,.045,y+.028),v=q(m,.045/dot,y+.028),w=q(b,.045,y+.028),inner=q(m,-.14,y+.028);
  tri(u,v,inner,'#b4aa90');tri(v,w,inner,'#b9af99');quad(q(a,.045,y-.055),q(m,.045/dot,y-.055),v,u,'#98917c');quad(q(m,.045/dot,y-.055),q(b,.045,y-.055),w,v,'#99927d');
 } }
 // Geological footings visible below the arrival-to-east court vignette.
 // Broad facet planes key into the real lower shelf; the land is not a
 // fake vertical texture skin. Keep deliberately sparse beyond this pocket.
 for(const shelf of villageLandShelves.filter(s=>s.id==='east-low'||s.id==='orchard-land')){
  const p=shelf.poly,y=shelf.h+.02;let area=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];area+=a[0]*b[1]-a[1]*b[0];}
  for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),n=area>0?[dz/L,-dx/L]:[-dz/L,dx/L];
   if(i>6||L<.7)continue;
   for(let d=0;d<L;d+=.95+rand()*.46){const B=Math.min(L,d+1.05),A=d+.012;if(B-A<.12)continue;const q=(t,h,k)=>[a[0]+dx*t/L+n[0]*k,h,a[1]+dz*t/L+n[1]*k],o=q((A+B)/2,0,.10),h=support.surface(o[0],o[2])??.02;if(y-h<.25)continue;const mid=h+(y-h)*(.48+rand()*.12),front=.055+rand()*.04;
    quad(q(A,h,.005),q(B,h,.005),q(B,mid,front),q(A,mid,front),'#797d6b');quad(q(A,mid,front),q(B,mid,front),q(B,y-.035,.01),q(A,y-.035,.01),'#92967c');
   }
  }
 }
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
 for(const {A,B,n,h,Y}of faces){if(P.length/9>4702)break;
  const q=(t,y,d)=>[A[0]+(B[0]-A[0])*t+n[0]*d,y,A[2]+(B[2]-A[2])*t+n[1]*d];
  quad(q(0,h-.035,.008),q(1,h-.035,.008),q(1,B[1]-.014,.008),q(0,A[1]-.014,.008),'#777762');
  const dy=B[1]-A[1];for(let row=0;row<Math.ceil((Y-h)/.29);row++){
   const a=A[1]-.035-row*.29,b=B[1]-.035-row*.29,low=Math.max(h+.015,Math.min(a,b)-.275);if(Math.min(a,b)-low<.065)continue;
   const v=stones[Math.floor(rand()*stones.length)],shift=row%2?.11:.018,loT=.022+shift*.35,hiT=.98-shift*.22,left=q(loT,low,.042),right=q(hiT,low,.042),topR=q(hiT,b,.048),topL=q(loT,a,.048);
   quad(left,right,topR,topL,v);quad(topL,topR,q(1,b+.022,.004),q(0,a+.022,.004),'#a29d80');rampBlocks++;
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('color',new T.Float32BufferAttribute(C,3));geo.computeVertexNormals();const mat=phone?new T.MeshBasicMaterial({vertexColors:true,color:'#c2c2c2',side:T.DoubleSide}):new T.MeshStandardMaterial({vertexColors:true,roughness:.96,metalness:0,side:T.DoubleSide,emissive:'#505a49',emissiveIntensity:.20});if(!phone){mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n#ifdef USE_COLOR\ntotalEmissiveRadiance += vColor.rgb * .31;\n#endif');};mat.customProgramCacheKey=()=> 'keeper_masonry';}
 const m=new T.Mesh(geo,mat);m.name='AiSliceDetailVillageStonework';m.userData.noCollide=true;m.userData.masonry={blocks,caps,rampBlocks,triangles:P.length/9};m.castShadow=false;m.receiveShadow=true;return m;
}
