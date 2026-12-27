// Living Wing: persistent terrain and geographic site datum. Engineering
// graybox only; sector vegetation and animal assets intentionally separate.
import * as T from './vendor/three.module.min.js';
import {wingFit} from './home-wing-terrain-fit-data.js';
import {wingGrade,wingGradeCount} from './home-wing-grade-data.js';
import {wingOutline,wingSites} from './home-wing-outline-data.js';
import {wingRouteData} from './home-wing-route-data.js';
import {makeHomeTurfSupport} from './home-turf-support.js';
import {wingCareerOn} from './home-wing-config.js';
import {gradeWingCareerCourts} from './home-wing-career-terrain.js';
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
export function buildWingTerrain({fit=true,grade=true}={}){const fractions=[...Array.from({length:31},(_,i)=>(i+1)*.90/31),.93,.96,.984,.997,1.004],V=[0,wingTerrainHeight(0,0),0],I=[],C=[.99,1,.92],sector=[];const grass=new T.Color('#81946a'),rock=new T.Color('#655e64');
 for(let j=0;j<fractions.length;j++){const f=fractions[j];for(let i=0;i<N;i++){const a=-Math.PI+i*TAU/N,r=wingRadius(a)*f,x=Math.cos(a)*r,z=Math.sin(a)*r;const lip=f>.96?sm((f-.96)/.044)*-.12:0;V.push(x,wingTerrainHeight(x,z)+lip,z);const c=grass.clone().lerp(rock,sm((f-.93)/.075));C.push(c.r,c.g,c.b);if(j===0)I.push(0,1+j*N+(i+1)%N,1+j*N+i);else{const a=1+(j-1)*N+i,b=1+(j-1)*N+(i+1)%N,d=1+j*N+i,e=1+j*N+(i+1)%N;I.push(a,b,d,b,e,d);}}}
 if(fit)for(const [i,y] of wingFit)V[3*i+1]=y;
 // Locally refine only the hero habitat's actual top. Preserve the frozen road
 // fit and every vertex outside the protected meadow. Exact same native mesh
 // is used for both rendering and support. No artificial second ground plane.
 const refined=[],mc=new Map(),meadow=[36.6,22.1],wall=[36.45,22.06];
 function midpoint(a,b){const key=a<b?a+':'+b:b+':'+a;if(mc.has(key))return mc.get(key);const k=V.length/3;for(let j=0;j<3;j++){V.push((V[a*3+j]+V[b*3+j])/2);C.push((C[a*3+j]+C[b*3+j])/2);}mc.set(key,k);return k;}
 function subdiv(a,b,c,level){const cx=(V[a*3]+V[b*3]+V[c*3])/3,cz=(V[a*3+2]+V[b*3+2]+V[c*3+2])/3;if(level<2&&Math.hypot(cx-meadow[0],cz-meadow[1])<5.0){const ab=midpoint(a,b),bc=midpoint(b,c),ca=midpoint(c,a);subdiv(a,ab,ca,level+1);subdiv(ab,b,bc,level+1);subdiv(ca,bc,c,level+1);subdiv(ab,bc,ca,level+1);}else refined.push(a,b,c);}
 for(let i=0;i<I.length;i+=3)subdiv(I[i],I[i+1],I[i+2],0);I.length=0;I.push(...refined);
 const dry=new T.Color('#b6a575'),green=new T.Color('#71854e'),mud=new T.Color('#6c5543'),shadow=new T.Color('#566749'),grazed=new T.Color('#a6a36b'),silt=new T.Color('#a89168'),c0=new T.Color();for(let i=0;i<V.length/3;i++){const x=V[i*3],z=V[i*3+2],d=Math.hypot(x-meadow[0],z-meadow[1]),wd=Math.hypot((x-wall[0])/.80,(z-wall[1])/.76);if(d>3.8)continue;const edge=Math.hypot(x,z)/wingRadius(Math.atan2(z,x)),k=(1-sm((d-2.75)/1.05))*(1-sm((edge-.92)/.06)),noise=.5+.2*Math.sin(x*2.7+z*1.7)+.16*Math.sin(x*4.2-z*2.3)+.08*Math.sin(x*9.1+z*7.4),p=green.clone().lerp(dry,clamp(noise));const sh=clamp(.75*Math.exp(-(((x-38.45)/1.72)**2)-(((z-23.65)/1.60)**2))+.45*Math.exp(-(((x-34.1)/.82)**2)-(((z-23.3)/1.45)**2)));p.lerp(shadow,sh);const lawn=Math.exp(-(((x-36.15)/1.72)**2)-(((z-21.9)/1.22)**2));p.lerp(grazed,lawn*.83);const outerMud=1-sm((wd-.62)/.48);p.lerp(silt,outerMud*.67);const rim=1-sm((wd-.27)/.62);p.lerp(mud,rim*.70);if(wd<.74){const f=1-sm(wd/.74);p.lerp(mud,f*.88);}c0.setRGB(C[i*3],C[i*3+1],C[i*3+2]);c0.lerp(p,k);C[i*3]=c0.r;C[i*3+1]=c0.g;C[i*3+2]=c0.b;}

 // Exact gradient-constrained final native height; retain original footprint.
 if(fit&&grade){if(wingGradeCount!==V.length/3)throw Error('Living Wing grade topology mismatch');for(const [i,y]of wingGrade)V[3*i+1]=y;}
 // A native shallow rain bowl in the centre of the refuge lawn. Refine
 // only this patch after the original gradient datum, before constructing
 // the sole terrain render/collision surface.
 const detailed=[];mc.clear();
 for(let j=0;j<I.length;j+=3){const a=I[j],b=I[j+1],c=I[j+2],x=(V[a*3]+V[b*3]+V[c*3])/3,z=(V[a*3+2]+V[b*3+2]+V[c*3+2])/3;if(Math.hypot(x-wall[0],z-wall[1])<1.55){const ab=midpoint(a,b),bc=midpoint(b,c),ca=midpoint(c,a);detailed.push(a,ab,ca,ab,b,bc,ca,bc,c,ab,bc,ca);}else detailed.push(a,b,c);}
 I.length=0;I.push(...detailed);
 for(let i=0;i<V.length/3;i++){const x=V[i*3],z=V[i*3+2],a=Math.atan2((z-wall[1])/.76,(x-wall[0])/.80),d=Math.hypot((x-wall[0])/.80,(z-wall[1])/.76)/(1+.06*Math.sin(3*a+.5)+.035*Math.cos(5*a));if(d>=1.24)continue;const base=V[i*3+1],target=.018+.118*sm((d-.27)/.48),blend=1-sm((d-.78)/.46);V[i*3+1]=base+(target-base)*blend;const wet=1-sm((d-.54)/.38),slope=1-sm(Math.abs(d-.72)/.45),c=new T.Color().setRGB(C[i*3],C[i*3+1],C[i*3+2]);c.lerp(new T.Color('#a58b66'),slope*.42);c.lerp(new T.Color('#6b6851'),wet*.60);C[i*3]=c.r;C[i*3+1]=c.g;C[i*3+2]=c.b;}
 if(wingCareerOn())gradeWingCareerCourts(V,I,C,(x,z)=>routeHeight(x,z).best);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(V,3));geo.setAttribute('color',new T.Float32BufferAttribute(C,3));geo.setIndex(I);geo.computeVertexNormals();geo.computeBoundingSphere();const top=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}));top.userData.ground=true;top.name='LivingWingPersistentTerrain';return {top,support:makeHomeTurfSupport(geo,{maxSlope:.65}),routeHeight};}
