// Living Wing: persistent terrain and geographic site datum. Engineering
// graybox only; sector vegetation and animal assets intentionally separate.
import * as T from './vendor/three.module.min.js';
import {wingFit} from './home-wing-terrain-fit-data.js';
import {wingOutline,wingSites} from './home-wing-outline-data.js';
import {wingRouteData} from './home-wing-route-data.js';
import {makeHomeTurfSupport} from './home-turf-support.js';
const TAU=2*Math.PI,BASE=.02,N=192;const clamp=a=>Math.max(0,Math.min(1,a));const sm=a=>{const t=clamp(a);return t*t*(3-2*t);};
export function wingRadius(a){const t=((a+Math.PI)%TAU+TAU)%TAU/TAU*wingOutline.length,i=Math.floor(t),f=t-i;return wingOutline[i%wingOutline.length]*(1-f)+wingOutline[(i+1)%wingOutline.length]*f;}
export const livingWingShape=a=>wingRadius(a)/14.6;
const routeBins=new Map(),CELL=2;
for(const [name,p]of Object.entries(wingRouteData)){for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],seg={a,b,name};for(let x=Math.floor((Math.min(a[0],b[0])-5)/CELL);x<=Math.floor((Math.max(a[0],b[0])+5)/CELL);x++)for(let z=Math.floor((Math.min(a[2],b[2])-5)/CELL);z<=Math.floor((Math.max(a[2],b[2])+5)/CELL);z++){const k=x+','+z;let bin=routeBins.get(k);if(!bin)routeBins.set(k,bin=[]);bin.push(seg);}}}
function routeHeight(x,z){let best=Infinity,h=BASE,lowNear=Infinity,lowY=BASE;for(const {a,b}of routeBins.get(Math.floor(x/CELL)+','+Math.floor(z/CELL))||[]){const dx=b[0]-a[0],dz=b[2]-a[2],u=clamp(((x-a[0])*dx+(z-a[2])*dz)/(dx*dx+dz*dz||1)),d=Math.hypot(x-a[0]-u*dx,z-a[2]-u*dz),y=a[1]+u*(b[1]-a[1]);if(d<best){best=d;h=y;}if(y<.45&&d<lowNear){lowNear=d;lowY=y;}}
 // Ground under the stone arch belongs to the lower branch. Beyond its
 // structural span the spine slopes continuously into the raised road.
 const crossing=Math.hypot(x,z-13)<4.0;if(crossing&&lowNear<1.9&&h>1.8){const blend=sm((lowNear-.80)/1.1);h=lowY+(h-lowY)*blend;}
 const road=BASE+(h-BASE)*(1-sm((best-.85)/3.3));return {height:road,best,h,crossing,lowNear};}
export function wingTerrainHeight(x,z){const {height,best}=routeHeight(x,z);let h=height;const court=1.27*(1-sm((Math.hypot(x-18.05,z-12.9)-2.05)/2.4));h=Math.max(h,BASE+(court-BASE)*sm((best-.78)/.85));for(const site of wingSites){if(!['hippo','shoebill','marabou'].includes(site.id))continue;const d=Math.hypot(x-site.p[0],z-site.p[1])/site.r;const depth=.18*(1-sm(d));if(best>1.35)h-=depth*(sm((best-1.35)/1.3));}return h;}
// A lightweight polar top with sufficient angular silhouette resolution. It is
// the actual render/collision mesh, no hidden flat island or fake lip support.
export function buildWingTerrain({fit=true}={}){const fractions=[...Array.from({length:31},(_,i)=>(i+1)*.90/31),.93,.96,.984,.997,1.004],V=[0,wingTerrainHeight(0,0),0],I=[],C=[.99,1,.92],sector=[];const grass=new T.Color('#81946a'),rock=new T.Color('#655e64');
 for(let j=0;j<fractions.length;j++){const f=fractions[j];for(let i=0;i<N;i++){const a=-Math.PI+i*TAU/N,r=wingRadius(a)*f,x=Math.cos(a)*r,z=Math.sin(a)*r;const lip=f>.96?sm((f-.96)/.044)*-.12:0;V.push(x,wingTerrainHeight(x,z)+lip,z);const c=grass.clone().lerp(rock,sm((f-.93)/.075));C.push(c.r,c.g,c.b);if(j===0)I.push(0,1+j*N+(i+1)%N,1+j*N+i);else{const a=1+(j-1)*N+i,b=1+(j-1)*N+(i+1)%N,d=1+j*N+i,e=1+j*N+(i+1)%N;I.push(a,b,d,b,e,d);}}}
 if(fit)for(const [i,y] of wingFit)V[3*i+1]=y;
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(V,3));geo.setAttribute('color',new T.Float32BufferAttribute(C,3));geo.setIndex(I);geo.computeVertexNormals();geo.computeBoundingSphere();const top=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}));top.userData.ground=true;top.name='LivingWingPersistentTerrain';return {top,support:makeHomeTurfSupport(geo,{maxSlope:.65}),routeHeight};}
