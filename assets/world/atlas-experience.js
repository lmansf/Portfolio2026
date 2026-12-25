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
 const rows=[['ATLAS','SIMULATED WI-FI SENSING'],['MOTION ≠ POSITION','SYNTHETIC · NOT LIVE']];for(let i=0;i<2;i++){const y=128*i;q.fillStyle='#243c3c';q.fillRect(0,y,512,128);q.strokeStyle='#bc9257';q.lineWidth=4;q.strokeRect(7,y+7,498,114);q.fillStyle='#fff0d3';q.textAlign='center';q.font='700 '+(i?40:54)+'px Georgia,serif';q.fillText(rows[i][0],256,y+57);q.fillStyle='#abddce';q.font='700 25px system-ui,sans-serif';q.fillText(rows[i][1],256,y+100);}
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;
 const specs=[[.78,.17,0,.987,.068],[1.12,.108,0,.203,.44]],geos=[];
 for(let i=0;i<2;i++){const [w,h,x,y,z]=specs[i],g=new T.PlaneGeometry(w,h),uv=g.attributes.uv;for(let j=0;j<uv.count;j++)uv.setY(j,1-(i+(1-uv.getY(j)))/2);g.translate(x,y,z);geos.push(g);}
 const m=new T.Mesh(mergeGeometries(geos),new T.MeshBasicMaterial({map:tex,toneMapped:false}));geos.forEach(g=>g.dispose());m.name='WorkshopSliceDetailAtlasPlaques';m.userData.noCollide=true;parent.add(m);
}
function testSubject(parent){
 const a=[];ico(a,.105,'subject',0,.101,0,[1.25,.66,.58],1);ico(a,.060,'ivory',.104,.132,0,[1,.9,.81],0);ico(a,.031,'ink',.150,.133,0,[.85,.7,.7],0);
 for(const x of [-.058,.066])for(const z of [-.039,.039])box(a,.028,.086,.028,'darkwood',x,.049,z);
 beam(a,[-.092,.115,0],[-.173,.163,0],.020,'subject');
 const m=finish(a,'TestSubject');m.userData.live=true;m.position.set(-.49,.49,-.235);parent.add(m);return m;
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
 const wheel=skin(group);wheel.scale.setScalar(1.28);labels(group);const subject=testSubject(group);subject.scale.setScalar(1.27);
 const updateRibbon=radioRibbons(group),updateBars=envelopeBars(group);
 // Only the wheel is an interaction hit. It is the same physical object
 // on desktop and touch, with one larger invisible sibling hitbox.
 const hit=new T.Mesh(new T.BoxGeometry(.42,.26,.36),new T.MeshBasicMaterial({visible:false}));
 hit.name='WorkshopSliceDetailAtlasSweepHit';hit.position.copy(wheel.position);hit.userData.atlasControl=true;hit.userData.noCollide=true;group.add(hit);
 const btn=document.createElement('button');btn.type='button';btn.className='tw-atlas-scan';btn.hidden=true;
 btn.style.cssText='position:absolute;z-index:16;transform:translate(-50%,-50%);max-width:210px;min-width:132px;padding:8px 13px;border-radius:13px;border:1px solid #a0cfc0;background:#233c3d;color:#fff0d5;font:700 14px system-ui,sans-serif;box-shadow:0 3px 9px #101d265e;text-align:center;cursor:pointer;pointer-events:auto;touch-action:manipulation';
 const action=document.createElement('span'),status=document.createElement('small');action.style.display='block';status.style.cssText='display:block;margin-top:2px;color:#bce1cd;font:600 10px system-ui,sans-serif';status.setAttribute('aria-live','polite');btn.append(action,status);wrap.append(btn);
 let phase='quiet',progress=0,direction=1,energy=.12,t=0,active=false,near=false,allowed=false,reducedExample=false,passes=0,lastText='',discover=false,manual=false,ambientAge=0;
 const anchor=new T.Vector3(),projected=new T.Vector3();
 function text(){const next=!near?'Visit Atlas field bench ↗':phase==='moving'?'Pause movement':phase==='paused'?'Resume movement':phase==='example'?'Show quiet baseline':'Move the test subject';const sub=!near?'Watch two Wi-Fi links react':phase==='moving'||phase==='example'?'Two links vary · synthetic':phase==='paused'?'Subject still · signals settle':'Illustration · not live';
  if(next+'|'+sub!==lastText){lastText=next+'|'+sub;action.textContent=next;status.textContent=sub;btn.setAttribute('aria-label',next+'. '+sub+'. Keyboard: F.');}}
 function pose(){const x=direction>0?-.49+progress*.98:.49-progress*.98;subject.position.x=x;subject.position.y=.49+(phase==='moving'?.014*Math.abs(Math.sin(t*13)):0);subject.rotation.y=direction>0?0:Math.PI;wheel.rotation.y=(direction>0?1:-1)*progress*Math.PI*2;updateRibbon(t,energy);updateBars(t,energy);}
 function reset(){phase='quiet';progress=0;direction=1;energy=.12;t=0;reducedExample=false;pose();text();}
 function trigger(){
  if(!active||!near||!allowed)return false;if(!manual){progress=0;}manual=true;
  if(isReduced()){reducedExample=!reducedExample;phase=reducedExample?'example':'quiet';energy=reducedExample?.90:.12;progress=reducedExample?.52:0;t=reducedExample?1.8:0;passes++;pose();text();onEvent('atlas-scan',{kind:'illustrative',phase});requestDraw();return true;}
  if(phase==='moving')phase='paused';else if(phase==='paused')phase='moving';else{if(progress>=1){direction*=-1;progress=0;}phase='moving';energy=.87;pose();passes++;}
  text();onEvent('atlas-scan',{kind:'illustrative',phase});requestDraw();return true;
 }
 btn.addEventListener('pointerdown',e=>e.stopPropagation());btn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(trigger()||(!near&&discover&&(onApproach(),true)))wrap.focus({preventScroll:true});});
 function sync(on,player,camera,uiAllowed=true){
  const wasDiscover=discover;active=!!on;allowed=!!uiAllowed;group.getWorldPosition(anchor);const distance=Math.hypot(anchor.x-player.x,anchor.z-player.z);near=active&&distance<1.46;discover=active&&distance<3.8;
  if(!discover){btn.hidden=true;if(wasDiscover){reset();manual=false;ambientAge=0;}return;}
  if(!allowed){btn.hidden=true;return;}group.localToWorld(projected.set(0,near?.51:1.19,near?.55:0));projected.project(camera);
  const w=wrap.clientWidth,h=wrap.clientHeight;if(!w||!h){btn.hidden=true;return;}
  const visible=projected.z>=-1&&projected.z<=1&&Math.abs(projected.x)<.88&&Math.abs(projected.y)<.90;
  btn.hidden=false;const left=Math.round(visible?Math.max(104,Math.min(w-104,(projected.x+1)*w*.5)):w/2),top=Math.round(visible?Math.max(98,Math.min(h-155,(1-projected.y)*h*.5+(near?112:-24))):h-164);btn.style.left=left+'px';btn.style.top=top+'px';text();
 }
 function tick(dt,on,reduced=false){
  if(!on||!active||!discover||reduced)return;
  if(!manual){ambientAge+=dt;const cycle=ambientAge%6.4;progress=cycle<4?cycle/4:1;direction=(Math.floor(ambientAge/6.4)%2)?-1:1;const want=cycle<4?.88:.12;energy+=(want-energy)*(1-Math.exp(-dt*5));t+=dt;pose();return;}
  if(!near)return;
  t+=Math.min(.10,Math.max(0,dt));if(phase==='moving'){progress=Math.min(1,progress+dt*.235);if(progress>=1){phase='quiet';text();}}
  const target=phase==='moving'?.86:.12;energy+=(target-energy)*(1-Math.exp(-Math.max(0,dt)*4.3));pose();
 }
 function owns(o){return o===wheel||o===hit||o?.parent===group&&o.name==='WorkshopSliceDetailAtlasWorkbench';}
 function approach(){return group.localToWorld(new T.Vector3(0,0,.78));}
 pose();text();
 return {group,tick,sync,trigger,owns,approach,get state(){return{active,near,allowed,phase,direction,progress,energy,passes,anchor:group.position.toArray(),synthetic:true,discover,manual};}};
}
