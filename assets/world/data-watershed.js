// Review-only level-design geometry. All heights below are terrain-local
// offsets above the nominal .02 surface; no stacked decks or invisible floor.
import * as T from './vendor/three.module.min.js';
import { makeHomeTurfSupport } from './home-turf-support.js';
export const levels={berth:0,field:0,verification:1.00,analysis:1.00,stadium:2.48,forecast:2.48};
const p=(x,z,h)=>[x,z,h];
const arrival=p(.2,7.25,0),gate=p(.2,5.18,0),court=p(.2,3.20,.38),fraud=p(.35,-.25,1.0),west=p(-3.30,1.80,1.0),fork=p(-5.30,.10,1.0),signal=p(3.45,.58,1.54),rfm=p(-5.15,1.80,1.0),now=p(-6.45,-.65,1.0),source=p(-2.30,6.20,0),field=p(2.8,5.6,0),fore=p(6.05,1.8,2.48),usl=p(4.5,-4.2,2.48),park=p(5.97,-.53,2.48);
// A single broad visitor journey seen through the arrival gate: from the
// low collecting court, up to the actual city processing podium, then across
// an inclined cut through the high eastern retaining escarpment. Side
// exhibits are quick branches, not another circular promenade.
export const mainRoad=[arrival,gate,p(.2,4.15,.06),court,p(.30,2.00,.73),p(.35,1.15,.94),fraud,p(1.60,.02,1.12),p(2.55,.50,1.32),signal,p(4.55,.97,1.86),p(5.15,1.54,2.16),fore];
export const roads=[
 {kind:'main',line:mainRoad},
 {kind:'source',line:[p(.2,6.45,0),p(-1.38,6.25,0),source]},
 {kind:'source',line:[p(.2,6.45,0),p(1.55,6.85,0),field]},
 {kind:'analysis',line:[p(.35,1.15,.94),p(-1.10,1.24,1.0),west,rfm]},
 {kind:'analysis',line:[west,p(-4.9,.80,1.0),fork,now]},
 {kind:'dock',line:[now,p(-5.80,-1.70,1.0),p(-5.85,-4.40,1.0),p(-4.95,-5.88,1.0),p(-4.679562862474429,-6.88398503735908,1.0)]},
 {kind:'dock',line:[rfm,p(-5.0,3.0,1.0),p(-6.50,4.10,1.0),p(-7.65,5.10,1.0),p(-8.077299870210588,5.490748788176859,1.0)]},
 {kind:'dock',line:[source,p(-3.10,7.30,0),p(-4.954526971452658,6.9727262164057455,0)]},
 {kind:'outlook',line:[fore,p(5.52,.86,2.48),p(5.57,.16,2.48),park]},
 {kind:'outlook',line:[park,p(5.28,-1.48,2.48),p(4.80,-2.62,2.48),usl]},
 {kind:'dock',line:[fore,p(5.72,3.38,2.48),p(6.50,4.25,2.48),p(8.419572218464577,4.148179483243524,2.48)]}
];
export const chapterPaths=()=>roads.map(q=>q.line.map(([x,z])=>[x,z]));
const centers={attendance:[7.62,2.02,2.48],rfm:[-6.75,2.1,1.0],usl:[5.70,-5.20,2.48],nowcast:[-7.96,-.93,1.0],'roll-call':[4.20,5.45,0],'owl-park-pipeline':[-3.70,5.65,0]};
export const heights=Object.fromEntries(Object.entries(centers).map(([k,v])=>[k,v[2]]));
const ringFor={attendance:fore,rfm,usl,nowcast:now,'roll-call':field,'owl-park-pipeline':source};
const pad=(a,b,r,h)=>({a,b,r,h});
const pads=[pad(arrival,arrival,1.33,0),pad([-.9,5.18],[1.5,5.18],.52,0),pad([.5,-1.35],fraud,1.15,1.0),
 ...Object.entries(centers).map(([k,v])=>pad(v,ringFor[k],k==='attendance'?1.26:1.08,v[2])),pad([7.35,-.70],park,1.26,2.48),
 ...roads.filter(r=>r.kind==='dock').map(r=>{const a=r.line.at(-1);return pad(a,a,.65,a[2]);})];
const segments=roads.flatMap((q,i)=>q.line.slice(1).map((b,j)=>({a:q.line[j],b,i,r:q.kind==='main'?.90:.70})));
const clip01=x=>Math.max(0,Math.min(1,x));const smooth=(a,b,x)=>{const t=clip01((x-a)/(b-a));return t*t*(3-2*t);};
function project(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],t=clip01(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1));return[Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t),t];}
// All existing city roots remain the low downtown foundation, including the
// physical HQ and its Blackbird scorer. Model footprints are flat exactly.
function foundationSet(city){return [...Object.values(city).map(q=>({p:q.to,r:Math.hypot(...q.half)+(q.to[0]===-4.30?.19:.10),h:1.0})),{p:[.5,-.73],r:.70,h:1.0},{p:fraud,r:.55,h:1.0},{p:arrival,r:1.16,h:0},{p:[-1.17,5.18],r:.30,h:0},{p:[1.53,5.18],r:.30,h:0},
 ...Object.entries(centers).map(([k,v])=>({p:v,r:k==='attendance'?1.15:1.07,h:v[2]})),{p:[7.35,-.70],r:1.05,h:2.48},...Object.entries(ringFor).map(([k,p])=>({p,r:.46,h:centers[k][2]})),{p:park,r:.47,h:2.48}, ...pads.filter(q=>q.a===q.b&&q.r===.65).map(q=>({p:q.a,r:.56,h:q.h}))];}
function nearestConstraints(x,z,foundations){
 const fixed=foundations.find(q=>Math.hypot(x-q.p[0],z-q.p[1])<=q.r);
 const ll=segments.map(q=>{const [d,t]=project(x,z,q.a,q.b);return {d,h:q.a[2]+(q.b[2]-q.a[2])*t,r:q.r};});
 const pp=pads.map(q=>({d:project(x,z,q.a,q.b)[0],h:q.h,r:q.r}));return{fixed,ll,pp};
}
// A civic headland is made of deliberately flat plateaus with narrow, steep
// retaining faces, interrupted only by the carved graded lanes. Unlike V1,
// level differences are not color tricks or gently inflated terrain.
const MID=[[-10,-2],[-8,-7],[-1,-10],[3.9,-8],[4.0,-3],[3.8,1.7],[1.4,3.6],[-3,3.7],[-5.5,3.6],[-6.05,5.8],[-8.5,6.1],[-10,1.0]];
const UPPER=[[4.4,-7.4],[7.3,-6.6],[10.2,-3.2],[10.3,2.6],[8.9,5.2],[5.10,3.8],[4.60,1.10],[4.20,-3.80]];
function signedPolygon(x,z,poly){let inside=false,d=Infinity;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])inside=!inside;d=Math.min(d,project(x,z,a,b)[0]);}return inside?d:-d;}
export function plateauHeight(x,z){const m=smooth(-.35,.35,signedPolygon(x,z,MID)),u=smooth(-.28,.28,signedPolygon(x,z,UPPER));return Math.max(m,2.48*u);}
function initial(x,z,C){if(C.fixed)return C.fixed.h;const ls=C.ll.sort((a,b)=>a.d-b.d),ps=C.pp.sort((a,b)=>(a.d-a.r)-(b.d-b.r));
 const lane=ls[0],pl=ps[0],lm=1-smooth(lane.r+.30,lane.r+.73,lane.d),pm=1-smooth(-.10,.37,pl.d-pl.r);let lw=0,lh=0;
 for(const q of ls){const w=Math.exp(-(((q.d-lane.d)/.29)**2));lw+=w;lh+=w*q.h;}
 const free=plateauHeight(x,z)*(1-pm)+pl.h*pm;return free*(1-lm)+(lh/lw)*lm;
}
export function makeWatershedGeometry({radius,shape,city}){
 const step=.24,extent=radius*1.25,N=Math.ceil(extent*2/step)+1,off=-(N-1)*step/2;
 const h=new Float32Array(N*N),fixed=new Uint8Array(N*N),lane=new Uint8Array(N*N),F=foundationSet(city);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=off+i*step,z=off+j*step,k=j*N+i,C=nearestConstraints(x,z,F);h[k]=initial(x,z,C);fixed[k]=!!C.fixed;lane[k]=C.ll.some(q=>q.d<q.r+.35)||C.pp.some(q=>q.d<q.r*.92);}
 // Lock foundations; smooth grades across the whole actual 1.4-wide ribbon
 // including bends and cap vertical differences per pair, not just centreline.
 for(let pass=0;pass<140;pass++)for(let J=1;J<N-1;J++)for(let I=1;I<N-1;I++){
  const i=pass%2?N-1-I:I,j=pass%2?N-1-J:J,k=j*N+i;if(!lane[k])continue;
  for(const [n,d]of [[k+1,.22*step],[k+N,.22*step],[k+N+1,.26*step*Math.SQRT2],[k+N-1,.26*step*Math.SQRT2]]){if(!lane[n])continue;const delta=h[k]-h[n],ex=Math.abs(delta)-d;if(ex<=0||fixed[k]&&fixed[n])continue;const q=Math.sign(delta)*ex;if(fixed[k])h[n]+=q;else if(fixed[n])h[k]-=q;else{h[k]-=q*.5;h[n]+=q*.5;}}
 }
 for(let pass=0;pass<4;pass++){const old=h.slice();for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const k=j*N+i;if(!lane[k]&&!fixed[k])h[k]=old[k]*.40+.15*(old[k-1]+old[k+1]+old[k-N]+old[k+N]);}}
 const outline=(x,z)=>radius*shape(Math.atan2(z,x))*.985-Math.hypot(x,z),positions=[],colors=[],uv=[],idx=[],keys=new Map();
 const add=p=>{const k=p.map(x=>Math.round(x*1e5)).join(',');if(keys.has(k))return keys.get(k);const i=positions.length/3;positions.push(...p);colors.push(1,1,1);uv.push(.5+p[0]/(extent*2),.5+p[2]/(extent*2));keys.set(k,i);return i;};
 function edge(a,b){let lo=0,hi=1,inside=outline(a[0],a[2])>=0;for(let k=0;k<18;k++){const t=(lo+hi)*.5,x=a[0]+(b[0]-a[0])*t,z=a[2]+(b[2]-a[2])*t;if((outline(x,z)>=0)===inside)lo=t;else hi=t;}const t=(lo+hi)*.5;return a.map((v,i)=>v+(b[i]-v)*t);}
 function clip(tri){const poly=[];for(let k=0;k<3;k++){const a=tri[k],b=tri[(k+1)%3],ai=outline(a[0],a[2])>=0,bi=outline(b[0],b[2])>=0;if(ai)poly.push(a);if(ai!==bi)poly.push(edge(a,b));}for(let k=1;k+1<poly.length;k++)idx.push(add(poly[0]),add(poly[k]),add(poly[k+1]));}
 function v(i,j){return [off+i*step,h[j*N+i]+.02,off+j*step];}
 for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){const a=v(i,j),b=v(i+1,j),c=v(i,j+1),d=v(i+1,j+1);clip([a,c,b]);clip([b,c,d]);}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere();
 // A contiguous greybox skirt connects each actual top rim edge to the
 // original underside. The slope is terrain, not a ghostable freestanding box.
 const edges=new Map();for(let j=0;j<idx.length;j+=3)for(const [a,b]of [[idx[j],idx[j+1]],[idx[j+1],idx[j+2]],[idx[j+2],idx[j]]]){const k=a<b?a+','+b:b+','+a;if(edges.has(k))edges.delete(k);else edges.set(k,[a,b]);}
 const skirt=[];for(const [a,b]of edges.values()){const A=positions.slice(a*3,a*3+3),B=positions.slice(b*3,b*3+3),C=[A[0]*(.996/.985),-.045,A[2]*(.996/.985)],D=[B[0]*(.996/.985),-.045,B[2]*(.996/.985)];skirt.push(...A,...C,...B,...B,...C,...D);}
 const side=new T.BufferGeometry();side.setAttribute('position',new T.Float32BufferAttribute(skirt,3));side.computeVertexNormals();return{geometry:geo,side,extent,triangles:idx.length/3,skirtTriangles:skirt.length/9,foundations:F};
}
export function watershedTerrain(base,config){const built=makeWatershedGeometry(config),top=base.children.find(o=>o.isMesh&&o.userData.ground);if(!top)return;top.geometry.dispose();top.geometry=built.geometry;top.name='DataWatershedTerrain';
 const C=document.createElement('canvas'),S=1024,E=built.extent;C.width=C.height=S;const q=C.getContext('2d'),X=x=>S*(x+E)/(2*E),Y=z=>S*(E-z)/(2*E),U=x=>x*S/(2*E),support=makeHomeTurfSupport(built.geometry,{maxSlope:.65});q.fillStyle='#738278';q.fillRect(0,0,S,S);
 // Flat colour zones reveal the three tiers at phone scale; no production textures.
 const R=400,img=q.createImageData(R,R),H=new Float32Array(R*R),step=2*E/R;H.fill(-99);for(let j=0;j<R;j++)for(let i=0;i<R;i++){const x=(i+.5)*step-E,z=E-(j+.5)*step,y=support.surface(x,z);if(y!=null)H[j*R+i]=y;}for(let j=0;j<R;j++)for(let i=0;i<R;i++){const k=j*R+i,y=H[k],l=i?H[k-1]:y,r=i<R-1?H[k+1]:y,b=j?H[k-R]:y,t=j<R-1?H[k+R]:y,grade=Math.hypot(((r>-98?r:y)-(l>-98?l:y))/(2*step),((t>-98?t:y)-(b>-98?b:y))/(2*step));const rgb=grade>.63?[84,101,102]:y<.55?[107,132,129]:y<1.70?[149,151,138]:[179,163,128];for(let c=0;c<3;c++)img.data[k*4+c]=rgb[c];img.data[k*4+3]=255;}
 const small=document.createElement('canvas');small.width=small.height=R;small.getContext('2d').putImageData(img,0,0);q.drawImage(small,0,0,S,S);q.lineCap='round';q.lineJoin='round';
 const pathsCanvas=document.createElement('canvas');pathsCanvas.width=pathsCanvas.height=S;const pq=pathsCanvas.getContext('2d');pq.lineCap='round';pq.lineJoin='round';const line=(a,b)=>{pq.beginPath();a.forEach(([x,z],i)=>i?pq.lineTo(X(x),Y(z)):pq.moveTo(X(x),Y(z)));pq.lineWidth=U(b.w);pq.strokeStyle=b.c;pq.stroke();};
 for(const a of pads)line([a.a,[a.b[0]+.001,a.b[1]]],{w:a.r*2,c:a.h>.9?'#d0c4a3':a.h>.2?'#b4b8a9':'#9aada9'});
 const roadWidth=r=>r.kind==='main'?1.80:r.kind==='source'?1.06:r.kind==='analysis'?1.30:r.kind==='dock'?1.30:1.38;for(const r of roads)line(r.line,{w:roadWidth(r)+.10,c:'#647571'});for(const r of roads)line(r.line,{w:roadWidth(r),c:r.kind==='main'?'#dfc89f':r.kind==='source'?'#9db2ae':r.kind==='outlook'?'#d1c2a1':r.kind==='analysis'?'#b9bfad':'#a9bcb7'});
 // One unbroken blue signal trace is the story device; it follows the true
 // floor rather than a hovering mesh. Secondary connections are plain.
 line(mainRoad,{w:.065,c:'#9b875f'});
 // Clip painted ribbon against real visible foundations, never paint lanes
 // through the HQ or a station. Only the local spur necks taper; the
 // central primary promenade remains 1.4u full width.
 pq.globalCompositeOperation='destination-out';const solids=[...Object.values(config.city).map(v=>[...v.to,v.r]),...Object.values(centers).map(p=>[p[0],p[1],1.0]),[7.35,-.70,.94],[-1.17,5.18,.25],[1.53,5.18,.25]];for(const [x,z,r] of solids){pq.beginPath();pq.arc(X(x),Y(z),U(r+.045),0,Math.PI*2);pq.fill();}q.drawImage(pathsCanvas,0,0);
 const tex=new T.CanvasTexture(C);tex.colorSpace=T.SRGBColorSpace;top.material=new T.MeshStandardMaterial({map:tex,roughness:1,metalness:0});
 const skirt=new T.Mesh(built.side,new T.MeshBasicMaterial({color:'#637879',side:T.DoubleSide}));skirt.name='DataWatershedSkirt';skirt.userData.noCollide=true;base.add(skirt);base.traverse(o=>{if(/^(OuterGrass|RimTufts|CliffRoots)$/.test(o.name)&&o.isInstancedMesh)o.count=0;});
}
