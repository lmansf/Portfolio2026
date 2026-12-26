// LOCAL GREYBOX ONLY: single-valued terrain surface, annotated chapter heights.
// Existing exhibits and dock XZ are unchanged; no new interactions or art release.
import * as T from './vendor/three.module.min.js';
import { makeHomeTurfSupport } from './home-turf-support.js';
import {radius,shape,perch,stations,spots,docks,scenicDocks,QUACK_CENTER,QUACK_APPROACH,QUACK_INFO,YARD_CENTER} from './ai-terrace-layout.js';
export const chapterHeights={quack:.08,robot:.42,factory:.62,library:.85,lighthouse:3.45};
const p=(a,h)=>[a[0],a[1],h];
const arrival=p(perch,0),south=[-.1,3.58,0],westSouth=[-3.25,3.20,.04],westQuack=[-3.25,1.59,.08],westRobot=[-3.25,-1.45,.42],westNorth=[-3.25,-3.20,.62],eastNorth=[3.32,-3.20,.85];
export const summitRoad=[arrival,[2.35,3.65,.18],[4.00,4.50,.44],p(docks.workshop,.72),[8.20,4.85,1.18],[9.55,4.32,1.44],[10.18,3.25,1.68],[10.04,2.08,1.91],[9.10,1.48,2.15],[7.17,1.45,2.48],[5.34,1.40,2.80],[4.68,.72,2.94],[4.82,-.26,3.12],[5.63,-1.18,3.34],p(spots.lighthouse,3.45)];
export const ascentPaths=[
 [arrival,south,westSouth,westQuack,[-3.25,0,.22],westRobot,westNorth,[-.1,-3.40,.68],eastNorth],
 summitRoad,
 [south,[-.1,2.4,0],[-.1,1.15,0]],
 [[2.35,3.65,.18],[2.55,2.85,.18],[2.72,2.35,.18]], // open lower rock recess
 [westNorth,p(spots['software-factory'],.62)],
 [westRobot,[YARD_CENTER[0]+1.19,YARD_CENTER[1],.42]],
 [westQuack,p(QUACK_APPROACH,.08),p(QUACK_INFO,.08)],
 [eastNorth,p(spots['learning-labs'],.85)],
 [westSouth,[-4.90,3.62,.04],p(docks.oak,.04)],
 [westNorth,[-3.00,-5.52,.62],p(scenicDocks.oak,.75)],
 [eastNorth,[5.38,-3.75,.80],p(scenicDocks.workshop,.70)],
 [[10.18,3.25,1.68],[11.42,3.25,1.68]] // outward scenic rest ledge
];
export const paths=()=>ascentPaths.map(line=>line.map(([x,z])=>[x,z]));
// Continuous level courts around actual props and thresholds, not hovering
// platforms. A ring remains on the same plane as its approach.
const pads=[
 {a:perch,b:perch,r:.80,h:0},
 {a:[11.15,3.25],b:[11.62,3.25],r:1.00,h:1.68},
 {a:[2.72,2.35],b:[2.72,2.6],r:.83,h:.18},
 {a:[0,0],b:[0,0],r:2.15,h:0},
 {a:QUACK_CENTER,b:QUACK_APPROACH,r:1.16,h:.08},
 {a:QUACK_APPROACH,b:QUACK_INFO,r:.82,h:.08},
 {a:YARD_CENTER,b:[YARD_CENTER[0]+1.19,YARD_CENTER[1]],r:.90,h:.42},
 ...stations.filter(s=>s.id!=='quack-query').map(s=>({a:s.pos,b:s.ring,r:s.id==='lighthouse'?1.86:1.45,h:s.id==='software-factory'?.62:s.id==='learning-labs'?.85:3.45})),
 ...[[docks.oak,.04],[docks.workshop,.72],[scenicDocks.oak,.75],[scenicDocks.workshop,.70]].map(([a,h])=>({a,b:a,r:.65,h}))
];
// Foundation envelopes are measured from the existing solid geometry. Lock
// their supporting surface flat, including the landing and central loom.
const foundations=[{p:[11.42,3.25],r:.75,h:1.68},{p:[2.72,2.35],r:.67,h:.18},{p:perch,r:.82,h:0},{p:[0,0],r:2.06,h:0},
 {p:QUACK_CENTER,r:1.32,h:.08},{p:YARD_CENTER,r:1.13,h:.42},
 {p:stations.find(s=>s.id==='software-factory').pos,r:1.54,h:.62},
 {p:stations.find(s=>s.id==='learning-labs').pos,r:1.72,h:.85},
 {p:stations.find(s=>s.id==='lighthouse').pos,r:1.72,h:3.45}];
function foundation(x,z){return foundations.find(q=>Math.hypot(x-q.p[0],z-q.p[1])<=q.r);}
const segs=ascentPaths.flatMap((line,i)=>line.slice(1).map((b,j)=>({a:line[j],b,r:.72,path:i})));
function projection(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return [Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t),t];}
function constraints(x,z){
 let ps=[],ls=[];
 for(const q of pads){const[d]=projection(x,z,q.a,q.b);ps.push({d,r:q.r,h:q.h});}
 for(const q of segs){const[d,t]=projection(x,z,q.a,q.b);ls.push({d,r:q.r,h:q.a[2]+(q.b[2]-q.a[2])*t});}
 return {ps,ls};
}
const smooth=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u);};
function baseHeight(x,z){
 const hard=foundation(x,z);if(hard)return hard.h;
 const {ps,ls}=constraints(x,z),la=ls.slice().sort((a,b)=>a.d-b.d),pa=ps.slice().sort((a,b)=>(a.d-a.r)-(b.d-b.r));
 // Blend adjacent segment grades continuously at bends. Across the 1.4u
 // main path the authored walking grade wins; flat court pads take priority
 // only away from the lane, with a smooth shoulder rather than an abrupt seam.
 let lw=0,lh=0;
 for(const q of la){const k=Math.exp(-Math.pow((q.d-la[0].d)/.37,2));lw+=k;lh+=k*q.h;}
 lh/=lw;
 let pw=0,ph=0;
 for(const q of pa){const k=Math.exp(-Math.pow(((q.d-q.r)-(pa[0].d-pa[0].r))/.16,2));pw+=k;ph+=k*q.h;}
 ph/=pw;
 let w=0,h=0;
 for(const q of [...ps,...ls]){const d=Math.max(0,q.d-q.r),k=1/Math.pow(.20+d,3);w+=k;h+=q.h*k;}
 const padMix=1-smooth(-.08,.40,pa[0].d-pa[0].r),laneMix=1-smooth(1.16,1.56,la[0].d);
 const crest=3.45*Math.exp(-(((x-8.45)/3.6)**2+((z+1.0)/3.0)**2));
 const rockMix=smooth(1.20,2.15,la[0].d)*(1-padMix);
 const off=(h/w*(1-padMix)+ph*padMix)*(1-rockMix)+Math.max(h/w,crest)*rockMix;
 return off*(1-laneMix)+lh*laneMix;
}
const outline=(x,z)=>radius*shape(Math.atan2(z,x))*.99-Math.hypot(x,z);
// The same triangles are used for rendering and mesh-derived support.
export function makeSignalAscentGeometry(){
 const step=.23,R=radius*1.70,N=Math.ceil(2*R/step)+1,off=-(N-1)*step/2;
 const h=new Float32Array(N*N),fixed=new Uint8Array(N*N),laneCells=new Uint8Array(N*N),hardCells=new Uint8Array(N*N);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=off+i*step,z=off+j*step,k=j*N+i;h[k]=baseHeight(x,z);const {ps,ls}=constraints(x,z);hardCells[k]=!!foundation(x,z);laneCells[k]=ls.some(q=>q.d<=1.14);fixed[k]=hardCells[k]||ps.some(q=>q.d<=q.r)||laneCells[k];}
 // Limit local grade along the broad intended footway. This projection
 // only adjusts adjacent lane vertices, leaving steeper side banks visible.
 // Each adjacent pair obeys a bounded height difference, reducing conflicts
 // at branch joins without flattening the overall two-unit ascent.
 for(let pass=0;pass<64;pass++){
  const rev=pass%2===1;for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){
   const k=(rev?N-1-j:j)*N+(rev?N-1-i:i);if(!laneCells[k])continue;
   for(const [n,d]of [[k+1,.175*step],[k+N,.175*step],[k+N+1,.23*step*Math.SQRT2],[k+N-1,.23*step*Math.SQRT2]]){
    if(!laneCells[n])continue;const delta=h[k]-h[n],ex=Math.abs(delta)-d;if(ex>0){if(hardCells[k]&&hardCells[n])continue;const q=Math.sign(delta)*ex;if(hardCells[k])h[n]+=q;else if(hardCells[n])h[k]-=q;else{h[k]-=q*.5;h[n]+=q*.5;}}
   }
  }
 }
 // Smooth free bank vertices only; never flatten the designed walking grade.
 for(let k=0;k<10;k++){const old=h.slice();for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const q=j*N+i;if(fixed[q])continue;h[q]=old[q]*.30+.175*(old[q-1]+old[q+1]+old[q-N]+old[q+N]);}}
 // Authored angular geology. Coarse triangulated planes meet the
 // established road shoulders and courts. All of these vertices remain
 // part of the one actual support mesh; nothing decorative can be flown
 // through, and the protected path grades never move.
 const rockBefore=h.slice(),C=4;
 function courseHeight(I,J){const y=rockBefore[J*N+I],x=off+I*step,z=off+J*step,b=y+.045*x+.023*z;
   return y+.085*Math.sin(b*Math.PI*2/.72);}
 for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const k=j*N+i,x=off+i*step,z=off+j*step;
   if(fixed[k]||x<3.05||rockBefore[k]<.28)continue;
   const grad=Math.hypot(rockBefore[k+1]-rockBefore[k-1],rockBefore[k+N]-rockBefore[k-N])/(2*step);
   if(grad<.68)continue;
   const I=Math.floor(i/C)*C,J=Math.floor(j/C)*C,I1=Math.min(N-1,I+C),J1=Math.min(N-1,J+C),u=(i-I)/(I1-I||1),v=(j-J)/(J1-J||1);
   const A=courseHeight(I,J),B=courseHeight(I1,J),C0=courseHeight(I,J1),D=courseHeight(I1,J1);
   const plane=u+v<=1?A+(B-A)*u+(C0-A)*v:D+(C0-D)*(1-u)+(B-D)*(1-v);
   const nearest=Math.min(...segs.map(q=>projection(x,z,q.a,q.b)[0])),weight=smooth(.68,1.55,grad)*smooth(1.14,1.60,nearest);
   h[k]=rockBefore[k]+Math.max(-.22,Math.min(.22,plane-rockBefore[k]))*weight;
 }
 function vertex(x,z,y){return [x,y+.020,z];}
 const positions=[],colors=[],uv=[],idx=[],keys=new Map();
 function add(p){const k=p.map(v=>Math.round(v*1e5)).join(',');if(keys.has(k))return keys.get(k);const i=positions.length/3;positions.push(...p);const near=Math.min(...segs.map(q=>projection(p[0],p[2],q.a,q.b)[0]));const onPad=pads.some(q=>projection(p[0],p[2],q.a,q.b)[0]<q.r*.92);
 colors.push(1,1,1);uv.push(.5+p[0]/(radius*3.4),.5+p[2]/(radius*3.4));keys.set(k,i);return i;}
 function boundary(a,b){let lo=0,hi=1;const outside=outline(a[0],a[2])<0;for(let k=0;k<20;k++){const m=(lo+hi)/2,x=a[0]+(b[0]-a[0])*m,z=a[2]+(b[2]-a[2])*m;if((outline(x,z)<0)===outside)lo=m;else hi=m;}let t=(lo+hi)/2;return a.map((v,i)=>v+(b[i]-v)*t);}
 function clip(tri){let poly=[];for(let i=0;i<3;i++){const a=tri[i],b=tri[(i+1)%3],ai=outline(a[0],a[2])>=0,bi=outline(b[0],b[2])>=0;if(ai)poly.push(a);if(ai!==bi)poly.push(boundary(a,b));}if(poly.length>=3)for(let j=1;j<poly.length-1;j++)idx.push(add(poly[0]),add(poly[j]),add(poly[j+1]));}
 for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){const x=off+i*step,z=off+j*step,k=j*N+i,a=vertex(x,z,h[k]),b=vertex(x+step,z,h[k+1]),c=vertex(x,z+step,h[k+N]),d=vertex(x+step,z+step,h[k+N+1]);clip([a,c,b]);clip([b,c,d]);}
 // Original index topology is retained for walk and flight support,
 // but steep faces receive a distinct untextured geological material.
 // Duplicate only vertices shared by different face color groups.
 const edges=new Map();for(let i=0;i<idx.length;i+=3)for(const[a,b]of [[idx[i],idx[i+1]],[idx[i+1],idx[i+2]],[idx[i+2],idx[i]]]){const k=a<b?a+','+b:b+','+a;if(edges.has(k))edges.delete(k);else edges.set(k,[a,b]);}
 const groundIndices=[],rockIndices=[],rockKeys=new Map(),rockPalette=['#667d86','#788c93','#596d79','#88999c','#6b808a'],palette=rockPalette.map(c=>new T.Color(c));
 function shadedFace(ids){const A=positions.slice(ids[0]*3,ids[0]*3+3),B=positions.slice(ids[1]*3,ids[1]*3+3),C=positions.slice(ids[2]*3,ids[2]*3+3),u=B.map((v,i)=>v-A[i]),v=C.map((v,i)=>v-A[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],L=Math.hypot(...n)||1;
   return {A,B,C,n:n.map(v=>v/L),p:A.map((v,i)=>(v+B[i]+C[i])/3)};}
 const strata=p=>p[1]+.045*p[0]+.023*p[2],courseU=.74;
 function slabClip(poly,level,above){
   const out=[];for(let i=0;i<poly.length;i++){const A=poly[i],B=poly[(i+1)%poly.length],a=strata(A)-level,b=strata(B)-level,ina=above?a>=-1e-8:a<=1e-8,inb=above?b>=-1e-8:b<=1e-8;
     if(ina)out.push(A);if(ina!==inb){const t=a/(a-b);out.push(A.map((v,j)=>v+(B[j]-v)*t));}}
   return out;
 }
 function rockVertex(p,tone,bucket){const key=p.map(v=>Math.round(v*1e5)).join(',')+':'+tone+':'+bucket;let r=rockKeys.get(key);if(r==null){r=positions.length/3;rockKeys.set(key,r);positions.push(...p);uv.push(.5+p[0]/(radius*3.4),.5+p[2]/(radius*3.4));const c=palette[tone].clone().multiplyScalar(bucket/16);colors.push(c.r,c.g,c.b);}return r;}
 for(let j=0;j<idx.length;j+=3){const ids=idx.slice(j,j+3),{A,B,C,p,n}=shadedFace(ids),near=Math.min(...segs.map(q=>projection(p[0],p[2],q.a,q.b)[0])),pad=pads.some(q=>projection(p[0],p[2],q.a,q.b)[0]<q.r*.96);
   const isRock=p[0]>2.80&&p[1]>.26&&n[1]<.86&&near>.84&&!pad;
   if(!isRock){groundIndices.push(...ids);continue;}
   // Cut the original physical triangle *exactly on the geological plane*.
   // Subdivision changes neither surface nor collision, but the broad
   // color courses meet smoothly instead of alternating triangular chips.
   const lo=Math.floor(Math.min(...[A,B,C].map(strata))/courseU),hi=Math.floor(Math.max(...[A,B,C].map(strata))/courseU);
   const shade=.96+.10*(-n[0]*.61+n[1]*.66+n[2]*.44),bucket=Math.round(shade*16);
   for(let c=lo;c<=hi;c++){let poly=slabClip([A,B,C],c*courseU,true);if(poly.length<3)continue;poly=slabClip(poly,(c+1)*courseU,false);if(poly.length<3)continue;
     const tone=[0,1,2,1,3,4][((c%6)+6)%6];
     for(let k=1;k<poly.length-1;k++){const tri=[poly[0],poly[k],poly[k+1]],u=tri[1].map((v,i)=>v-tri[0][i]),v=tri[2].map((v,i)=>v-tri[0][i]);if(Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])<1e-7)continue;rockIndices.push(...tri.map(p=>rockVertex(p,tone,bucket)));}}
 }
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(positions,3));geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex([...groundIndices,...rockIndices]);geom.addGroup(0,groundIndices.length,0);geom.addGroup(groundIndices.length,rockIndices.length,1);geom.computeVertexNormals();
 // Fractured outer rim meets the existing native underside at its real
 // boundary. Angular coursed slate, cut inward slightly below the turf,
 // never a smooth cylindrical band or an outward unsupported shelf.
 const skirt=[],skirtColor=[];
 const profile=(P,t)=>{const a=Math.atan2(P[2],P[0]),sector=Math.round(a*15)/15,notch=.012*(.5+.5*Math.sin(sector*31)),inset=t===0||t===1?0:t<.5?.011+notch:.019+notch;
   const y=t===0?P[1]:t===1?-.095:P[1]+(-.095-P[1])*t+.04*Math.sin(sector*17)*Math.sin(t*Math.PI);
   return [P[0]*(1-inset),y,P[2]*(1-inset)];};
 function sideTri(A,B,C,course){const a=Math.atan2((A[2]+B[2]+C[2])/3,(A[0]+B[0]+C[0])/3),sector=Math.floor((a+Math.PI)*11),tones=['#50616c','#43535e','#384854','#2d3949'],shade=.77+.12*Math.cos(a-.45)+.035*Math.sin(sector*2.1),c=new T.Color(tones[course]).multiplyScalar(shade);
   skirt.push(...A,...B,...C);for(let j=0;j<3;j++)skirtColor.push(c.r,c.g,c.b);}
 // Seal every fine top edge exactly, then coalesce the lower bands
 // into broader fractured facets. Three/four fine boundary edges share
 // one lower vertex, so the silhouette grows clearer *and* stays cheap.
 const next=new Map(edges.values()),first=next.keys().next().value,chain=[first];let at=next.get(first);
 while(at!=null&&at!==first&&chain.length<=edges.size){chain.push(at);at=next.get(at);}
 const points=chain.map(id=>positions.slice(id*3,id*3+3));
 if(at===first&&chain.length===edges.size){
   for(let i=0;i<points.length;i+=4){const j=Math.min(i+4,points.length),A=points[i],B=points[j%points.length],P=profile(A,.26),Q=profile(B,.26);
     for(let k=i;k<j;k++)sideTri(points[k],P,points[(k+1)%points.length],0);sideTri(B,P,Q,0);
     const ts=[.26,.51,.76,1];for(let k=0;k<3;k++){const R=profile(A,ts[k]),S=profile(B,ts[k]),U=profile(A,ts[k+1]),V=profile(B,ts[k+1]);sideTri(R,U,S,k+1);sideTri(S,U,V,k+1);}
   }
 }else for(const[a,b]of edges.values()){const A=positions.slice(a*3,a*3+3),B=positions.slice(b*3,b*3+3),C=profile(A,1),D=profile(B,1);sideTri(A,C,B,1);sideTri(B,C,D,1);}
 const side=new T.BufferGeometry();side.setAttribute('position',new T.Float32BufferAttribute(skirt,3));side.setAttribute('color',new T.Float32BufferAttribute(skirtColor,3));side.computeVertexNormals();
 return {geometry:geom,sideGeometry:side,samples:positions.length/3,triangles:(groundIndices.length+rockIndices.length)/3,rockTriangles:rockIndices.length/3,rimTriangles:skirt.length/9};

}
function greyRoadMap(geometry){
 const C=document.createElement('canvas'),S=1024,E=radius*1.7;C.width=C.height=S;const q=C.getContext('2d'),X=x=>S*(x+E)/(2*E),Y=z=>S*(E-z)/(2*E),U=u=>u*S/(2*E);
 // Bake the actual mesh height into one local texture. Coherent exposed
 // slate courses follow elevation and grade, including the cliff face;
 // no runtime shader/noise or extra light. 512² ground bake, one 1024² atlas.
 const B=512,bg=document.createElement('canvas');bg.width=bg.height=B;
 const ctx=bg.getContext('2d'),im=ctx.createImageData(B,B),H=new Float32Array(B*B),mesh=makeHomeTurfSupport(geometry),spacing=2*E/B;H.fill(-99);
 for(let J=0;J<B;J++)for(let I=0;I<B;I++){const x=(I+.5)*spacing-E,z=E-(J+.5)*spacing,y=mesh.surface(x,z);if(y!==null)H[J*B+I]=y;}
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 for(let J=0;J<B;J++)for(let I=0;I<B;I++){
   const k=J*B+I,h=H[k];if(h<-98)continue;
   const x=(I+.5)*spacing-E,z=E-(J+.5)*spacing,l=I?H[k-1]:h,r=I<B-1?H[k+1]:h,d=J?H[k-B]:h,u=J<B-1?H[k+B]:h;
   const gx=((r>-98?r:h)-(l>-98?l:h))/(2*spacing),gz=((u>-98?u:h)-(d>-98?d:h))/(2*spacing),grade=Math.hypot(gx,gz);
   const lawn=.48+.26*Math.sin(x*.49+z*.28)+.16*Math.cos(z*.72-x*.17),base=mix([95,132,119],[146,163,132],Math.max(0,Math.min(1,lawn)));
   const rgb=base,shade=.96+.05*Math.max(-1,Math.min(1,.5*gx+.35*gz));
   for(let j=0;j<3;j++)im.data[k*4+j]=Math.min(255,rgb[j]*shade);im.data[k*4+3]=255;
 }
 ctx.putImageData(im,0,0);q.fillStyle='#829585';q.fillRect(0,0,S,S);q.drawImage(bg,0,0,S,S);
 q.lineCap='round';q.lineJoin='round';
 const trace=line=>{q.beginPath();line.forEach(([x,z],i)=>i?q.lineTo(X(x),Y(z)):q.moveTo(X(x),Y(z)));};
 // Low campus precincts use beautifully worked sea-green granite;
 // widen at actual exhibits and threshold pads, not overlapping sidewalks.
 for(const p of pads){q.beginPath();q.moveTo(X(p.a[0]),Y(p.a[1]));q.lineTo(X(p.b[0]+.001),Y(p.b[1]));q.lineWidth=U(p.r*2);q.strokeStyle='#bcc2af';q.stroke();}
 for(const [width,color] of [[1.51,'#71837b'],[1.36,'#a9bcb0']])for(const l of ascentPaths.filter(l=>l!==summitRoad)){trace(l);q.strokeStyle=color;q.lineWidth=U(width);q.stroke();}
 // One continuous masked stone bond through the low campus. Grout and
 // alternating worked slabs cross junctions coherently (no double paths).
 const tile=document.createElement('canvas'),mask=document.createElement('canvas');tile.width=tile.height=mask.width=mask.height=S;const tq=tile.getContext('2d'),mq=mask.getContext('2d'),W=U(.56),Hh=U(.39);
 tq.fillStyle='#7f9289';tq.fillRect(0,0,S,S);
 for(let j=-1;j<Math.ceil(S/Hh)+1;j++)for(let i=-1;i<Math.ceil(S/W)+1;i++){const x=i*W+(j%2)*W*.5,y=j*Hh,tones=['#aebeb0','#bcc7b9','#a6b9ad','#b5c1b4','#b6c5b9'];tq.fillStyle=tones[((i*3+j*7)%5+5)%5];tq.fillRect(x+.42,y+.42,W-.84,Hh-.84);tq.fillStyle='#dce0ca55';tq.fillRect(x+.5,y+.5,W-1,.65);}
 mq.strokeStyle='#fff';mq.lineCap='round';mq.lineJoin='round';
 for(const pad of pads){mq.beginPath();mq.moveTo(X(pad.a[0]),Y(pad.a[1]));mq.lineTo(X(pad.b[0]+.002),Y(pad.b[1]));mq.lineWidth=U(pad.r*2-.10);mq.stroke();}
 for(const l of ascentPaths.filter(l=>l!==summitRoad)){mq.beginPath();l.forEach(([x,z],i)=>i?mq.lineTo(X(x),Y(z)):mq.moveTo(X(x),Y(z)));mq.lineWidth=U(1.30);mq.stroke();}
 tq.globalCompositeOperation='destination-in';tq.drawImage(mask,0,0);q.drawImage(tile,0,0);
 // The main road is warm split stone with a narrow worked outer course.
 // Its uninterrupted palette leads the visitor from the lower trailhead
 // to the summit; subtle irregular flagstone joints express handcraft.
 for(const [width,color] of [[1.62,'#766f61'],[1.48,'#d5b995'],[1.30,'#dec7a8']]){trace(summitRoad);q.strokeStyle=color;q.lineWidth=U(width);q.stroke();}
 let carry=.15,serial=0;
 for(let i=1;i<summitRoad.length;i++){
   const a=summitRoad[i-1],b=summitRoad[i],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,nx=-uz,nz=ux;
   for(let t=carry;t<L;t+=.43){
     const x=a[0]+ux*t,z=a[1]+uz*t,j=serial++,wig=.05*Math.sin(j*2.2);
     q.beginPath();q.moveTo(X(x+nx*.66),Y(z+nz*.66));q.lineTo(X(x+ux*wig+nx*.12),Y(z+uz*wig+nz*.12));q.lineTo(X(x-nx*.66),Y(z-nz*.66));q.lineWidth=U(.022);q.strokeStyle='#9f917968';q.stroke();
     const k=(j%2===0?-.20:.20);q.beginPath();q.moveTo(X(x+nx*k),Y(z+nz*k));q.lineTo(X(x+nx*k+ux*.34),Y(z+nz*k+uz*.34));q.stroke();
     q.beginPath();q.moveTo(X(x+ux*.025+nx*.66),Y(z+uz*.025+nz*.66));q.lineTo(X(x+ux*.025-nx*.66),Y(z+uz*.025-nz*.66));q.strokeStyle='#f4e2c24d';q.stroke();
   }
   carry=((carry-L)%.43+.43)%.43;
 }
 // Quiet circular rest pockets: nested worn ring and four broad stone
 // wedges, not a glowing interaction button.
 for(const [x,z,rx,rz] of [[11.42,3.25,.91,.92],[2.72,2.35,.68,.84]]){
   q.beginPath();q.ellipse(X(x),Y(z),U(rx),U(rz),0,0,Math.PI*2);q.fillStyle='#b8bcaa';q.fill();q.strokeStyle='#77877d';q.lineWidth=U(.07);q.stroke();
   q.beginPath();q.ellipse(X(x),Y(z),U(rx*.78),U(rz*.78),0,0,Math.PI*2);q.strokeStyle='#e1d6bb';q.lineWidth=U(.045);q.stroke();
   for(let j=0;j<6;j++){const a=j*Math.PI/3;q.beginPath();q.moveTo(X(x+Math.cos(a)*rx*.78),Y(z+Math.sin(a)*rz*.78));q.lineTo(X(x+Math.cos(a)*rx),Y(z+Math.sin(a)*rz));q.strokeStyle='#8e9485';q.lineWidth=U(.022);q.stroke();}
 }
 const t=new T.CanvasTexture(C);t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;return t;
}
export function greyTerrain(base){
 const top=base.children.find(o=>o.isMesh&&o.userData.ground),m=makeSignalAscentGeometry();if(!top)throw Error('Ascent requires actual rendered terrain');
 top.geometry.dispose();top.geometry=m.geometry;const painted=greyRoadMap(m.geometry);
 top.material=[new T.MeshStandardMaterial({vertexColors:true,map:painted,color:'#ffffff',roughness:1}),new T.MeshBasicMaterial({vertexColors:true,color:'#ffffff'})];top.userData.facetedRockGround=true;top.name='SignalAscentTerrain';
 const skirt=new T.Mesh(m.sideGeometry,new T.MeshBasicMaterial({vertexColors:true,color:'#ffffff',side:T.DoubleSide}));skirt.name='SignalAscentRockSkirt';skirt.userData.noCollide=true;base.add(skirt);
 base.traverse(o=>{if(/^(OuterGrass|RimTufts|CliffRoots)$/.test(o.name)&&o.isInstancedMesh)o.count=0;});
}
