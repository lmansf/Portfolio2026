// A fictional miniature story about the everyday work of keeping ticketing
// running. All illustrative props are invented; no real park records/system.
import { THREE as T } from './kit.js';
import { paintLit } from './models.js';
import { mergeGeometries } from './vendor/jsm/BufferGeometryUtils.js';
import { createPenguinCharacter } from './it-penguin-character.js';
const CENTER=[-5.28,1.51],YAW=Math.atan2(1.28,-.36),FLOOR=.06,END=18.75;
const MAT=new T.MeshStandardMaterial({vertexColors:true,roughness:.88,metalness:.04,emissive:'#314640',emissiveIntensity:.16});paintLit(MAT,.31);
const P={gold:'#c68e57',bronze:'#8c6847',stone:'#a6a18e',ink:'#253a40',blue:'#4c6d70',cream:'#f3e1b9',black:'#223439',white:'#e7ddc4',orange:'#e5a252',red:'#d17559',green:'#6fa792',ivory:'#f7e8ca'};
function add(a,g,c,x,y,z,s=[1,1,1],r=[0,0,0]){const n=g.index?g.toNonIndexed():g;if(n!==g)g.dispose();n.scale(...s);n.rotateX(r[0]);n.rotateY(r[1]);n.rotateZ(r[2]);n.translate(x,y,z);const p=n.attributes.position,C=new Float32Array(p.count*3),q=new T.Color(P[c]||c);for(let i=0;i<p.count;i++)q.toArray(C,i*3);n.setAttribute('color',new T.BufferAttribute(C,3));if(!n.attributes.uv)n.setAttribute('uv',new T.BufferAttribute(new Float32Array(p.count*2),2));a.push(n);}
const box=(a,w,h,d,c,x,y,z,r)=>add(a,new T.BoxGeometry(w,h,d),c,x,y,z,[1,1,1],r);
const ico=(a,r,c,x,y,z,s,n=0)=>add(a,new T.IcosahedronGeometry(r,n),c,x,y,z,s);
const cyl=(a,r,R,h,c,x,y,z,n=8,r0)=>add(a,new T.CylinderGeometry(r,R,h,n),c,x,y,z,[1,1,1],r0);
function batch(a,name,parent){const g=mergeGeometries(a);a.forEach(x=>x.dispose());g.computeBoundingSphere();const m=new T.Mesh(g,MAT);m.name='AboutSliceDetailITStory'+name;m.userData.noCollide=true;parent.add(m);return m;}
function device(g){
 const a=[];
 // Brass/sculpted ticket kiosk, matching the pavilion's basalt feet. Its
 // paper slot faces its little visitor and the player's natural approach.
 box(a,.53,.075,.44,'stone',.20,.07,.08);box(a,.42,.37,.30,'blue',.20,.28,.08);box(a,.46,.035,.34,'bronze',.20,.48,.08);box(a,.45,.32,.30,'ink',.20,.65,.08);
 box(a,.35,.22,.032,'gold',.20,.69,.248);box(a,.29,.16,.035,'blue',.20,.70,.272);
 for(let i=0;i<3;i++)box(a,.17-i*.038,.013,.01,'cream',.19,.747-i*.035,.294);
 box(a,.29,.052,.040,'bronze',.20,.52,.256);box(a,.24,.023,.035,'black',.20,.521,.285);
 box(a,.21,.032,.12,'gold',.20,.46,.29);
 // Ticket tray and service door inset (the technician fixes this pretend machine).
 box(a,.25,.19,.014,'bronze',.20,.285,.239);box(a,.22,.157,.012,'blue',.20,.285,.251);box(a,.06,.017,.016,'gold',.24,.31,.266);
 // Tiny turnstile: familiar entrance gate silhouette, not a second station.
 for(const x of [-.94,-.42]){box(a,.18,.07,.27,'stone',x,.095,-.22);box(a,.095,.63,.10,'ink',x,.39,-.22);box(a,.13,.042,.14,'gold',x,.72,-.22);}
 box(a,.67,.087,.13,'bronze',-.68,.78,-.22);box(a,.50,.038,.10,'cream',-.68,.83,-.22);
 // One small chevron in the arch to suggest the open gate, no text billboard.
 box(a,.10,.024,.025,'green',-.72,.79,-.145,[0,0,-.55]);box(a,.10,.024,.025,'green',-.64,.79,-.145,[0,0,.55]);
 // A compact service/waste paper tray in front of kiosk.
 box(a,.44,.065,.26,'bronze', .20,.11,.80);box(a,.39,.045,.21,'ink',.20,.15,.80);
 for(const x of [-.018,.418])box(a,.035,.18,.26,'blue',x,.13,.80);
 box(a,.41,.16,.035,'blue',.20,.13,.936);
 // Door of the technician's tiny recessed workshop, flush to rear pillar.
 box(a,.25,.54,.21,'ink',.72,.33,-.43);box(a,.20,.44,.035,'blue',.72,.33,-.309);box(a,.034,.08,.026,'gold',.77,.31,-.286);
 const m=batch(a,'Kiosk',g);m.userData.ticketControl=true;
 const b=[];ico(b,.055,'cream',0,0,0,[1,1,.44]);const signal=batch(b,'Signal',g);signal.position.set(.405,.72,.25);
 // One moving turnstile arm and a service access panel.
 const c=[];box(c,.40,.035,.045,'gold',-.185,0,0);const arm=batch(c,'GateArm',g);arm.position.set(-.42,.41,-.22);
 return{m,signal,arm};
}
function penguin(g){return createPenguinCharacter(g,MAT);}
function mechanic(g){
 const a=[];
 // A compact technician robot with amber cap, glass visor and toolbox.
 ico(a,.142,'blue',0,.26,0,[.93,1.02,.81],1);box(a,.22,.22,.14,'ink',0,.26,.04);box(a,.178,.11,.025,'gold',0,.285,.126);box(a,.122,.028,.03,'cream',0,.317,.142);
 ico(a,.113,'cream',0,.45,0,[1.10,.88,.83],1);box(a,.165,.045,.035,'ink',0,.454,.097);for(const x of [-.043,.043])box(a,.022,.023,.035,'green',x,.455,.117);
 ico(a,.123,'orange',0,.518,0,[1.1,.45,1.05],1);box(a,.22,.025,.12,'gold',0,.505,.053);
 for(const x of [-.08,.08]){box(a,.063,.12,.08,'ink',x,.123,0);box(a,.092,.045,.13,'bronze',x,.069,.037);}
 for(const x of [-.137,.137]){ico(a,.047,'gold',x,.34,0,[.8,1.35,.8]);ico(a,.042,'blue',x,.244,.032,[.8,1.25,.8]);}
 const m=batch(a,'Technician',g);
 const b=[];box(b,.04,.16,.045,'bronze',0,.075,0,[0,0,.4]);box(b,.10,.038,.045,'cream',0,.16,0);box(b,.035,.05,.045,'cream',-.034,.185,0);box(b,.035,.05,.045,'cream',.034,.185,0);const wrench=batch(b,'Tool',g);
 return{m,wrench};
}
function paper(g){
 // Opaque paper front/back, no alpha sprites, deterministic accordion strip.
 // One dynamic mesh is uploaded only while the gag is running.
 const N=42,arr=new Float32Array(N*12*3),cs=new Float32Array(arr.length),geo=new T.BufferGeometry(),p=new T.BufferAttribute(arr,3).setUsage(T.DynamicDrawUsage);geo.setAttribute('position',p);
 const light=new T.Color('#f6e7bf'),ink=new T.Color('#9e674b');for(let j=0;j<N;j++){for(let k=0;k<12;k++)(j%5===4?ink:light).toArray(cs,(j*12+k)*3);}geo.setAttribute('color',new T.BufferAttribute(cs,3));geo.setDrawRange(0,0);geo.boundingSphere=new T.Sphere(new T.Vector3(.20,.42,.43),1.18);
 const m=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}));m.name='AboutSliceDetailITStoryPaper';m.userData.noCollide=true;m.raycast=()=>{};m.visible=false;g.add(m);
 function update(f,t){const n=Math.max(0,Math.min(N,Math.round(f*N)));m.visible=n>0;geo.setDrawRange(0,n*12);if(!n)return;
  // Paper runs from slot down over the waste tray, ribbon rising into a
  // cartoon accordion before cascading down. Long strip, tiny footprint.
  const fall=ease((t-9.75)/1.05),point=(u,side)=>{const x=.20+.18*Math.sin(u*13.2)+side*.075,y=.52+Math.sin(u*Math.PI)*.79+Math.sin(u*24-t*7)*.052*u-.33*u,z=.29+.40*u+.055*Math.sin(u*19);return [mix(x,.20+.10*Math.sin(u*13)+side*.075,fall),mix(y,.18+.045*Math.sin(u*21),fall),mix(z,.80+.065*Math.sin(u*17),fall)];};
  let k=0;for(let j=0;j<n;j++){const a=point(j/N,-1),b=point(j/N,1),c=point((j+1)/N,-1),d=point((j+1)/N,1);for(const q of [a,b,c,b,d,c,a,c,b,b,c,d]){arr[k++]=q[0];arr[k++]=q[1];arr[k++]=q[2];}}p.needsUpdate=true;
 }
 return update;
}
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{const t=clamp(x);return t*t*(3-2*t);},mix=(a,b,t)=>a+(b-a)*t;
const pos=(m,x,z,y=FLOOR)=>m.position.set(x,y,z);
function travel(m,a,b,f,clock,ampl=.027){const t=ease(f);pos(m,mix(a[0],b[0],t),mix(a[1],b[1],t),FLOOR+ampl*Math.abs(Math.sin(clock*13)));m.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);m.rotation.z=ampl*2.2*Math.sin(clock*13);}
export function createTicketStory(parent,wrap,{isReduced=()=>false,requestDraw=()=>{},onDetails=()=>{},onApproach=()=>{},onEvent=()=>{}}={}){
 const group=new T.Group();group.name='AboutSliceDetailITTicketStory';group.position.set(CENTER[0],0,CENTER[1]);group.rotation.y=YAW;parent.add(group);
 // Replace the legacy cabinet, not stack a new booth over it. Retain its
 // exact authored footprint circles so navigation and route blockers persist.
 const legacy=parent.userData.career?.pos;if(legacy){group.userData.colliders=(legacy.userData.colliders||[]).map(([x,z,r])=>[x*legacy.scale.x,z*legacy.scale.z,r*legacy.scale.x]);legacy.removeFromParent();parent.userData.career.pos=null;}
 const k=device(group),p=penguin(group),r=mechanic(group),print=paper(group);
 const loose=[];box(loose,.10,.012,.065,'ivory',0,0,0);box(loose,.063,.014,.010,'gold',0,0,.016);const printed=batch(loose,'SinglePrintedTicket',group);printed.position.set(.30,.483,.35);printed.visible=false;
 const red=new T.MeshBasicMaterial({color:'#d97d5f',toneMapped:false}),green=new T.MeshBasicMaterial({color:'#8bc9a6',toneMapped:false});
 // We only need a very small light-like opaque indicator; no real lighting.
 k.signal.material=green;
 const ui=document.createElement('div');ui.className='tw-it-ticket-story';ui.hidden=true;
 ui.style.cssText='position:absolute;z-index:16;left:50%;bottom:116px;transform:translateX(-50%);max-width:calc(100% - 26px);width:max-content;padding:5px;display:flex;gap:5px;border:1px solid #af9a72;border-radius:14px;background:#263b3c;color:#f6ead5;box-shadow:0 3px 12px #101c255e;pointer-events:auto;align-items:center;font:600 13px system-ui,sans-serif';
 const action=document.createElement('button'),details=document.createElement('button');
 for(const b of [action,details]){b.type='button';b.style.cssText='border:0;border-radius:9px;padding:9px 11px;font:700 12px system-ui,sans-serif;touch-action:manipulation;white-space:nowrap;cursor:pointer';ui.append(b);}
 action.style.background='#ead4a5';action.style.color='#293c3b';details.style.background='#496061';details.style.color='#fff2d6';details.textContent='Project details';action.textContent='Watch ticket story · F';
 ui.style.display='none';wrap.append(ui);
 let elapsed=0,running=false,near=false,active=false,allowed=false,phase='ready',plays=0,priorPrompt=null,screenVisible=false,priorTag=null,reducedBeat=0,ready=false,queued=false,interested=false,localDistance=Infinity,idleClock=0,waypoint=1;
 const anchor=new T.Vector3(),projected=new T.Vector3();
 const start=[.76,.66],wait=[.62,.49],pickup=[.42,.49],across=[-.35,.49],gate=[-.68,.10],exit=[-.68,-.50],worker=[.72,-.24],repair=[.48,.27];
 // The penguin belongs to this place. Its small walkable loop lies beside
 // the pavilion, out of the player promenade and Safari lane.
 const wander=[[1.02,.76],[.98,1.04],[.72,1.02],[.84,.83]],returnA=[-.205,-.52],returnB=[-.205,.49],returnC=[.66,.49];
 function pose(t,reduce=false,dt=.033){
  pos(p.m,...start);p.m.rotation.set(0,-2.2,0);pos(r.m,...worker);r.m.rotation.set(0,0,0);r.m.visible=false;r.wrench.visible=false;k.arm.rotation.y=0;printed.visible=false;let f=0,signalReady=true,take=0,pick=0,ticket=false,react=false;
  const facePrinter=(xy)=>Math.atan2(.20-xy[0],.29-xy[1]);
  if(t>0&&t<2.2){phase='arrival';travel(p.m,start,wait,t/2.2,t,0);}
  else if(t>=2.2&&t<4.2){phase='jam';pos(p.m,...wait);p.m.rotation.y=facePrinter(wait)+1.25*ease((t-2.6)/.5)*(1-ease((t-3.75)/.45));signalReady=false;}
  else if(t>=4.2&&t<6){phase='repair';pos(p.m,...wait);p.m.rotation.y=facePrinter(wait);signalReady=false;r.m.visible=true;travel(r.m,worker,repair,(t-4.2)/1.8,t,reduce?0:.025);}
  else if(t>=6&&t<8){phase='repair';pos(p.m,...wait);p.m.rotation.y=facePrinter(wait);r.m.visible=true;pos(r.m,...repair);r.m.rotation.y=-2.30;r.m.rotation.z=reduce?0:.09*Math.sin(t*12);r.wrench.visible=true;r.wrench.position.copy(r.m.position).add(new T.Vector3(-.12,.22,-.07));r.wrench.rotation.z=reduce?-.6:Math.sin(t*14)*.66-.6;signalReady=false;}
  else if(t>=8&&t<10.8){phase='payoff';pos(p.m,...wait);take=ease((t-8.32)/.29)*(1-ease((t-9.22)/.32));p.m.rotation.y=facePrinter(wait)+(2.14*take);react=t>=8.55&&t<9.24;r.m.visible=true;if(t>10.25)travel(r.m,repair,worker,(t-10.25)/1.2,t,reduce?0:.025);else{pos(r.m,...repair);r.m.rotation.y=-2.30;}f=ease((t-8)/1.30);if(t>10.72)f=1-ease((t-10.72)/.08);printed.visible=t>10.30;}
  else if(t>=10.8&&t<14.75){phase='admission';r.m.visible=t<11.45;if(r.m.visible)travel(r.m,repair,worker,(t-10.25)/1.2,t,reduce?0:.024);
   // One printed ticket remains on the kiosk ledge. Approach, nod to grasp
   // it, then follow through into a relaxed waddle across the clear lane.
   if(t<11.3){travel(p.m,wait,pickup,(t-10.8)/.5,t,0);printed.visible=true;}
   else if(t<11.85){pos(p.m,...pickup);p.m.rotation.y=Math.atan2(.30-pickup[0],.35-pickup[1]);pick=.28*ease((t-11.3)/.20)*(1-ease((t-11.58)/.27));ticket=t>=11.51;printed.visible=!ticket;}
   else if(t<12.48){pos(p.m,...pickup);p.m.rotation.y=.42;ticket=true;} // Show one ticket with an unbothered look before leaving.
   else if(t<13.32){travel(p.m,pickup,across,(t-12.48)/.84,t,0);ticket=true;}
   else if(t<13.95){travel(p.m,across,gate,(t-13.32)/.63,t,0);ticket=true;}
   else{travel(p.m,gate,exit,(t-13.95)/.80,t,0);k.arm.rotation.y=-Math.PI/2*ease((t-13.95)/.46);ticket=true;}
  }
  else if(t>=14.75&&t<END){phase='reset';if(t<15.53)travel(p.m,exit,returnA,(t-14.75)/.78,t,0);else if(t<16.71)travel(p.m,returnA,returnB,(t-15.53)/1.18,t,0);else if(t<17.89)travel(p.m,returnB,returnC,(t-16.71)/1.18,t,0);else travel(p.m,returnC,wander[0],(t-17.89)/(END-17.89),t,0);}
  else phase='ready';
  p.animate({dt,t,mode:phase,reduced:reduce,take,pick,ticket,react});k.signal.material=signalReady?green:red;print(f,reduce?0:t);
 }
 function label(){const v=running?phase==='jam'?'Printer jam…':phase==='repair'?'Here comes the technician…':phase==='payoff'?'That’s a lot of tickets!':phase==='admission'?'One ticket, please.':phase==='reset'?'Ready for the next visitor…':'A visitor arrives…':ready?'Watch ticket story · F':queued?'Penguin coming over…':'Penguin approaching…';if(action.textContent!==v)action.textContent=v;action.disabled=running;action.style.opacity=running?'.85':'1';}
 function finish(){elapsed=0;running=false;ready=false;queued=false;reducedBeat=0;pose(0,isReduced());pos(p.m,...wander[0]);phase='wandering';waypoint=1;label();}
 function commence(){ready=true;queued=false;running=true;elapsed=.001;plays++;onEvent('it-ticket-story-start',{fictional:true});label();requestDraw();}
 function trigger(){if(!active||!near||!allowed||!screenVisible||running)return false;
  if(isReduced()){
   // Six static narrative tableaux preserve the story without forced motion.
   const stops=[1.8,3.2,7,9.10,12.65,0],labels=['Visitor arrives','Printer jam','Technician fixes it','A very long ticket strip','One ticket, please','Watch ticket story · F'];
   if(reducedBeat===0){plays++;onEvent('it-ticket-story-start',{fictional:true,reduced:true});}
   elapsed=stops[reducedBeat];pose(elapsed,true);action.textContent=labels[reducedBeat]+(reducedBeat===5?'':' · Next');reducedBeat=(reducedBeat+1)%stops.length;if(reducedBeat===0)onEvent('it-ticket-story-complete',{fictional:true,reduced:true});requestDraw();return true;
  }
  if(!ready){queued=true;label();return true;}commence();return true;}
 action.addEventListener('pointerdown',e=>e.stopPropagation());details.addEventListener('pointerdown',e=>e.stopPropagation());action.addEventListener('click',e=>{e.stopPropagation();if(!near){onApproach();return;}trigger();wrap.focus({preventScroll:true});});details.addEventListener('click',e=>{e.stopPropagation();onDetails();});
 function sync(on,player,camera,uiAllowed,nearestId,tagEl){
  active=!!on;allowed=!!uiAllowed;group.getWorldPosition(anchor);let d=Math.hypot(anchor.x-player.x,anchor.z-player.z);localDistance=d;near=active&&d<1.95;interested=active&&d<3.6;
  const shown=near&&allowed&&(!nearestId||nearestId==='itpos');
  if(!near)queued=false;
  if(isReduced()&&near&&!ready&&!running){pose(0,true);ready=true;label();}else if(isReduced()&&!near&&ready){finish();}
  // The one contextual card joins the vignette and the factual information.
  // Suppress only IT's redundant generic prompt; restore it on every exit.
  const old=shown&&nearestId==='itpos'&&!priorPrompt?wrap.querySelector('.tw-prompt'):null;if(shown&&nearestId==='itpos'){if(old){priorPrompt=[old,old.style.display];old.style.display='none';}}else if(priorPrompt){priorPrompt[0].style.display=priorPrompt[1];priorPrompt=null;}
  if(shown&&tagEl){if(!priorTag){priorTag=[tagEl,tagEl.style.visibility];tagEl.style.visibility='hidden';}}else if(priorTag){priorTag[0].style.visibility=priorTag[1];priorTag=null;}
  if(screenVisible!==shown){ui.hidden=!shown;ui.style.display=shown?'flex':'none';screenVisible=shown;}
  if(!shown)return;group.localToWorld(projected.set(0,.95,.38));projected.project(camera);
  const w=wrap.clientWidth,h=wrap.clientHeight;if(w&&h){const x=(projected.x+1)*w/2;const left=Math.round(Math.max(140,Math.min(w-140,projected.z>=-1&&projected.z<=1?x:w/2)))+'px';if(ui.style.left!==left)ui.style.left=left;}
 }
 function tick(dt,on,reduced){
  if(!on||reduced||localDistance>12)return;dt=Math.min(.10,Math.max(0,dt));idleClock+=dt;
  if(running){elapsed+=dt;if(elapsed>=END){finish();onEvent('it-ticket-story-complete',{fictional:true});return;}pose(elapsed,false,dt);label();return;}
  // Approach is a continuous ground-level walk, not a one-frame spawn.
  // Returning from the loop reaches the start before enabling the story.
  const dst=interested?start:wander[waypoint],p0=p.m.position,dx=dst[0]-p0.x,dz=dst[1]-p0.z,d=Math.hypot(dx,dz);
  if(d<.009){if(interested){if(!ready){ready=true;phase='ready';label();}p.m.rotation.y=-2.2;if(queued&&near&&allowed&&screenVisible)commence();}else{ready=false;phase='wandering';waypoint=(waypoint+1)%wander.length;}p.animate({dt,t:idleClock,mode:'idle'});return;}
  if(!interested&&ready){ready=false;phase='wandering';label();}
  if(interested&&!ready)phase='approaching';
  const n=Math.min(d,dt*(interested?.31:.22));p0.x+=dx*n/d;p0.z+=dz*n/d;p0.y=FLOOR;
  p.m.rotation.y=Math.atan2(dx,dz);p.animate({dt,t:idleClock,mode:'wander'});
 }
 function owns(o){return o===k.m;}
 function approach(){return group.localToWorld(new T.Vector3(0,0,1.34));}
 pose(0);pos(p.m,...wander[0]);phase='wandering';label();return{group,trigger,tick,sync,owns,approach,get state(){return{near,active,allowed,running,ready,queued,interested,phase,elapsed,plays,screenVisible,fictional:true,penguin:p.m.position.toArray(),techVisible:r.m.visible,ticketVisible:p.tk.visible,gate:k.arm.rotation.y,character:p.metrics};}};
}
