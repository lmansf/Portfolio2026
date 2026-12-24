// Hands-on Fraud Foundry. Gestures are teaching metaphors, not access to a real scorer.
import {makeOperatorScene} from './operator-scene.js';
const $=id=>document.getElementById(id),scene=$('op-scene'),grip=$('op-grip'),assist=$('op-assist'),next=$('op-next'),reset=$('op-reset');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const orders=[
 {name:'A',id:'DEMO-001',rule:false,model:true,truth:true,title:'The rules missed it.',detail:'The fictional checkout passed the rules, but the independent audit flagged it. The delayed fictional outcome is fraud.'},
 {name:'B',id:'DEMO-002',rule:false,model:false,truth:false,title:'A good order passed both.',detail:'Both detectors left this legitimate fictional order unflagged. Good orders need to get through.'},
 {name:'C',id:'DEMO-003',rule:false,model:true,truth:false,title:'The model raised a false alarm.',detail:'The fictional checkout passed the rules, was flagged by the independent model, and was actually legitimate. A more sensitive detector can flag good orders.'}
];
const phases=[
 {action:'drag',tag:'DRAG',station:1,from:0,to:1,step:'01 / 05 · INTAKE',title:'Slide the packet into the brass gate.',hint:'Touch and drag the glowing packet along the rail.',exTitle:'A checkout arrives.',ex:'The Python generator made simulated checkouts in time order. One transaction ID follows this example through the system.'},
 {action:'lever',tag:'PULL ↓',station:1,step:'02 / 05 · RULES',title:'Pull the brass lever down.',hint:'Grab the gold handle and pull toward the bottom of the screen.',exTitle:'Rules at checkout.',ex:'Weighted rules produced a score, reason codes and a decision. If scoring exceeded 150 ms, the original checkout logic failed open.'},
 {action:'drag',tag:'DRAG',station:2,from:1,to:2,step:'03 / 05 · LEDGER',title:'Deliver the packet to the data vault.',hint:'Slide the same order onto the glowing Supabase dock.',exTitle:'Keep the same ID.',ex:'The transaction, rule decision, checkout response and simulated truth were stored together in Supabase, so the second detector could audit the same order.'},
 {action:'hold',tag:'HOLD',station:3,step:'04 / 05 · AUDIT',title:'Hold the violet model core.',hint:'Press and hold until the audit meter fills. Release any time to pause.',exTitle:'An independent second detector.',ex:'The newer model logged its probability, flag and scoring time beside the rules, using the same transaction ID. Airflow retrained it weekly.'},
 {action:'clock',tag:'WIND →',station:4,step:'05 / 05 · DELAYED LABEL',title:'Wind the brass clock to reveal truth.',hint:'Swipe across the clock face; you can wind it in several small turns.',exTitle:'The truth comes later.',ex:'Chargeback-like fraud labels in the actual simulation arrived 5–60 days later for fraud that got through. Here we fast-forward to each fictional order’s known outcome.'},
 {action:'done',tag:'',station:4,step:'SHIFT COMPLETE',title:'Order evaluated.',hint:'Mint rings = correct; amber = mismatch. Try another order.',exTitle:'Compare both scorers.',ex:'The fictional outcome helps distinguish a correct flag from a false alarm. The measured cohort below reports what the original pipeline actually achieved.'}
];
const nodePos=[[-2.35,-1.35],[0,-1.35],[2.35,-1.35],[2.35,1.35],[0,1.35]];
const overview={x:0,y:.35,z:0,zoom:1};
function closeView(i){const p=nodePos[i];return {x:p[0],y:i===4?.98:1.03,z:p[1],zoom:Math.min(scene.clientWidth/150,2.08)};}
const visited=new Set(),sampleBtns=[...document.querySelectorAll('[data-order]')],bars=[...$('op-progress').children];
let order=0,phase=0,busy=false,gesture=null,animFrame=0,holdFrame=0,epoch=0,visual=null,rulesDone=false,ledgerDone=false,modelDone=false,truthDone=false;
let s={},overlayKey='',chargeText='',clockText='',keyboardFocus=false;
const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n)),ease=t=>t*t*(3-2*t),lerp=(a,b,t)=>a+(b-a)*t;
const points2D=[[74,83],[170,83],[266,83],[266,169],[170,169]];
function fallbackPoints(){
 const w=scene.clientWidth||1,h=scene.clientHeight||1,k=Math.min(w/340,h/260),dx=(w-340*k)/2,dy=(h-260*k)/2;
 const xy=(x,y)=>({x:dx+x*k,y:dy+y*k});
 const A=points2D[s.from],B=points2D[s.to],D=points2D[s.dock??1];
 return{w,h,packet:xy(lerp(A[0],B[0],s.t),lerp(A[1],B[1],s.t)-s.lift*12),destination:xy(D[0],D[1]),lever:xy(186,80+s.lever*18),hold:xy(266,179),clock:xy(170,179)};
}
function fallbackRender(){
 const a=points2D[s.from],b=points2D[s.to],x=lerp(a[0],b[0],s.t),y=lerp(a[1],b[1],s.t)-s.lift*12;
 $('svg-packet').setAttribute('transform',`translate(${x} ${y})`);$('svg-packet').setAttribute('visibility',s.reveal>=.99?'hidden':'visible');$('svg-packet').setAttribute('fill',s.to>=4?'#dec194':s.to>=3?'#bdafea':'#9ce6cd');
 $('svg-lever').setAttribute('transform',`rotate(${s.lever*85} 186 101)`);$('svg-core').setAttribute('transform',`rotate(${s.charge*540} 266 179)`);
 $('svg-clock').setAttribute('transform',`rotate(${s.clock*650} 170 179)`);
 $('svg-truth').setAttribute('visibility',s.reveal>0?'visible':'hidden');$('svg-truth').setAttribute('fill',s.truth?'#e6bf7c':'#9ce6cd');
}
function getPoints(){return visual?visual.points():fallbackPoints();}
function overlay(){
 const p=phases[phase],hidden=busy||phase===5;
 const key=phase+':'+busy;if(key!==overlayKey){overlayKey=key;grip.hidden=hidden;grip.disabled=hidden;grip.dataset.action=p.action;$('grip-tag').textContent=p.tag;
 grip.setAttribute('aria-label',p.title+' '+p.hint+' Press Enter for gesture assist.');
 $('op-drop').hidden=hidden||p.action!=='drag';$('op-guide').style.visibility=!hidden&&p.action==='drag'?'visible':'hidden';}
 if(hidden)return;const pts=getPoints();
 const pos=p.action==='drag'?pts.packet:p.action==='lever'?pts.lever:p.action==='hold'?pts.hold:pts.clock;
 if(!hidden){const half=pts.w<336?31:pts.w<510?35:38;grip.style.left=clamp(pos.x,half,pts.w-half)+'px';grip.style.top=clamp(pos.y,half,pts.h-half)+'px';}
 const isDrag=!hidden&&p.action==='drag';
 if(isDrag){const d=pts.destination;$('op-drop').style.left=d.x+'px';$('op-drop').style.top=d.y+'px';
  $('op-guide').setAttribute('viewBox',`0 0 ${pts.w} ${pts.h}`);
  const dx=d.x-pts.packet.x,dy=d.y-pts.packet.y,dist=Math.hypot(dx,dy),m=dist?Math.min(20,dist*.28):0;
  const A={x:pts.packet.x+dx/(dist||1)*m,y:pts.packet.y+dy/(dist||1)*m},B={x:d.x-dx/(dist||1)*m,y:d.y-dy/(dist||1)*m};
  $('op-route').setAttribute('d',`M${A.x} ${A.y}L${B.x} ${B.y}`);
 }
}
function draw(){
 if(visual)visual.render(s);else fallbackRender();overlay();
 if(phase===3){const v=Math.round(s.charge*100)+'%';if(v!==chargeText){chargeText=v;$('op-charge-fill').style.width=v;}}
 if(phase===4){const v='DAY '+String(Math.round(s.clock*60)).padStart(2,'0');if(v!==clockText){clockText=v;$('op-day').textContent=v;}}
}
function viewAt(p){return p.action==='lever'||p.action==='hold'||p.action==='clock'?closeView(p.station):{...overview};}
function mixView(from,to,k){return{x:lerp(from.x,to.x,k),y:lerp(from.y,to.y,k),z:lerp(from.z,to.z,k),zoom:lerp(from.zoom,to.zoom,k)}}
function receipt(el,txt,style=''){el.textContent=txt;el.className=style;}
function refreshUI(){
 const p=phases[phase],o=orders[order];$('op-step').textContent=p.step;$('op-objective').textContent=phase===5?o.title:p.title;$('op-hint').textContent=p.hint;
 $('viewtag').textContent=phase===5?'END':String(phase+1).padStart(2,'0');
 $('op-explain-tag').textContent=p.step;$('op-explain-title').textContent=p.exTitle;$('op-explain').textContent=p.ex;
 bars.forEach((b,i)=>{b.className=i<phase?'done':i===phase?'active':''});
 receipt($('op-rules'),rulesDone?(o.rule?'FLAG':'PASS'):'—',rulesDone?(o.rule?'flag':'clear'):'');
 receipt($('op-ledger'),ledgerDone?'SAVED':'—',ledgerDone?'clear':'');
 receipt($('op-model'),modelDone?(o.model?'FLAG':'PASS'):'—',modelDone?(o.model?'flag':'clear'):'');
 receipt($('op-truth'),truthDone?(o.truth?'FRAUD':'GOOD'):'—',truthDone?(o.truth?'flag':'clear'):'');
 $('op-time').hidden=phase!==4;$('op-charge').hidden=phase!==3;
 $('op-outcome').hidden=!truthDone;next.hidden=phase!==5;assist.hidden=phase===5;assist.disabled=busy;next.disabled=busy;
 $('op-order').textContent=o.id;$('op-sample-legend').textContent=`Fictional orders · ${visited.size} of ${orders.length} revealed`;
 sampleBtns.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===order));b.dataset.visited=String(visited.has(i));if(visited.has(i))b.setAttribute('aria-label',`Order ${orders[i].name}, revealed`);else b.setAttribute('aria-label',`Order ${orders[i].name}`);});
}
function journal(n,title,detail){
 const li=document.createElement('li'),label=document.createElement('span'),content=document.createElement('div'),b=document.createElement('b'),small=document.createElement('small');
 label.className='journal-number';label.textContent=String(n).padStart(2,'0');b.textContent=title;small.textContent=detail;content.append(b,small);li.append(label,content);$('op-journal').append(li);
}
function stopAnim(){epoch++;cancelAnimationFrame(animFrame);animFrame=0;cancelAnimationFrame(holdFrame);holdFrame=0;}
function settleGesture(){
 if(gesture){const id=gesture.id;gesture=null;grip.classList.remove('dragging');try{if(grip.hasPointerCapture(id))grip.releasePointerCapture(id);}catch(_){}}
 cancelAnimationFrame(holdFrame);holdFrame=0;
}
function setBusy(v){busy=v;assist.disabled=v;next.disabled=v;overlay();if(!v&&keyboardFocus){keyboardFocus=false;(phase===5?next:grip).focus({preventScroll:true});}}
function animate(ms,action,done){
 setBusy(true);const id=++epoch;cancelAnimationFrame(animFrame);
 if(reduced.matches||ms===0){action(1);draw();animFrame=0;done?.();return;}
 let start=null;
 function tick(now){if(id!==epoch)return;if(start===null)start=now;const t=clamp((now-start)/ms);action(ease(t));draw();if(t<1)animFrame=requestAnimationFrame(tick);else{animFrame=0;done?.();}}
 animFrame=requestAnimationFrame(tick);
}
function enter(n){
 phase=n;const p=phases[n];s.active=p.station;s.dock=p.to??p.station;s.scan=0;s.lift=0;
 if(p.action==='drag'){s.from=p.from;s.to=p.to;s.t=0;}
 if(n===1){s.from=1;s.to=1;s.t=1;}
 if(n===3){s.from=3;s.to=3;s.t=1;}
 if(n===4||n===5){s.from=4;s.to=4;s.t=1;}
 const start={...s.view},dest=viewAt(p);refreshUI();
 const same=Object.keys(start).every(k=>Math.abs(start[k]-dest[k])<.001);
 if(same){s.view=dest;setBusy(false);draw();}
 else animate(440,t=>{s.view=mixView(start,dest,t)},()=>{setBusy(false);draw();});
}
function resetOrder(i=order){
 stopAnim();settleGesture();order=i;phase=0;busy=false;keyboardFocus=false;overlayKey='';chargeText='';clockText='';rulesDone=ledgerDone=modelDone=truthDone=false;
 s={from:0,to:1,t:0,lift:0,dock:1,active:1,lever:0,charge:0,clock:0,truth:false,reveal:0,scan:0,scanStation:0,view:{...overview}};
 $('op-journal').replaceChildren();journal(0,'Packet ready','Fictional input · no transaction submitted');$('op-outcome').dataset.fraud='false';
 refreshUI();draw();
}
function scanAt(station,done){
 s.scanStation=station;
 animate(490,t=>{s.scan=t},()=>{s.scan=0;done();});
}
function courier(a,b,focus,done){
 const start={...s.view},dest=closeView(focus);s.from=a;s.to=b;s.t=0;
 animate(850,t=>{s.t=t;s.lift=Math.sin(t*Math.PI)*.24;s.view=mixView(start,dest,t)},()=>{s.lift=0;s.t=1;s.view=dest;done();});
}
function completeDrag(){
 const n=phase,start=s.t,lift=s.lift;
 animate(Math.abs(1-start)<.001&&Math.abs(lift)<.001?0:240,t=>{s.t=lerp(start,1,t);s.lift=lerp(lift,0,t)},()=>{
  if(n===0){journal(1,'Order reached checkout rules',orders[order].id+' arrived at the gate');enter(1);}
  else{
   ledgerDone=true;refreshUI();journal(3,'Ledger committed','Same ID '+orders[order].id+' · Supabase');
   scanAt(2,()=>courier(2,3,3,()=>enter(3)));
  }
 });
}
function completeLever(){
 const pull=s.lever;
 animate(pull>=.999?0:170,t=>{s.lever=lerp(pull,1,t)},()=>{
  rulesDone=true;refreshUI();journal(2,'Checkout rule: '+(orders[order].rule?'FLAG':'PASS'),'Original rules · fictional decision');
  scanAt(1,()=>enter(2));
 });
}
function completeHold(){
 s.charge=1;modelDone=true;refreshUI();journal(4,'Independent audit: '+(orders[order].model?'FLAG':'PASS'),'Newer model · fictional audit result');
 scanAt(3,()=>courier(3,4,4,()=>enter(4)));
}
function reveal(){
 truthDone=true;s.truth=orders[order].truth;s.rulesFlag=orders[order].rule;s.modelFlag=orders[order].model;visited.add(order);
 const o=orders[order];$('op-outcome').dataset.fraud=String(o.truth);$('op-verdict-label').textContent=o.truth?'FICTIONAL LABEL · FRAUD':'FICTIONAL LABEL · LEGITIMATE';$('op-verdict-title').textContent=o.title;$('op-verdict-detail').textContent=o.detail;
 journal(5,'Truth: '+(o.truth?'FRAUD':'LEGITIMATE'),'Fictional outcome revealed · compare both detectors');
 refreshUI();$('op-step').textContent='LABEL REVEALED';$('op-objective').textContent='The vault opens.';$('op-hint').textContent=o.truth?'Fictional truth: fraud. See which detector caught it.':'Fictional truth: legitimate. See which detector got it right.';
 animate(820,t=>{s.reveal=t},()=>{const id=epoch;if(reduced.matches)enter(5);else setTimeout(()=>{if(epoch===id)enter(5);},340);});
}
function completeClock(){
 const v=s.clock;
 animate(v>=.999?0:170,t=>{s.clock=lerp(v,1,t)},reveal);
}
function completeCurrent(){
 settleGesture();
 if(phase===0||phase===2)completeDrag();
 else if(phase===1)completeLever();
 else if(phase===3)completeHold();
 else if(phase===4)completeClock();
}
function assistNow(){
 if(busy||phase===5)return;
 settleGesture();const action=phases[phase].action;
 const key=action==='drag'?'t':action==='lever'?'lever':action==='hold'?'charge':'clock',value=s[key];
 animate(action==='drag'?500:430,t=>{s[key]=lerp(value,1,t);if(action==='drag')s.lift=Math.sin(t*Math.PI)*.20},completeCurrent);
}
function holdTick(g,now){
 if(gesture!==g)return;
 if(!g.begin)g.begin=now;
 s.charge=clamp(g.start+(now-g.begin)/1000);draw();
 if(s.charge>=1)completeCurrent();
 else holdFrame=requestAnimationFrame(t=>holdTick(g,t));
}
grip.addEventListener('contextmenu',ev=>ev.preventDefault());
grip.addEventListener('pointerdown',ev=>{
 if(busy||phase===5||gesture||ev.button>0)return;
 ev.preventDefault();const p=phases[phase],pts=getPoints();
 const g={id:ev.pointerId,action:p.action,x:ev.clientX,y:ev.clientY,lastX:ev.clientX,lastY:ev.clientY,start:p.action==='lever'?s.lever:p.action==='hold'?s.charge:p.action==='clock'?s.clock:s.t,dx:pts.destination.x-pts.packet.x,dy:pts.destination.y-pts.packet.y};
 gesture=g;grip.classList.add('dragging');grip.setPointerCapture(ev.pointerId);
 if(p.action==='hold')holdFrame=requestAnimationFrame(t=>holdTick(g,t));
});
grip.addEventListener('pointermove',ev=>{
 const g=gesture;if(!g||g.id!==ev.pointerId||busy)return;ev.preventDefault();
 const dx=ev.clientX-g.x,dy=ev.clientY-g.y;
 if(g.action==='drag'){const len2=g.dx*g.dx+g.dy*g.dy||1;s.t=clamp(g.start+(dx*g.dx+dy*g.dy)/len2);s.lift=.16+Math.sin(s.t*Math.PI)*.16;}
 else if(g.action==='lever'){s.lever=clamp(g.start+(dy+Math.abs(dx)*.20)/55);}
 else if(g.action==='clock'){const dist=Math.hypot(ev.clientX-g.lastX,ev.clientY-g.lastY);s.clock=clamp(s.clock+dist/110);if(s.clock>=1){draw();completeCurrent();return;}}
 g.lastX=ev.clientX;g.lastY=ev.clientY;
 if(g.action!=='hold')draw();
});
function release(ev,cancel=false){
 const g=gesture;if(!g||g.id!==ev.pointerId)return;settleGesture();
 if(g.action==='drag'){
  if(!cancel&&s.t>=.77){completeCurrent();return;}
  const start=s.t,lift=s.lift;
  animate(230,t=>{s.t=lerp(start,0,t);s.lift=lerp(lift,0,t)},()=>{setBusy(false);draw();$('op-hint').textContent='Packet returned. Slide it all the way to the glowing dock.';});
 }else if(g.action==='lever'){
  if(!cancel&&s.lever>=.72){completeCurrent();return;}
  const start=s.lever;animate(210,t=>{s.lever=lerp(start,0,t)},()=>{setBusy(false);draw();$('op-hint').textContent='Pull the handle a little farther down.';});
 }else if(g.action==='clock'){
  if(!cancel&&s.clock>=.98)completeCurrent();
  else{draw();$('op-hint').textContent='Keep winding the clock; your progress is saved.';}
 }else if(g.action==='hold'){
  draw();if(s.charge<1)$('op-hint').textContent='Hold again to complete the audit; your charge is saved.';
 }
}
grip.addEventListener('pointerup',ev=>release(ev));grip.addEventListener('pointercancel',ev=>release(ev,true));grip.addEventListener('lostpointercapture',ev=>release(ev,true));
grip.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();keyboardFocus=true;assistNow();}});
grip.addEventListener('click',ev=>{if(ev.detail===0&&!gesture){keyboardFocus=true;assistNow();}});
assist.addEventListener('click',ev=>{if(ev.detail===0)keyboardFocus=true;assistNow();});
function newShift(i,keyboard=false){
 resetOrder(i);
 // On a small screen the next-order control may have been reached by scrolling.
 // Keep the new objective and physical packet in view, only when necessary.
 const header=document.querySelector('.op-instruction').getBoundingClientRect(),g=grip.getBoundingClientRect();
 if(header.top<0||g.bottom>innerHeight||g.top<0)document.querySelector('.op-machine').scrollIntoView({block:'start',behavior:'auto'});
 if(keyboard)grip.focus({preventScroll:true});
}
reset.addEventListener('click',ev=>newShift(order,ev.detail===0));
next.addEventListener('click',ev=>{const n=orders.findIndex((_,i)=>!visited.has(i));newShift(n<0?(order+1)%orders.length:n,ev.detail===0);});
sampleBtns.forEach((b,i)=>b.addEventListener('click',ev=>newShift(i,ev.detail===0)));
document.addEventListener('visibilitychange',()=>{if(document.hidden&&gesture)release({pointerId:gesture.id},true);});
reduced.addEventListener('change',()=>{if(reduced.matches&&phase<5&&!busy){s.view=viewAt(phases[phase]);draw();}});
new ResizeObserver(()=>{if(!visual)overlay();}).observe(scene);
resetOrder();
makeOperatorScene(scene,$('op-canvas'),()=>overlay(),()=>{visual=null;scene.classList.remove('webgl');draw();}).then(v=>{visual=v;scene.classList.add('webgl');draw();}).catch(()=>{scene.classList.remove('webgl');draw();});
if(new URLSearchParams(location.search).has('debug'))window.__operator={
 get state(){return{order,phase,action:phases[phase].action,busy,rulesDone,ledgerDone,modelDone,truthDone,t:s.t,lever:s.lever,charge:s.charge,clock:s.clock,reveal:s.reveal,view:{...s.view},visited:[...visited]};},
 get points(){return getPoints();},get stats(){return visual?.stats()??{renderer:'SVG'};}
};
