// Rising Crescent review: three-dimensional island arrangement, ordinary
// flight pace and a sparse, selected-route guide. No geometry/assets replaced.
export const CRESCENT_POS = {data:[-6.5,-.8,8.4],oak:[-18.6,5.8,-9.4],ai:[3.7,3.6,-21.4],workshop:[18.3,.4,-3.6],about:[14,-3.7,18.5]};
export const CRESCENT_LINKS = [['data','oak'],['oak','ai'],['ai','workshop'],['workshop','about'],['about','data']];
const smooth = t => { t=Math.max(0,Math.min(1,t));return t*t*(3-2*t); };
// Direct travel remains the default. Scenic routes bow outward from the
// archipelago, not across its crowded interior. Both directions trace the
// same physical arc; sine-squared shoulders retain an easy dock departure.
export const SCENIC_COUNT=6;
export function routePoint(a,b,u,kind='direct',from='',to=''){
  const isArch=kind==='direct'&&[from,to].includes('about')&&[from,to].includes('data');
  const dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz)||1, mx=(a.x+b.x)/2,mz=(a.z+b.z)/2;
  let nx=-dz/L,nz=dx/L;if(nx*mx+nz*mz<0){nx=-nx;nz=-nz;}
  const sin=Math.sin(Math.PI*u),ss=sin*sin;
  if(kind==='scenic'||isArch){const bow=kind==='scenic'?10.1+Math.min(3.4,L*.18):1.85;
    const lift=kind==='scenic'?1.45:1.30,arch=kind==='scenic'?4.5:1.45;
    // The Data–Oak scenic route safely clears the old grove canopy before
    // descending vertically at its open dock; symmetric both directions.
    const oakLift=kind==='scenic'&&[from,to].includes('data')&&[from,to].includes('oak')?2.55*Math.pow(from==='oak'?1-u:u,1.4):0;
    return {x:a.x+dx*u+nx*bow*ss,y:a.y+(b.y-a.y)*u+lift+arch*(kind==='scenic'?ss:sin)+oakLift,z:a.z+dz*u+nz*bow*ss};}
  const h=(1-u)*a.y+u*b.y,s=smooth(u);
  return {x:a.x+dx*u,y:Math.max(h,a.y*(1-s)+b.y*s)+1.45+.68*sin,z:a.z+dz*u};
}
export function routeFractions(kind,from,to,a=null,b=null){
  if(kind!=='scenic')return ([from,to].includes('about')&&[from,to].includes('data'))?[.24,.76]:[.20,.38,.57,.76,.91];
  // Six equal arc-length intervals, not parameter-space bunching at the
  // apex. Reversal gives the same physical gates, up to interpolation.
  if(!a||!b)return [.14,.285,.43,.57,.715,.86];
  const N=96,c=[0];let prev=routePoint(a,b,0,kind,from,to);
  for(let i=1;i<=N;i++){const p=routePoint(a,b,i/N,kind,from,to);c.push(c.at(-1)+Math.hypot(p.x-prev.x,p.y-prev.y,p.z-prev.z));prev=p;}
  const count=[from,to].includes('about')&&[from,to].includes('data')?5:[from,to].includes('about')&&[from,to].includes('workshop')?7:SCENIC_COUNT;
  const us=[];for(let k=1;k<=count;k++){const target=c[N]*k/(count+1);let i=1;while(i<N&&c[i]<target)i++;us.push((i-1+(target-c[i-1])/Math.max(1e-8,c[i]-c[i-1]))/N);}return us;
}
export function transferPath(a,b,kind='direct',from='',to='') {
  const peak=Math.max(a.y,b.y)+2.0;
  // Vertical lift above the empty launch clearing, then a high-air arc and
  // vertical touchdown. Parametric time is arc-length limited in every axis.
  const pts=[],time=[0],add=(x,y,z)=>{const p={x,y,z};const q=pts.at(-1);if(q)time.push(time.at(-1)+Math.max(Math.hypot(x-q.x,y-q.y,z-q.z)/3.4,(y-q.y)/2.6,(q.y-y)/1.7));pts.push(p);};
  const custom=kind==='scenic'||([from,to].includes('about')&&[from,to].includes('data'));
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
