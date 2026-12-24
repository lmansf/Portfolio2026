// Rising Crescent review: three-dimensional island arrangement, ordinary
// flight pace and a sparse, selected-route guide. No geometry/assets replaced.
export const CRESCENT_POS = {data:[-6.5,-.8,8.4],oak:[-18.6,5.8,-9.4],ai:[3.7,3.6,-21.4],workshop:[18.3,.4,-3.6],about:[14,-3.7,18.5]};
export const CRESCENT_LINKS = [['data','oak'],['oak','ai'],['ai','workshop'],['workshop','about'],['about','data']];
const smooth = t => { t=Math.max(0,Math.min(1,t));return t*t*(3-2*t); };
export function transferPath(a,b) {
  const peak=Math.max(a.y,b.y)+2.0;
  // Vertical lift above the empty launch clearing, then a high-air arc and
  // vertical touchdown. Parametric time is arc-length limited in every axis.
  const pts=[],time=[0],add=(x,y,z)=>{const p={x,y,z};const q=pts.at(-1);if(q)time.push(time.at(-1)+Math.max(Math.hypot(x-q.x,y-q.y,z-q.z)/3.4,(y-q.y)/2.6,(q.y-y)/1.7));pts.push(p);};
  for(let i=0;i<=20;i++)add(a.x,a.y+(peak-a.y)*smooth(i/20),a.z);
  for(let i=1;i<=80;i++){const t=i/80;add(a.x+(b.x-a.x)*t,peak,a.z+(b.z-a.z)*t);}
  for(let i=1;i<=20;i++)add(b.x,peak+(b.y-peak)*smooth(i/20),b.z);
  return {pts,time,duration:time.at(-1)};
}
export function chooseGate(d,other,planner,colliders,perch,shape,vertical=()=>true){
  const angle=Math.atan2(other.pos[2]-d.pos[2],other.pos[0]-d.pos[0]);
  for(const frac of [.85,.81,.77,.71])for(const da of [0,.09,-.09,.18,-.18,.29,-.29,.42,-.42,.58,-.58,.75,-.75]){
    const a=angle+da,r=d.r*shape(a)*frac,x=Math.cos(a)*r,z=Math.sin(a)*r;
    if(!planner.clear(x,z)||colliders.some(c=>Math.hypot(x-c[0],z-c[1])<c[2]+.42))continue;
    if(!vertical(x,z)||!planner.route(perch,[x,z]))continue;
    return [x,z];
  }
  return null;
}
