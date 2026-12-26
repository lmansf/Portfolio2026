// Session-local story state. No network, localStorage, device access or
// authentication. Companion stages can consume the narrow progression API.
import * as T from './vendor/three.module.min.js';
export const BEACON_SWEEP_SECONDS=4.8;
export const KNOWLEDGE=Object.freeze([
 Object.freeze({id:'lighthouse',question:'What does Lighthouse do?',answer:'Lighthouse is a local-first desktop app that answers questions about a small set of files and cites the passages it read. Its Rust engine can turn spreadsheet questions into a read-only SQL query.',source:'Lighthouse · portfolio project description',href:'/projects#lighthouse'}),
 Object.freeze({id:'quack',question:'How does Quack Query work?',answer:'Quack Query accepts plain-English questions about a data file. A language model produces one read-only SQL query, then DuckDB runs that query in the browser.',source:'Quack Query · portfolio project description',href:'/projects#quack-query'}),
 Object.freeze({id:'fraud',question:'What did the fraud pipeline detect?',answer:'The retired fraud-detection pipeline scored simulated webstore checkouts. In its first 24 hours live, it caught 110 of 111 fraudulent orders.',source:'Fraud Detection Pipeline · portfolio project description',href:'/projects#fraud'}),
 Object.freeze({id:'blackbird',question:'What is Black Bird?',answer:'The Ring Unlock project explored an Oura Ring as a Bluetooth proximity trigger for a Linux tablet. In this world, the missing ring is at the Key Guild. Follow the lighthouse beam to find it.',source:'Ring Unlock · portfolio project description; final sentence is an in-world clue',href:'https://github.com/lmansf/ring-vault-demo',quest:true})
]);
export function knowledgeQuestions(progress){return KNOWLEDGE.filter(q=>!q.quest||progress.state.missingKey);}
const UP=new T.Vector3(0,1,0),TWO=2*Math.PI;
// A clockwise full turn from the target bearing returns to it exactly;
// pitch and distance then remain aligned to moving island transforms.
export function beaconPose(origin,target,age){
 const dx=target.x-origin.x,dy=target.y-origin.y,dz=target.z-origin.z,L=Math.hypot(dx,dy,dz)||1,yaw=Math.atan2(dx,dz);
 const u=Math.max(0,Math.min(1,age/BEACON_SWEEP_SECONDS)),angle=yaw-TWO*u;
 if(u>=1)return {direction:new T.Vector3(dx,dy,dz).normalize(),length:L,yaw,locked:true};
 const end=Math.max(0,(u-.82)/.18),pitch=Math.atan2(dy,Math.hypot(dx,dz))*end;
 return {direction:new T.Vector3(Math.sin(angle)*Math.cos(pitch),Math.sin(pitch),Math.cos(angle)*Math.cos(pitch)),length:Math.min(L,12)+(L-Math.min(L,12))*end,yaw:angle,locked:false};
}
export function createLighthouseQuest({scene,wrap,beacon,ring,progress,reduced,onDetails,onReveal,onCollect,onEvent,requestDraw}){
 const group=new T.Group();group.name='LighthouseStoryBeam';group.userData.noCollide=true;group.visible=false;scene.add(group);
 // Two narrow tapered additive shells, no shadow/point light. FOG disabled
 // only on this story guide, so it remains visible across the flight gap.
 const make=(r0,r1,col,opacity)=>{const geo=new T.CylinderGeometry(r1,r0,1,7,1,true);
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color:col,transparent:true,opacity,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false,fog:false}));
  mesh.userData.noCollide=true;mesh.raycast=()=>{};mesh.frustumCulled=false;mesh.renderOrder=6;group.add(mesh);return mesh;};
 const shell=make(.07,.52,'#ffd88b',.105),core=make(.018,.085,'#fff1ba',.31);
 const lens=new T.Mesh(new T.SphereGeometry(.13,10,6),new T.MeshBasicMaterial({color:'#ffe59a',toneMapped:false,fog:false}));lens.name='LighthouseStoryLens';lens.userData.noCollide=true;lens.raycast=()=>{};group.add(lens);
 const origin=new T.Vector3(),destination=new T.Vector3(),center=new T.Vector3(),rotation=new T.Quaternion();
 let elapsed=0,near=false,open=false,ringNear=false,lastStage='',lastQuestion=null,shownMissing=false;
 const prompt=document.createElement('button');prompt.type='button';prompt.className='tw-lighthouse-ask';prompt.textContent='Ask Lighthouse · F';prompt.style.cssText='position:absolute;z-index:9;left:50%;bottom:max(86px,env(safe-area-inset-bottom));transform:translateX(-50%);display:none;min-height:44px;padding:9px 16px;background:#203739f5;border:1px solid #c6aa74;border-radius:9px;color:#f4dfad;font:700 13px Georgia;cursor:pointer';wrap.append(prompt);
 const panel=document.createElement('section');panel.className='tw-lighthouse-knowledge';panel.setAttribute('aria-label','Lighthouse portfolio knowledge base');panel.style.cssText='position:absolute;z-index:9;left:50%;bottom:max(12px,env(safe-area-inset-bottom));transform:translateX(-50%);display:none;width:min(92%,390px);padding:10px;border:1px solid #c6aa74;border-radius:10px;background:#172b32f5;color:#f3dfb1;box-shadow:0 6px 22px #0005;font:500 12px system-ui';
 const head=document.createElement('div');head.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px';panel.append(head);
 const title=document.createElement('strong');title.textContent='LIGHTHOUSE · LOCAL KNOWLEDGE';title.style.cssText='font:700 12px Georgia;letter-spacing:.035em';head.append(title);
 const close=document.createElement('button');close.type='button';close.textContent='×';close.setAttribute('aria-label','Close Lighthouse knowledge');close.style.cssText='min-width:44px;min-height:44px;color:#f3dfb1;background:none;border:1px solid #8c7958;border-radius:5px;font-size:18px';head.append(close);
 const options=document.createElement('div');options.style.cssText='display:grid;gap:4px;margin:5px 0';panel.append(options);
 const answer=document.createElement('div');answer.setAttribute('role','status');answer.style.cssText='line-height:1.45;color:#e0eadc;margin:7px 0';answer.textContent='Choose a question. Answers come from the public portfolio, not a live AI.';panel.append(answer);
 const source=document.createElement('a');source.style.cssText='font-size:10px;color:#9dd0c8;display:none';source.target='_blank';source.rel='noopener';panel.append(source);
 const detail=document.createElement('button');detail.type='button';detail.textContent='Lighthouse project details ↗';detail.style.cssText='margin-top:6px;min-height:44px;width:100%;color:#f0dbaa;background:none;border:1px solid #8c7958;border-radius:5px;font:600 11px system-ui';panel.append(detail);wrap.append(panel);
 const ringPrompt=document.createElement('button');ringPrompt.type='button';ringPrompt.className='tw-story-ring';ringPrompt.textContent='Take the ring · F';ringPrompt.style.cssText=prompt.style.cssText;wrap.append(ringPrompt);
 function ask(q){
  lastQuestion=q.id;answer.textContent=q.answer;source.textContent=q.source;source.href=q.href;source.style.display='block';onEvent?.('lighthouse-question',{id:q.id});
  if(q.quest&&progress.beginBeacon()){elapsed=0;render();onEvent?.('lighthouse-beam-start');if(reduced()){elapsed=BEACON_SWEEP_SECONDS;finish();}requestDraw?.();}
 }
 function buildQuestions(){
  shownMissing=progress.state.missingKey;options.replaceChildren();
  for(const q of knowledgeQuestions(progress)){const b=document.createElement('button');b.type='button';b.textContent=q.question;b.dataset.question=q.id;b.style.cssText='min-height:44px;text-align:left;color:#e9dfbf;background:#29464a;border:1px solid #758e88;border-radius:5px;padding:7px 9px;font:600 12px system-ui';b.addEventListener('click',()=>ask(q));options.append(b);}
 }
 function render(){prompt.style.display=near&&!open?'block':'none';panel.style.display=near&&open?'block':'none';ringPrompt.style.display=ringNear?'block':'none';}
 function toggle(){if(!near)return false;open=!open;if(open&&shownMissing!==progress.state.missingKey)buildQuestions();render();return true;}
 function finish(){if(progress.completeBeacon()){if(!reduced()){open=false;render();}onEvent?.('lighthouse-beam-lock');onReveal?.();}}
 function sync({active,atWorkshop,player,camera,allowed,walk}){
  beacon.getWorldPosition(center);const d=Math.hypot(center.x-player.x,center.z-player.z);
  center.y+=.55;center.project(camera);
  near=active&&allowed&&d<2.1&&Math.abs(center.x)<1.1&&center.z>-1&&center.z<1;
  if(!near)open=false;
  ring.getWorldPosition(center);
  ringNear=atWorkshop&&walk&&allowed&&progress.state.revealed&&!progress.state.holding&&Math.hypot(center.x-player.x,center.z-player.z)<.82;
  render();
 }
 function collect(){if(!ringNear||!progress.collectRing())return false;ringNear=false;render();onCollect?.();return true;}
 prompt.addEventListener('click',()=>toggle());close.addEventListener('click',()=>{open=false;render();wrap.focus({preventScroll:true});});detail.addEventListener('click',()=>{open=false;render();onDetails?.();});ringPrompt.addEventListener('click',()=>collect());
 buildQuestions();
 const targetHome=new T.Vector3();
 function tick(dt,visible=true){
  const st=progress.state;group.visible=visible&&(st.sweeping||(st.revealed&&!st.holding));
  if(!st.sweeping&&!(st.revealed&&!st.holding))return;
  if(st.sweeping){elapsed=Math.min(BEACON_SWEEP_SECONDS,elapsed+dt);if(elapsed>=BEACON_SWEEP_SECONDS)finish();}
  const optic=beacon.userData.beaconOpticLocal||[0,2.98,-.25];beacon.localToWorld(origin.set(...optic));ring.getWorldPosition(destination);
  const pose=beaconPose(origin,destination,st.sweeping?elapsed:BEACON_SWEEP_SECONDS);rotation.setFromUnitVectors(UP,pose.direction);
  const len=pose.length;targetHome.copy(origin).addScaledVector(pose.direction,len*.5);
  for(const m of [shell,core]){m.position.copy(targetHome);m.quaternion.copy(rotation);m.scale.set(1,len,1);}
  lens.position.copy(origin);
 }
 return {sync,tick,toggle,collect,get near(){return near;},get ringNear(){return ringNear;},get state(){return {...progress.state,near,open,ringNear,elapsed,lastQuestion,beamVisible:group.visible,beamOrigin:origin.toArray(),beamTarget:destination.toArray(),direction:UP.clone().applyQuaternion(rotation).toArray()};}};
}
