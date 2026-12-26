// Both actual branch surfaces and one shared station lane, with real widened
// flat turnout aprons rather than overlapping same-height road strips.
import * as T from './vendor/three.module.min.js';
import {wingRouteData as DATA} from './home-wing-route-data.js';
import {wingPath} from './home-wing-switch.js';
import {canopySupport,archShell,indexFaces} from './home-canopy-exchange.js';
const W=.78,APRON=3,COMMON_CUT=.35;const col=new T.Color();
function frame(p,d){const q=p.sample(d),a=p.sample(Math.max(0,d-.03)),b=p.sample(Math.min(p.length,d+.03)),dx=b[0]-a[0],dz=b[2]-a[2],n=Math.hypot(dx,dz);return{q,tx:dx/n,tz:dz/n,nx:-dz/n,nz:dx/n};}
const cross=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
function hull(pts){pts=pts.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const lo=[],hi=[];for(const p of pts){while(lo.length>1&&cross(lo.at(-2),lo.at(-1),p)<=1e-9)lo.pop();lo.push(p);}for(const p of pts.slice().reverse()){while(hi.length>1&&cross(hi.at(-2),hi.at(-1),p)<=1e-9)hi.pop();hi.push(p);}return lo.slice(0,-1).concat(hi.slice(0,-1));}
export function buildWingRoads(){const common=wingPath(DATA.shared),A=wingPath(DATA.canopy),B=wingPath(DATA.estuary),V=[],I=[],C=[];function put(x,y,z,c){const i=V.length/3;V.push(x,y,z);col.set(c);C.push(col.r,col.g,col.b);return i;}
 function lane(p,lo,hi){const N=Math.ceil((hi-lo)/.15),Wids=[-W,-.37,.37,W],pal=['#879675','#b2a17a','#b2a17a','#879675'];let prev;for(let i=0;i<=N;i++){const d=lo+(hi-lo)*i/N,{q,nx,nz}=frame(p,d),row=Wids.map((w,j)=>put(q[0]+nx*w,q[1],q[2]+nz*w,pal[j]));if(prev)for(let j=0;j<3;j++)I.push(prev[j],row[j],prev[j+1],row[j],row[j+1],prev[j+1]);prev=row;}}
 function apron(spans){const P=[];for(const [path,lo,hi]of spans)for(let k=0;k<=40;k++){const d=lo+(hi-lo)*k/40,{q,nx,nz}=frame(path,d);for(const w of [-W,W])P.push([q[0]+nx*w,q[2]+nz*w]);}const H=hull(P),center=H.reduce((s,p)=>[s[0]+p[0]/H.length,s[1]+p[1]/H.length],[0,0]),c=put(center[0],1.27,center[1],'#b7a07c'),ix=H.map(p=>put(p[0],1.27,p[1],'#a99c78'));for(let k=0;k<ix.length;k++)I.push(c,ix[(k+1)%ix.length],ix[k]);}
 lane(common,COMMON_CUT,common.length-COMMON_CUT);lane(A,APRON,A.length-APRON);lane(B,APRON,B.length-APRON);
 apron([[common,common.length-COMMON_CUT,common.length],[A,0,APRON],[B,0,APRON]]);apron([[common,0,COMMON_CUT],[A,A.length-APRON,A.length],[B,B.length-APRON,B.length]]);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(V,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();const road=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.93,side:T.DoubleSide}));road.name='LivingWingBothRoads';road.userData.walkableRoad=true;
 let crossS=0,best=Infinity;for(let i=0;i<A.points.length;i++){const q=A.points[i];if(q[1]<2.25)continue;const d=Math.hypot(q[0],q[2]-13);if(d<best){best=d;crossS=A.S[i];}}const ag=archShell({crossingS:crossS,length:A.length,sample:d=>new T.Vector3(...A.sample(d))}),arch=new T.Mesh(ag,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}));arch.name='LivingWingStoneArch';arch.userData.terrainCameraSolid=true;const group=new T.Group();group.add(road,arch);return{group,road,arch,support:canopySupport(g),roof:indexFaces(ag),routes:{common,A,B},frame};}
