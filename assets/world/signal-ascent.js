// LOCAL GREYBOX ONLY: single-valued terrain surface, annotated chapter heights.
// Existing exhibits and dock XZ are unchanged; no new interactions or art release.
import * as T from './vendor/three.module.min.js';
import {radius,shape,perch,stations,spots,docks,scenicDocks,QUACK_CENTER,QUACK_APPROACH,QUACK_INFO,YARD_CENTER} from './ai-terrace-layout.js';
export const chapterHeights={quack:.08,robot:.55,factory:.85,library:1.4,lighthouse:2.0};
const p=(a,h)=>[a[0],a[1],h];
const arrival=p(perch,0),south=[-.1,3.58,0],westSouth=[-3.25,3.20,.04],westQuack=[-3.25,1.59,.08],westRobot=[-3.25,-1.45,.55],westNorth=[-3.25,-3.20,.85],eastNorth=[3.32,-3.20,1.4],summitApproach=[3.03,1.58,2.0],eastSouth=[3.02,3.58,1.70],eastDock=p(docks.workshop,1.15);
export const ascentPaths=[
 [arrival,south,westSouth,westQuack,[-3.25,0,.30],westRobot,westNorth,[-.1,-3.40,1.12],eastNorth,
 [3.55,-1.55,1.62],[3.98,-.45,1.80],[3.30,.55,1.96],summitApproach,[2.97,2.45,1.94],eastSouth,[3.12,4.30,1.54],[4.55,4.90,1.25],eastDock],
 [south,[-.1,2.4,0],[-.1,1.15,0]], // optional low Signal Loom court
 [westNorth,p(spots['software-factory'],.85)],
 [westRobot,[YARD_CENTER[0]+1.19,YARD_CENTER[1],.55]],
 [westQuack,p(QUACK_APPROACH,.08),p(QUACK_INFO,.08)],
 [eastNorth,p(spots['learning-labs'],1.4)],
 [summitApproach,p(spots.lighthouse,2.0)],
 [westSouth,[-4.90,3.62,.04],p(docks.oak,.04)],
 [westNorth,[-3.00,-5.52,.85],p(scenicDocks.oak,.95)],
 [eastNorth,[5.38,-3.19,1.4],p(scenicDocks.workshop,1.4)]
];
export const paths=()=>ascentPaths.map(line=>line.map(([x,z])=>[x,z]));
// Continuous level courts around actual props and thresholds, not hovering
// platforms. A ring remains on the same plane as its approach.
const pads=[
 {a:perch,b:perch,r:.80,h:0},
 {a:[0,0],b:[0,0],r:2.15,h:0},
 {a:QUACK_CENTER,b:QUACK_APPROACH,r:1.16,h:.08},
 {a:QUACK_APPROACH,b:QUACK_INFO,r:.82,h:.08},
 {a:YARD_CENTER,b:[YARD_CENTER[0]+1.19,YARD_CENTER[1]],r:.90,h:.55},
 ...stations.filter(s=>s.id!=='quack-query').map(s=>({a:s.pos,b:s.ring,r:s.id==='lighthouse'?1.62:1.45,h:s.id==='software-factory'?.85:s.id==='learning-labs'?1.4:2.0})),
 ...[[docks.oak,.04],[docks.workshop,1.15],[scenicDocks.oak,.95],[scenicDocks.workshop,1.4]].map(([a,h])=>({a,b:a,r:.65,h}))
];
// Foundation envelopes are measured from the existing solid geometry. Lock
// their supporting surface flat, including the landing and central loom.
const foundations=[{p:perch,r:.82,h:0},{p:[0,0],r:2.06,h:0},
 {p:QUACK_CENTER,r:1.32,h:.08},{p:YARD_CENTER,r:1.13,h:.55},
 {p:stations.find(s=>s.id==='software-factory').pos,r:1.54,h:.85},
 {p:stations.find(s=>s.id==='learning-labs').pos,r:1.72,h:1.4},
 {p:stations.find(s=>s.id==='lighthouse').pos,r:1.66,h:2.0}];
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
 const padMix=1-smooth(-.08,.40,pa[0].d-pa[0].r),laneMix=1-smooth(1.05,1.48,la[0].d);
 const off=h/w*(1-padMix)+ph*padMix;
 return off*(1-laneMix)+lh*laneMix;
}
const outline=(x,z)=>radius*shape(Math.atan2(z,x))*.99-Math.hypot(x,z);
// The same triangles are used for rendering and mesh-derived support.
export function makeSignalAscentGeometry(){
 const step=.23,R=radius*1.25,N=Math.ceil(2*R/step)+1,off=-(N-1)*step/2;
 const h=new Float32Array(N*N),fixed=new Uint8Array(N*N),laneCells=new Uint8Array(N*N),hardCells=new Uint8Array(N*N);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=off+i*step,z=off+j*step,k=j*N+i;h[k]=baseHeight(x,z);const {ps,ls}=constraints(x,z);hardCells[k]=!!foundation(x,z);laneCells[k]=ls.some(q=>q.d<=1.04);fixed[k]=hardCells[k]||ps.some(q=>q.d<=q.r)||laneCells[k];}
 // Limit local grade along the broad intended footway. This projection
 // only adjusts adjacent lane vertices, leaving steeper side banks visible.
 // Each adjacent pair obeys a bounded height difference, reducing conflicts
 // at branch joins without flattening the overall two-unit ascent.
 for(let pass=0;pass<64;pass++){
  const rev=pass%2===1;for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){
   const k=(rev?N-1-j:j)*N+(rev?N-1-i:i);if(!laneCells[k])continue;
   for(const [n,d]of [[k+1,.18*step],[k+N,.18*step],[k+N+1,.24*step*Math.SQRT2],[k+N-1,.24*step*Math.SQRT2]]){
    if(!laneCells[n])continue;const delta=h[k]-h[n],ex=Math.abs(delta)-d;if(ex>0){if(hardCells[k]&&hardCells[n])continue;const q=Math.sign(delta)*ex;if(hardCells[k])h[n]+=q;else if(hardCells[n])h[k]-=q;else{h[k]-=q*.5;h[n]+=q*.5;}}
   }
  }
 }
 // Smooth free bank vertices only; never flatten the designed walking grade.
 for(let k=0;k<10;k++){const old=h.slice();for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const q=j*N+i;if(fixed[q])continue;h[q]=old[q]*.30+.175*(old[q-1]+old[q+1]+old[q-N]+old[q+N]);}}
 function vertex(x,z,y){return [x,y+.020,z];}
 const positions=[],colors=[],uv=[],idx=[],keys=new Map();
 function add(p){const k=p.map(v=>Math.round(v*1e5)).join(',');if(keys.has(k))return keys.get(k);const i=positions.length/3;positions.push(...p);const near=Math.min(...segs.map(q=>projection(p[0],p[2],q.a,q.b)[0]));const onPad=pads.some(q=>projection(p[0],p[2],q.a,q.b)[0]<q.r*.92);
 const c=near<=.70||onPad?.69:.43+Math.min(.15,p[1]*.045);colors.push(c,c,c);uv.push(.5+p[0]/(radius*2.4),.5+p[2]/(radius*2.4));keys.set(k,i);return i;}
 function boundary(a,b){let lo=0,hi=1;const outside=outline(a[0],a[2])<0;for(let k=0;k<20;k++){const m=(lo+hi)/2,x=a[0]+(b[0]-a[0])*m,z=a[2]+(b[2]-a[2])*m;if((outline(x,z)<0)===outside)lo=m;else hi=m;}let t=(lo+hi)/2;return a.map((v,i)=>v+(b[i]-v)*t);}
 function clip(tri){let poly=[];for(let i=0;i<3;i++){const a=tri[i],b=tri[(i+1)%3],ai=outline(a[0],a[2])>=0,bi=outline(b[0],b[2])>=0;if(ai)poly.push(a);if(ai!==bi)poly.push(boundary(a,b));}if(poly.length>=3)for(let j=1;j<poly.length-1;j++)idx.push(add(poly[0]),add(poly[j]),add(poly[j+1]));}
 for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){const x=off+i*step,z=off+j*step,k=j*N+i,a=vertex(x,z,h[k]),b=vertex(x+step,z,h[k+1]),c=vertex(x,z+step,h[k+N]),d=vertex(x+step,z+step,h[k+N+1]);clip([a,c,b]);clip([b,c,d]);}
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(positions,3));geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(idx);geom.computeVertexNormals();
 // Close the raised contour to the existing floating island's rock rim. Use
 // boundary edges of the actual mesh, never a guessed second surface.
 const edges=new Map();for(let i=0;i<idx.length;i+=3)for(const[a,b]of [[idx[i],idx[i+1]],[idx[i+1],idx[i+2]],[idx[i+2],idx[i]]]){const k=a<b?a+','+b:b+','+a;if(edges.has(k))edges.delete(k);else edges.set(k,[a,b]);}
 const skirt=[];for(const[a,b]of edges.values()){const A=positions.slice(a*3,a*3+3),B=positions.slice(b*3,b*3+3),C=[A[0],-.095,A[2]],D=[B[0],-.095,B[2]];skirt.push(...A,...C,...B,...B,...C,...D);}
 const side=new T.BufferGeometry();side.setAttribute('position',new T.Float32BufferAttribute(skirt,3));side.computeVertexNormals();
 return {geometry:geom,sideGeometry:side,samples:positions.length/3,triangles:idx.length/3};
}
export function greyTerrain(base){
 const top=base.children.find(o=>o.isMesh&&o.userData.ground),m=makeSignalAscentGeometry();if(!top)throw Error('Ascent requires actual rendered terrain');
 top.geometry.dispose();top.geometry=m.geometry;top.material=new T.MeshStandardMaterial({vertexColors:true,color:'#ffffff',roughness:1});top.name='SignalAscentTerrain';
 const skirt=new T.Mesh(m.sideGeometry,new T.MeshStandardMaterial({color:'#4c4c53',roughness:1,side:T.DoubleSide}));skirt.name='SignalAscentRockSkirt';skirt.userData.noCollide=true;base.add(skirt);
 base.traverse(o=>{if(/^(OuterGrass|RimTufts|CliffRoots)$/.test(o.name)&&o.isInstancedMesh)o.count=0;});
}
