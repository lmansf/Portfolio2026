// Pure deterministic station / mechanical turnout state machine. No browser,
// camera, modal, teleport, or asset dependencies; caller supplies world-native
// proximity and only invokes pullLever from the real nearby off-truck lever.
import {wingRouteData as DATA} from './home-wing-route-data.js';
const branchOther=id=>id==='canopy'?'estuary':'canopy';
export function wingPath(points){const S=[0];for(let i=1;i<points.length;i++)S.push(S.at(-1)+Math.hypot(...points[i].map((v,j)=>v-points[i-1][j])));const length=S.at(-1);function sample(x){x=Math.max(0,Math.min(length,x));let lo=0,hi=points.length-1;while(lo+1<hi){const k=(lo+hi)>>1;if(S[k]<=x)lo=k;else hi=k;}const f=(x-S[lo])/(S[lo+1]-S[lo]);return points[lo].map((v,j)=>v+(points[lo+1][j]-v)*f);}return {points,S,length,sample};}
export function createWingSwitch({data=DATA,speed=.72,dwell=6.0,dwellMax=10.0}={}){
 const common=wingPath(data.shared),branches={canopy:wingPath(data.canopy),estuary:wingPath(data.estuary)},station=common.length/2;
 // Exact geometric split and merge equality, shared support emitted once.
 for(const branch of Object.values(branches)){const err=(a,b)=>Math.hypot(...a.map((v,j)=>v-b[j]));if(err(common.points.at(-1),branch.points[0])>1e-7||err(common.points[0],branch.points.at(-1))>1e-7)throw Error('Wing turnout is physically disconnected');}
 let phase='station',along=station,remaining=dwell,elapsed=0,stationElapsed=0,odometer=0,lapStart=0,active=null,last=null,override=null,lapId=0,passenger=null;
 const events=[];function selected(){return override??(active?branchOther(active):last?branchOther(last):'canopy');}
 function pullLever({offTruck=true,nearLever=true}={}){if(!offTruck||!nearLever)return false;const from=selected();override=branchOther(from);if(phase==='station')remaining=Math.max(remaining,Math.min(Math.max(0,dwellMax-stationElapsed),3.2));events.push({type:'lever',from,to:override,phase,t:elapsed,active});return true;}
 function boardPenguin(){if(phase!=='station'||passenger!==null)return false;passenger={lap:lapId+1,boardOdometer:odometer};events.push({type:'penguin-board',lap:passenger.lap,t:elapsed,at:position()});return true;}
 const position=()=>phase==='branch'?branches[active].sample(along):common.sample(along);
 function complete(){const length=common.length+branches[active].length,travel=odometer-lapStart;events.push({type:'lap-complete',branch:active,lap:lapId,distance:travel,length,t:elapsed});if(passenger&&passenger.lap===lapId){events.push({type:'penguin-exit',branch:active,lap:lapId,distance:odometer-passenger.boardOdometer,length,t:elapsed});passenger=null;}last=active;active=null;phase='station';along=station;remaining=dwell;stationElapsed=0;}
 function advance(dt,{travelSpeed=speed,holdStation=false}={}){if(!Number.isFinite(dt)||dt<0)throw Error('invalid delta');let time=dt,guard=0;while(time>1e-10&&guard++<32){if(phase==='station'){if(holdStation){elapsed+=time;stationElapsed+=time;time=0;continue;}const used=Math.min(time,remaining);remaining-=used;time-=used;elapsed+=used;stationElapsed+=used;if(remaining<=1e-9){phase='outbound-common';lapStart=odometer;lapId++;events.push({type:'station-depart',lap:lapId,selection:selected(),t:elapsed});}continue;}
 if(travelSpeed<=1e-9){elapsed+=time;time=0;continue;}const target=phase==='outbound-common'?common.length:phase==='inbound-common'?station:branches[active].length,left=Math.max(0,target-along),d=Math.min(left,time*travelSpeed),used=d/travelSpeed;along+=d;odometer+=d;time-=used;elapsed+=used;
 if(left-d<1e-8){if(phase==='outbound-common'){active=selected();override=null;phase='branch';along=0;events.push({type:'fork-commit',branch:active,lap:lapId,t:elapsed,at:position()});}else if(phase==='branch'){phase='inbound-common';along=0;events.push({type:'merge',branch:active,lap:lapId,t:elapsed,at:position()});}else complete();}}
 if(guard>=32)throw Error('switch advancement exceeded guard');return position();}
 function frame(){const p=phase==='branch'?branches[active]:common,q=p.sample(along),a=p.sample(Math.max(0,along-.08)),b=p.sample(Math.min(p.length,along+.08));return{q,a,b,remainingStation:phase==='inbound-common'?Math.max(0,station-along):Infinity};}
 return {advance,pullLever,boardPenguin,position,frame,common,branches,get state(){return{phase,along,remaining,elapsed,stationElapsed,odometer,lapId,activeBranch:active,lastCompleted:last,nextSelection:selected(),manualOverride:override,passenger:passenger&&{...passenger},position:position()};},drainEvents(){return events.splice(0);}};
}
