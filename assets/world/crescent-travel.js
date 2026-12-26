import {EXPANSE_ON,EXPANSE_POS,expanseRoutePoint,expanseFractions} from './spacious-world.js';
// Rising Crescent review: three-dimensional island arrangement, ordinary
// flight pace and a sparse, selected-route guide. No geometry/assets replaced.
// The original Rising Crescent is retained exactly in angle and elevation.
 // Stretch the horizontal center-to-center spacing around its centroid, not
 // the island geometry. 1.40 was the smallest tested tenth-step giving a
 // 9.3u conservative rim-to-rim gap (107% silhouette), above the 7.5u
 // maximum ordinary edge camera boom. Docks and authored path directions
 // consequently do not move in island-local space.
export const CRESCENT_BASE_POS = {data:[-6.5,-.8,8.4],oak:[-18.6,5.8,-9.4],ai:[3.7,3.6,-21.4],workshop:[18.3,.4,-3.6],about:[14,-3.7,18.5]};
export const CRESCENT_SPACING=1.4;
const CENTRE=[2.18,-1.5];
export const expandCrescentPosition=([x,y,z,...rest])=>[CENTRE[0]+(x-CENTRE[0])*CRESCENT_SPACING,y,CENTRE[1]+(z-CENTRE[1])*CRESCENT_SPACING,...rest];
export const CRESCENT_POS=EXPANSE_ON?EXPANSE_POS:Object.fromEntries(Object.entries(CRESCENT_BASE_POS).map(([id,p])=>[id,expandCrescentPosition(p)]));
export const CRESCENT_LINKS = [['data','oak'],['oak','ai'],['ai','workshop'],['workshop','about'],['about','data']];
const smooth = t => { t=Math.max(0,Math.min(1,t));return t*t*(3-2*t); };
// Direct travel remains the default. Scenic travel uses the long chord
// between true exterior flank docks. A shallow sine bow makes one broad,
// continuously curved sweep instead of the old deep out-and-back hairpin.
export const SCENIC_COUNT=6;
export function routePoint(a,b,u,kind='direct',from='',to=''){
  if(EXPANSE_ON)return expanseRoutePoint(a,b,u,kind,from,to);
  const isArch=kind==='direct'&&[from,to].includes('about')&&[from,to].includes('data');
  const dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz)||1, mx=(a.x+b.x)/2,mz=(a.z+b.z)/2;
  let nx=-dz/L,nz=dx/L;if(nx*mx+nz*mz<0){nx=-nx;nz=-nz;}
  const sin=Math.sin(Math.PI*u);
  // V2 headland: raise only the east-facing AI/Workshop link. The dock
  // positions remain fixed, and the same canonical curve drives invitations
  // and the guided route, with an unobstructed vertical approach.
  const headland=[from,to].includes('ai')&&[from,to].includes('workshop'),aiU=from==='ai'?1-u:to==='ai'?u:0;
  const mountainLift=headland?(kind==='scenic'?5.1:3.0)*Math.pow(aiU,3):0;
  if(kind==='scenic'){
    // With bow <= .13 * chord, the total horizontal heading sweep stays
    // below ~45° and the curvature radius remains generous. Endpoint
    // tangents point gently outward from their flank, not into the island.
    const bow=Math.min(4.0,L*.13),oakU=from==='oak'?1-u:to==='oak'?u:0;
    const lift=1.85+2.15*oakU*oakU,arch=2.25;
    return {x:a.x+dx*u+nx*bow*sin,y:a.y+(b.y-a.y)*u+lift+arch*sin+mountainLift,z:a.z+dz*u+nz*bow*sin};
  }
  if(isArch){const bow=1.85,lift=1.30,arch=1.45,ss=sin*sin;
    return {x:a.x+dx*u+nx*bow*ss,y:a.y+(b.y-a.y)*u+lift+arch*sin,z:a.z+dz*u+nz*bow*ss};}
  const h=(1-u)*a.y+u*b.y,s=smooth(u);
  return {x:a.x+dx*u,y:Math.max(h,a.y*(1-s)+b.y*s)+1.45+.68*sin+mountainLift,z:a.z+dz*u};
}

// Exterior side normal, shared by both directions. A legal dock is on or
// behind the perpendicular flank plane relative to its destination, never
// on the face aimed at that island. Rank by flank alignment, outer-rim
// position, footpath proximity and separation from other experiences.
export function scenicFlank(d,other){const dx=other.pos[0]-d.pos[0],dz=other.pos[2]-d.pos[2],L=Math.hypot(dx,dz)||1,ux=dx/L,uz=dz/L;
  let nx=-uz,nz=ux;if(nx*(d.pos[0]+other.pos[0])+nz*(d.pos[2]+other.pos[2])<0){nx=-nx;nz=-nz;}return{ux,uz,nx,nz};}
export function flankQuality(d,other,p){const {ux,uz,nx,nz}=scenicFlank(d,other),L=Math.hypot(...p)||1;return {facing:(p[0]*ux+p[1]*uz)/L,exterior:(p[0]*nx+p[1]*nz)/L};}
export function chooseScenicGate(d,other,planner,colliders,perch,shape,vertical=()=>true,avoid=[],preferred=null){
  const {ux,uz,nx,nz}=scenicFlank(d,other),candidates=[];
  function add(p,preferred=false){if(!p)return;const [x,z]=p,L=Math.hypot(x,z),a=Math.atan2(z,x),frac=L/(d.r*shape(a)),q=flankQuality(d,other,p);
    if(q.facing>1e-7||q.exterior<.61||frac<.65||frac>.884)return;
    if(avoid.some(([cx,cz,r])=>Math.hypot(x-cx,z-cz)<r)||!planner.clear(x,z)||colliders.some(c=>Math.hypot(x-c[0],z-c[1])<c[2]+.42))return;
    const score=(1-q.exterior)*6+Math.abs(frac-.845)*4+Math.min(3,planner.pathDist(x,z))*.12-(preferred?.08:0);candidates.push({p:[x,z],score});
  }
  add(preferred,true);
  for(const off of [0,.08,.16,.24,.33,.43,.55,.68,.81,.91])for(const frac of [.86,.83,.79,.75,.70,.66]){const x=nx*Math.cos(off)-ux*Math.sin(off),z=nz*Math.cos(off)-uz*Math.sin(off),a=Math.atan2(z,x),r=d.r*shape(a)*frac;add([x*r,z*r]);}
  candidates.sort((a,b)=>a.score-b.score);for(const c of candidates){if(vertical(...c.p)&&planner.route(perch,c.p))return c.p;}
  return null;
}
export function routeFractions(kind,from,to,a=null,b=null){
  if(EXPANSE_ON)return expanseFractions(kind,from,to,a,b);
  if(kind!=='scenic'){
    // The wider Home/Data arch earns one new apex hoop; keep it reversible.
    // Other short routes retain their familiar five markers at the same
    // relative progression, enough for the expanded dock-to-dock chord.
    return ([from,to].includes('about')&&[from,to].includes('data'))?[.24,.50,.76]:[.20,.38,.57,.76,.91];
  }
  // Six equal arc-length intervals, not parameter-space bunching at the
  // apex. Reversal gives the same physical gates, up to interpolation.
  if(!a||!b)return [.14,.285,.43,.57,.715,.86];
  const N=96,c=[0];let prev=routePoint(a,b,0,kind,from,to);
  for(let i=1;i<=N;i++){const p=routePoint(a,b,i/N,kind,from,to);c.push(c.at(-1)+Math.hypot(p.x-prev.x,p.y-prev.y,p.z-prev.z));prev=p;}
  const minimum=[from,to].includes('about')&&[from,to].includes('data')?5:[from,to].includes('about')&&[from,to].includes('workshop')?7:SCENIC_COUNT;
  // Longer exterior flights are still readable, with one hoop roughly every
  // six world units. Draw/visibility budget is unchanged (instanced ten).
  const count=Math.min(9,Math.max(minimum,Math.ceil(c[N]/6)-1));
  const us=[];for(let k=1;k<=count;k++){const target=c[N]*k/(count+1);let i=1;while(i<N&&c[i]<target)i++;us.push((i-1+(target-c[i-1])/Math.max(1e-8,c[i]-c[i-1]))/N);}return us;
}
export function transferPath(a,b,kind='direct',from='',to='') {
  const peak=Math.max(a.y,b.y)+2.0;
  // Vertical lift above the empty launch clearing, then a high-air arc and
  // vertical touchdown. Parametric time is arc-length limited in every axis.
  const pts=[],time=[0],add=(x,y,z)=>{const p={x,y,z};const q=pts.at(-1);if(q)time.push(time.at(-1)+Math.max(Math.hypot(x-q.x,y-q.y,z-q.z)/3.4,(y-q.y)/2.6,(q.y-y)/1.7));pts.push(p);};
  const custom=EXPANSE_ON||kind==='scenic'||([from,to].includes('about')&&[from,to].includes('data'))||([from,to].includes('ai')&&[from,to].includes('workshop'));
  if(custom){const p0=routePoint(a,b,0,kind,from,to),p1=routePoint(a,b,1,kind,from,to);
    for(let i=0;i<=20;i++)add(a.x,a.y+(p0.y-a.y)*smooth(i/20),a.z);
    for(let i=1;i<=80;i++){const p=routePoint(a,b,i/80,kind,from,to);add(p.x,p.y,p.z);}
    for(let i=1;i<=20;i++)add(b.x,p1.y+(b.y-p1.y)*smooth(i/20),b.z);
    return {pts,time,duration:time.at(-1)};
  }
  for(let i=0;i<=20;i++)add(a.x,a.y+(peak-a.y)*smooth(i/20),a.z);
  for(let i=1;i<=80;i++){const t=i/80;add(a.x+(b.x-a.x)*t,peak,a.z+(b.z-a.z)*t);}
  for(let i=1;i<=20;i++)add(b.x,peak+(b.y-peak)*smooth(i/20),b.z);
  return {pts,time,duration:time.at(-1)};
}
export function chooseGate(d,other,planner,colliders,perch,shape,vertical=()=>true,preferred=null){
  const angle=preferred??Math.atan2(other.pos[2]-d.pos[2],other.pos[0]-d.pos[0]);
  for(const frac of [.85,.81,.77,.71])for(const da of [0,.09,-.09,.18,-.18,.29,-.29,.42,-.42,.58,-.58,.75,-.75]){
    const a=angle+da,r=d.r*shape(a)*frac,x=Math.cos(a)*r,z=Math.sin(a)*r;
    if(!planner.clear(x,z)||colliders.some(c=>Math.hypot(x-c[0],z-c[1])<c[2]+.42))continue;
    if(!vertical(x,z)||!planner.route(perch,[x,z]))continue;
    return [x,z];
  }
  return null;
}
