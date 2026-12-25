// A fictional miniature story about the everyday work of keeping ticketing
// running. All illustrative props are invented; no real park records/system.
import { THREE as T } from './kit.js';
import { paintLit } from './models.js';
import { mergeGeometries } from './vendor/jsm/BufferGeometryUtils.js';
import { createPenguinCharacter } from './it-penguin-character.js';
import { createCrewBot } from './robot-yard.js';
import { createTicketSafariRide } from './it-ticket-safari.js';
const CENTER=[-5.28,1.51],YAW=Math.atan2(1.28,-.36),FLOOR=.06,END=15.90;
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
 // Park entry at the east edge of the porch; the visitor travels through
 // the aperture toward +X, then continues around the pavilion to Safari.
 // The original gate pointed the visitor into a dead end behind a sign.
 for(const z of [.18,.80]){box(a,.18,.07,.18,'stone',1.22,.095,z);box(a,.10,.63,.095,'ink',1.22,.39,z);box(a,.14,.042,.13,'gold',1.22,.72,z);}
 box(a,.13,.087,.76,'bronze',1.22,.78,.49);box(a,.10,.038,.58,'cream',1.22,.83,.49);
 // Painted forward chevron, mounted on the visible entry face; no second UI.
 box(a,.025,.024,.10,'green',1.143,.79,.45,[.55,0,0]);box(a,.025,.024,.10,'green',1.143,.79,.53,[-.55,0,0]);
 // A compact service/waste paper tray in front of kiosk.
 box(a,.44,.065,.26,'bronze', .20,.11,.80);box(a,.39,.045,.21,'ink',.20,.15,.80);
 for(const x of [-.018,.418])box(a,.035,.18,.26,'blue',x,.13,.80);
 box(a,.41,.16,.035,'blue',.20,.13,.936);
 // Wren's parked hover pad on the opposite side of the printer. A service
 // hatch lies on the left wall, aligned with Wren's actual integrated tool.
 box(a,.31,.035,.27,'stone',-.60,.075,.18);box(a,.24,.013,.20,'blue',-.60,.099,.18);
 box(a,.02,.18,.18,'bronze',-.027,.698,.14);box(a,.015,.147,.14,'blue',-.038,.698,.14);box(a,.014,.025,.04,'gold',-.048,.698,.14);
 const m=batch(a,'Kiosk',g);m.userData.ticketControl=true;
 const b=[];ico(b,.055,'cream',0,0,0,[1,1,.44]);const signal=batch(b,'Signal',g);signal.position.set(.405,.72,.25);
 // One moving turnstile arm and a service access panel.
 const c=[];box(c,.045,.035,.46,'gold',0,0,.20);const arm=batch(c,'GateArm',g);arm.position.set(1.22,.41,.18);
 return{m,signal,arm};
}
function penguin(g){return createPenguinCharacter(g,MAT);}
function mechanic(g){
 // Exact existing Robot Yard Wren shell and its integrated repair tool.
 // No new mascot identity or unrelated robot model.
 const m=createCrewBot(0);m.name='AboutSliceDetailITStoryWrenRepair';m.scale.setScalar(.73);m.userData.noCollide=true;g.add(m);return{m};
}
function pile(g){
 const parts=[];box(parts,.20,.007,.081,'ivory',0,0,0);box(parts,.033,.008,.081,'cream',-.101,.009,0,[0,0,-.25]);box(parts,.032,.008,.081,'cream',.100,.009,0,[0,0,.26]);box(parts,.11,.010,.012,'gold',0,.008,.021);
 const geo=mergeGeometries(parts);parts.forEach(p=>p.dispose());const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:1,depthWrite:true,toneMapped:true});const N=20,m=new T.InstancedMesh(geo,mat,N);
 m.name='AboutSliceDetailITStoryTicketPile';m.userData.noCollide=true;m.raycast=()=>{};m.frustumCulled=false;m.count=0;m.visible=false;g.add(m);
 const dummy=new T.Object3D(),last=new T.Matrix4(),base=[];const tint=new T.Color();
 for(let i=0;i<N;i++){
  // The paper strips have visible separate edges, warm registration bands,
  // slight creases and alternating directions, rather than a white cube.
  const u=i===N-1?1:Math.sin(i*2.399),v=i===N-1?0:Math.cos(i*2.399);
  dummy.position.set(i===N-1?.306:.20+.055*u,i===N-1?.424:.181+i*.0125,.80+.041*v);dummy.rotation.set(.045*Math.sin(i*1.8),i===N-1?0:.92*Math.sin(i*2.39),.055*Math.cos(i*1.65));dummy.scale.setScalar(1);dummy.updateMatrix();base.push(dummy.matrix.clone());m.setMatrixAt(i,dummy.matrix);m.setColorAt(i,tint.set(i%4===0?'#d8ccb2':'#e8dec9'));
 }
 m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;last.copy(base.at(-1));
 let taken=false;
 function fill(t,rip=0,bill=null){
  const raw=Math.max(0,Math.min(N,(t-8.86)/1.72*N));let n=Math.floor(raw);if(t>=10.58)n=N;
  // The head of the printer ribbon feeds the heap. A new sheet slides down
  // the final short arc and settles against the preceding sheet, not in mid-air.
  if(n<N&&raw>0){const u=raw-n;dummy.matrix.copy(base[n]);dummy.matrix.decompose(dummy.position,dummy.quaternion,dummy.scale);dummy.position.x=mix(.20,dummy.position.x,ease(u));dummy.position.z=mix(.72,dummy.position.z,ease(u));dummy.position.y+=.065*(1-ease(u));dummy.updateMatrix();m.setMatrixAt(n,dummy.matrix);if(n>0)m.setMatrixAt(n-1,base[n-1]);n++;m.instanceMatrix.needsUpdate=true;}
  if(n>=N&&!taken&&rip<=0){m.setMatrixAt(N-1,last);m.instanceMatrix.needsUpdate=true;}
  if(rip>0&&rip<1&&!taken){const v=ease(rip);dummy.position.set(mix(.306,bill?.x??.40,v),mix(.424,bill?.y??.416,v),mix(.80,bill?.z??.80,v));dummy.rotation.set(0,-Math.PI*.5*v,-.10*Math.sin(Math.PI*v));dummy.scale.set(mix(1,.63,v),1,mix(1,.87,v));dummy.updateMatrix();m.setMatrixAt(N-1,dummy.matrix);m.instanceMatrix.needsUpdate=true;}
  else if(rip>=1&&!taken){taken=true;m.setMatrixAt(N-1,last);m.instanceMatrix.needsUpdate=true;}
  m.count=Math.max(0,n-(taken?1:0));m.visible=m.count>0;mat.opacity=1;mat.depthWrite=true;
 }
 function fade(x){mat.opacity=clamp(x);mat.depthWrite=x>=.99;m.visible=x>.005&&m.count>0;}
 function reset(){taken=false;m.count=0;m.visible=false;mat.opacity=1;mat.depthWrite=true;m.setMatrixAt(N-1,last);m.instanceMatrix.needsUpdate=true;}
 return{fill,fade,reset,get state(){return{count:m.count,visible:m.visible,opacity:mat.opacity,taken};}};
}
function paper(g){
 // Real paper slot -> rounded feed -> soft small pleats -> tray. One shaded
 // opaque dynamic mesh, same palette as the kiosk; no huge luminous ribbons.
 const N=42,arr=new Float32Array(N*12*3),cs=new Float32Array(arr.length),geo=new T.BufferGeometry(),p=new T.BufferAttribute(arr,3).setUsage(T.DynamicDrawUsage);geo.setAttribute('position',p);
 const light=new T.Color('#e5d8b7'),ink=new T.Color('#b6a182');for(let j=0;j<N;j++){for(let k=0;k<12;k++)(j%7===5?ink:light).toArray(cs,(j*12+k)*3);}geo.setAttribute('color',new T.BufferAttribute(cs,3));geo.setDrawRange(0,0);geo.boundingSphere=new T.Sphere(new T.Vector3(.20,.42,.55),.55);
 const mat=new T.MeshBasicMaterial({vertexColors:true,toneMapped:true});const m=new T.Mesh(geo,mat);m.name='AboutSliceDetailITStoryPaper';m.userData.noCollide=true;m.raycast=()=>{};m.visible=false;g.add(m);
 function update(f,t){const from=ease((t-10.53)/.27),to=clamp(f),n=Math.max(0,Math.min(N,Math.round((to-from)*N)));m.visible=n>0;geo.setDrawRange(0,n*12);if(!n)return;
  const top=.199+.212*clamp((t-8.86)/1.72);const point=(u,side)=>{const edge=Math.sin(Math.PI*u),x=.20+.032*Math.sin(u*16-t*5)*edge+side*.060,y=mix(.521,top,u)+.13*edge+.044*Math.sin(u*24-t*9)*edge,z=.304+.483*u;return[x,y,z];};
  let k=0;for(let j=0;j<n;j++){const u=from+(to-from)*j/n,v=from+(to-from)*(j+1)/n,a=point(u,-1),b=point(u,1),c=point(v,-1),d=point(v,1);for(const q of [a,b,c,b,d,c,a,c,b,b,c,d]){arr[k++]=q[0];arr[k++]=q[1];arr[k++]=q[2];}}p.needsUpdate=true;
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
 const k=device(group),p=penguin(group),r=mechanic(group),print=paper(group),paperPile=pile(group);
 const red=new T.MeshBasicMaterial({color:'#d97d5f',toneMapped:false}),green=new T.MeshBasicMaterial({color:'#8bc9a6',toneMapped:false});
 // We only need a very small light-like opaque indicator; no real lighting.
 k.signal.material=green;
 const ui=document.createElement('div');ui.className='tw-it-ticket-story';ui.hidden=true;
 ui.style.cssText='position:absolute;z-index:16;left:50%;bottom:116px;transform:translateX(-50%);max-width:calc(100% - 26px);width:max-content;padding:5px;display:flex;gap:5px;border:1px solid #af9a72;border-radius:14px;background:#263b3c;color:#f6ead5;box-shadow:0 3px 12px #101c255e;pointer-events:auto;align-items:center;font:600 13px system-ui,sans-serif';
 const action=document.createElement('button'),details=document.createElement('button');
 for(const b of [action,details]){b.type='button';b.style.cssText='border:0;border-radius:9px;padding:9px 11px;font:700 12px system-ui,sans-serif;touch-action:manipulation;white-space:nowrap;cursor:pointer';ui.append(b);}
 action.style.background='#ead4a5';action.style.color='#293c3b';details.style.background='#496061';details.style.color='#fff2d6';details.textContent='Project details';action.textContent='Watch ticket story · F';
 ui.style.display='none';wrap.append(ui);
 let elapsed=0,running=false,near=false,active=false,allowed=false,phase='ready',plays=0,priorPrompt=null,screenVisible=false,priorTag=null,reducedBeat=0,ready=false,queued=false,interested=false,localDistance=Infinity,idleClock=0,waypoint=1,fallback=false;
 const anchor=new T.Vector3(),projected=new T.Vector3();
 const start=[.76,.66],wait=[.69,.54],pickup=[.64,.80],lane=[.80,.49],gate=[1.04,.49],inside=[1.55,.49],worker=[-.60,.18],repair=[-.286,.125];
 // The penguin belongs to this place. Its small walkable loop lies beside
 // the pavilion, out of the player promenade and Safari lane.
 const wander=[[1.02,1.03],[.93,1.13],[.70,1.08],[.80,.85]],returnA=[1.04,.49],returnB=[.80,.49],returnC=[.83,.83];
 const ride=createTicketSafariRide(group,p,{onEvent,onPhase:next=>{phase=next;label();},onPileFade:x=>paperPile.fade(x),onGate:y=>{k.arm.rotation.y=y;},onDone:()=>{finish();onEvent('it-ticket-story-complete',{fictional:true,lap:true});}});
 function moveRobot(a,b,f,t,reduce){const q=ease(f);pos(r.m,mix(a[0],b[0],q),mix(a[1],b[1],q),mix(a===worker?.32:.78,b===worker?.32:.78,q)+(reduce?0:.005*Math.sin(t*7)));r.m.rotation.set(0,.65,0);}
 function pose(t,reduce=false,dt=.033){
  pos(p.m,...start);p.m.rotation.set(0,-2.2,0);pos(r.m,...worker,.32);r.m.rotation.set(0,.65,0);r.m.visible=true;k.arm.rotation.y=0;let f=0,signalReady=true,take=0,pick=0,ticket=false,react=false,rip=0;
  const facePrinter=(xy)=>Math.atan2(.20-xy[0],.29-xy[1]);
  if(t>0&&t<2.2){phase='arrival';travel(p.m,start,wait,t/2.2,t,0);}
  else if(t>=2.2&&t<4.2){phase='jam';pos(p.m,...wait);p.m.rotation.y=facePrinter(wait)+1.25*ease((t-2.6)/.5)*(1-ease((t-3.75)/.45));signalReady=false;}
  else if(t>=4.2&&t<6){phase='repair';pos(p.m,...wait);p.m.rotation.y=facePrinter(wait);signalReady=false;r.m.visible=true;moveRobot(worker,repair,(t-4.2)/1.8,t,reduce);}
  else if(t>=6&&t<8){phase='repair';pos(p.m,...wait);p.m.rotation.y=facePrinter(wait);r.m.visible=true;pos(r.m,...repair,.78+(reduce?0:.006*Math.sin(t*12)));r.m.rotation.y=.65;r.m.rotation.z=reduce?0:.012*Math.sin(t*12);r.m.rotation.x=reduce?0:.012*Math.sin(t*12);signalReady=false;}
  else if(t>=8&&t<10.8){phase='payoff';pos(p.m,...wait);take=ease((t-8.32)/.29)*(1-ease((t-9.22)/.32));p.m.rotation.y=facePrinter(wait)+(2.14*take);react=t>=8.55&&t<9.24;r.m.visible=true;if(t>10.25)moveRobot(repair,worker,(t-10.25)/1.2,t,reduce);else{pos(r.m,...repair,.78);r.m.rotation.y=.65;}f=ease((t-8)/.86);}
  else if(t>=10.8&&t<END){phase='admission';if(t<11.45)moveRobot(repair,worker,(t-10.25)/1.2,t,reduce);
   // Pull one visible paper ticket from the top of the fallen pile.
   if(t<11.65)travel(p.m,wait,pickup,(t-10.8)/.85,t,0);
   else if(t<12.25){pos(p.m,...pickup);p.m.rotation.y=-Math.PI/2;pick=.66*ease((t-11.65)/.23)*(1-ease((t-11.98)/.27));rip=clamp((t-11.83)/.14);ticket=rip>=1;}
   else if(t<12.90){pos(p.m,...pickup);p.m.rotation.y=.42;ticket=true;rip=1;}
   else if(t<13.42){travel(p.m,pickup,lane,(t-12.90)/.52,t,0);ticket=true;rip=1;}
   else if(t<14.46){travel(p.m,lane,gate,(t-13.42)/1.04,t,0);k.arm.rotation.y=Math.PI/2*ease((t-13.55)/.55);ticket=true;rip=1;}
   else{travel(p.m,gate,inside,(t-14.46)/(END-14.46),t,0);k.arm.rotation.y=Math.PI/2;ticket=true;rip=1;}
  }
  else if(t>=END&&fallback){phase='reset';rip=1;const q=t-END;if(q<.78)travel(p.m,inside,returnA,q/.78,t,0);else if(q<1.96)travel(p.m,returnA,returnB,(q-.78)/1.18,t,0);else if(q<3.14)travel(p.m,returnB,returnC,(q-1.96)/1.18,t,0);else travel(p.m,returnC,wander[0],(q-3.14)/.86,t,0);}
  else phase='ready';
  p.animate({dt,t,mode:phase,reduced:reduce,take,pick,ticket,react});
  if(t>=8)paperPile.fill(t,rip,rip>0&&rip<1?group.worldToLocal(p.m.localToWorld(p.tk.position.clone())):null);else paperPile.reset();k.signal.material=signalReady?green:red;print(f,t);
 }
 function label(){const v=running?phase==='jam'?'Printer jam…':phase==='repair'?'Wren to the rescue…':phase==='payoff'?'That’s a lot of tickets!':phase==='admission'?'One ticket, please.':phase==='walk-to-safari'?'Headed for the Safari…':phase==='waiting-safari'?'Waiting for the Safari truck…':phase==='boarding-safari'?'All aboard!':phase==='riding-safari'?'Enjoying one Safari lap…':phase==='disembark-safari'?'Back from the Safari…':phase==='exit-park'?'Heading home…':phase==='reset'?'Ready for the next visitor…':'A visitor arrives…':ready?'Watch ticket story · F':queued?'Penguin coming over…':'Penguin approaching…';if(action.textContent!==v)action.textContent=v;action.disabled=running;action.style.opacity=running?'.85':'1';}
 function finish(){ride.reset();paperPile.reset();fallback=false;elapsed=0;running=false;ready=false;queued=false;reducedBeat=0;pose(0,isReduced());pos(p.m,...wander[0]);phase='wandering';waypoint=1;label();}
 function commence(){ready=true;queued=false;running=true;elapsed=.001;plays++;onEvent('it-ticket-story-start',{fictional:true});label();requestDraw();}
 function trigger(){if(!active||!near||!allowed||!screenVisible||running)return false;
  if(isReduced()){
   // Six static narrative tableaux preserve the story without forced motion.
   const stops=[1.8,3.2,7,9.10,12.65,15.6,0],labels=['Visitor arrives','Printer jam','Wren fixes it','A very long ticket strip','One ticket, please','Safari lap · reduced-motion summary','Watch ticket story · F'];
   if(reducedBeat===0){plays++;onEvent('it-ticket-story-start',{fictional:true,reduced:true});}
   elapsed=stops[reducedBeat];pose(elapsed,true);action.textContent=labels[reducedBeat]+(reducedBeat===6?'':' · Next');reducedBeat=(reducedBeat+1)%stops.length;if(reducedBeat===0)onEvent('it-ticket-story-complete',{fictional:true,reduced:true});requestDraw();return true;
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
 function tick(dt,on,reduced,player=null){
  if(!on||reduced)return;dt=Math.min(.10,Math.max(0,dt));idleClock+=dt;
  if(running){
   if(ride.state.active){ride.tick(dt,player,true);return;}
   if(!fallback&&elapsed>=END){if(ride.start()){k.arm.rotation.y=0;return;}fallback=true;}
   elapsed+=dt;if(!fallback&&elapsed>=END){pose(END-.00001,false,dt);elapsed=END;label();return;}
   if(fallback&&elapsed>=END+4){finish();onEvent('it-ticket-story-complete',{fictional:true,lap:false,reason:'layby-unavailable'});return;}
   pose(elapsed,false,dt);label();return;
  }
  if(localDistance>12)return;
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
 pose(0);pos(p.m,...wander[0]);phase='wandering';label();return{group,trigger,tick,sync,owns,approach,configureSafari:opts=>ride.configure(opts),get state(){return{near,active,allowed,running,ready,queued,interested,phase,elapsed,plays,screenVisible,fictional:true,penguin:p.m.position.toArray(),techVisible:r.m.visible,ticketVisible:p.tk.visible,gate:k.arm.rotation.y,character:p.metrics,pile:paperPile.state,safariRide:ride.state};}};
}
