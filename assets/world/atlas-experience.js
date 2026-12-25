// Atlas · an illustrative RF field bench beside the Listening Garden.
// Public project is early ESP32 Wi-Fi sensing research (motion/stillness/
// direction/room). This is a fictional laboratory example, not captured
// data, a location estimator, or a demonstration of working hardware.
import { THREE as T } from './kit.js';
import { paintLit } from './models.js';
import { mergeGeometries } from './vendor/jsm/BufferGeometryUtils.js';

export const ATLAS_CENTER=[2.95,3.55],ATLAS_APPROACH=[2.95,2.77];
const MAT=new T.MeshStandardMaterial({vertexColors:true,roughness:.80,metalness:.06,emissive:'#35443c',emissiveIntensity:.14});
paintLit(MAT,.36);
const palette={wood:'#925d38',darkwood:'#583e2e',stone:'#acb1a4',ivory:'#e0d6b8',slate:'#53645e',ink:'#253c41',bronze:'#c79b5b',copper:'#bd8251',sage:'#6a9275',teal:'#88d9cd',amber:'#f3c487',wall:'#c3b39c',shadow:'#726b5a',subject:'#e6ae60'};
const color=c=>new T.Color(palette[c]||c);
function add(a,geom,c,x=0,y=0,z=0,rot=[0,0,0],scale=[1,1,1]){
 const g=geom.index?geom.toNonIndexed():geom;if(g!==geom)geom.dispose();g.scale(...scale);g.rotateX(rot[0]);g.rotateY(rot[1]);g.rotateZ(rot[2]);g.translate(x,y,z);
 const p=g.attributes.position,n=g.attributes.normal,cs=new Float32Array(p.count*3),col=color(c),v=new T.Color();for(let i=0;i<p.count;i++){v.copy(col).multiplyScalar(.9+Math.max(0,n?.getY(i)||0)*.10).toArray(cs,i*3);}g.setAttribute('color',new T.BufferAttribute(cs,3));if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(p.count*2),2));for(const k of Object.keys(g.attributes))if(!['position','normal','uv','color'].includes(k))g.deleteAttribute(k);a.push(g);
}
const box=(a,w,h,d,c,x,y,z,r=[0,0,0])=>add(a,new T.BoxGeometry(w,h,d),c,x,y,z,r);
const cyl=(a,r1,r2,h,c,x,y,z,n=10,r=[0,0,0])=>add(a,new T.CylinderGeometry(r1,r2,h,n),c,x,y,z,r);
const ico=(a,r,c,x,y,z,s=[1,1,1],n=0)=>add(a,new T.IcosahedronGeometry(r,n),c,x,y,z,[0,0,0],s);
const tor=(a,r,t,c,x,y,z,rot=[0,0,0],n=16)=>add(a,new T.TorusGeometry(r,t,4,n),c,x,y,z,rot);
function beam(a,p,q,w,c){const d=new T.Vector3(...q).sub(new T.Vector3(...p)),mid=new T.Vector3(...p).add(new T.Vector3(...q)).multiplyScalar(.5),g=new T.BoxGeometry(w,d.length(),w);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));add(a,g,c,...mid.toArray());}
function finish(a,name){const g=mergeGeometries(a);a.forEach(x=>x.dispose());if(!g)throw Error('Atlas batch failed');g.computeBoundingSphere();const m=new T.Mesh(g,MAT);m.name='WorkshopSliceDetailAtlas'+name;m.userData.noCollide=true;m.castShadow=false;m.receiveShadow=false;return m;}
function skin(parent){
 const a=[];
 // Splayed oak trestle, inset bronze joinery and slate working surface.
 box(a,1.48,.075,.88,'stone',0,.048,0);box(a,1.41,.050,.81,'shadow',0,.105,0);
 for(const side of [-1,1]){box(a,.12,.26,.52,'darkwood',side*.53,.235,0);box(a,.17,.045,.62,'wood',side*.53,.13,0);
  beam(a,[side*.53,.17,-.21],[side*.34,.33,.18],.045,'wood');box(a,.16,.034,.57,'bronze',side*.53,.345,0);}
 box(a,1.48,.075,.88,'wood',0,.382,0);box(a,1.44,.028,.84,'bronze',0,.432,0);
 box(a,1.38,.025,.78,'slate',0,.457,0);
 // Corridor floor and stone edges; a short wall occludes the subject.
 for(let i=0;i<8;i++)box(a,.15,.012,.48,i%2?'stone':'ivory',-.55+i*.155,.478,-.045);
 // The central illustrative field is distinguished from the two outer approach pads.
 // These inlays mark a demonstration region, not a measured RF boundary.
 for(const x of [-.32,.32])box(a,.025,.009,.53,'teal',x,.491,-.045);
 for(const x of [-.58,.58])box(a,.21,.008,.12,'sage',x,.491,-.16);
 for(const z of [-.37,.36])box(a,1.32,.035,.045,'shadow',0,.496,z);
 box(a,.67,.028,.20,'stone',0,.494,-.045);
 for(let row=0;row<4;row++){
  const yy=.52+row*.092;for(let i=0;i<3;i++){
   const x=(i-1)*.209;box(a,.201,.086,.080,(i+row)%3?'wall':'ivory',x,yy,.012);
   box(a,.20,.013,.083,'shadow',x,yy-.043,.012);
  }
 }
 box(a,.67,.029,.105,'bronze',0,.856,.012);
 // Backed plaque on two bronze struts, no floating caption.
 for(const side of [-1,1])box(a,.045,.16,.07,'bronze',side*.30,.91,.008);
 box(a,.85,.205,.042,'darkwood',0,.987,.021);box(a,.81,.187,.028,'bronze',0,.987,.05);
 // Receiver instrument in the horizontal front fascia. Dark face and
 // brass separator hold the coarse non-numerical A/B envelope displays.
 box(a,1.30,.19,.052,'ink',0,.346,.462);box(a,1.28,.024,.063,'bronze',0,.443,.477);
 box(a,.025,.16,.067,'bronze',0,.346,.472);
 box(a,1.18,.112,.033,'wood',0,.203,.418);
 // Three fixed miniature board housings. These illustrative modules are
 // not electronics diagrams; each has a distinct light-colored badge.
 for(const [i,x,z] of [[0,-.56,.225],[1,.56,.225],[2,.56,-.28]]){
  box(a,.17,.033,.17,'darkwood',x,.502,z);box(a,.145,.055,.13,'ink',x,.547,z);box(a,.123,.017,.112,'sage',x,.583,z);
  box(a,.070,.012,.065,'ink',x,.602,z-.014);for(let j=0;j<3;j++){box(a,.014,.014,.025,'bronze',x-.052+j*.052,.609,z+.044);}
  box(a,.055,.017,.028,i===0?'ivory':i===1?'teal':'amber',x,.615,z+.004);
  beam(a,[x-.06,.58,z-.05],[x-.06,.72,z-.05],.018,'bronze');beam(a,[x-.06,.72,z-.05],[x+.037,.72,z-.05],.018,'bronze');
  beam(a,[x+.037,.72,z-.05],[x+.037,.63,z-.05],.018,'bronze');
 }
 // Kept clear of the path; the wheel is a physical object with a generous
 // raycast target rather than a new floating button over the world.
 cyl(a,.095,.115,.065,'darkwood',.51,.485,.31,12);cyl(a,.079,.092,.047,'bronze',.51,.543,.31,12);
 parent.add(finish(a,'Workbench'));
 const w=[];tor(w,.077,.018,'bronze',0,0,0,[Math.PI/2,0,0],16);for(const angle of [0,Math.PI/2])box(w,.152,.020,.024,'ivory',0,0,0,[0,angle,0]);cyl(w,.031,.031,.031,'copper',0,0,0,8);const wheel=finish(w,'SweepWheel');wheel.position.set(.51,.594,.31);wheel.userData.atlasControl=true;parent.add(wheel);
 return wheel;
}
function labels(parent){
 const c=document.createElement('canvas');c.width=512;c.height=256;let q=c.getContext('2d');
 const rows=[['ATLAS','RADIOS ALWAYS LISTENING'],['MOTION ≠ POSITION','SYNTHETIC · NOT LIVE']];for(let i=0;i<2;i++){const y=128*i;q.fillStyle='#243c3c';q.fillRect(0,y,512,128);q.strokeStyle='#bc9257';q.lineWidth=4;q.strokeRect(7,y+7,498,114);q.fillStyle='#fff0d3';q.textAlign='center';q.font='700 '+(i?40:54)+'px Georgia,serif';q.fillText(rows[i][0],256,y+57);q.fillStyle='#abddce';q.font='700 25px system-ui,sans-serif';q.fillText(rows[i][1],256,y+100);}
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;
 const specs=[[.78,.17,0,.987,.068],[1.12,.108,0,.203,.44]],geos=[];
 for(let i=0;i<2;i++){const [w,h,x,y,z]=specs[i],g=new T.PlaneGeometry(w,h),uv=g.attributes.uv;for(let j=0;j<uv.count;j++)uv.setY(j,1-(i+(1-uv.getY(j)))/2);g.translate(x,y,z);geos.push(g);}
 const m=new T.Mesh(mergeGeometries(geos),new T.MeshBasicMaterial({map:tex,toneMapped:false}));geos.forEach(g=>g.dispose());m.name='WorkshopSliceDetailAtlasPlaques';m.userData.noCollide=true;parent.add(m);
}
// The Workshop's orange cat, rebuilt in miniature with a walking rather
// than seated silhouette. All opaque body parts share one vertex-colour mesh;
// deform only the light articulated ranges, not an additional draw per limb.
function testSubject(parent){
 const a=[],parts=[],fur='#d68d50',dark='#98562e',cream='#efcf9b',nose='#573a33',pink='#b76e5c';
 const begin=(pivot)=>({start:a.length,pivot}),end=(p)=>{p.end=a.length;parts.push(p);};
 const shape=(r,c,x,y,z,scale,n=1)=>ico(a,r,c,x,y,z,scale,n);
 // Long slim tabby torso, chest, haunches, and cream bib. Paint stripes
 // directly into the body vertices rather than add overlapping shell meshes.
 shape(.105,fur,-.012,.115,0,[1.12,.60,.58]);const coat=a.at(-1),cp=coat.attributes.position,cc=coat.attributes.color;
 const base=color(fur),stripe=color(dark),belly=color(cream),tmpC=new T.Color();
 for(let i=0;i<cp.count;i++){const x=cp.getX(i),y=cp.getY(i),z=cp.getZ(i),mark=Math.cos((x+.02)*76+z*5);tmpC.copy(y<.085?belly:base);if(y>.126&&mark>.25)tmpC.lerp(stripe,.62);tmpC.multiplyScalar(.94+.06*Math.max(0,coat.attributes.normal.getY(i)));cc.setXYZ(i,tmpC.r,tmpC.g,tmpC.b);}
 shape(.062,fur,-.092,.103,0,[.76,1,.89]);shape(.058,cream,.08,.115,0,[.65,.96,.75]);
 const head=begin([.085,.145,0]);shape(.068,fur,.101,.166,0,[.86,.83,.85]);
 for(const side of [-1,1]){
  // Triangular ears with a visible blush inlay, solid cheeks and almond eyes.
  add(a,new T.ConeGeometry(.031,.065,3),fur,.082,.228,side*.035,[side*.21,0,-.13],[.82,1,.88]);
  add(a,new T.ConeGeometry(.018,.041,3),pink,.091,.228,side*.041,[side*.21,0,-.13],[.72,1,.84]);
  shape(.028,cream,.143,.142,side*.020,[.78,.60,.93],1);
  shape(.013,nose,.127,.178,side*.051,[1.1,.74,.48],0);
  shape(.005,'#f7e6b8',.129,.181,side*.056,[1,.9,.65],0);
 }
 shape(.011,nose,.169,.148,0,[.63,.64,1],0);end(head);
 const legs=[];for(const x of [-.082,.077])for(const z of [-.039,.039]){const leg=begin([x,.102,z]);shape(.029,fur,x,.062,z,[.58,1.42,.58],1);shape(.020,cream,x+.012,.022,z,[1.20,.55,.86],1);end(leg);legs.push(leg);}
 const tail=begin([-.111,.123,0]);const curve=new T.CatmullRomCurve3([[-.11,.123,0],[-.151,.145,0],[-.176,.199,.009],[-.163,.249,.019],[-.126,.254,.026]].map(p=>new T.Vector3(...p)));
 add(a,new T.TubeGeometry(curve,10,.012,5,false),fur);const tg=a.at(-1),tp=tg.attributes.position,tc=tg.attributes.color;for(let i=0;i<tp.count;i++)if(Math.cos(tp.getY(i)*104)>.24){const col=color(dark);tc.setXYZ(i,col.r,col.g,col.b);}shape(.013,dark,-.126,.254,.026,[.7,1,1],0);end(tail);
 const counts=a.map(g=>g.attributes.position.count),offsets=[0];for(const n of counts)offsets.push(offsets.at(-1)+n);const m=finish(a,'TestSubject');m.userData.live=true;m.position.set(-.54,.49,-.14);parent.add(m);
 const geo=m.geometry,pos=geo.attributes.position,normal=geo.attributes.normal,restP=pos.array.slice(),restN=normal.array.slice(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3();pos.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage);
 function rotate(part,x,y,z){q.setFromEuler(e.set(x,y,z));const [px,py,pz]=part.pivot;for(let i=offsets[part.start];i<offsets[part.end];i++){const j=i*3;v.set(restP[j]-px,restP[j+1]-py,restP[j+2]-pz).applyQuaternion(q);pos.setXYZ(i,v.x+px,v.y+py,v.z+pz);v.set(restN[j],restN[j+1],restN[j+2]).applyQuaternion(q);normal.setXYZ(i,v.x,v.y,v.z);}}
 let last='';m.userData.animateCat=(walk,clock,mode)=>{const key=walk?clock:mode;if(key===last)return;last=key;const p=clock*10.4,st=walk?.30:0;for(let i=0;i<4;i++)rotate(legs[i],0,0,Math.sin(p+((i===0||i===3)?0:Math.PI))*st);rotate(head,0,walk?Math.sin(clock*2.1)*.11:0,walk?-.08-.11*Math.abs(Math.sin(clock*2.5)):0);rotate(tail,0,walk?Math.sin(clock*4)*.32:0,walk?Math.sin(clock*2.1)*.13:0);pos.needsUpdate=true;normal.needsUpdate=true;};
 geo.boundingSphere=new T.Sphere(new T.Vector3(-.01,.13,0),.28);return m;
}
// Two broad concept ribbons cross the test area. No point estimate, signal
// triangulation, or inferred coordinates are ever drawn. Subtle changes in
// the envelopes indicate that motion can alter the radio environment.
const ENDPOINTS=[[-.54,.20,.54,.20],[-.54,.20,.54,-.255]],STEPS=16;
function radioRibbons(parent){
 const pos=new Float32Array(2*STEPS*6*3),cs=new Float32Array(pos.length);
 for(let k=0;k<2;k++){const col=color(k?'amber':'teal');for(let j=k*STEPS*6;j<(k+1)*STEPS*6;j++)col.toArray(cs,j*3);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));g.setAttribute('color',new T.BufferAttribute(cs,3));g.boundingSphere=new T.Sphere(new T.Vector3(0,.50,0),.90);
 const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:T.DoubleSide}));m.name='WorkshopSliceDetailAtlasSignalEnvelopes';m.userData.noCollide=true;m.userData.live=true;m.raycast=()=>{};parent.add(m);
 function update(t,e){let k=0;for(let link=0;link<2;link++){const [x0,z0,x1,z1]=ENDPOINTS[link],dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz),nx=-dz/L,nz=dx/L;
  const sample=(f,s)=>{const mid=Math.sin(f*Math.PI),shift=mid*(.011+e*.080)*Math.sin(f*13+t*(link?2.2:2.7)+link*2),w=.012+e*.082*(.60+.40*Math.sin(f*18-t*2.1+link));return [x0+dx*f+nx*(shift+s*w),.502,z0+dz*f+nz*(shift+s*w)];};
  for(let i=0;i<STEPS;i++){const f=i/STEPS,g=(i+1)/STEPS,a=sample(f,-1),b=sample(f,1),c=sample(g,-1),d=sample(g,1);for(const v of [a,b,c,b,d,c]){pos[k++]=v[0];pos[k++]=v[1];pos[k++]=v[2];}}
 }g.attributes.position.needsUpdate=true;}
 return update;
}
function envelopeBars(parent){
 const g=new T.BoxGeometry(1,1,1),m=new T.InstancedMesh(g,new T.MeshBasicMaterial({toneMapped:false}),24),tmp=new T.Object3D();
 m.name='WorkshopSliceDetailAtlasReceiverTraces';m.userData.noCollide=true;m.userData.live=true;m.raycast=()=>{};m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;
 for(let i=0;i<24;i++)m.setColorAt(i,color(i<12?'teal':'amber'));m.instanceColor.needsUpdate=true;parent.add(m);
 function update(t,e){for(let i=0;i<24;i++){const side=i<12?-1:1,j=i%12,amp=.14+.14*Math.sin(j*.71+t*1.9+side*.7)+e*(.68+.35*Math.sin(j*1.43-t*3.0+side));const h=.022+Math.max(0,Math.min(.12,amp*.128));tmp.position.set(side*.32+(j-5.5)*.047,.281+h*.5,.501);tmp.scale.set(.034,h,.014);tmp.updateMatrix();m.setMatrixAt(i,tmp.matrix);}m.instanceMatrix.needsUpdate=true;}
 return update;
}
export function createAtlasBench(parent,wrap,{requestDraw=()=>{},onEvent=()=>{},isReduced=()=>false,onApproach=()=>{}}={}){
 const group=new T.Group();group.name='WorkshopSliceDetailAtlasBench';group.position.set(ATLAS_CENTER[0],0,ATLAS_CENTER[1]);group.rotation.y=Math.PI;
 group.userData.colliders=[[-.43,0,.36],[0,0,.36],[.43,0,.36]];parent.add(group);
 const wheel=skin(group);wheel.scale.setScalar(1.28);labels(group);const subject=testSubject(group);
 // The ground cat was a decorative orbit (no project click handler). The
 // same orange character now lives here; remove the obsolete orbit/proxy.
 const legacy=parent.userData.ws?.userData;if(legacy?.cat){legacy.cat.removeFromParent();legacy.cat=null;}
 const updateRibbon=radioRibbons(group),updateBars=envelopeBars(group);
 // Only the wheel is an interaction hit. It is the same physical object
 // on desktop and touch, with one larger invisible sibling hitbox.
 const hit=new T.Mesh(new T.BoxGeometry(.42,.26,.36),new T.MeshBasicMaterial({visible:false}));
 hit.name='WorkshopSliceDetailAtlasSweepHit';hit.position.copy(wheel.position);hit.userData.atlasControl=true;hit.userData.noCollide=true;group.add(hit);
 const btn=document.createElement('button');btn.type='button';btn.className='tw-atlas-scan';btn.hidden=true;
 btn.style.cssText='position:absolute;z-index:16;transform:translate(-50%,-50%);max-width:210px;min-width:132px;padding:8px 13px;border-radius:13px;border:1px solid #a0cfc0;background:#233c3d;color:#fff0d5;font:700 14px system-ui,sans-serif;box-shadow:0 3px 9px #101d265e;text-align:center;cursor:pointer;pointer-events:auto;touch-action:manipulation';
 const action=document.createElement('span'),status=document.createElement('small');action.style.display='block';status.style.cssText='display:block;margin-top:2px;color:#bce1cd;font:600 10px system-ui,sans-serif';status.setAttribute('aria-live','polite');btn.append(action,status);wrap.append(btn);
 // Seconds on the demonstration clock, not estimates from actual hardware.
 const WAIT=2.6,ENTER=4.8,HALT=6.45,RESUME=8.15,EXIT=10.1,STOP=11.9,END=13.7,LAG=.44,BASE=.10;
 let phase='quiet',progress=0,direction=1,energy=BASE,t=0,active=false,near=false,allowed=false,passes=0,lastText='',discover=false,elapsed=0,running=false,paused=false,responseAge=0,stage=-1,animalX=-.54,walking=false;
 const anchor=new T.Vector3(),projected=new T.Vector3();
 const statusLabel=()=>({quiet:'Quiet baseline · synthetic',baseline:'Quiet baseline · radios on',outside:'Cat moving outside example field',entering:'Cat enters · waiting for response',disturbance:'Motion disturbance · synthetic',leaving:'Outside field · signals settling',settling:'Cat stopped · signals settle',hesitating:'Cat pauses inside · signal settles',stillInside:'Cat still inside · quiet baseline',paused:energy>.25?'Cat paused · signals settling':'Cat paused · quiet baseline'}[phase]||'Synthetic example');
 function text(){const next=!near?'Visit Atlas field bench ↗':isReduced()?(stage<0||stage===4?'Start example':'Next observation'):paused?'Resume cat':running?'Pause cat':'Start cat trial';const sub=!near?'Watch two Wi-Fi links react':statusLabel();
  if(next+'|'+sub!==lastText){lastText=next+'|'+sub;action.textContent=next;status.textContent=sub;btn.setAttribute('aria-label',next+'. '+sub+'. Keyboard: F.');}}
 function positionForTime(){let x;if(elapsed<WAIT)x=-.54;else if(elapsed<ENTER)x=-.54+(elapsed-WAIT)/(ENTER-WAIT)*.24;else if(elapsed<HALT)x=-.30+(elapsed-ENTER)/(HALT-ENTER)*.26;else if(elapsed<RESUME)x=-.04;else if(elapsed<EXIT)x=-.04+(elapsed-RESUME)/(EXIT-RESUME)*.34;else if(elapsed<STOP)x=.30+(elapsed-EXIT)/(STOP-EXIT)*.24;else x=.54;animalX=direction*x;progress=(x+.54)/1.08;walking=running&&!paused&&elapsed>=WAIT&&elapsed<STOP&&!(elapsed>=HALT&&elapsed<RESUME);}
 function pose(){subject.position.x=animalX;subject.position.z=-.125;subject.position.y=.48+(walking?.008*Math.abs(Math.sin(elapsed*20.8)):0);subject.rotation.y=direction>0?0:Math.PI;subject.userData.animateCat(walking,elapsed,phase);wheel.rotation.y=direction*progress*Math.PI*2;updateRibbon(t,energy);updateBars(t,energy);}
 function reset(){phase='quiet';progress=0;direction=1;energy=BASE;t=0;elapsed=0;running=paused=walking=false;responseAge=0;stage=-1;animalX=-.54;pose();text();}
 function reducedStep(){
  // Explicit still frames: no animation or instant on/off impression. First
  // observation is quiet, followed by an animal outside the illustrative field.
  stage=(stage+1)%5;passes+=stage===0?1:0;direction=1;walking=false;
  const rows=[['baseline',-.54,BASE,0],['outside',-.42,BASE,1.2],['disturbance',-.12,.86,2.3],['stillInside',-.04,BASE,3.4],['quiet',.54,BASE,4.5]];
  [phase,animalX,energy,t]=rows[stage];progress=(animalX+.54)/1.08;pose();text();
 }
 function trigger(){
  if(!active||!near||!allowed)return false;
  if(isReduced()){reducedStep();onEvent('atlas-scan',{kind:'illustrative',phase});requestDraw();return true;}
  if(running){paused=!paused;responseAge=0;if(paused){phase='paused';walking=false;}else{phase=elapsed<WAIT?'baseline':elapsed<ENTER?'outside':elapsed<EXIT?'entering':elapsed<STOP?'leaving':'settling';}}
  else{if(elapsed>=END)direction*=-1;elapsed=0;running=true;paused=false;responseAge=0;phase='baseline';positionForTime();passes++;}
  // The wheel starts or pauses the ANIMAL. The carrier stays live and the
  // disturbance is driven later only by animal motion in the example region.
  pose();text();onEvent('atlas-scan',{kind:'illustrative',phase});requestDraw();return true;
 }
 btn.addEventListener('pointerdown',e=>e.stopPropagation());btn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(trigger()||(!near&&discover&&(onApproach(),true)))wrap.focus({preventScroll:true});});
 function sync(on,player,camera,uiAllowed=true){
  const wasDiscover=discover;active=!!on;allowed=!!uiAllowed;group.getWorldPosition(anchor);const distance=Math.hypot(anchor.x-player.x,anchor.z-player.z);near=active&&distance<1.46;discover=active&&distance<3.8;
  if(!discover){btn.hidden=true;if(wasDiscover)reset();return;}
  if(!allowed){btn.hidden=true;return;}group.localToWorld(projected.set(0,near?.51:1.19,near?.55:0));projected.project(camera);
  const w=wrap.clientWidth,h=wrap.clientHeight;if(!w||!h){btn.hidden=true;return;}
  const visible=projected.z>=-1&&projected.z<=1&&Math.abs(projected.x)<.88&&Math.abs(projected.y)<.90;
  btn.hidden=false;const left=Math.round(visible?Math.max(104,Math.min(w-104,(projected.x+1)*w*.5)):w/2),top=Math.round(visible?Math.max(98,Math.min(h-155,(1-projected.y)*h*.5+(near?112:-24))):h-164);btn.style.left=left+'px';btn.style.top=top+'px';text();
 }
 function tick(dt,on,reduced=false){
  if(!on||!active||!discover||reduced)return;
  dt=Math.min(.10,Math.max(0,dt));t+=dt;
  // Quiet radios remain on while nearby. Animal trial clock stops on manual
  // pause or while the visitor is away from the bench; response decays.
  let target=BASE;
  if(running&&!paused&&near&&allowed){
   elapsed=Math.min(END,elapsed+dt);positionForTime();
   if(elapsed<WAIT){phase='baseline';responseAge=0;}
   else if(elapsed<ENTER){phase='outside';responseAge=0;}
   else if(elapsed<HALT||elapsed>=RESUME&&elapsed<EXIT){responseAge+=dt;phase=responseAge<LAG?'entering':'disturbance';if(responseAge>=LAG)target=.86;}
   else if(elapsed<RESUME){responseAge=0;phase=energy>.24?'hesitating':'stillInside';}
   else if(elapsed<STOP){phase='leaving';responseAge=0;}
   else if(elapsed<END){phase='settling';responseAge=0;}
   else{phase='quiet';running=false;walking=false;responseAge=0;}
  }else{walking=false;responseAge=0;}
  energy+=(target-energy)*(1-Math.exp(-dt*(target>energy?3.1:2.9)));pose();text();
 }
 function owns(o){return o===wheel||o===hit||o?.parent===group&&o.name==='WorkshopSliceDetailAtlasWorkbench';}
 function approach(){return group.localToWorld(new T.Vector3(0,0,.78));}
 pose();text();
 return {group,tick,sync,trigger,owns,approach,get state(){return{active,near,allowed,phase,direction,progress,energy,passes,anchor:group.position.toArray(),synthetic:true,discover,elapsed,running,paused,walking,animalX,responseAge,stage};}};
}
