// Local graded courts cut into the actual native terrain. No extra walkable
// slab, no fake ground, no route change. Opt-in only via homeCareer=chapters.
import {WING_CAREER_COURTS} from './home-wing-config.js';
import {wingReserved} from './home-wing-habitat-reserves.js';
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const COURTS=WING_CAREER_COURTS.map(q=>({...q,c:Math.cos(q.yaw),s:Math.sin(q.yaw)}));
function outside(q,x,z){const dx=x-q.p[0],dz=z-q.p[1],u=q.c*dx-q.s*dz,v=q.s*dx+q.c*dz;return Math.hypot(Math.max(0,Math.abs(u)-q.half-.20),Math.max(0,q.z0-v-.20,v-q.z1-.20));}
const rectD=(x,z,x0,x1,z0,z1)=>Math.hypot(Math.max(0,x0-x,x-x1),Math.max(0,z0-z,z-z1));
const stationDist=(x,z)=>Math.min(rectD(x,z,14.72,16.65,11.52,14.48),rectD(x,z,16.65,18.65,12.25,14.15));
export function gradeWingCareerCourts(V,I,C,roadDistance){
 // Refine only existing top faces near the authored footprints. Midpoints
 // initially retain original piecewise-linear surface; grading is localized.
 const indices=[],cache=new Map(),maxEdge=(a,b,c)=>Math.max(Math.hypot(V[a*3]-V[b*3],V[a*3+2]-V[b*3+2]),Math.hypot(V[a*3]-V[c*3],V[a*3+2]-V[c*3+2]),Math.hypot(V[b*3]-V[c*3],V[b*3+2]-V[c*3+2]));
 function midpoint(a,b){const key=a<b?a+':'+b:b+':'+a;if(cache.has(key))return cache.get(key);const index=V.length/3;for(let j=0;j<3;j++){V.push((V[a*3+j]+V[b*3+j])*.5);C.push((C[a*3+j]+C[b*3+j])*.5);}cache.set(key,index);return index;}
 function refine(a,b,c,l){const x=(V[a*3]+V[b*3]+V[c*3])/3,z=(V[a*3+2]+V[b*3+2]+V[c*3+2])/3,e=maxEdge(a,b,c);if(l<2&&e>.58&&COURTS.some(q=>outside(q,x,z)<q.blend+e*.35)){const A=midpoint(a,b),B=midpoint(b,c),D=midpoint(c,a);refine(a,A,D,l+1);refine(A,b,B,l+1);refine(D,B,c,l+1);refine(A,B,D,l+1);}else indices.push(a,b,c);}
 for(let j=0;j<I.length;j+=3)refine(I[j],I[j+1],I[j+2],0);I.length=0;for(const n of indices)I.push(n);
 // Lock every refined face whose bounding circle reaches the authored
 // road strip, preserving the original interpolated native road exactly.
 const locked=new Set();for(let j=0;j<I.length;j+=3){const a=I[j],b=I[j+1],c=I[j+2],x=(V[a*3]+V[b*3]+V[c*3])/3,z=(V[a*3+2]+V[b*3+2]+V[c*3+2])/3,e=maxEdge(a,b,c);if(!COURTS.some(q=>outside(q,x,z)<q.blend+e))continue;if(roadDistance(x,z)<.82+e*.67||wingReserved(x,z,e*.67)||stationDist(x,z)<e*.67+.03){locked.add(a);locked.add(b);locked.add(c);}}
 for(let i=0;i<V.length/3;i++){if(locked.has(i))continue;const x=V[i*3],z=V[i*3+2],original=V[i*3+1];let y=original;
  // Both road ribbons and their physical shoulders retain original support;
  // keep the actual boarding ramp's native endpoints exactly unchanged.
  const road=roadDistance(x,z),roadLock=smooth((road-1.45)/.36);
  const stationLock=smooth(stationDist(x,z)/.50);
  for(const q of COURTS){const d=outside(q,x,z);if(d>=q.blend)continue;const w=(1-smooth(d/q.blend))*roadLock*stationLock;y+=w*(q.y-y);}
  V[i*3+1]=y;
 }
 // Where a refined face meets a coarse face, pin its hanging edge
 // midpoints to the exact shared line; no cracks or vertical sample seam.
 const key=(a,b)=>a<b?a+':'+b:b+':'+a,edges=new Set();for(let j=0;j<I.length;j+=3){edges.add(key(I[j],I[j+1]));edges.add(key(I[j+1],I[j+2]));edges.add(key(I[j+2],I[j]));}
 function pin(a,b){const m=cache.get(key(a,b));if(m===undefined)return;V[m*3+1]=(V[a*3+1]+V[b*3+1])*.5;pin(a,m);pin(m,b);}
 for(const k of cache.keys())if(edges.has(k)){const [a,b]=k.split(':').map(Number);pin(a,b);}
}
