// Wren is a bounded, authored guide, not a live chatbot. State transitions
// depend on visitor proximity; no forced player movement, timers to advance
// a waiting visitor, or hidden data sharing.
import {makeScene} from './scene.js';
import {positions as P,clearance,segmentClear,walkPath,guidedPath} from './route.js';
const $=id=>document.getElementById(id),canvas=$('scene'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,params=new URLSearchParams(location.search);
const copy=a=>a.slice(),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),ease=t=>t*t*(3-2*t);
function angle(a,b){return Math.atan2(b[0]-a[0],b[1]-a[1])}
function turn(a,b,p){return a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*p}
const embedded=params.get("embed")==="home"&&parent!==window;
const relayToParent=(type,payload={})=>{if(embedded)parent.postMessage({type,...payload},location.origin)};
let portalSent=false;const debug=params.has("debug");
let S,scene=null,raf=0,last=0,idle=0,clock=0,point=null,queue=[],keys=new Set(),fallback=false,points={};
let messages=[
 'Meet Wren at the first trail mark.',
 'She has found a dormant beacon.',
 'Join her at the beacon to wake the signal.',
 'The beacon is sending light to the map…',
 'Follow the lit trail to the map table.',
 'Wren is unfolding the makers’ map.',
 'Five islands. The way is open.'
];
function fresh(){
 S={stage:0,t:0,player:copy(P.start),wren:copy(P.wrenMeet),height:1.14,owlYaw:angle(P.start,P.meet),wrenYaw:angle(P.wrenMeet,P.start),moving:false,bank:0,tilt:0,blink:false,effect:0,relayTime:0,discovery:false,walkSamples:0,minClearance:Infinity};
 portalSent=false;document.body.classList.remove("portal-open");point=null;queue=[];keys.clear();idle=0;clock=0;last=0;updateUI();wake()
}
function updateUI(){
 $('hintText').textContent=messages[S.stage];$('status').textContent=messages[S.stage];
 const done=S.stage===6;$('discovery').hidden=!done||embedded;$('hint').hidden=done||fallback;
 [...$('progress').children].forEach((v,i)=>{let n=S.stage===6?3:S.stage>=4?2:S.stage>=2?1:0;v.className=i<n?'done':i===n?'current':''});
 $('assist').hidden=done||fallback;$('assist').innerHTML=S.stage>=4?'To the map <span>→</span>':S.stage>=1?'To the beacon <span>→</span>':'Meet Wren <span>→</span>';
 if(fallback){let idx=S.stage===0?0:S.stage<4?1:S.stage<6?2:3;$('fallback-content').textContent=[messages[0],'Wren dips her wings and guides you to a dormant beacon. At the trail mark, the beacon wakes and sends a mint pulse.','The lanterns activate in sequence. Follow the light to the dormant brass map.','The map unfolds above its table: five miniature islands, connected by the builders’ paths.'][idx];$('fallback-next').textContent=['Approach Wren','Follow the light','Visit the outlook','Restart encounter'][idx];$('fallback-next').focus()}
}
function phase(n){
 S.stage=n;S.t=0;S.effect=0;if(embedded&&n===6){S.portal=true;S.portalProgress=0;document.body.classList.add('portal-open');$('status').textContent='Entering the 3D world.';}S.from=copy(S.wren);S.fromHeight=S.height;idle=0;updateUI()
}
function wake(){if(fallback||!scene||document.hidden)return;idle=0;if(!raf){last=0;raf=requestAnimationFrame(frame)}}
function target(){return S.stage===0?P.meet:S.stage<4?P.relayStop:P.outlookStop}
function nextPoint(){return copy(target())}
function moveTo(p){
 if(!p)return;queue=(S.stage<6&&dist(p,target())<.34)?guidedPath(S.player,S.stage):walkPath(S.player,p);
 point=queue.shift()||null;wake();
}
function walkStep(to){
 if(segmentClear(S.player,to))return to;
 // Free keyboard movement slides along an obstruction rather than moving
 // the owl through a raised prop or projecting it to the far side.
 const x=[to[0],S.player[1]],z=[S.player[0],to[1]];
 if(segmentClear(S.player,x))return x;if(segmentClear(S.player,z))return z;
 return S.player;
}
function fly(end,seconds,height,hop=0.38){
 let a=clamp(S.t/seconds,0,1),f=ease(a),s=S.from??S.wren;
 S.wren=[lerp(s[0],end[0],f),lerp(s[1],end[1],f)];S.height=lerp(S.fromHeight??1.2,height,f)+(reduce?0:Math.sin(Math.PI*a)*hop);S.wrenYaw=turn(S.wrenYaw,angle(s,end),.16);S.bank=reduce?0:Math.sin(a*Math.PI)*.16;return a>=1
}
function flyAlong(waypoints,seconds,height,hop=.26){
 const a=clamp(S.t/seconds,0,1),u=ease(a)*waypoints.length,i=Math.min(waypoints.length-1,Math.floor(u)),f=u-i;
 const from=i?waypoints[i-1]:(S.from??S.wren),end=waypoints[i];
 S.wren=[lerp(from[0],end[0],f),lerp(from[1],end[1],f)];
 S.height=lerp(S.fromHeight??1.18,height,a)+(reduce?0:Math.sin(Math.PI*a)*hop);
 S.wrenYaw=turn(S.wrenYaw,angle(from,end),.20);S.bank=reduce?0:Math.sin(Math.PI*a)*.12;
 return a>=1;
}
function tick(dt){
 S.t+=dt;clock+=dt;
 let moving=false;
 if(keys.size){let x=0,z=0;for(let k of keys){if(k==='ArrowUp'||k==='w')z-=1;if(k==='ArrowDown'||k==='s')z+=1;if(k==='ArrowLeft'||k==='a')x-=1;if(k==='ArrowRight'||k==='d')x+=1}
  if(x||z){ // screen-relative axes for camera azimuth
    let vx=x*.83-z*.55,vz=-x*.55+z*.83,n=Math.hypot(vx,vz)||1;point=null;queue=[];let to=walkStep([S.player[0]+vx/n*dt*1.60,S.player[1]+vz/n*dt*1.60]);if(dist(S.player,to)>.0007){S.owlYaw=turn(S.owlYaw,angle(S.player,to),Math.min(1,dt*12));S.player=to;moving=true}
  }
 }else if(point){let d=dist(S.player,point);if(d<.035){S.player=copy(point);point=queue.shift()||null}else{let f=Math.min(1,dt*1.60/d),next=walkStep([lerp(S.player[0],point[0],f),lerp(S.player[1],point[1],f)]);if(dist(S.player,next)<.0007){point=null;queue=[];}else{S.owlYaw=turn(S.owlYaw,angle(S.player,next),Math.min(1,dt*13));S.player=next;moving=true}}}
 S.moving=moving;if(debug){S.walkSamples++;S.minClearance=Math.min(S.minClearance,clearance(S.player));}
 if(S.stage===0){
   S.wrenYaw=turn(S.wrenYaw,angle(S.wren,S.player),.12);S.tilt=reduce?0:Math.sin(S.t*4)*.045;
   if(dist(S.player,P.meet)<.24)phase(1)
 }else if(S.stage===1){
  // Friendly recognition: dip and bank, then fly ahead, rather than moving the visitor.
  if(S.t<.40){S.height=1.14+(reduce?0:.13*Math.sin(S.t/.40*Math.PI));S.tilt=reduce?0:.21*Math.sin(S.t/.40*Math.PI);S.bank=reduce?0:.10*Math.sin(S.t/.40*Math.PI)}
  else{let old=S.t;S.t-=.40;let done=fly(P.wrenRelay,1.0,1.24,.18);S.t=old;if(done)phase(2)}
 }else if(S.stage===2){
   S.wrenYaw=turn(S.wrenYaw,angle(S.wren,S.player),.16);S.bank=reduce?0:.13*Math.sin(S.t*4)*Math.exp(-S.t*.42);S.height=1.24+(reduce?0:.09*Math.sin(S.t*4)*Math.exp(-S.t*.48));
   if(dist(S.player,P.relayStop)<.24)phase(3)
 }else if(S.stage===3){
   let a=clamp(S.t/1.40,0,1);S.effect=ease(a);S.wrenYaw=turn(S.wrenYaw,angle(S.wren,P.relay),.15);S.height=1.24-(reduce?0:.10*Math.sin(a*Math.PI));S.tilt=reduce?0:.27*Math.sin(a*Math.PI);if(a>=1){S.relayTime=0;phase(4)}
 }else if(S.stage===4){
   S.relayTime+=dt;
   if(S.t<1.45)flyAlong([[-1.04,.03],[-.86,-.72],P.wrenLook],1.45,1.28,.22);
   else{S.wrenYaw=turn(S.wrenYaw,angle(S.wren,S.player),.18);S.bank=reduce?0:.05*Math.sin(S.t*2)}
   if(S.t>=1.45&&dist(S.player,P.outlookStop)<.24)phase(5)
 }else if(S.stage===5){
   S.effect=ease(clamp(S.t/1.65,0,1));S.wrenYaw=turn(S.wrenYaw,angle(S.wren,P.outlook),.16);S.height=1.28+(reduce?0:.14*Math.sin(S.effect*Math.PI));S.tilt=reduce?0:.08*Math.sin(S.t*4);if(S.t>=1.65){S.discovery=true;phase(6)}
 }else if(embedded){
  S.portalProgress=ease(clamp(S.t/1.38,0,1));S.portalReady=S.t>=1.38||reduce;
  if(S.t<1.2)fly(P.perch,1.2,1.19,.16);
 }else{
  // Wren now returns to a nearby perch. A visitor can stay, move, or leave.
  if(S.t<1.7)fly(P.perch,1.7,1.18,.26);else{S.wrenYaw=turn(S.wrenYaw,angle(S.wren,S.player),.12);S.bank=0;S.tilt=0}
  if(moving&&S.t>1.2){$('discovery').hidden=true;$('hint').hidden=false;$('hintText').textContent='The lookout is yours. Wren will stay nearby.'}
 }
 S.blink=!reduce&&((clock+1.2)%4.6)<.14;
 let animated=S.stage===1||S.stage===3||S.stage===5||(S.stage===4&&S.t<1.56)||(S.stage===6&&S.t<1.8);
 if(moving||animated)idle=0;else idle+=dt;
 return animated||moving||idle<(reduce?.15:5.0)
}
function paint(dt){
 points=scene.draw(S,dt,clock);
 const p=points.wren,tag=$('nameplate');tag.style.display=p.visible?'':'none';let x=p.x;const width=canvas.clientWidth;tag.style.left=clamp(x,56,Math.max(56,width-56))+'px';tag.style.top=(embedded?Math.max(29,p.y-16):p.y-15)+'px';
 // Nameplate is recognition only, never a click target.
 if(debug)window.__quiet={get state(){return S},get points(){return points},get stats(){return scene.stats},get idle(){return !raf}, get ground(){return nextPoint()}}
}
function frame(now){
 if(!scene||fallback||document.hidden){raf=0;last=0;return}
 let dt=last?Math.min(.065,(now-last)/1000):1/60;last=now;
 const active=tick(dt);paint(dt);
 if(embedded&&S.portalReady&&!portalSent){portalSent=true;let snapshot=null;try{snapshot=canvas.toDataURL('image/webp',.85)}catch{}relayToParent('wren:portal',{snapshot});raf=0;last=0;return}
 if(active)raf=requestAnimationFrame(frame);else{raf=0;last=0}
}
function fallbackMode(){
 if(fallback)return;fallback=true;relayToParent('wren:ready');cancelAnimationFrame(raf);raf=0;scene?.dispose();$('load').hidden=true;$('fallback').hidden=false;canvas.hidden=true;$('nameplate').hidden=true;$('hint').hidden=true;$('assist').hidden=true;updateUI();
 $('fallback-next').onclick=()=>{if(S.stage===0)phase(2);else if(S.stage<4)phase(4);else if(S.stage<6){S.discovery=true;phase(6);if(embedded)relayToParent('wren:portal')}else{fresh();updateUI()}$('assist').hidden=true;$('hint').hidden=true}
}
if(embedded){const link=document.querySelector('.home');link.setAttribute('aria-label','Skip to the 3D world');link.innerHTML='↗ <span>Skip</span>';link.onclick=e=>{e.preventDefault();relayToParent('wren:direct')}}
$('assist').onclick=()=>{if(fallback)return;moveTo(nextPoint())};
$('stay').onclick=()=>{$('discovery').hidden=true;if(!fallback){$('hint').hidden=false;$('hintText').textContent='The lookout is yours. Wren will stay nearby.';canvas.focus({preventScroll:true})}else $('fallback-next').focus()};
$('restart').onclick=()=>{fresh();if(fallback){$('hint').hidden=true;$('assist').hidden=true}};
canvas.addEventListener('pointerdown',e=>{
 if(fallback||e.button>0)return;e.preventDefault();canvas.focus({preventScroll:true});const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
 if(points.wren?.visible&&Math.hypot(x-points.wren.x,y-(points.wren.y+24))<45&&S.stage<6){moveTo(nextPoint());return}
 let p=scene.groundAt(e.clientX,e.clientY);if(p)moveTo(p)
});
canvas.addEventListener('keydown',e=>{let k=e.key.length===1?e.key.toLowerCase():e.key;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d'].includes(k)){e.preventDefault();keys.add(k);wake()}else if(k==='Enter'||k===' '){e.preventDefault();moveTo(nextPoint())}});
canvas.addEventListener('keyup',e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key));canvas.addEventListener('blur',()=>{keys.clear()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;last=0;keys.clear()}else wake()});
try{
 if(params.has('fallback'))throw Error('fallback requested');
 scene=makeScene(canvas,reduce,fallbackMode);$('load').hidden=true;fresh();relayToParent('wren:ready');
 new ResizeObserver(()=>{if(scene&&!fallback){scene.resize();wake()}}).observe(canvas)
}catch(err){console.warn('Wren encounter fallback',err);fresh();fallbackMode()}
