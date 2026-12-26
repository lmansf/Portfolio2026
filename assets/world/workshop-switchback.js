// Narrative greybox: a single real terrain surface. No new asset art or
// interaction. The visitor ascends maker village -> listening meadow ->
// Key Guild -> Owl OS ridge; original Atlas stage stays flat and unchanged.
import * as T from './vendor/three.module.min.js';
import {makeHomeTurfSupport} from './home-turf-support.js';
export const WS_RADIUS=7.3;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const WS_SHAPE=a=>1+.13*Math.cos(2*(a+.33))+.070*Math.cos(3*(a-.54))+.035*Math.sin(4*a)-.12*Math.exp(-((wrap(a-1.63)/.37)**2))+.38*Math.exp(-((wrap(a+1.57)/.44)**2));
export const WS_PERCH=[-4.46,3.60];
export const WS_CENTERS={tv:[-4.84,-2.55],desk:[.15,-8.05],key:[4.95,-2.42],mast:[4.78,3.02],cat:[2.19,1.47],shed:[-1.85,-.70]};
export const WS_SPOTS={'roku-takeover':[-3.62,-2.0],'owl-os':[.14,-6.78],'ring-unlock':[3.80,-2.70],'cat-finder':[3.8,2.25]};
export const WS_LEVEL={low:0,key:.78,desk:1.72};
export const WS_OUTLOOK=[-1.65,-7.06],WS_BENCH=[-1.67,-7.58],WS_TOWER=[-1.0,-1.95],WS_LOWER_SHELF=[3.14,-6.78];
export const WS_DOCKS={ai:[-3.354169299930291,-4.089329694435559],about:[-.939838407012068,4.8303322778992275]};
export const WS_SCENIC={ai:[4.974228083244743,-4.0799848323243415],about:[6.931985421350658,1.3487573444256944]};
const p=(a,y=0)=>[...a,y],yard=[-2.72,1.72,0],meadow=[2.95,2.77,0],key=p(WS_SPOTS['ring-unlock'],WS_LEVEL.key),loggia=p(WS_SPOTS['owl-os'],WS_LEVEL.desk);
// Two natural branching paths in the low village, one deliberately ascending
// route, and optional dock spurs. No perimeter promenade or mandatory route.
export const WS_RISE=[meadow,p(WS_SPOTS['cat-finder']),[3.50,1.34,0],[3.34,.25,.13],[3.05,-.82,.39],[2.91,-1.75,.58],key,[2.37,-2.85,.78],[1.35,-3.72,.98],[.55,-4.78,1.22],[-.25,-5.74,1.48],[-.42,-6.65,1.66],loggia];
const WS_CORE_PATHS=[
 [p(WS_PERCH),[-3.72,2.63,0],yard,[-.9,2.10,0],[1.15,2.58,0],meadow],
 [yard,[-3.78,.55,0],[-3.46,-.72,0],p(WS_SPOTS['roku-takeover'])],
 [yard,[-2.28,.88,0],[-2.13,.14,0]],
 WS_RISE,
 [p(WS_PERCH),[-2.75,3.92,0],[-1.9,4.35,0],p(WS_DOCKS.about)],
 [p(WS_SPOTS['roku-takeover']),[-2.78,-2.68,0],[-2.78,-3.52,0],p(WS_DOCKS.ai)],
 [p(WS_SPOTS['cat-finder']),[4.72,1.66,0],[5.75,1.35,0],p(WS_SCENIC.about)],
 [key,[3.78,-3.46,.78],p(WS_SCENIC.ai,.78)],
 [loggia,[-.82,-6.93,WS_LEVEL.desk],p(WS_OUTLOOK,WS_LEVEL.desk)],
];
export const WS_SHELF_PATH=[p(WS_SCENIC.ai,WS_LEVEL.key),[4.22,-4.63,.73],[3.40,-4.88,.55],[3.05,-5.84,.33],[3.60,-6.30,.16],p(WS_LOWER_SHELF,.05)];
export const WS_PATHS=[...WS_CORE_PATHS,WS_SHELF_PATH];
export const WS_PADS=[
 {a:WS_PERCH,b:WS_PERCH,r:.80,h:0},
 {a:[-2.72,1.72],b:[-.9,2.10],r:.91,h:0},
 {a:WS_CENTERS.tv,b:WS_SPOTS['roku-takeover'],r:1.22,h:0},
 {a:WS_CENTERS.shed,b:[-.22,-1.16],r:1.20,h:0},
 {a:[2.95,3.55],b:[2.95,2.35],r:1.66,h:0},
 {a:WS_CENTERS.mast,b:WS_SPOTS['cat-finder'],r:1.24,h:0},
 {a:WS_CENTERS.key,b:WS_SPOTS['ring-unlock'],r:1.02,h:WS_LEVEL.key},
 {a:WS_CENTERS.desk,b:WS_SPOTS['owl-os'],r:1.15,h:WS_LEVEL.desk},
 {a:WS_OUTLOOK,b:WS_BENCH,r:.78,h:WS_LEVEL.desk},{a:WS_LOWER_SHELF,b:WS_LOWER_SHELF,r:.66,h:0},
 ...[[WS_DOCKS.ai,0],[WS_DOCKS.about,0],[WS_SCENIC.ai,WS_LEVEL.key],[WS_SCENIC.about,0]].map(([a,h])=>({a,b:a,r:.66,h}))];
// Rigid foundation envelopes, all physical bases (including entire Atlas
// ground cat route and bench) exactly horizontal, not anchored at one point.
const foundations=[
 {p:WS_CENTERS.tv,r:1.30,h:0},{p:WS_CENTERS.shed,r:1.30,h:0},{p:WS_TOWER,r:.78,h:0},
 {p:[2.95,3.55],r:1.62,h:0},{p:[3.3,2.7],r:1.10,h:0},{p:WS_CENTERS.cat,r:.65,h:0},{p:WS_CENTERS.mast,r:1.13,h:0},
 {p:WS_CENTERS.key,r:1.20,h:WS_LEVEL.key},{p:WS_SPOTS['ring-unlock'],r:.28,h:WS_LEVEL.key},
 {p:WS_CENTERS.desk,r:1.20,h:WS_LEVEL.desk},{p:WS_SPOTS['owl-os'],r:.20,h:WS_LEVEL.desk},{p:WS_BENCH,r:.62,h:WS_LEVEL.desk},{p:WS_OUTLOOK,r:.55,h:WS_LEVEL.desk},
 ...[[WS_PERCH,0],[WS_DOCKS.ai,0],[WS_DOCKS.about,0],[WS_SCENIC.ai,WS_LEVEL.key],[WS_SCENIC.about,0]].map(([p,h])=>({p,r:.64,h}))];
const corePads=WS_PADS.filter(q=>q.a!==WS_LOWER_SHELF);
const segs=WS_CORE_PATHS.flatMap((line,i)=>line.slice(1).map((b,j)=>({a:line[j],b,r:.72,path:i})));
const proj=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],u=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return [Math.hypot(x-a[0]-dx*u,z-a[1]-dz*u),u];};
const smooth=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u);};
function fnd(x,z){return foundations.find(q=>Math.hypot(x-q.p[0],z-q.p[1])<=q.r);}
function constraints(x,z){const ps=corePads.map(q=>({d:proj(x,z,q.a,q.b)[0],r:q.r,h:q.h}));const ls=segs.map(q=>{const[d,u]=proj(x,z,q.a,q.b);return{d,r:q.r,h:q.a[2]+(q.b[2]-q.a[2])*u};});return {ps,ls};}
function baseHeight(x,z){const h0=fnd(x,z);if(h0)return h0.h;const {ps,ls}=constraints(x,z),la=ls.slice().sort((a,b)=>a.d-b.d),pa=ps.slice().sort((a,b)=>(a.d-a.r)-(b.d-b.r));
 let lw=0,lh=0,pw=0,ph=0;for(const q of la){const k=Math.exp(-Math.pow((q.d-la[0].d)/.34,2));lw+=k;lh+=q.h*k;}lh/=lw;for(const q of pa){const k=Math.exp(-Math.pow(((q.d-q.r)-(pa[0].d-pa[0].r))/.19,2));pw+=k;ph+=q.h*k;}ph/=pw;
 let w=0,h=0;for(const q of [...ps,...ls]){const d=Math.max(0,q.d-q.r),k=1/Math.pow(.18+d,3);w+=k;h+=q.h*k;}
 const pm=1-smooth(-.12,.32,pa[0].d-pa[0].r),lm=1-smooth(1.00,1.55,la[0].d);
 const north=WS_LEVEL.desk*Math.exp(-(((x-.1)/2.85)**2+((z+4.9)/2.65)**2)),middle=1.03*Math.exp(-(((x-4.15)/2.3)**2+((z+1.75)/2.65)**2));
 const off=h/w*(1-pm)+ph*pm,rockMix=smooth(1.12,2.00,la[0].d)*(1-pm);const rise=Math.max(off,north,middle),field=off*(1-rockMix)+rise*rockMix;
 return field*(1-lm)+lh*lm;
}
const outline=(x,z)=>WS_RADIUS*WS_SHAPE(Math.atan2(z,x))*.99-Math.hypot(x,z);
export function makeWorkshopSwitchbackGeometry(){
 const step=.22,R=WS_RADIUS*1.4,N=Math.ceil(2*R/step)+1,off=-(N-1)*step/2,h=new Float32Array(N*N),fixed=new Uint8Array(N*N),hard=new Uint8Array(N*N),lane=new Uint8Array(N*N);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=off+i*step,z=off+j*step,k=j*N+i;h[k]=baseHeight(x,z);const {ps,ls}=constraints(x,z);hard[k]=!!fnd(x,z);lane[k]=ls.some(q=>q.d<=1.27);fixed[k]=hard[k]||ps.some(q=>q.d<=q.r)||lane[k];}
 // Project all intended lane cells onto a bounded grade, retaining exact
 // physical foundations. This is actual shared rendered & collision surface.
 for(let pass=0;pass<300;pass++){const rev=pass%2===1;for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const k=(rev?N-1-j:j)*N+(rev?N-1-i:i);if(!lane[k])continue;for(const[n,d]of [[k+1,.163*step],[k+N,.163*step],[k+N+1,.201*step*Math.SQRT2],[k+N-1,.201*step*Math.SQRT2]]){if(!lane[n])continue;const delta=h[k]-h[n],ex=Math.abs(delta)-d;if(ex<=0||hard[k]&&hard[n])continue;const q=Math.sign(delta)*ex;if(hard[k])h[n]+=q;else if(hard[n])h[k]-=q;else{h[k]-=q*.5;h[n]+=q*.5;}}}}
 for(let pass=0;pass<8;pass++){const old=h.slice();for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const k=j*N+i;if(fixed[k])continue;h[k]=old[k]*.32+.17*(old[k-1]+old[k+1]+old[k-N]+old[k+N]);}}
 // V2: distinct walkable terrace platforms and physical escarpment shoulder.
 // Preserve exact lane/threshold cells. Off-lane terrain is authored as
 // continuous bench/shoulder sections cut into the headland, not a Gaussian
 // hill. The wide lower court remains genuinely low and open.
 const old=h.slice();
 for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const k=j*N+i;if(fixed[k])continue;const x=off+i*step,z=off+j*step;
   const d=Math.min(...segs.map(q=>proj(x,z,q.a,q.b)[0]));const padD=Math.min(...corePads.map(p=>proj(x,z,p.a,p.b)[0]-p.r));
   const neck=1-smooth(1.65,2.43,Math.abs(x+.05));
   // Ridge face looks south toward village; north crest remains full height
   // through outside rim. West side falls to lower AI dock without false bridge.
   const ridgeY=WS_LEVEL.desk*neck*smooth(5.34,6.09,-z);
   const midX=smooth(2.55,3.36,x)*(1-smooth(6.15,7.25,x));
   const midZ=smooth(.88,1.55,-z)*(1-smooth(4.45,5.15,-z));
   const terraceY=WS_LEVEL.key*midX*midZ;
   const connection=.44*(1-smooth(1.2,2.35,Math.abs(x-.25)))*smooth(2.6,3.35,-z)*(1-smooth(5.1,6.0,-z));
   const authored=Math.max(ridgeY,terraceY,connection,0);
   // Exact welded shoulder for road geometry; steeper rock is outside
   // intended 1.4u road. Keep low old ground beneath maker annex & Atlas.
   const weight=smooth(1.14,1.66,d)*smooth(0,.48,padD);
   h[k]=old[k]+(authored-old[k])*weight;
 }
 // Carve only unused terrain around the old route. Lock actual existing
 // full shoulders + rigid foundations, not the wider temporary solver ring.
 const shelfLane=new Uint8Array(N*N),shelfLock=new Uint8Array(N*N);
 for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const k=j*N+i,x=off+i*step,z=off+j*step,coreD=Math.min(...segs.map(q=>proj(x,z,q.a,q.b)[0]));shelfLock[k]=hard[k]||coreD<=.94;let best=Infinity,y=0;for(let n=1;n<WS_SHELF_PATH.length;n++){const a=WS_SHELF_PATH[n-1],b=WS_SHELF_PATH[n],[d,t]=proj(x,z,a,b);if(d<best){best=d;y=a[2]+(b[2]-a[2])*t;}}shelfLane[k]=best<=1.03;if(shelfLock[k])continue;const w=1-smooth(.85,1.32,best);h[k]+=w*(y-h[k]);}
 // Constrain joins and bends on the carved path only. Existing core grades
 // and all hard stage footprints are locked through the separate pass.
 for(let pass=0;pass<180;pass++){const rev=pass%2===1;for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const k=(rev?N-1-j:j)*N+(rev?N-1-i:i);if(!shelfLane[k])continue;for(const[n,d]of[[k+1,.165*step],[k+N,.165*step],[k+N+1,.202*step*Math.SQRT2],[k+N-1,.202*step*Math.SQRT2]]){if(!shelfLane[n])continue;const v=h[k]-h[n],ex=Math.abs(v)-d;if(ex<=0||shelfLock[k]&&shelfLock[n])continue;const q=Math.sign(v)*ex;if(shelfLock[k])h[n]+=q;else if(shelfLock[n])h[k]-=q;else {h[k]-=q*.5;h[n]+=q*.5;}}}}
 const positions=[],color=[],uv=[],idx=[],keys=new Map();
 const vertex=(x,z,y)=>[x,y+.02,z];
 function add(p){const k=p.map(a=>Math.round(a*1e5)).join(',');if(keys.has(k))return keys.get(k);const i=positions.length/3;positions.push(...p);color.push(1,1,1);uv.push(.5+p[0]/(2*R),.5+p[2]/(2*R));keys.set(k,i);return i;}
 function boundary(a,b){let lo=0,hi=1;const outside=outline(a[0],a[2])<0;for(let k=0;k<20;k++){const m=(lo+hi)/2,x=a[0]+(b[0]-a[0])*m,z=a[2]+(b[2]-a[2])*m;if((outline(x,z)<0)===outside)lo=m;else hi=m;}const t=(lo+hi)/2;return a.map((v,i)=>v+(b[i]-v)*t);}
 function clip(tri){const poly=[];for(let i=0;i<3;i++){const a=tri[i],b=tri[(i+1)%3],ai=outline(a[0],a[2])>=0,bi=outline(b[0],b[2])>=0;if(ai)poly.push(a);if(ai!==bi)poly.push(boundary(a,b));}if(poly.length>=3)for(let j=1;j<poly.length-1;j++)idx.push(add(poly[0]),add(poly[j]),add(poly[j+1]));}
 for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){const x=off+i*step,z=off+j*step,k=j*N+i,a=vertex(x,z,h[k]),b=vertex(x+step,z,h[k+1]),c=vertex(x,z+step,h[k+N]),d=vertex(x+step,z+step,h[k+N+1]);clip([a,c,b]);clip([b,c,d]);}
 const edges=new Map();for(let i=0;i<idx.length;i+=3)for(const[a,b]of [[idx[i],idx[i+1]],[idx[i+1],idx[i+2]],[idx[i+2],idx[i]]]){const k=a<b?a+','+b:b+','+a;if(edges.has(k))edges.delete(k);else edges.set(k,[a,b]);}
 // Keep the top single-valued; seal existing native underside with matching
 // edge skirt (only visible side, never a second traversable surface).
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(positions,3));geom.setAttribute('color',new T.Float32BufferAttribute(color,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(idx);geom.computeVertexNormals();
 const skirts=[],sc=[];function sideTri(a,b,c){skirts.push(...a,...b,...c);const shade=.93+.07*Math.cos(Math.atan2(a[2],a[0])-.5),col=new T.Color('#66736e').multiplyScalar(shade);for(let i=0;i<3;i++)sc.push(col.r,col.g,col.b);}
 for(const[a,b]of edges.values()){const A=positions.slice(a*3,a*3+3),B=positions.slice(b*3,b*3+3),C=[A[0],-.095,A[2]],D=[B[0],-.095,B[2]];sideTri(A,C,B);sideTri(B,C,D);}
 const side=new T.BufferGeometry();side.setAttribute('position',new T.Float32BufferAttribute(skirts,3));side.setAttribute('color',new T.Float32BufferAttribute(sc,3));side.computeVertexNormals();return {geometry:geom,sideGeometry:side,samples:positions.length/3,triangles:idx.length/3,rimTriangles:skirts.length/9,R};
}
function terrainMap(mesh){const S=768,R=mesh.R,C=document.createElement('canvas');C.width=C.height=S;const q=C.getContext('2d'),X=x=>S*(x+R)/(2*R),Y=z=>S*(R-z)/(2*R),U=r=>S*r/(2*R);q.fillStyle='#819276';q.fillRect(0,0,S,S);
 const B=256,raw=document.createElement('canvas');raw.width=raw.height=B;const ctx=raw.getContext('2d'),im=ctx.createImageData(B,B),support=makeHomeTurfSupport(mesh.geometry),H=new Float32Array(B*B),step=2*R/B;H.fill(-99);
 for(let j=0;j<B;j++)for(let i=0;i<B;i++){const xx=(i+.5)*step-R,zz=R-(j+.5)*step,yy=support.surface(xx,zz);if(yy!=null)H[j*B+i]=yy;}
 for(let j=0;j<B;j++)for(let i=0;i<B;i++){const k=j*B+i,h=H[k];if(h<-98)continue;const l=i?H[k-1]:h,r=i<B-1?H[k+1]:h,d=j?H[k-B]:h,u=j<B-1?H[k+B]:h;const gx=((r>-98?r:h)-(l>-98?l:h))/(2*step),gz=((u>-98?u:h)-(d>-98?d:h))/(2*step),grade=Math.hypot(gx,gz);const rock=smooth(.38,.77,grade)*smooth(.14,.43,h);const chapter=smooth(.38,1.1,h);const turf=[122-18*chapter,140-10*chapter,113+6*chapter],slate=[121,130,128];const light=.96+.14*Math.max(-1,Math.min(1,-.38*gx+.31*gz));for(let c=0;c<3;c++)im.data[k*4+c]=Math.round(light*(turf[c]*(1-rock)+slate[c]*rock));im.data[k*4+3]=255;}
 ctx.putImageData(im,0,0);q.drawImage(raw,0,0,S,S);
 // Distinct chapter floors as subtle color changes solely for layout readability.

 const trace=line=>{q.beginPath();line.forEach(([x,z],i)=>i?q.lineTo(X(x),Y(z)):q.moveTo(X(x),Y(z)));};q.lineCap='round';q.lineJoin='round';
 for(const p of WS_PADS){q.beginPath();q.moveTo(X(p.a[0]),Y(p.a[1]));q.lineTo(X(p.b[0]+.001),Y(p.b[1]));q.lineWidth=U(p.r*2);q.strokeStyle=p.h>1.2?'#a7b3a6':p.h>.2?'#b3a58b':'#c3b894';q.stroke();}
 for(const [w,c]of [[1.54,'#7d7864'],[1.35,'#d3bd91']])for(const line of WS_PATHS){trace(line);q.lineWidth=U(w);q.strokeStyle=c;q.stroke();}
 // Single surface paint, no flat mesh strips, real ramps remain visible.
 const tx=new T.CanvasTexture(C);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=2;return tx;
}
export function workshopSwitchbackTerrain(base){const top=base.children.find(o=>o.isMesh&&o.userData.ground),m=makeWorkshopSwitchbackGeometry();if(!top)throw Error('Workshop shared terrain missing');top.geometry.dispose();top.geometry=m.geometry;top.material=new T.MeshStandardMaterial({map:terrainMap(m),color:'#ffffff',vertexColors:true,roughness:1});top.name='WorkshopSwitchbackTerrain';const side=new T.Mesh(m.sideGeometry,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));side.name='WorkshopSwitchbackRim';side.userData.noCollide=true;base.add(side);base.traverse(o=>{if(/^(OuterGrass|RimTufts|CliffRoots)$/.test(o.name)&&o.isInstancedMesh)o.count=0;});}
