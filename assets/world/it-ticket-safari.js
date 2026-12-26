// The ticket-story penguin is an independent Safari passenger. This module
// never calls player land/release/board APIs; the truck's existing route and
// player movement stay authoritative. A single optional bounded stop request
// at the same behind-POS lay-by is used for boarding and one-lap disembark.
import { THREE as T } from './kit.js';
const OWNER='itPenguin',STOP_WORLD=[-10.011827593651214,3.0729318557894407],EPS=.018;
const INSIDE=[1.55,.49],GATE=[1.04,.49],LANE=[.80,.49],WANDER=[1.02,1.03];
const sideWay=[[1.55,-.338],[1.351,-2.55]];
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{const t=clamp(x);return t*t*(3-2*t);};
const v=new T.Vector3(),w=new T.Vector3();
export function createTicketSafariRide(group,actor,{onEvent=()=>{},onPhase=()=>{},onPileFade=()=>{},onGate=()=>{},onDone=()=>{}}={}){
 let safari=null,island=null,groundHeight=null,layby=null,path=[],outPath=[],phase='idle',index=0,clock=0,boardOdo=0,lapTravel=0,rideLength=0,hop=null,fade=1,deck=[-.12,-.34],valid=false,paused=false,usedStop=false,boarded=false,completed=false;
 function phaseTo(next){if(phase===next)return;phase=next;clock=0;onPhase(next);onEvent('it-safari-phase',{phase:next,fictional:true});}
 function toHome(p){return island.worldToLocal(group.localToWorld(v.set(p[0],0,p[1]))).toArray();}
 function toGroup(p){return group.worldToLocal(island.localToWorld(v.set(p[0],0,p[1]))).toArray();}
 function floor(x,z){if(!groundHeight)return .06;const q=group.localToWorld(v.set(x,0,z)),y=groundHeight(q.x,q.z);if(!Number.isFinite(y))return .06;q.y=y;return group.worldToLocal(q).y+.008;}
 function configure({truck,isle,terrain,colliders,ground}){
  safari=truck;island=isle;groundHeight=ground;if(!safari?.npcLayby)return false;
  layby=safari.npcLayby(STOP_WORLD,-1,1.05,-.30);if(!layby)return false;
  const q=toGroup(layby.wait);const goal=[q[0],q[2]];
  const activeSide=truck.isWing?[[1.55,.95],[1.36,1.50],[.91,2.10]]:sideWay;const localPath=[INSIDE,...activeSide,goal];const worldPath=localPath.map(toHome).map(p=>[p[0],p[2]]),road=safari.route.points;
  let minCircle=Infinity,minRoad=Infinity;
  for(let i=1;i<worldPath.length;i++){const a=worldPath[i-1],b=worldPath[i],n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.045);for(let k=0;k<=n;k++){
   const t=k/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
   const cm=Math.min(...colliders.map(([cx,cz,r])=>Math.hypot(x-cx,z-cz)-r));const rm=Math.min(...road.map(p=>Math.hypot(x-p.x,z-p.z)));minCircle=Math.min(minCircle,cm);minRoad=Math.min(minRoad,rm);
   if(cm<.175||rm<.78||terrain?.height(x,z)===null)return false;
  }}
  path=[...activeSide,goal];
  outPath=[...activeSide.slice().reverse(),INSIDE,GATE,LANE,[.83,.83],WANDER];
  valid=true;rideLength=safari.passengerState.length;layby={...layby,goal,minCircle,minRoad};return true;
 }
 function reset(){safari?.releaseNpcStop?.(OWNER);phase='idle';index=0;clock=0;boardOdo=0;lapTravel=0;hop=null;fade=1;usedStop=false;boarded=false;completed=false;paused=false;}
 function start(){if(!valid)return false;reset();phaseTo('walk-to-safari');onPileFade(1);return true;}
 function setActor(p,yaw,dt,ticket=true,air=0,floorY=null,mode='wander'){
  actor.m.position.set(p[0],floorY===null?floor(p[0],p[1]):floorY,p[1]);actor.m.rotation.y=yaw;actor.animate({dt,t:clock,mode,ticket,floorY:actor.m.position.y,air});
 }
 function walkPath(points,dt,arrive,ticket){
  const p=actor.m.position,dst=points[index],dx=dst[0]-p.x,dz=dst[1]-p.z,d=Math.hypot(dx,dz);
  if(d<.015){if(++index>=points.length){arrive();return;}return;}
  const n=Math.min(d,dt*.61),x=p.x+dx*n/d,z=p.z+dz*n/d;setActor([x,z],Math.atan2(dx,dz),dt,ticket,0,null,'reset');
 }
 function truckLocal(x,y,z){return group.worldToLocal(safari.root.localToWorld(v.set(x,y,z))).clone();}
 function ridePose(dt){const q=truckLocal(deck[0],.36,deck[1]),q2=truckLocal(deck[0],.36,deck[1]+.20),yaw=Math.atan2(q2.x-q.x,q2.z-q.z);setActor([q.x,q.z],yaw,dt,false,0,q.y,'ride');}
 function waitingPose(dt){const q=truckLocal(deck[0],.36,deck[1]),p=actor.m.position;setActor(layby.goal,Math.atan2(q.x-p.x,q.z-p.z),dt,true,0,null,'idle');}
 function beginHop(inbound,player){
  // On the stationary real deck. Choose the opposite side if the owl is
  // already aboard, but never alter its support or controls.
  if(inbound&&safari.riding&&player){const lp=safari.root.worldToLocal(w.copy(player));deck=[lp.x<0?.13:-.13,-.34];}else if(inbound)deck=[-.12,-.34];
  const start=actor.m.position.clone(),end=inbound?truckLocal(deck[0],.36,deck[1]):new T.Vector3(layby.goal[0],floor(...layby.goal),layby.goal[1]);hop={start,end,inbound};phaseTo(inbound?'boarding-safari':'disembark-safari');
 }
 function jump(dt){
  if(!hop)return;const u=clamp(clock/1.10),t=ease(u),a=hop.start,b=hop.end;
  // Side rail is .59 high. Arc rises over it before descending onto the
  // physical .36 passenger floor; no teleport at the landing.
  const y=a.y+(b.y-a.y)*t+.57*Math.pow(Math.sin(Math.PI*u),.64),x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;
  setActor([x,z],Math.atan2(b.x-a.x,b.z-a.z),dt,false,Math.sin(Math.PI*u),y,'boarding');
  if(u<1)return;
  if(hop.inbound){boarded=true;boardOdo=safari.passengerState.odometer;lapTravel=0;if(safari.isWing){rideLength=safari.passengerState.length;safari.beginNpcLap?.();}ridePose(dt);safari.releaseNpcStop(OWNER);
   safari.requestNpcStop(OWNER,layby.distance,rideLength);phaseTo('riding-safari');onEvent('it-safari-board',{odometer:boardOdo,lap:rideLength});}
  else{safari.releaseNpcStop(OWNER);index=0;onGate(0);phaseTo('exit-park');onEvent('it-safari-disembark',{travel:lapTravel,lap:rideLength});}
  hop=null;
 }
 function tick(dt,player,active){
  if(!valid||phase==='idle'||completed||!active)return;clock+=dt;
  // Once the visitor reaches the lay-by, fade continues even if the truck
  // is already there and the boarding hop begins immediately.
  if(phase!=='walk-to-safari'&&fade>0){fade=Math.max(0,fade-dt/.9);onPileFade(fade);}
  const state=safari.passengerState,stop=state.stop;
  if(phase==='walk-to-safari'){walkPath(path,dt,()=>{index=0;phaseTo('waiting-safari');usedStop=safari.requestNpcStop(OWNER,layby.distance,0);},true);return;}
  if(phase==='waiting-safari'){waitingPose(dt);
    if(!stop){if(!usedStop||state.speed>0){usedStop=safari.requestNpcStop(OWNER,layby.distance,0);}}else if(stop.owner===OWNER&&stop.stopped)beginHop(true,player);return;}
  if(phase==='boarding-safari'||phase==='disembark-safari'){jump(dt);return;}
  if(phase==='riding-safari'){
    ridePose(dt);lapTravel=state.odometer-boardOdo;if(safari.isWing){if(state.activeBranch)rideLength=state.length;else if(stop?.stopped&&state.lastCompletedLength)rideLength=state.lastCompletedLength;}
    if(!stop)safari.requestNpcStop(OWNER,layby.distance,Math.max(0,rideLength-lapTravel));
    else if(stop.owner===OWNER&&stop.stopped&&lapTravel>=rideLength-.025)beginHop(false,player);return;
  }
  if(phase==='exit-park'){
    // Open turnstile for the return crossing only; visitor is never required
    // to follow and the prop remains nonblocking for the player.
    onGate(index>=2&&index<=3?-.5*Math.PI:0);
    walkPath(outPath,dt,()=>{completed=true;onGate(0);phaseTo('ready-reset');onDone();},false);
  }
 }
 return{configure,start,tick,reset,get valid(){return valid;},get state(){return{phase,active:phase!=='idle'&&!completed,valid,layby:layby?{...layby}:null,lapTravel,rideLength,boarded,completed,fade,deck:deck.slice(),stop:safari?.passengerState?.stop??null};}};
}
