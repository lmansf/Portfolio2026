import {EXPANSE_ROUTE_PROFILES} from './spacious-route-profiles.js';
// Explicit opt-in combined layout; no change to the existing review when off.
// World centers are authored separately from rendered local top/support meshes.
const query=typeof location!=='undefined'?new URLSearchParams(location.search):null;
export const EXPANSE_ON=query?query.get('worldScale')==='expanse':typeof process!=='undefined'&&process.env.WORLD_SCALE==='expanse';
export const EXPANSE_TINKER=query?.get('workshopSpace')??(typeof process!=='undefined'?process.env.WORKSHOP_SPACE:null)??'A';
export const EXPANSE_POS=Object.freeze({data:[-23,-.8,27],oak:[-74,5.8,-47],ai:[0,3.6,-70],workshop:[72,.4,-10],about:[60,-3.7,65]});
export const EXPANSE_ISLETS=Object.freeze([[-125,-2,-75,.75],[118,-2,-45,.7],[120,-3,67,.8],[-100,-3,95,.65],[0,4,-110,.5]]);
export const EXPANSE_LISTENING=Object.freeze({x:22,y:1.2,z:-5.5,r:1.85});
// Union of both selected workshop options; use measured native geometry later
// for exact flight/camera validation rather than treating this as collision.
export const EXPANSE_BOUNDS=Object.freeze({data:[-33.281,26.561,-30.561,31.321],oak:[-26.5,24.5125,-25.94,20.47],ai:[-32.648,30.842,-18.599,49.315],workshop:[-27,26,-27,24],about:[-15.709,42.531,-12.879,53.351]});
export const EXPANSE_SKY_RADIUS=460;
export const expanseMapFov=(aspect)=>aspect<.8?72:54;
export const normalPlayFov=aspect=>Math.min(60,Math.max(40,2*Math.atan(Math.tan(15*Math.PI/180)/aspect)*180/Math.PI));
export const expanseMapPitch=aspect=>aspect<.8?.94:.72;
export function boxGap(a,b){return Math.hypot(Math.max(0,a[0]-b[1],b[0]-a[1]),Math.max(0,a[2]-b[3],b[2]-a[3]));}
export function worldBounds(bounds=EXPANSE_BOUNDS,positions=EXPANSE_POS){return Object.fromEntries(Object.entries(bounds).map(([id,b])=>[id,[b[0]+positions[id][0],b[1]+positions[id][0],b[2]+positions[id][2],b[3]+positions[id][2]]]));}
// A route is one physical canonical curve in either direction. Profiles are
// authored/tested against exact local terrain and full obstacle bounds. Each
// profile is a finite set of [t, vertical clearance] knots on the shared curve.
// Reversing endpoints reverses t so physical apertures remain identical.
const profiles=new Map();
const routeId=(from,to,kind)=>[...([from,to].sort()),kind].join('/');
export function setExpanseRouteProfile(from,to,kind,profile){const forward=from<to;const points=profile.knots.map(([u,h])=>[forward?u:1-u,h]).sort((a,b)=>a[0]-b[0]);if(points.length<2||points[0][0]!==0||points.at(-1)[0]!==1||points.some(([u,h],i)=>!Number.isFinite(u)||!Number.isFinite(h)||h<0||(i&&u<=points[i-1][0])))throw Error('invalid route clearance profile');profiles.set(routeId(from,to,kind),{knots:points,bow:profile.bow??0});}
export function expanseRouteProfile(from,to,kind){const p=profiles.get(routeId(from,to,kind));if(!p)return null;return from<to?p:{knots:p.knots.map(([u,h])=>[1-u,h]).reverse(),bow:p.bow};}
function at(knots,u){let i=1;while(i<knots.length-1&&knots[i][0]<u)i++;const a=knots[i-1],b=knots[i],t=(u-a[0])/Math.max(1e-8,b[0]-a[0]);return a[1]+(b[1]-a[1])*t;}
export function expanseRoutePoint(a,b,u,kind,from,to){u=Math.max(0,Math.min(1,u));const dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz)||1,mx=(a.x+b.x)*.5,mz=(a.z+b.z)*.5;let nx=-dz/L,nz=dx/L;if(nx*mx+nz*mz<0||(Math.abs(nx*mx+nz*mz)<1e-9&&from>to)){nx=-nx;nz=-nz;}const p=expanseRouteProfile(from,to,kind);const bow=p?.bow??(kind==='scenic'?Math.min(8,L*.11):0);const s=Math.sin(Math.PI*u);const height=p?at(p.knots,u):((kind==='scenic'?2.5:1.8)+(kind==='scenic'?3.0:1.8)*s);return{x:a.x+dx*u+nx*bow*s,y:a.y+(b.y-a.y)*u+height,z:a.z+dz*u+nz*bow*s};}
export function expanseFractions(kind,from,to,a,b){if(!a||!b)return kind==='scenic'?[.14,.285,.43,.57,.715,.86]:[.20,.38,.57,.76,.91];const N=160,c=[0];let prev=expanseRoutePoint(a,b,0,kind,from,to);for(let i=1;i<=N;i++){const p=expanseRoutePoint(a,b,i/N,kind,from,to);c.push(c.at(-1)+Math.hypot(p.x-prev.x,p.y-prev.y,p.z-prev.z));prev=p;}const max=kind==='scenic'?9:7,min=kind==='scenic'?6:4,spacing=kind==='scenic'?8.5:9.5,count=Math.min(max,Math.max(min,Math.ceil(c[N]/spacing)-1));const us=[];for(let k=1;k<=count;k++){const target=c[N]*k/(count+1);let i=1;while(i<N&&c[i]<target)i++;us.push((i-1+(target-c[i-1])/Math.max(1e-8,c[i]-c[i-1]))/N);}return us;}
// Offline planner: candidate bows are surveyed along the actual horizontal
// path, including a conservative radius around it. Height is the maximum
// blocker surface (terrain/top/prop envelope), never a fictitious floor.
// Raise an entire smooth-enough profile, rather than crossing a tall object
// with a low cable at the old radius. Candidate scoring favors low, short
// intentional routes. Caller must independently audit actual geometry, both
// launch columns and all ring apertures before any release.
export function planExpanseProfile(a,b,kind,from,to,highest,{radius=1.2,clearance=1.45,step=.25,maxKnots=1000}={}){
 const L=Math.hypot(b.x-a.x,b.z-a.z)||1,N=Math.min(maxKnots,Math.max(80,Math.ceil(L/step))),base=kind==='scenic'?2.5:1.8,arch=kind==='scenic'?3:1.8;
 const bows=kind==='scenic'?[Math.min(8,L*.11),Math.min(13,L*.17),Math.min(19,L*.24),0,-Math.min(8,L*.11)]:[0,Math.min(4,L*.10),-Math.min(4,L*.10),Math.min(8,L*.18),-Math.min(8,L*.18)];let best=null;
 for(const bow of bows){let h=[],max=0,prev=null,length=0;for(let i=0;i<=N;i++){const u=i/N,dx=b.x-a.x,dz=b.z-a.z,norm=Math.hypot(dx,dz)||1,mx=(a.x+b.x)*.5,mz=(a.z+b.z)*.5;let nx=-dz/norm,nz=dx/norm;if(nx*mx+nz*mz<0||(Math.abs(nx*mx+nz*mz)<1e-9&&from>to)){nx=-nx;nz=-nz;}const w=Math.sin(Math.PI*u),x=a.x+dx*u+nx*bow*w,z=a.z+dz*u+nz*bow*w,linear=a.y+(b.y-a.y)*u;let m=-Infinity;
   for(const [ox,oz] of [[0,0],[radius,0],[-radius,0],[0,radius],[0,-radius],[radius*.707,radius*.707],[-radius*.707,radius*.707],[radius*.707,-radius*.707],[-radius*.707,-radius*.707]]){const q=highest(x+ox,z+oz);if(Number.isFinite(q))m=Math.max(m,q);}
   h[i]=Math.max(base+arch*w,Number.isFinite(m)?m+clearance-linear:0);if(prev)length+=Math.hypot(x-prev.x,z-prev.z);prev={x,z};
 }
 // Lower-bound envelope with at most .80 vertical unit rise/drop per
 // horizontal world unit. This only raises knots, never removes clearance.
 const maxDelta=.80*length/N;for(let i=1;i<=N;i++)h[i]=Math.max(h[i],h[i-1]-maxDelta);for(let i=N-1;i>=0;i--)h[i]=Math.max(h[i],h[i+1]-maxDelta);max=Math.max(...h);
 let vert=0;for(let i=1;i<=N;i++)vert+=Math.abs((b.y-a.y)/N+h[i]-h[i-1]);const score=length+vert*.75+max*.9+h[0]*.8+h[N]*.8+(kind==='scenic'&&bow<=0?12:0);
 const candidate={knots:h.map((v,i)=>[i/N,+v.toFixed(5)]),bow,length,max,score,samples:N+1};if(!best||score<best.score)best=candidate;
 }
 return best;
}

if(EXPANSE_ON)for(const p of EXPANSE_ROUTE_PROFILES[EXPANSE_TINKER]??[])setExpanseRouteProfile(p.from,p.to,p.kind,p);
export const expanseProfileCount=()=>profiles.size;
