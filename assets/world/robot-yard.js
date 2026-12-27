// Software Factory · a small, physically situated deterministic build yard.
// Three original crew silhouettes echo the loading-screen's manta, capsule and
// lens drones. This is a miniature kit demonstration, not an AI service.
import { THREE } from './kit.js';
import { paintLit } from './models.js';
import { mergeGeometries } from './vendor/jsm/BufferGeometryUtils.js';

import { YARD_CENTER } from './ai-terrace-layout.js';
import {FIELD_CAMERA,FIELD_BRIEFS,fieldCameraParts,fieldTestTarget} from './field-camera-kit.js';
import { AI_SOLID_COLS } from './ai-solid-footprints.js';
import {ridgeFinish} from './ridge-finish.js';
import {morphologyEnabled} from './signal-morphology-layout.js';
export { YARD_CENTER };
const T = THREE, V = T.Vector3, C = T.Color;
const palette={dark:'#24333e',slate:'#526673',stone:'#97a9a4',cream:'#e8dfc8',ivory:'#d6d3bc',brass:'#bd985c',gold:'#e7c07c',teal:'#497e7c',glass:'#87cfd2',wood:'#b78b58',darkwood:'#78523d',leaf:'#7caa77',fern:'#477e69',rose:'#d6a27f',ink:'#151d2b',wren:'#a8e4d5',claude:'#f7b967',google:'#bfa8f4',water:'#71b8c1'};
const mat=new T.MeshStandardMaterial({vertexColors:true,metalness:.08,roughness:.74,emissive:'#314451',emissiveIntensity:.13});
paintLit(mat,.36);
const q=new T.Quaternion();
function geos(){return [];}
function add(a,g,c,x=0,y=0,z=0,r=[0,0,0],s=[1,1,1]){
 const h=g.index?g.toNonIndexed():g;if(h!==g)g.dispose();h.scale(...s);h.rotateX(r[0]);h.rotateY(r[1]);h.rotateZ(r[2]);h.translate(x,y,z);
 const color=new C(palette[c]||c),p=h.attributes.position,n=h.attributes.normal,buf=new Float32Array(p.count*3),cv=new C();
 for(let i=0;i<p.count;i++){const f=.88+Math.max(0,n?.getY(i)||0)*.15;cv.copy(color).multiplyScalar(f).toArray(buf,i*3)}
 h.setAttribute('color',new T.BufferAttribute(buf,3));for(const k of Object.keys(h.attributes))if(!['position','normal','uv','color'].includes(k))h.deleteAttribute(k);
 a.push(h);return a;
}
const box=(a,w,h,d,c,x,y,z,r=[0,0,0])=>add(a,new T.BoxGeometry(w,h,d),c,x,y,z,r);
const cyl=(a,r1,r2,h,c,x,y,z,n=10,rot=[0,0,0])=>add(a,new T.CylinderGeometry(r1,r2,h,n),c,x,y,z,rot);
const sphere=(a,r,c,x,y,z,s=[1,1,1],n=10,rot=[0,0,0])=>add(a,new T.SphereGeometry(r,n,7),c,x,y,z,rot,s);
const ico=(a,r,c,x,y,z,s=[1,1,1])=>add(a,new T.IcosahedronGeometry(r,0),c,x,y,z,[0,0,0],s);
function beam(a,p0,p1,w,c,round=false){const d=new V(...p1).sub(new V(...p0)),p=new V(...p0).add(new V(...p1)).multiplyScalar(.5);const g=round?new T.CylinderGeometry(w/2,w/2,d.length(),6):new T.BoxGeometry(w,d.length(),w);q.setFromUnitVectors(new V(0,1,0),d.normalize());g.applyQuaternion(q);add(a,g,c,p.x,p.y,p.z);}
function shape(a,points,depth,c,loc,bevel=.015,rot=[0,0,0]){
 const s=new T.Shape();points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();
 const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:bevel>0,bevelSegments:1,bevelSize:bevel,bevelThickness:bevel,steps:1,curveSegments:3});g.translate(0,0,-depth/2);add(a,g,c,...loc,rot);
}
function chamfer(a,w,d,h,c,x,y,z){
 const a0=w/2,b=d/2,k=.055;
 shape(a,[[-a0+k,-b],[a0-k,-b],[a0,-b+k],[a0,b-k],[a0-k,b],[-a0+k,b],[-a0,b-k],[-a0,-b+k]],h,c,[x,y,z],.008,[-Math.PI/2,0,0]);
}
function merge(a,name,dispose=true){
 const g=mergeGeometries(a);if(dispose)a.forEach(x=>x.dispose());g.computeBoundingSphere();const m=new T.Mesh(g,mat);m.name='RobotYard'+name;m.castShadow=false;m.receiveShadow=true;m.userData.noCollide=true;m.raycast=()=>{};return m;
}
function plateTexture(){
 const c=document.createElement('canvas');c.width=512;c.height=256;const s=c.getContext('2d');
 s.fillStyle='#1e303a';s.fillRect(0,0,512,256);s.strokeStyle='#c4a16a';s.lineWidth=4;s.strokeRect(8,8,496,240);
 s.fillStyle='#f1d7aa';s.font='700 46px Georgia';s.textAlign='center';s.fillText('CREW WORKYARD',256,69);
 s.fillStyle='#91cbd0';s.font='600 23px sans-serif';s.fillText(FIELD_CAMERA?'SPEC → ASSEMBLE → VERIFY':'BRIEF → BUILD → FINISH',256,107);
 s.strokeStyle='#77989a';s.lineWidth=2;s.beginPath();s.moveTo(38,125);s.lineTo(474,125);s.stroke();
 s.font='600 19px sans-serif';s.fillStyle='#d5ded8';s.fillText('WREN · CLAUDE · GOOGLE',256,160);s.fillStyle='#9ab9bb';s.font='500 16px sans-serif';s.fillText('A local, illustrative construction demo',256,204);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;return t;
}
function kit(kind){
 const specs=[],push=(name,role,x,y,z,build,action)=>{const a=geos();build(a);const mesh=merge(a,kind+name);if(FIELD_CAMERA)mesh.geometry.computeBoundingBox();specs.push({name,role,pos:new V(x,y,z),mesh,action});};
 const helpers={T,add,geos,box,cyl,sphere,ico,beam,shape,chamfer,merge};
 if(FIELD_CAMERA)fieldCameraParts(kind,push,helpers);
 else if(kind==='cabin'){
  push('Stone foundation',0,0,.035,0,a=>{chamfer(a,.82,.62,.050,'stone',0,.01,0);box(a,.69,.038,.52,'wood',0,.047,0);for(let i=-2;i<=2;i++)box(a,.011,.005,.52,'darkwood',i*.12,.068,0)});
  push('Timber frame',1,0,.14,0,a=>{for(const x of [-.29,.29])for(const z of [-.215,.215])box(a,.055,.36,.055,'darkwood',x,.17,z);for(const x of [-.29,.29])box(a,.055,.045,.46,'darkwood',x,.35,0);for(const z of [-.215,.215])box(a,.63,.055,.055,'wood',0,.35,z)});
  push('Paneled walls',1,0,.14,0,a=>{box(a,.61,.31,.045,'wood',0,.167,-.22);for(const x of [-.29,.29])box(a,.047,.31,.41,'wood',x,.167,0);for(const x of [-.21,.21])box(a,.20,.31,.047,'wood',x,.167,.22);for(let j=1;j<4;j++){box(a,.60,.010,.010,'darkwood',0,j*.077,-.247);for(const x of [-.319,.319])box(a,.010,.010,.41,'darkwood',x,j*.077,0)}});
  push('Copper roof',1,0,.485,0,a=>{for(const x of [-1,1]){box(a,.37,.042,.58,'teal',x*.169,.071,0,[0,0,-x*.40]);box(a,.36,.018,.035,'brass',x*.169,.093,.293,[0,0,-x*.40]);}box(a,.045,.041,.61,'brass',0,.151,0)});
  push('Windows and door',2,0,.14,0,a=>{box(a,.119,.246,.024,'darkwood',0,.122,.252);box(a,.08,.071,.012,'glass',0,.191,.269);for(const x of [-.205,.205]){box(a,.127,.116,.024,'ivory',x,.205,.254);box(a,.092,.081,.019,'glass',x,.207,.274);box(a,.010,.081,.021,'brass',x,.207,.288)}});
  push('Porch and chimney',2,0,.04,0,a=>{box(a,.38,.038,.22,'stone',0,.042,.36);box(a,.27,.018,.12,'wood',0,.069,.38);box(a,.105,.22,.10,'rose',.16,.60,-.13);box(a,.137,.036,.14,'darkwood',.16,.726,-.13);for(const x of [-.40,.40]){cyl(a,.086,.075,.09,'brass',x,.062,.29,8);ico(a,.09,'leaf',x,.147,.29,[.9,1.3,.9])}});
 }else if(kind==='shuttle'){
  push('Survey landing pad',0,0,.035,0,a=>{chamfer(a,.88,.70,.052,'slate',0,.01,0);cyl(a,.27,.28,.020,'stone',0,.05,0,16);box(a,.34,.009,.055,'glass',0,.066,0);for(const x of [-.33,.33])box(a,.04,.012,.39,'brass',x,.065,0)});
  push('Transport hull',1,0,.15,0,a=>{sphere(a,.31,'ivory',0,.115,0,[.59,.66,1.25],12);sphere(a,.25,'slate',0,.040,-.03,[.62,.44,1.05],10)});
  push('Passenger wing panels',1,0,.22,0,a=>{for(const x of [-1,1])shape(a,[[0,-.09],[x*.38,-.18],[x*.29,.14],[x*.05,.11]],.045,'teal',[x*.08,0,0],.015,[-Math.PI/2,0,0]);for(const x of [-.32,.32])box(a,.10,.025,.175,'brass',x,.048,.045)});
  push('Cabin canopy',2,0,.33,.08,a=>{sphere(a,.15,'ink',0,.018,.035,[.86,.59,1.1],12);sphere(a,.11,'glass',0,.046,.055,[.83,.49,1.05],10);box(a,.02,.024,.14,'brass',0,.09,.055)});
  push('Rear propulsion pods',1,0,.185,-.12,a=>{for(const x of [-.137,.137]){cyl(a,.075,.095,.20,'slate',x,.061,-.145,10,[Math.PI/2,0,0]);cyl(a,.063,.062,.022,'glass',x,.061,-.252,10,[Math.PI/2,0,0]);box(a,.043,.061,.16,'cream',x,.133,-.12)}});
  push('Survey fins and service marks',2,0,.19,0,a=>{for(const x of [-.12,.12])shape(a,[[0,0],[.035,.19],[.16,0]],.033,'brass',[x,.07,-.23],.012,[0,Math.PI/2,0]);for(const x of [-.08,.08])box(a,.045,.015,.045,'google',x,.185,.19);for(const x of [-.23,.23])box(a,.075,.035,.046,'stone',x,-.065,.17)});
 }else{
  push('Stone courtyard',0,0,.035,0,a=>{chamfer(a,.88,.66,.055,'stone',0,.015,0);box(a,.74,.022,.54,'leaf',0,.055,0);for(const x of [-.30,0,.30])box(a,.16,.024,.36,'cream',x,.068,0)});
  push('Water garden',1,0,.075,-.065,a=>{cyl(a,.19,.21,.065,'slate',0,.035,0,12);cyl(a,.164,.172,.018,'water',0,.076,0,12);cyl(a,.041,.051,.09,'cream',0,.116,0,8)});
  push('Timber arbor',1,0,.08,-.21,a=>{for(const x of [-.26,.26])for(const z of [-.095,.095])box(a,.039,.32,.038,'darkwood',x,.16,z);for(const x of [-.26,.26])box(a,.05,.04,.25,'wood',x,.326,0);for(let j=-2;j<=2;j++)box(a,.028,.037,.29,'wood',j*.13,.35,0)});
  push('Planted trees',0,0,.08,0,a=>{for(const [x,z] of [[-.31,-.16],[.30,-.15]]){cyl(a,.021,.033,.22,'wood',x,.11,z,6);ico(a,.105,'fern',x,.24,z,[.95,1.25,.95]);ico(a,.084,'leaf',x+.03,.32,z,[.88,1.05,.85])}});
  push('Flower beds',2,0,.08,.17,a=>{for(const x of [-.31,.31]){box(a,.20,.075,.20,'rose',x,.04,0);for(let j=0;j<4;j++){const dx=(j%2-.5)*.094,dz=(Math.floor(j/2)-.5)*.094;beam(a,[x+dx,.07,dz],[x+dx,.14,dz],.016,'fern',true);ico(a,.034,j%2?'gold':'google',x+dx,.158,dz,[1,.65,1])}}});
  push('Reading bench and paving',2,0,.08,.21,a=>{box(a,.31,.039,.105,'wood',0,.16,.02);for(const x of [-.118,.118])box(a,.050,.13,.07,'slate',x,.079,.02);for(const x of [-.115,.115])box(a,.11,.022,.09,'cream',x,.021,-.12)});
 }
 const g=new T.Group();g.name='RobotYard'+kind;g.visible=false;
 const completeParts=[];
 for(const s of specs){s.mesh.position.copy(s.pos);s.mesh.visible=false;g.add(s.mesh);completeParts.push(s.mesh.geometry.clone().translate(s.pos.x,s.pos.y,s.pos.z));}
 const finished=merge(completeParts,kind+'Finished');finished.visible=false;g.add(finished);
 const test=FIELD_CAMERA?fieldTestTarget(kind,helpers):null;if(test)g.add(test.g);
 return {g,parts:specs,finished,test};
}
function bot(role){
 const a=geos();const accent=['wren','claude','google'][role];
 // Sleek, low rounded ceramic forms. Distinct shapes and recognizable optical
 // signatures echo (not copy) the loader crew's original design language.
 if(role===0){
  sphere(a,.17,'cream',0,0,0,[1.02,.48,1.10],12);
  shape(a,[[-.27,-.02],[-.15,.106],[0,.17],[.15,.106],[.27,-.02],[.11,-.065],[0,-.13],[-.11,-.065]],.045,'ivory',[0,.017,.015],.026,[-Math.PI/2,0,0]);
  sphere(a,.139,'ink',0,.003,.091,[1.1,.40,.45],12);
  for(const x of [-.049,.049])sphere(a,.022,accent,x,.013,.152,[1,.58,.5],8);
  for(const x of [-.135,.135])cyl(a,.057,.065,.032,'slate',x,-.068,-.034,8);
 }else if(role===1){
  sphere(a,.21,'ivory',0,0,0,[1.15,.55,.77],12);
  sphere(a,.175,'ink',0,.009,.094,[1.16,.39,.44],12);
  for(const x of [-.038,.038])box(a,.025,.020,.014,accent,x,.016,.17);
  for(const x of [-.14,.14])cyl(a,.045,.061,.053,'slate',x,-.075,-.034,8);
  box(a,.15,.018,.07,'brass',0,.117,-.035);
 }else{
  shape(a,[[-.18,-.045],[-.12,.13],[0,.20],[.12,.13],[.18,-.045],[.08,-.135],[-.08,-.135]],.14,'cream',[0,.014,0],.045);
  cyl(a,.100,.108,.027,'ink',0,.025,.106,14,[Math.PI/2,0,0]);
  cyl(a,.061,.066,.015,accent,0,.025,.127,14,[Math.PI/2,0,0]);
  cyl(a,.029,.030,.019,'glass',0,.025,.140,12,[Math.PI/2,0,0]);
  for(const x of [-.11,.11])cyl(a,.042,.052,.043,'slate',x,-.079,-.028,8);
 }
 // All share paired blue thruster collars, individual badge hues and visible tools.
 for(const x of [-.13,.13])cyl(a,.033,.033,.013,'glass',x,-.101,-.031,8);
 beam(a,[.115,-.014,.105],[.19,-.057,.17],.034,'slate',true);
 beam(a,[.19,-.057,.17],[.22,-.11,.18],.021,'brass',true);
 box(a,.065,.018,.035,accent,.22,-.113,.18);
 const g=new T.Group();g.name='RobotYardCrew'+role;g.userData.live=true;g.add(merge(a,'CrewShell'+role));
 return g;
}
// The same recognizable Wren shell can repair another illustrative exhibit.
export const createCrewBot=role=>bot(Math.max(0,Math.min(2,role|0)));
const briefs=FIELD_CAMERA?FIELD_BRIEFS:[['cabin','Cabin','A small timber cabin'],['shuttle','Shuttle','A civilian survey shuttle'],['garden','Garden','A reading garden']];
const person=['Wren','Claude','Google'];
const roleName=['plans','assembles','finishes'];
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const smooth=v=>v*v*(3-2*v);
// Exact static deck geometry, shared by the live yard and offline spatial proof.
export function buildCrewStaticDeck(shipwright=false){
 const staticG=geos(),deckZ=-.065;
 // The real crew stage uses the shipwright dry-dock grammar, not another toy:
 // warm carved stone apron, timber inlay, bronze rails. Top and collider
 // envelope remain exactly unchanged; selectable tiles and crew stay put.
 chamfer(staticG,1.48,1.21,.064,shipwright?'#7c7465':'dark',0,.028,deckZ);
 chamfer(staticG,1.41,1.14,.035,shipwright?'#c2b59a':'stone',0,.071,deckZ);
 chamfer(staticG,1.06,.85,.018,shipwright?'#7f6e5b':'slate',0,.099,deckZ);
 if(shipwright){
   for(let j=-2;j<=2;j++){box(staticG,.012,.005,.78,'darkwood',j*.19,.114,deckZ);}
   for(const x of [-.68,.68]){box(staticG,.025,.055,.96,'brass',x,.074,deckZ);box(staticG,.028,.016,.96,'teal',x,.108,deckZ);}
 }

 for(const x of [-.50,.50])box(staticG,.028,.014,.82,'brass',x,.117,deckZ);
 for(const z of [-.47,.34])box(staticG,1.00,.013,.025,'brass',0,.117,z);
 // Thin inlaid datum lines; pallet shelves at the far edge, not on the walk.
 for(let j=-2;j<=2;j++){box(staticG,.009,.004,.78,'teal',j*.19,.119,deckZ);box(staticG,.98,.004,.009,'teal',0,.119,deckZ+j*.15);}
 for(const [x,z] of [[-.62,-.49],[.62,-.49],[-.62,.45],[.62,.45]]){
  cyl(staticG,.042,.068,.066,'brass',x,.10,z,7);sphere(staticG,.035,'glass',x,.151,z,[.85,.75,.85],8);
 }
 // Three small docking/material feeders and sculpted upright brief console.
 for(let j=0;j<3;j++){let x=-.48+j*.48;chamfer(staticG,.36,.29,.035,shipwright?'#426f70':'slate',x,.118,-.65);box(staticG,.25,.025,.19,['wren','claude','google'][j],x,.142,-.65);}
 chamfer(staticG,1.29,.27,.052,shipwright?'#a99a80':'dark',0,.066,.62);
 box(staticG,1.16,.13,.13,shipwright?'#426f70':'slate',0,.137,.69);
 box(staticG,1.25,.038,.20,'brass',0,.220,.65,[.12,0,0]);
 for(const x of [-.42,.42])box(staticG,.043,.62,.052,'brass',x,.35,-.71);
 return merge(staticG,'StaticDeck');
}
export function createRobotYard(parent,wrap,{onEvent=()=>{},isReduced=()=>false,requestDraw=()=>{}}={}){
 const group=new T.Group();group.name='RobotYard';group.position.set(YARD_CENTER[0],.012,YARD_CENTER[1]);group.rotation.y=Math.PI/2;
 // Only the miniature stage has a collision footprint; the adjacent walking
 // approach and old paths remain open. Robots are noncolliding and hover.
 group.userData.colliders=AI_SOLID_COLS.robot;
 parent.add(group);
 const deckZ=-.065,shipwright=morphologyEnabled()||ridgeFinish()&&new URLSearchParams(location.search).get('spatial')==='B';
 group.add(buildCrewStaticDeck(shipwright));

 // A physical readable sign behind the plot, tilted up toward approach.
 const st=new T.Mesh(new T.PlaneGeometry(1.02,.51),new T.MeshBasicMaterial({map:plateTexture(),toneMapped:false,side:T.FrontSide}));
 st.name='RobotYardSign';st.position.set(0,.68,-.70);st.rotation.x=-.28;st.raycast=()=>{};group.add(st);
 const tiles=[];
 for(let j=0;j<3;j++){
  const a=geos(),x=-.39+j*.39,c=['wren','claude','google'][j];
  chamfer(a,.31,.20,.041,'ink',0,0,0);chamfer(a,.27,.16,.016,c,0,.03,0);
  // Mini relief icons communicate the three choices without reading.
  if(FIELD_CAMERA){box(a,.13,.060,.086,'cream',0,.066,0);cyl(a,j===0?.047:.037,j===0?.047:.037,j===1?.074:.034,'ink',0,.075,j===1?.050:.036,10,[Math.PI/2,0,0]);cyl(a,.024,.024,.012,'glass',0,.075,j===1?.094:.059,9,[Math.PI/2,0,0]);if(j===2)add(a,new T.TorusGeometry(.046,.010,4,12),'gold',0,.075,.068);}
  else if(j===0){box(a,.105,.040,.074,'cream',0,.054,0);shape(a,[[-.067,0],[0,.071],[.067,0]],.038,'darkwood',[0,.082,0],.003);}
  else if(j===1){sphere(a,.055,'ivory',0,.075,0,[.59,.59,1.23],8);box(a,.15,.014,.037,'teal',0,.058,-.012);}
  else if(j===2){for(const xx of [-.025,.025])ico(a,.042,'leaf',xx,.07,0,[.9,1.24,.9]);cyl(a,.018,.022,.022,'water',0,.05,.035,8);}
  const m=merge(a,'BriefTile'+j);m.position.set(x,.234,.65);m.userData.yardBrief=briefs[j][0];group.add(m);tiles.push(m);
 }
 const crew=[0,1,2].map(bot);crew.forEach(g=>group.add(g));
 const homes=FIELD_CAMERA?[new V(-.76,.42,-.15),new V(.85,.45,-.59),new V(.76,.42,.16)]:[new V(-.61,.37,-.23),new V(-.04,.42,-.59),new V(.61,.37,-.23)];
 const feeders=[new V(-.49,.32,-.61),new V(0,.37,-.61),new V(.49,.32,-.61)];
 const kits=FIELD_CAMERA?{}:Object.fromEntries(briefs.map(([k])=>[k,kit(k)]));
 for(const it of Object.values(kits)){it.g.position.set(0,.13,deckZ);group.add(it.g);}
 const controller=document.createElement('section');
 controller.className='tw-yard';
 controller.hidden=true;controller.setAttribute('aria-label','Software Factory miniature build yard');
 controller.style.cssText='position:absolute;z-index:12;max-width:calc(100% - 24px);width:270px;pointer-events:auto;background:rgba(22,32,45,.94);border:1px solid #c6a56f8c;border-radius:13px;padding:8px 9px;color:#f5e4c1;box-shadow:0 5px 21px #02091368;font:600 12px/1.3 system-ui,sans-serif;box-sizing:border-box;transform:translateX(-50%);touch-action:manipulation;';
 const title=document.createElement('div');title.textContent=FIELD_CAMERA?'CREW WORKYARD · FIELD CAMERAS':'CREW WORKYARD · KIT DEMO';title.style.cssText='letter-spacing:.10em;color:#edcf99;font-size:10px;margin:0 0 5px;';
 const row=document.createElement('div');row.style.cssText='display:grid;grid-template-columns:repeat(3,1fr);gap:5px;';
 const status=document.createElement('p');status.className='tw-yard-status';status.setAttribute('aria-live','polite');status.style.cssText='margin:6px 0 0;color:#b8d1d5;font:500 11px/1.25 system-ui,sans-serif;min-height:14px;';
 const buttons={};
 for(let i=0;i<briefs.length;i++){const [k,label,desc]=briefs[i],b=document.createElement('button');b.className='tw-yard-brief';b.type='button';b.dataset.yardBrief=k;b.textContent=label;b.setAttribute('aria-label','Build '+desc.toLowerCase());b.setAttribute('aria-pressed','false');b.style.cssText='min-height:44px;padding:6px 4px;border:1px solid #82999b5e;background:#2c414d;color:#f3e8cf;border-radius:8px;font:700 12px system-ui,sans-serif;cursor:pointer;touch-action:manipulation;';b.addEventListener('click',()=>start(k));row.append(b);buttons[k]=b;}
 controller.append(title,row,status);wrap.append(controller);
 const temp=new V(),world=new V(),target=new V(),drop=new V(),carry=new V(),screen=new V(),pickup=new V(),lift=new V(),service=new V(),testScan=new V(.56,1.02,-.18),testFinal=new V(.55,.99,.06);
 let active=false,near=false,current=null,index=0,elapsed=0,phase='idle',done=false,total=0;
 const dur=FIELD_CAMERA?1.02:1.30,stageDur=dur,testDur=2.85,baseY=.13,apronZ=deckZ;
 function say(t){if(status.textContent!==t)status.textContent=t;}
 function cleanTiles(){for(const m of tiles)m.raycast=(raycaster,intersects)=>{if(active&&group.visible)T.Mesh.prototype.raycast.call(m,raycaster,intersects);};}
 cleanTiles();
 function updateButtons(){for(const [k,b] of Object.entries(buttons)){const sel=k===current;b.setAttribute('aria-pressed',String(sel));b.style.background=sel?'#8b744f':'#2c414d';b.style.color=sel?'#fff2d6':'#f3e8cf';}}
 function homeCrew(time=0,still=false){for(let i=0;i<crew.length;i++){const b=crew[i],h=homes[i];b.position.copy(h);if(!still)b.position.y+=.018*Math.sin(time*2.6+i*1.95);b.rotation.y=i===0?.30:i===2?-.30:0;}}
 homeCrew(0,true);group.visible=false;say(FIELD_CAMERA?'Pick an optical brief. Design, assembly and test.':'Pick a brief. Three specialists, one tiny build.');
 function complete(){if(!current)return;const k=kits[current];k.parts.forEach(p=>{p.mesh.visible=false;p.mesh.position.copy(p.pos);p.mesh.rotation.set(0,0,0);p.mesh.scale.setScalar(1);});k.finished.visible=true;k.finished.rotation.y=0;done=true;phase='complete';index=k.parts.length;homeCrew(0,true);
 if(FIELD_CAMERA){k.test.g.visible=true;k.test.light.material.color.set('#8de0be');say(k.test.description+' checked · choose another or replay');onEvent('robot-yard-test-complete',{brief:current,check:k.test.description,mode:'illustrative'});}
 else say(briefs.find(x=>x[0]===current)[1]+' complete · choose another or replay');
 onEvent('robot-yard-complete',{brief:current,parts:k.parts.length});}
 function beginTest(){const k=kits[current];k.parts.forEach(p=>p.mesh.visible=false);k.finished.visible=true;k.test.g.visible=true;k.test.light.material.color.set('#d3a15e');phase='testing';elapsed=0;homeCrew(0,true);say('Google calibrates · '+k.test.description);onEvent('robot-yard-test',{brief:current,check:k.test.description,mode:'illustrative'});}
 function testTick(dt){const k=kits[current];elapsed+=dt;const t=clamp(elapsed/testDur,0,1),turn=t<.32?smooth(t/.32):t<.68?1:1-smooth((t-.68)/.32);
   // Actual assembled camera swivels toward the selected physical target.
   k.finished.rotation.y=Math.atan2(k.test.g.position.x,k.test.g.position.z)*turn;
   const b=crew[2],scan=testScan,final=testFinal;
   if(t<.21){b.position.copy(homes[2]);b.position.y=T.MathUtils.lerp(homes[2].y,scan.y,smooth(t/.21));}else if(t<.40){b.position.copy(homes[2]).lerp(scan,smooth((t-.21)/.19));b.position.y=scan.y;}else if(t<.70)b.position.lerpVectors(scan,final,smooth((t-.40)/.30));else if(t<.85){b.position.lerpVectors(final,homes[2],smooth((t-.70)/.15));b.position.y=final.y;}else{b.position.copy(homes[2]);b.position.y=T.MathUtils.lerp(final.y,homes[2].y,smooth((t-.85)/.15));}
   b.rotation.y=Math.atan2(.08-b.position.x,.14-b.position.z);if(t>.50){k.test.light.material.color.set('#8de0be');say(k.test.description+' · demonstration check passed');}
   if(t>=1)complete();
 }
 function stage(i){const k=kits[current],p=k.parts[i];phase='building';say(person[p.role]+' '+(p.action||roleName[p.role])+' · '+p.name+' ('+(i+1)+'/'+k.parts.length+')');onEvent('robot-yard-stage',{brief:current,part:p.name,role:person[p.role],index:i});}
 function start(k){
  if(!active||!near||!briefs.some(b=>b[0]===k))return false;
  if(FIELD_CAMERA&&!kits[k]){
   // Only the selected camera is built/uploaded; swapping releases every
   // geometry and the unique test light material from the previous brief.
   // Shared vertex-color material, original deck and crew are untouched.
   const next=kit(k);next.g.position.set(0,baseY,apronZ);next.g.visible=false;
   for(const [id,old] of Object.entries(kits)){group.remove(old.g);old.g.traverse(o=>{if(o.isMesh)o.geometry.dispose();});old.test?.light.material.dispose();delete kits[id];}
   kits[k]=next;group.add(next.g);
  }
  // Selecting any preset starts a deterministic local kit. Revisit or replay at will.
  current=k;index=0;elapsed=0;total=0;done=false;
  for(const [id,v] of Object.entries(kits)){v.g.visible=id===k;v.finished.visible=false;v.finished.rotation.y=0;if(v.test){v.test.g.visible=false;v.test.light.material.color.set('#d3a15e');}v.parts.forEach(p=>{p.mesh.visible=false;p.mesh.position.copy(p.pos);p.mesh.rotation.set(0,0,0);p.mesh.scale.setScalar(1);});}
  updateButtons();onEvent('robot-yard-start',{brief:k,mode:'deterministic',parts:kits[k].parts.length});
  if(isReduced()){if(FIELD_CAMERA)beginTest();complete();requestDraw();return true;}stage(0);return true;
 }
 function tick(dt,isOn,reduced=false){
  if(active!==isOn){active=isOn;group.visible=isOn;controller.hidden=true;near=false;if(!isOn)return;}
  if(!active)return;
  if(reduced){if(current&&!done){if(FIELD_CAMERA&&phase!=='testing')beginTest();complete();}homeCrew(0,true);return;}
  total+=Math.min(Math.max(dt||0,0),.075);
  homeCrew(total,false);
  if(!current||done)return;
  if(FIELD_CAMERA&&phase==='testing'){testTick(Math.min(Math.max(dt||0,0),.075));return;}
  const k=kits[current],p=k.parts[index];elapsed+=Math.min(Math.max(dt||0,0),.075);
  const f=clamp(elapsed/stageDur,0,1),role=p.role,b=crew[role];
  target.copy(p.pos);target.y+=baseY;target.z+=apronZ;
  // One specialist leaves its dock, carries the actual kit piece above the
  // ground, sets it down, then withdraws. Other crew hold their stations.
  drop.copy(target);drop.y+=.34;drop.z-=.14;
  if(FIELD_CAMERA){
    // Each lift is based on actual geometry bounds. No module travels
    // under the datum deck or through the already assembled module stack.
    const bounds=p.mesh.geometry.boundingBox,top=bounds.max.y,bottom=bounds.min.y;
    let prevTop=baseY;for(let j=0;j<index;j++){const q=k.parts[j];prevTop=Math.max(prevTop,baseY+q.pos.y+q.mesh.geometry.boundingBox.max.y);}
    pickup.set((role-1)*.27,baseY+Math.max(.055,-bottom+.035),-.38);
    const safe=Math.max(target.y,pickup.y,prevTop-bottom+.11),t0=.14,t1=role===0?.36:role===1?.30:.27,t2=role===0?.61:role===1?.58:.51,t3=role===0?.79:role===1?.79:.66;
    lift.set(pickup.x,safe,pickup.z);
    // Keep the drone's actual body above component bounds; the visual
    // articulated tool approaches the module's top instead of crossing it.
    if(f<t0){drop.copy(pickup);drop.y+=top+.20;drop.z-=.115;b.position.lerpVectors(homes[role],drop,smooth(f/t0));p.mesh.visible=false;}
    else{
      p.mesh.visible=true;
      if(f<t1){carry.copy(pickup).lerp(lift,smooth((f-t0)/(t1-t0)));p.mesh.rotation.set(0,0,0);}
      else if(f<t2){const s=smooth((f-t1)/(t2-t1));carry.copy(lift);carry.x=T.MathUtils.lerp(pickup.x,target.x,s);carry.z=T.MathUtils.lerp(pickup.z,target.z,s);carry.y+=Math.sin(Math.PI*s)*(role===1?.12:.045);p.mesh.rotation.set(role===1?.14*Math.sin(Math.PI*s):0,role===0?.18*Math.sin(Math.PI*s):0,0);}
      else if(f<t3){const s=smooth((f-t2)/(t3-t2));carry.copy(target);carry.y=T.MathUtils.lerp(safe,target.y,s);p.mesh.rotation.set(0,0,0);}
      else{carry.copy(target);p.mesh.rotation.set(0,0,0);}
      p.mesh.position.set(carry.x,carry.y-baseY,carry.z-apronZ);drop.copy(carry);drop.y+=top+.20;drop.z-=.115;b.position.copy(drop);
      if(f>=t3){
       // Wren performs a short lateral datum sweep, Claude retracts
       // vertically after seating, Google spends longer inspecting optics.
       let t=clamp((f-t3)/(1-t3),0,1),sw=Math.sin(Math.PI*t);
       service.copy(drop);service.x+=(role===0?-.11:role===2?.20:0)*sw;service.y+=(role===1?.15:role===2?.045:.08)*sw;
       const leave=role===2?.46:.25;
       if(t<leave)b.position.copy(service);else{const w=smooth((t-leave)/(1-leave));if(w<.72){const h=smooth(w/.72);b.position.lerpVectors(service,homes[role],h);b.position.y=Math.max(service.y,prevTop+.23,target.y+top+.23)+Math.sin(Math.PI*h)*.10;}else{b.position.copy(homes[role]);b.position.y=T.MathUtils.lerp(Math.max(service.y,prevTop+.23,target.y+top+.23),homes[role].y,smooth((w-.72)/.28));}}
      }
    }
  }else if(f<.17){b.position.lerpVectors(homes[role],feeders[role],smooth(f/.17));p.mesh.visible=false;}
  else if(f<.65){const a=smooth((f-.17)/.48);b.position.lerpVectors(feeders[role],drop,a);b.position.y+=Math.sin(a*Math.PI)*.18;p.mesh.visible=true;carry.copy(b.position);carry.y-=.22;carry.z+=.08;p.mesh.position.set(carry.x,carry.y-baseY,carry.z-apronZ);if(FIELD_CAMERA)p.mesh.rotation.x=.48*Math.sin(Math.PI*a);}
  else if(f<.79){const a=smooth((f-.65)/.14);b.position.copy(drop);carry.copy(drop);carry.y-=.22;carry.z+=.08;p.mesh.position.set(carry.x,carry.y-baseY,carry.z-apronZ).lerp(p.pos,a);p.mesh.visible=true;if(FIELD_CAMERA)p.mesh.rotation.x=.12*(1-a);}
  else{p.mesh.visible=true;p.mesh.position.copy(p.pos);b.position.lerpVectors(drop,homes[role],smooth((f-.79)/.21));}
  b.rotation.y=Math.atan2(target.x-b.position.x,target.z-b.position.z);
  if(elapsed>=stageDur){p.mesh.position.copy(p.pos);p.mesh.rotation.set(0,0,0);p.mesh.visible=true;index++;elapsed-=stageDur;if(index===k.parts.length){if(FIELD_CAMERA)beginTest();else complete();}else stage(index);}
 }
 let lastLeft=-1,lastTop=-1;
 function sync(isOn,player,camera,uiAllowed=true){
  if(active!==isOn){active=isOn;group.visible=isOn;near=false;}
  if(!isOn){if(!controller.hidden)controller.hidden=true;return;}
  group.getWorldPosition(world);near=world.distanceTo(player)<2.85;
  if(!near||!uiAllowed){controller.hidden=true;return;}
  group.localToWorld(screen.set(0,.28,.90));screen.project(camera);
  if(screen.z< -1||screen.z>1||Math.abs(screen.x)>1.14||Math.abs(screen.y)>1.10){controller.hidden=true;return;}
  const w=wrap.clientWidth,h=wrap.clientHeight,half=Math.min(135,(w-24)/2);
  controller.hidden=false;
  const left=Math.round(clamp((screen.x+1)*w*.5,half+12,w-half-12));if(left!==lastLeft){controller.style.left=left+'px';lastLeft=left;}
  // The contextual tool tray follows the physical console, but stays inside
  // the viewport and below the world HUD. Never obscures top navigation.
  const top=Math.round(clamp((1-screen.y)*h*.5+62,92,h-127));if(top!==lastTop){controller.style.top=top+'px';lastTop=top;}
 }
 function hit(o){
  const k=o?.userData?.yardBrief;if(!active||!k)return null;
  return near?(start(k),{handled:true}):{handled:true,approach:approach()};
 }
 function approach(){return group.localToWorld(temp.set(0,0,1.19)).clone();}
 return {group,tick,sync,hit,start,approach,get state(){return{active,near,brief:current,phase,index,done,visibleParts:current?kits[current].parts.filter(p=>p.mesh.visible).length:0,finished:current?kits[current].finished.visible:false,...(FIELD_CAMERA?{testTarget:current?kits[current].test.g.visible:false,testResult:current&&done?'illustrative-pass':null}:{}),anchor:group.position.toArray()};}};
}
