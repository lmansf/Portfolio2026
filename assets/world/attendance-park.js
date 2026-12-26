// Tomorrow Park: a miniature illustrative planning exhibit, not a model
// execution or a reproduction of a real park's data. Each setting changes
// the density of small visitors and the visible queue at the entrance.
import { THREE as T } from './kit.js';
import { mergeGeometries } from './vendor/jsm/BufferGeometryUtils.js';
import { paintLit } from './models.js';
import { DATA_PARK } from './data-layout.js';
import {dataEstuary} from './data-estuary-plan.js';
import {dataHeadwaterArt} from './data-art-mode.js';
export const ATTENDANCE_PARK_CENTER=DATA_PARK;
const YAW=dataEstuary?Math.atan2(dataEstuary.parkRing[0]-DATA_PARK[0],dataEstuary.parkRing[1]-DATA_PARK[1]):-Math.PI/2+.12, APPROACH=dataEstuary?Math.hypot(dataEstuary.parkRing[0]-DATA_PARK[0],dataEstuary.parkRing[1]-DATA_PARK[1]):1.39, HEIGHT=.51, TAU=Math.PI*2;
const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:.06,emissive:0x284044,emissiveIntensity:.16});paintLit(mat,.2);
const colors={ivory:'#ddd2a9',bronze:'#ab8352',stone:'#7b8b88',slate:'#364955',green:'#81976b',forest:'#355b4d',water:'#60a6ab',cream:'#f4dba8',rose:'#b46c5c',teal:'#3e8580',ink:'#273841',gold:'#e8bb70'};
function geometry(list,g,col,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){
 const h=g.index?g.toNonIndexed():g;if(h!==g)g.dispose();h.scale(sx,sy,sz);h.rotateX(rx);h.rotateY(ry);h.rotateZ(rz);h.translate(x,y,z);const c=new T.Color(colors[col]||col),a=h.attributes.position,n=h.attributes.normal,b=new Float32Array(a.count*3),cc=new T.Color();
 for(let i=0;i<a.count;i++)cc.copy(c).multiplyScalar(.88+Math.max(0,n.getY(i))*.15).toArray(b,i*3);
 h.setAttribute('color',new T.BufferAttribute(b,3));list.push(h);
}
const box=(a,w,h,d,c,x,y,z,rx=0,ry=0,rz=0)=>geometry(a,new T.BoxGeometry(w,h,d),c,x,y,z,rx,ry,rz);
const cyl=(a,r1,r2,h,c,x,y,z,n=12,rx=0,ry=0,rz=0)=>geometry(a,new T.CylinderGeometry(r1,r2,h,n),c,x,y,z,rx,ry,rz);
const ico=(a,r,c,x,y,z,sx=1,sy=1,sz=1)=>geometry(a,new T.IcosahedronGeometry(r,0),c,x,y,z,0,0,0,sx,sy,sz);
const ring=(a,r,t,c,x,y,z,rx=0,ry=0)=>geometry(a,new T.TorusGeometry(r,t,4,18),c,x,y,z,rx,ry);
function line(a,pts,w,h,c,y){for(let i=1;i<pts.length;i++){const [x,z]=pts[i-1],[xx,zz]=pts[i],dx=xx-x,dz=zz-z;box(a,w,h,Math.hypot(dx,dz)+w*.32,c,(x+xx)/2,y,(z+zz)/2,0,Math.atan2(dx,dz));}}
function merged(entries,name){const g=mergeGeometries(entries);entries.forEach(x=>x.dispose());const m=new T.Mesh(g,mat);m.name=name;m.castShadow=false;m.receiveShadow=true;m.userData.noCollide=true;return m;}
const paths=[
 [[-.60,.42],[-.60,.20],[-.39,.10],[-.17,.04],[.03,-.02],[.23,-.18],[.45,-.32],[.61,-.39]],
 [[-.60,.42],[-.60,.20],[-.39,.10],[-.17,.04],[.02,.16],[.27,.21],[.49,.13],[.57,-.02]]
];
function atPath(points,t){const lengths=points.slice(1).map((v,i)=>Math.hypot(v[0]-points[i][0],v[1]-points[i][1])),total=lengths.reduce((a,b)=>a+b,0);let d=t*total;for(let i=0;i<lengths.length;i++){if(d<=lengths[i]||i===lengths.length-1){const u=Math.max(0,Math.min(1,d/lengths[i])),a=points[i],b=points[i+1];return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];}d-=lengths[i];}}
function sculpt(){const a=[];
 // Bronze-bound dark octagonal plinth and stone pilasters recall the civic
 // observatory; the miniature grass surface contrasts with city paving.
 geometry(a,new T.CylinderGeometry(.78,.85,.12,8),'slate',0,.09,0,0,Math.PI/8,0,1.15,1,.88);
 geometry(a,new T.CylinderGeometry(.75,.78,.34,8),'stone',0,.31,0,0,Math.PI/8,0,1.15,1,.88);
 geometry(a,new T.CylinderGeometry(.84,.79,.07,8),'bronze',0,.475,0,0,Math.PI/8,0,1.15,1,.88);
 geometry(a,new T.CylinderGeometry(.80,.84,.036,8),'green',0,.527,0,0,Math.PI/8,0,1.15,1,.88);
 for(const x of [-.53,0,.53])box(a,.045,.26,.032,'bronze',x,.28,.565);
 // Ticket gate, sinuous promenade, pond, two attractions. Scaled to read
 // as a real miniature park rather than a dashboard made of bars.
 for(const p of paths)line(a,p,.122,.014,'ivory',.552);
 line(a,[[-.60,.42],[-.42,.46],[-.15,.46],[.08,.43]],.08,.012,'cream',.553);
 for(const x of [-.69,-.51]){box(a,.046,.16,.044,'cream',x,.627,.33);box(a,.06,.023,.06,'bronze',x,.718,.33);}
 box(a,.23,.04,.045,'rose',-.60,.726,.33);box(a,.12,.024,.02,'cream',-.60,.735,.356);
 cyl(a,.205,.21,.027,'stone',-.28,.566,-.27,20);
 cyl(a,.178,.187,.016,'water',-.28,.582,-.27,20);
 cyl(a,.037,.05,.05,'cream',-.28,.60,-.27,8);ico(a,.044,'water',-.28,.65,-.27,.75,1.6,.75);
 // Carousel pavilion, brass rim and radial canopy.
 cyl(a,.19,.21,.03,'stone',.45,.57,.18,16);
 for(let j=0;j<8;j++){const ang=j*TAU/8;const x=.45+Math.cos(ang)*.145,z=.18+Math.sin(ang)*.145;cyl(a,.012,.012,.18,'bronze',x,.675,z,5);ico(a,.032,j%2?'cream':'rose',x,.625,z,1,.6,1);}
 cyl(a,.185,.185,.025,'rose',.45,.77,.18,12);cyl(a,.025,.19,.13,'cream',.45,.846,.18,12);ico(a,.034,'gold',.45,.935,.18);
 // Ferris wheel, actual void and spokes, not a solid disk.
 for(const x of [.34,.56])box(a,.03,.29,.034,'bronze',x,.69,-.31,0,0,(x-.45)*1.2);
 ring(a,.17,.014,'cream',.45,.83,-.31);cyl(a,.027,.027,.06,'bronze',.45,.83,-.31,8,Math.PI/2);
 for(let j=0;j<8;j++){const ang=j*TAU/8;box(a,.014,.16,.014,'bronze',.45+Math.sin(ang)*.08,.83+Math.cos(ang)*.08,-.31,0,0,-ang);box(a,.046,.032,.039,j%2?'rose':'teal',.45+Math.sin(ang)*.17,.815+Math.cos(ang)*.17,-.31);}
 for(const [x,z,s] of [[-.68,-.07,.8],[-.59,-.33,.9],[-.07,-.40,.78],[.04,.40,.75],[.24,-.35,.62],[.68,-.16,.7],[-.29,.31,.75]]){
  cyl(a,.012*s,.02*s,.105*s,'bronze',x,.555+.052*s,z,5);ico(a,.088*s,'forest',x,.555+.12*s,z,.86,1.28,.86);ico(a,.065*s,'green',x-.02,.555+.183*s,z,1,1.2,.9);
 }
 // Controls are two brass knobs on the front skirt; their discs turn
 // independently. No extra animation particles, lighting or shadows.
 for(const x of [-.40,.40]){cyl(a,.112,.12,.039,'slate',x,.43,.700,16,Math.PI/2);ring(a,.091,.012,'bronze',x,.43,.728);}
 box(a,.54,.24,.055,'ink',0,.30,.678);box(a,.56,.018,.055,'bronze',0,.43,.688);box(a,.56,.018,.055,'bronze',0,.17,.688);for(const x of [-.72,-.29,.29,.72])box(a,.026,.205,.04,'bronze',x,.30,.65);
 return merged(a,'TomorrowParkCarvedRelief');
}
export function createAttendancePark(parent,wrap,{reduced=()=>false,draw=()=>{}}={}){
 const g=new T.Group();g.name='DataSliceDetailTomorrowPark';g.position.set(...[ATTENDANCE_PARK_CENTER[0],0,ATTENDANCE_PARK_CENTER[1]]);g.rotation.y=YAW;g.userData.noCollide=true;parent.add(g);
 const relief=sculpt();g.add(relief);
 const c=document.createElement('canvas');c.width=512;c.height=256;const ctx=c.getContext('2d'),tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const plate=new T.Mesh(new T.PlaneGeometry(.52,.23),new T.MeshBasicMaterial({map:tex}));plate.position.set(0,.30,.711);plate.name='TomorrowParkForecastPlate';g.add(plate);
 const dialParts=[];for(const x of [-.40,.40]){const a=[];cyl(a,.077,.080,.029,'bronze',0,0,0,12,Math.PI/2);box(a,.016,.052,.014,'cream',0,.020,.018);if(x<0){cyl(a,.022,.022,.008,'gold',0,-.014,.021,8,Math.PI/2);for(let j=0;j<8;j++){const k=j*TAU/8;box(a,.008,.014,.006,'gold',Math.sin(k)*.035,-.014+Math.cos(k)*.035,.021,0,0,-k);}}else{box(a,.044,.035,.008,'teal',0,-.017,.021);for(const j of [-1,1])box(a,.007,.024,.009,'cream',j*.011,-.017,.023);box(a,.036,.006,.009,'cream',0,-.015,.024);}const m=merged(a,'TomorrowParkDial');m.position.set(x,.43,.750);g.add(m);dialParts.push(m);}
 const body=[];cyl(body,.026,.030,.074,'#d9d0b0',0,.037,0,6);ico(body,.025,'#f3deb6',0,.097,0);const bodyGeom=mergeGeometries(body);body.forEach(x=>x.dispose());
 const guests=new T.InstancedMesh(bodyGeom,mat,34);guests.name='TomorrowParkVisitors';guests.castShadow=false;guests.frustumCulled=false;guests.userData.noCollide=true;guests.raycast=()=>{};g.add(guests);
 // Rain changes the miniature itself: visitors carry tiny visible
 // canopies. Exactly one of the two instance batches is submitted.
 const umbrella=[];cyl(umbrella,.007,.007,.057,'bronze',0,.131,0,5);
 cyl(umbrella,.007,.056,.035,'#75aeb2',0,.172,0,8);cyl(umbrella,.054,.054,.006,'#c5e0d7',0,.154,0,8);
 const canopy=mergeGeometries(umbrella);umbrella.forEach(x=>x.dispose());
 const rainGeom=mergeGeometries([bodyGeom,canopy]);canopy.dispose();
 const rainGuests=new T.InstancedMesh(rainGeom,mat,34);rainGuests.name='TomorrowParkUmbrellaVisitors';rainGuests.castShadow=false;rainGuests.frustumCulled=false;rainGuests.userData.noCollide=true;rainGuests.raycast=()=>{};g.add(rainGuests);rainGuests.visible=false;guests.visible=false;
 const palette=['#fff6df','#d7a98b','#a9d2c9','#e1bd82','#b8bad6'];for(let i=0;i<34;i++){const color=new T.Color(palette[i%5]);guests.setColorAt(i,color);rainGuests.setColorAt(i,color);}
 const panel=document.createElement('section');panel.hidden=true;panel.setAttribute('aria-label','Illustrative attendance forecast');panel.style.cssText='position:absolute;z-index:5;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 70px);transform:translateX(-50%);width:min(330px,calc(100% - 30px));padding:10px 12px;background:rgba(21,36,46,.95);border:1px solid #9eaa96;box-shadow:0 6px 24px #0c192a88;border-radius:13px;color:#eee2c4;font:13px system-ui;text-align:center;box-sizing:border-box';
 panel.innerHTML='<div style="font:600 14px Georgia,serif;color:#fae1ad">Tomorrow Park</div><div style="color:#b8cfd0;font-size:10px;letter-spacing:.04em">Illustrative scenario · not a live prediction</div><div style="display:flex;gap:6px;margin:7px 0"><button type="button" data-weather style="flex:1;min-width:0;min-height:44px;border:1px solid #ad956c;color:#f9e4b6;border-radius:7px;background:#384e53;font:600 12px system-ui"></button><button type="button" data-day style="flex:1;min-width:0;min-height:44px;border:1px solid #ad956c;color:#f9e4b6;border-radius:7px;background:#384e53;font:600 12px system-ui"></button></div><div role="status" aria-live="polite" data-summary style="font-weight:600;font-size:12px"></div>';wrap.append(panel);
 const weatherButton=panel.querySelector('[data-weather]'),dayButton=panel.querySelector('[data-day]'),summary=panel.querySelector('[data-summary]');
 let rainy=false,weekend=false,active=false,near=false,controls=false,elapsed=0,count=14,current=14,revision=0;const dummy=new T.Object3D(),world=new T.Vector3();
 function scenario(){const n=rainy?(weekend?18:7):(weekend?34:14);return {n,demand:n>=28?'Busy':n<=9?'Quiet':'Moderate',staff:n>=28?'More gate staff may help.':n<=9?'A quieter gate may need fewer staff.':'Plan for a steady gate flow.'};}
 function paint(){const s=scenario();count=s.n;dialParts[0].rotation.z=rainy?-.9:.9;dialParts[1].rotation.z=weekend?-.9:.9;
  ctx.fillStyle='#20343d';ctx.fillRect(0,0,512,256);ctx.strokeStyle='#bf9d62';ctx.lineWidth=8;ctx.strokeRect(8,8,496,240);ctx.textAlign='center';ctx.fillStyle='#f3e2bc';ctx.font='bold 44px Georgia';ctx.fillText('TOMORROW PARK',256,63);ctx.fillStyle='#b2d5ca';ctx.font='bold 33px sans-serif';ctx.fillText(s.demand.toUpperCase()+' DEMAND',256,128);ctx.fillStyle='#f2dcb4';ctx.font='24px sans-serif';ctx.fillText((rainy?'Rain':'Sun')+'  ·  '+(weekend?'Weekend':'Weekday'),256,174);ctx.font='18px sans-serif';ctx.fillText('Illustrative • not a live model',256,218);tex.needsUpdate=true;
  weatherButton.textContent='Weather: '+(rainy?'Rain':'Sun');weatherButton.setAttribute('aria-pressed',String(rainy));dayButton.textContent='Calendar: '+(weekend?'Weekend':'Weekday');dayButton.setAttribute('aria-pressed',String(weekend));summary.textContent=s.demand+' demand · '+s.staff;
 }
 function change(kind){if(!active||!near||!controls)return false;if(kind==='day')weekend=!weekend;else rainy=!rainy;revision++;paint();if(reduced()){current=count;animate(0,true);draw();}return true;}
 weatherButton.addEventListener('click',()=>{change('weather');wrap.focus({preventScroll:true});});dayButton.addEventListener('click',()=>{change('day');wrap.focus({preventScroll:true});});
 function animate(dt,staticMode=false){if(!active||!near)return;if(!staticMode){elapsed+=dt;current+=(count-current)*Math.min(1,dt*1.4);}else current=count;
  const n=Math.round(current),batch=rainy?rainGuests:guests;guests.visible=near&&!rainy;rainGuests.visible=near&&rainy;batch.count=n;for(let i=0;i<n;i++){
   const path=paths[i%2];let t=((staticMode?.03:elapsed*.074)+i*.137)%1;
   // Busy weekends cause a visible line just outside the gate; the same
   // guests gradually stream through. No exact real staffing/visitor metrics.
   let pt;if(i>=22){const q=i-22;pt=[-.60+q*.057,.43+(q%2)*.029];}
   else pt=atPath(path,t);
   const off=Math.sin(i*8.3)*.027;dummy.position.set(pt[0]+off,.565,pt[1]-off);dummy.rotation.y=i*2.399+elapsed*.15;dummy.scale.setScalar(.86+(i%3)*.09);dummy.updateMatrix();batch.setMatrixAt(i,dummy.matrix);
  }batch.instanceMatrix.needsUpdate=true;
 }
 const front=new T.Vector3();
 function atApproach(owl){g.localToWorld(front.set(0,0,APPROACH));return Math.hypot(owl.x-front.x,owl.z-front.z)<.78;}
 function sync(on,owl,ui){const wasNear=near;active=on;g.getWorldPosition(world);near=on&&Math.hypot(owl.x-world.x,owl.z-world.z)<2.15&&(!dataHeadwaterArt||atApproach(owl));controls=near&&ui;panel.hidden=!controls;guests.visible=near&&!rainy;rainGuests.visible=near&&rainy;plate.visible=near;dialParts.forEach(d=>d.visible=near);if(near&&(!wasNear||reduced()))animate(0,true);}
 function hit(obj){if(!active||!obj)return null;let a=obj;while(a&&a!==g)a=a.parent;if(a!==g)return null;if(!near||!dialParts.includes(obj))return {approach:true};if(obj===dialParts[1])change('day');else change('weather');return {handled:true};}
 paint();
 return {group:g,sync,atApproach,tick:animate,hit,change,approach:()=>g.localToWorld(new T.Vector3(0,0,APPROACH)),get state(){return {rainy,weekend,active,near,count,current,elapsed,revision,guests:(rainy?rainGuests:guests).count,visible:guests.visible||rainGuests.visible,umbrellas:rainGuests.visible};}};
}
