// Wren is a bounded, authored guide, not a live chatbot. State transitions
// depend on visitor proximity; no forced player movement, timers to advance
// a waiting visitor, or hidden data sharing.
import {makeScene,positions as P} from './scene.js';
const $=id=>document.getElementById(id),canvas=$('scene'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,params=new URLSearchParams(location.search);
const copy=a=>a.slice(),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),ease=t=>t*t*(3-2*t);
function angle(a,b){return Math.atan2(b[0]-a[0],b[1]-a[1])}
function turn(a,b,p){return a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*p}
const embedded=params.get("embed")==="home"&&parent!==window;
const relayToParent=(type,payload={})=>{if(embedded)parent.postMessage({type,...payload},location.origin)};
let portalSent=false;
let S,scene=null,raf=0,last=0,idle=0,clock=0,point=null,keys=new Set(),fallback=false,points={};
let messages=[
 'A scout is waiting. Tap the path beside her.',
 'Wren noticed you. Follow her down the path.',
 'Approach the dark relay.',
 'Wren is waking the signal…',
 'Follow the lanterns to the outlook.',
 'Look up. She has found something.',
 'The makers’ constellation is yours to explore.'
];
const zones=[[-3.15,2.2,.33],[-3.25,0,.38],[-2.9,-2.5,.36],[-1.6,-4,.30],[1.5,-4.35,.32],[3,-2.8,.31],[3.08,.1,.3],[2.6,3,.28],[-1.75,.75,.44],[.95,-2.55,.50]];
function safe(p){
 let [x,z]=p,r=Math.sqrt(x*x/(3.68**2)+z*z/(4.69**2));if(r>1){x/=r;z/=r}
 for(const [a,b,min] of zones){let dx=x-a,dz=z-b,d=Math.hypot(dx,dz);if(d<min){if(d<.001){dx=0;dz=1;d=1}x=a+dx/d*min;z=b+dz/d*min}}
 return [x,z]
}
function fresh(){
 S={stage:0,t:0,player:copy(P.start),wren:[P.meet[0]-.3,P.meet[1]-.35],height:1.18,owlYaw:angle(P.start,P.meet),wrenYaw:angle(P.meet,P.start),moving:false,bank:0,tilt:0,blink:false,effect:0,relayTime:0,discovery:false};
 portalSent=false;document.body.classList.remove("portal-open");point=null;keys.clear();idle=0;clock=0;last=0;updateUI();wake()
}
function updateUI(){
 $('hintText').textContent=messages[S.stage];$('status').textContent=messages[S.stage];
 const done=S.stage===6;$('discovery').hidden=!done||embedded;$('hint').hidden=done||fallback;
 [...$('progress').children].forEach((v,i)=>{let n=S.stage===6?3:S.stage>=4?2:S.stage>=2?1:0;v.className=i<n?'done':i===n?'current':''});
 $('assist').hidden=done||fallback;$('assist').innerHTML=S.stage>=4?'To the outlook <span>→</span>':'Follow Wren <span>→</span>';
 if(fallback){let idx=S.stage===0?0:S.stage<4?1:S.stage<6?2:3;$('fallback-content').textContent=[messages[0],'Wren dips her wings, glides to an unlit stone relay, and wakes its mint signal.','The path lights up. Wren leads you to a brass observatory.','A constellation of five islands emerges above the observatory. The crew’s work is all connected.'][idx];$('fallback-next').textContent=['Approach Wren','Follow the light','Visit the outlook','Restart encounter'][idx];$('fallback-next').focus()}
}
function phase(n){
 S.stage=n;S.t=0;S.effect=0;if(embedded&&n===6){S.portal=true;S.portalProgress=0;document.body.classList.add('portal-open');$('status').textContent='Entering the 3D world.';}S.from=copy(S.wren);S.fromHeight=S.height;idle=0;updateUI()
}
function wake(){if(fallback||!scene||document.hidden)return;idle=0;if(!raf){last=0;raf=requestAnimationFrame(frame)}}
function target(){return S.stage===0?P.meet:S.stage<4?P.relay:P.outlook}
function nextPoint(){let p=target();if(S.stage===2)return [p[0]+.33,p[1]+.55];if(S.stage>=4)return [p[0]-.48,p[1]+1.04];return copy(p)}
function moveTo(p){point=safe(p);wake()}
function fly(end,seconds,height,hop=0.38){
 let a=clamp(S.t/seconds,0,1),f=ease(a),s=S.from??S.wren;
 S.wren=[lerp(s[0],end[0],f),lerp(s[1],end[1],f)];S.height=lerp(S.fromHeight??1.2,height,f)+(reduce?0:Math.sin(Math.PI*a)*hop);S.wrenYaw=turn(S.wrenYaw,angle(s,end),.16);S.bank=reduce?0:Math.sin(a*Math.PI)*.16;return a>=1
}
function tick(dt){
 S.t+=dt;clock+=dt;
 let moving=false;
 if(keys.size){let x=0,z=0;for(let k of keys){if(k==='ArrowUp'||k==='w')z-=1;if(k==='ArrowDown'||k==='s')z+=1;if(k==='ArrowLeft'||k==='a')x-=1;if(k==='ArrowRight'||k==='d')x+=1}
  if(x||z){ // screen-relative axes for camera azimuth
    let vx=x*.83-z*.55,vz=-x*.55+z*.83,n=Math.hypot(vx,vz)||1;point=null;let to=safe([S.player[0]+vx/n*dt*1.75,S.player[1]+vz/n*dt*1.75]);S.owlYaw=turn(S.owlYaw,angle(S.player,to),Math.min(1,dt*12));S.player=to;moving=true
  }
 }else if(point){let d=dist(S.player,point);if(d<.045){point=null}else{let f=Math.min(1,dt*1.78/d),next=safe([lerp(S.player[0],point[0],f),lerp(S.player[1],point[1],f)]);if(dist(S.player,next)<.0007)point=null;else{S.owlYaw=turn(S.owlYaw,angle(S.player,next),Math.min(1,dt*13));S.player=next;moving=true}}}
 S.moving=moving;
 if(S.stage===0){
   S.wrenYaw=turn(S.wrenYaw,angle(S.wren,S.player),.12);S.tilt=reduce?0:Math.sin(S.t*4)*.045;
   if(dist(S.player,P.meet)<.55)phase(1)
 }else if(S.stage===1){
  // Friendly recognition: dip and bank, then fly ahead, rather than moving the visitor.
  if(S.t<.65){S.height=1.18+.19*Math.sin(S.t/.65*Math.PI);S.tilt=reduce?0:.24*Math.sin(S.t/.65*Math.PI);S.bank=reduce?0:.14*Math.sin(S.t/.65*Math.PI)}
  else{let old=S.t;S.t-=.65;let done=fly([P.relay[0]-.46,P.relay[1]-.26],1.65,1.27);S.t=old;if(done)phase(2)}
 }else if(S.stage===2){
   S.wrenYaw=turn(S.wrenYaw,angle(S.wren,S.player),.16);S.bank=reduce?0:.13*Math.sin(S.t*4)*Math.exp(-S.t*.42);S.height=1.27+(reduce?0:.14*Math.sin(S.t*4)*Math.exp(-S.t*.48));
   if(dist(S.player,P.relay)<.83)phase(3)
 }else if(S.stage===3){
   let a=clamp(S.t/1.65,0,1);S.effect=ease(a);S.wrenYaw=turn(S.wrenYaw,angle(S.wren,P.relay),.15);S.height=1.27-.24*Math.sin(a*Math.PI);S.tilt=reduce?0:.27*Math.sin(a*Math.PI);if(a>=1){S.relayTime=0;phase(4)}
 }else if(S.stage===4){
   S.relayTime+=dt;
   if(S.t<2.0)fly([P.outlook[0]-.82,P.outlook[1]+.53],2.0,1.31,.56);
   else{S.wrenYaw=turn(S.wrenYaw,angle(S.wren,S.player),.18);S.bank=reduce?0:.05*Math.sin(S.t*2)}
   if(S.t>=2&&dist(S.player,P.outlook)<1.33)phase(5)
 }else if(S.stage===5){
   S.effect=ease(clamp(S.t/2.2,0,1));S.wrenYaw=turn(S.wrenYaw,angle(S.wren,P.outlook),.16);S.height=1.31+.4*Math.sin(S.effect*Math.PI);S.tilt=reduce?0:.08*Math.sin(S.t*4);if(S.t>=2.2){S.discovery=true;phase(6)}
 }else if(embedded){
  S.portalProgress=ease(clamp(S.t/1.38,0,1));S.portalReady=S.t>=1.38||reduce;
  if(S.t<1.2)fly(P.perch,1.2,1.19,.16);
 }else{
  // Wren now returns to a nearby perch. A visitor can stay, move, or leave.
  if(S.t<1.7)fly(P.perch,1.7,1.18,.26);else{S.wrenYaw=turn(S.wrenYaw,angle(S.wren,S.player),.12);S.bank=0;S.tilt=0}
  if(moving&&S.t>1.2){$('discovery').hidden=true;$('hint').hidden=false;$('hintText').textContent='The lookout is yours. Wren will stay nearby.'}
 }
 S.blink=!reduce&&((clock+1.2)%4.6)<.14;
 let animated=S.stage===1||S.stage===3||S.stage===5||(S.stage===4&&S.t<2.1)||(S.stage===6&&S.t<1.8);
 if(moving||animated)idle=0;else idle+=dt;
 return animated||moving||idle<(reduce?.15:5.0)
}
function paint(dt){
 points=scene.draw(S,dt,clock);
 const p=points.wren,tag=$('nameplate');tag.style.display=p.visible?'':'none';tag.style.left=p.x+'px';tag.style.top=(embedded?Math.max(29,p.y-8):p.y-8)+'px';
 // Nameplate is recognition only, never a click target.
 if(params.has('debug'))window.__quiet={get state(){return S},get points(){return points},get stats(){return scene.stats},get idle(){return !raf}, get ground(){return nextPoint()}}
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
 if(points.wren&&Math.hypot(x-points.wren.x,y-(points.wren.y+24))<48&&S.stage<6){moveTo(nextPoint());return}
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
