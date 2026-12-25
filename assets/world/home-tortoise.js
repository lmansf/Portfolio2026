// Unnamed red-footed tortoise: an original sculpted resident of Rosestone.
// Species references: Smithsonian National Zoo and Central Florida Zoo.
// Distinct dark, fitted scutes, gold areolae, red/orange scales and dark
// elephantine feet. Articulated head and four weight-bearing limbs.
// The visible scratch is a fictional animal character emote, not care advice.
import { THREE } from './kit.js';
import { mergeGeometries } from './vendor/jsm/BufferGeometryUtils.js';
import { featherShadowTex } from './twilight.js';
import { paintLit } from './models.js';
import { createTortoiseNav } from './tortoise-nav.js';
export const TORTOISE_HOME=[3.70,-3.35];
const X=.145,Z=.184,BASE=.060,TOP=.153,TAU=Math.PI*2,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const lerp=(a,b,t)=>a+(b-a)*t,smooth=x=>{x=clamp(x);return x*x*(3-2*x);},ang=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const color=new THREE.Color(),tmpColor=new THREE.Color();
function merged(parts){const g=mergeGeometries(parts);parts.forEach(p=>p.dispose());g.computeBoundingSphere();return g;}
function piece(parts,g,c,x=0,y=0,z=0,s=[1,1,1],r=[0,0,0]){if(g.index){const q=g.toNonIndexed();g.dispose();g=q;}g.scale(...s);g.rotateX(r[0]);g.rotateY(r[1]);g.rotateZ(r[2]);g.translate(x,y,z);for(const k of Object.keys(g.attributes))if(!['position','normal'].includes(k))g.deleteAttribute(k);if(!g.attributes.normal)g.computeVertexNormals();const p=g.attributes.position,n=g.attributes.normal,cc=new Float32Array(p.count*3);color.set(c);for(let i=0;i<p.count;i++)tmpColor.copy(color).multiplyScalar(.89+.13*Math.max(0,n.getY(i))).toArray(cc,i*3);g.setAttribute('color',new THREE.BufferAttribute(cc,3));parts.push(g);}
function raw(parts,P,I,C){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();const q=g.toNonIndexed();g.dispose();parts.push(q);}
function dome(x,z,lift=0){
 const r2=Math.min(1,x*x+z*z),waist=1-.075*Math.exp(-Math.pow((z+.04)/.37,2));
 return [X*x*waist,BASE+TOP*Math.pow(1-r2,.52)+lift,Z*z];
}
function clip(poly,nx,nz,c){const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],da=a[0]*nx+a[1]*nz-c,db=b[0]*nx+b[1]*nz-c;if(da<=0)out.push(a);if((da<=0)!==(db<=0)){const f=da/(da-db);out.push([lerp(a[0],b[0],f),lerp(a[1],b[1],f)]);}}return out;}
function shellGeometry(){
 const parts=[],P=[],C=[],I=[],n=24,rings=[0,.24,.47,.68,.84,.95,1];
 for(let j=0;j<rings.length;j++)for(let i=0;i<n;i++){const a=i*TAU/n,r=rings[j];P.push(...dome(Math.cos(a)*r,Math.sin(a)*r));color.set(j===6?'#2b241f':'#231f1b');color.multiplyScalar(.95+.06*Math.sin(i*1.7+j*.8));C.push(color.r,color.g,color.b);}
 for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n,c=j*n+i,d=j*n+(i+1)%n;if(j===1)I.push(a,d,c);else I.push(a,b,c,b,d,c);}
 raw(parts,P,I,C);
 // Anatomically ordered vertebral and costal scutes. Voronoi cells fit
 // end-to-end, unlike decorative islands stuck on the shell. Every plate
 // hugs the curved carapace and has concentric growth and golden areola.
 const seeds=[];
 for(let i=0;i<5;i++)seeds.push({x:0,z:-.71+i*.355,type:0});
 for(const s of [-1,1])for(let i=0;i<4;i++)seeds.push({x:s*(i===0||i===3?.43:.47),z:-.58+i*.39,type:1});
 for(let i=0;i<14;i++){const a=i*TAU/14+.07;seeds.push({x:.91*Math.cos(a),z:.91*Math.sin(a),type:2});}
 const disk=Array.from({length:32},(_,i)=>[Math.cos(i*TAU/32)*.998,Math.sin(i*TAU/32)*.998]);
 for(const [idx,s] of seeds.entries()){
  let poly=disk.slice();for(const q of seeds){if(q===s)continue;poly=clip(poly,q.x-s.x,q.z-s.z,(q.x*q.x+q.z*q.z-s.x*s.x-s.z*s.z)/2);if(!poly.length)break;}
  if(poly.length<3)continue;
  // Edge subdivisions make the plate follow the dome, especially margins.
  const rim=s.type===2?poly.flatMap(([x,z],i)=>{const b=poly[(i+1)%poly.length];return [[x,z],[(x+b[0])*.5,(z+b[1])*.5]];}):poly;
  const V=[],K=[],J=[],nn=rim.length,layers=[.15,.43,.72,.94],shade=s.type===2?['#a47942','#614328','#49332a','#231d19']:['#d8a25a','#af7e42','#684a32','#2d251f'];
  for(let k=0;k<layers.length;k++)for(const [i,p] of rim.entries()){
   const x=lerp(s.x,p[0],layers[k]),z=lerp(s.z,p[1],layers[k]),lift=(k===0?.004:k===1?.005:k===2?.003:.0011);V.push(...dome(x,z,lift));
   color.set(shade[k]);color.multiplyScalar(.88+.12*Math.sin(idx*2.91+1)+.05*Math.cos(i*1.8+idx));K.push(color.r,color.g,color.b);
  }
  for(let i=1;i<nn-1;i++)J.push(0,i+1,i);
  for(let k=1;k<layers.length;k++)for(let i=0;i<nn;i++){const a=(k-1)*nn+i,b=(k-1)*nn+(i+1)%nn,c=k*nn+i,d=k*nn+(i+1)%nn;J.push(a,b,c,b,d,c);}
  raw(parts,V,J,K);
 }
 // Scalloped dark rim, continuous plastron, tiny rear tail protected by shell.
 piece(parts,new THREE.SphereGeometry(1,14,6),'#6a4930',0,.047,0,[.139,.035,.177]);
 piece(parts,new THREE.SphereGeometry(1,12,4),'#322d29',0,.037,0,[.108,.031,.147]);
 for(let i=0;i<14;i++){const a=i*TAU/14;piece(parts,new THREE.IcosahedronGeometry(1,0),i%3?'#563d2c':'#735133',Math.cos(a)*.137,.060,Math.sin(a)*.177,[.024,.017,.023],[0,-a,0]);}
 piece(parts,new THREE.ConeGeometry(.017,.063,6),'#302921',0,.029,-.179,[.82,1,.82],[-Math.PI/2,0,0]);return merged(parts);
}
function headGeometry(){const p=[];
 // Long tapered flexible neck, broad angular dark head, a downward beak.
 piece(p,new THREE.SphereGeometry(1,10,6),'#292723',0,.010,-.024,[.030,.030,.062]);
 piece(p,new THREE.SphereGeometry(1,10,5),'#312e29',0,.022,.040,[.042,.038,.050]);
 piece(p,new THREE.SphereGeometry(1,10,5),'#36312b',0,.004,.070,[.038,.025,.031]);
 piece(p,new THREE.IcosahedronGeometry(1,0),'#4a3b2b',0,.001,.089,[.034,.017,.014]);
 piece(p,new THREE.SphereGeometry(1,8,4),'#74614b',0,-.008,.068,[.027,.008,.029]);
 for(const s of [-1,1]){
  for(let i=0;i<4;i++)piece(p,new THREE.IcosahedronGeometry(1,0),['#c04c27','#d67531','#e8a64a','#c65e2b'][i],s*(.019+i%2*.010),.051-Math.floor(i/2)*.003,.023+Math.floor(i/2)*.022,[.012,.008,.014],[.12,0,s*.18]);
  // recessed, warm iris and dark glossy pupil—not oversized cartoon eyes.
  piece(p,new THREE.SphereGeometry(1,8,5),'#171815',s*.037,.032,.053,[.011,.013,.014]);
  piece(p,new THREE.SphereGeometry(1,8,5),'#af9463',s*.043,.032,.055,[.006,.008,.009]);
  piece(p,new THREE.SphereGeometry(1,8,5),'#171717',s*.047,.033,.057,[.004,.006,.006]);
  piece(p,new THREE.IcosahedronGeometry(1,0),'#e1cda2',s*.049,.036,.059,[.002,.002,.002]);
  piece(p,new THREE.IcosahedronGeometry(1,0),'#171813',s*.014,.015,.092,[.004,.003,.004]);
  piece(p,new THREE.SphereGeometry(1,8,4),'#292722',s*.031,.047,.051,[.014,.005,.018]);
 }
 piece(p,new THREE.IcosahedronGeometry(1,0),'#d67831',0,.060,.046,[.012,.007,.013]);return merged(p);
}
function legGeometry(front){
 const p=[],scale=front?1:.88;
 // Upper joint and thick pillar-like limb; broad flattened working sole.
 piece(p,new THREE.SphereGeometry(1,8,4),'#2c2926',0,.049,-.018,[.032*scale,.040,.039]);
 piece(p,new THREE.SphereGeometry(1,8,4),'#332c26',0,.022,.011,[.039*scale,.030,.044]);
 piece(p,new THREE.CylinderGeometry(.032*scale,.038*scale,.018,8),'#302a24',0,.010,.026,[1,1.04,1.18]);
 // Rows of separate flat red-orange armor scales on both visible faces.
 for(let j=0;j<3;j++)for(let i=0;i<3;i++){const x=(i-1)*.022*scale,z=-.012+j*.024,y=.050-(j*.008)-Math.abs(i-1)*.010;piece(p,new THREE.IcosahedronGeometry(1,0),['#a84928','#cb6930','#e09a45'][(i+j)%3],x,y,z,[.012*scale,.009,.013],[.15,0,0]);}
 for(let i=0;i<4;i++)piece(p,new THREE.ConeGeometry(.006,.019,5),'#9b8a6d',(i-1.5)*.017*scale,.007,.064-Math.abs(i-1.5)*.004,[.86,1,.86],[Math.PI/2,0,0]);
 return merged(p);
}
function distantGeometry(){const p=[];
 piece(p,new THREE.SphereGeometry(1,12,6),'#4d3527',0,.095,0,[.145,.111,.184]);piece(p,new THREE.SphereGeometry(1,8,4),'#332923',0,.044,0,[.132,.028,.167]);
 for(let i=0;i<4;i++){const z=-.57+.38*i,xyz=dome(0,z,.002);piece(p,new THREE.IcosahedronGeometry(1,0),'#ad8047',...xyz,[.031,.004,.030]);}
 for(const side of [-1,1]){for(let j=0;j<3;j++){const z=-.48+j*.48,xyz=dome(side*.47,z,.002);piece(p,new THREE.IcosahedronGeometry(1,0),'#996c3d',...xyz,[.030,.008,.029]);}
  piece(p,new THREE.IcosahedronGeometry(1,0),'#382b22',side*.103,.035,.105,[.036,.038,.051]);piece(p,new THREE.IcosahedronGeometry(1,0),'#b7592b',side*.104,.057,.125,[.027,.011,.028]);piece(p,new THREE.IcosahedronGeometry(1,0),'#332923',side*.097,.026,-.105,[.032,.034,.046]);}
 piece(p,new THREE.SphereGeometry(1,8,4),'#38312a',0,.069,.204,[.041,.041,.064]);piece(p,new THREE.IcosahedronGeometry(1,0),'#c76f31',0,.101,.215,[.023,.012,.023]);return merged(p);
}
export function createHomeTortoise(dress,wrap,request,{hiss=()=>{},requestDraw=()=>{}}={}){
 const root=new THREE.Group();root.name='HomeTortoise';root.userData.noCollide=true;root.userData.live=true;root.visible=false;root.scale.setScalar(.92);root.position.set(TORTOISE_HOME[0],.024,TORTOISE_HOME[1]);dress.add(root);
 const body=new THREE.Group();root.add(body);
 const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.86,metalness:0,emissive:0x35281b,emissiveIntensity:.15});paintLit(mat,.24);
 const shell=new THREE.Mesh(shellGeometry(),mat);shell.name='TortoiseCarapace';shell.castShadow=false;shell.receiveShadow=false;body.add(shell);
 const head=new THREE.Mesh(headGeometry(),mat);head.name='TortoiseHead';head.position.set(0,.053,.149);head.raycast=()=>{};body.add(head);
 const fore=new THREE.InstancedMesh(legGeometry(true),mat,2),hind=new THREE.InstancedMesh(legGeometry(false),mat,2);
 for(const [m,name] of [[fore,'TortoiseForefeet'],[hind,'TortoiseHindfeet']]){m.name=name;m.raycast=()=>{};m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;root.add(m);}
 const far=new THREE.Mesh(distantGeometry(),mat);far.name='TortoiseDistantSilhouette';far.raycast=()=>{};far.visible=false;root.add(far);
 const shadow=new THREE.Mesh(new THREE.PlaneGeometry(.48,.49).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:featherShadowTex(),transparent:true,opacity:.55,depthWrite:false}));shadow.name='TortoiseContactShadow';shadow.position.y=.002;shadow.renderOrder=2;shadow.raycast=()=>{};root.add(shadow);
 const contacts=Array.from({length:9},()=>new THREE.Vector3());
 const pose=new THREE.Object3D(),local=new THREE.Vector3(),world=new THREE.Vector3(),rear=new THREE.Vector3(),q=new THREE.Vector3();
 let nav=null,route=[],pause=1.2,phase=0,walking=0,enabled=false,near=false,canScratch=false,wasReduced=false,age=0,state='idle',tuck=0,cooldown=0,prevDist=Infinity,frontTime=0,turnGoal=0,turnStart=0,petAge=-1,scratchWeight=0,lastFoot=-Infinity,hisses=0,travel=0,replans=0,goal=null,hold=0,feedbackTimer=0;
 const prompt=document.createElement('button');prompt.type='button';prompt.className='tw-prompt tw-tortoise-prompt';prompt.hidden=true;prompt.setAttribute('aria-label','Scratch the tortoise shell');prompt.innerHTML='<span class="tw-prompt__orb" aria-hidden="true"></span><span class="tw-prompt__txt">Scratch shell</span><kbd aria-hidden="true">F</kbd>';wrap.append(prompt);const text=prompt.querySelector('.tw-prompt__txt');
 prompt.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();if(request())wrap.focus({preventScroll:true});});
 const defaultRaycast=shell.raycast.bind(shell);shell.raycast=(r,h)=>{if(root.visible&&near)defaultRaycast(r,h);};
 function configure(cfg){nav=createTortoiseNav(cfg);const p=nav.initial(TORTOISE_HOME);root.position.set(p[0],groundY(...p),p[1]);}
 function groundY(x,z){const y=nav?.terrain.height(x,z);return Math.max(.002,(y??.020)+.006);}
 function show(v,msg='Scratch shell'){near=v;prompt.hidden=!v;prompt.classList.toggle('on',v);if(v)text.textContent=msg;}
 function cancel(){state='idle';age=0;petAge=-1;scratchWeight=0;tuck=0;walking=0;frontTime=0;prevDist=Infinity;canScratch=false;clearTimeout(feedbackTimer);body.rotation.set(0,0,0);body.position.y=0;head.rotation.set(0,0,0);head.position.set(0,.053,.149);head.visible=true;show(false);footPose(0,0,0,0);}
 function relation(owl){local.copy(owl);root.worldToLocal(local);const d=Math.hypot(local.x,local.z)*root.scale.x,front=local.z/Math.max(.0001,Math.hypot(local.x,local.z));return {d,front,y:Math.abs(local.y*root.scale.y)};}
 function footPose(gait,w,withdraw,lift){for(let i=0;i<4;i++){
  const front=i<2,s=i%2?1:-1,m=front?fore:hind,j=i%2;
  // Four-beat walk: diagonal limbs alternate with distinct hold/strike
  // phases. Most of a stride is planted, only swing toes rise.
  const u=((gait/TAU+[0,.5,.75,.25][i])%1+1)%1,stance=u<.66,step=stance?lerp(.024,-.024,u/.66):lerp(-.024,.024,(u-.66)/.34);
  const fy=stance?0:.016*Math.sin(Math.PI*(u-.66)/.34)*w,fx=s*(front?.103:.096),fz=front?.091:-.105;
  const tx=front?s*.048:s*.066,tz=front?.155:-.077;
  pose.position.set(lerp(fx,tx,withdraw)+s*.012*lift*(front?0:1),fy,fz+step*w);
  pose.position.z=lerp(pose.position.z,tz,withdraw)-(front?0:.042*lift);
  pose.rotation.set(0,lerp(s*(front?.28:.75)+step*2*w,front?-s*.79:s*1.1,withdraw),front?0:s*.07*lift);
  pose.scale.set(1,1+(!front?.16*lift:0),1);pose.updateMatrix();m.setMatrixAt(j,pose.matrix);
 }fore.instanceMatrix.needsUpdate=hind.instanceMatrix.needsUpdate=true;}
 function applyPose(t,dt,reduced){
  const desired=state==='startled'?1:0,tuckRate=desired>tuck?dt*14:dt*3.3;tuck= reduced?desired:lerp(tuck,desired,Math.min(1,tuckRate));
  const w=state==='scratch'?smooth(age/.24)*smooth((2.0-age)/.35):0,wave=Math.sin(age*17);
  scratchWeight=w;body.position.y=.017*w-.009*tuck+walking*.0025*Math.sin(phase*2);
  body.rotation.set(.16*w+.025*w*wave-.025*tuck,0,.087*w*wave+walking*.014*Math.cos(phase));
  head.position.set(.002*Math.sin(t*.9)*(1-tuck),lerp(.053,.036,tuck),lerp(.149+.005*Math.sin(t*1.8),.047,tuck));
  head.rotation.set(.12*tuck-.035*w,.12*Math.sin(t*.75)*(1-tuck)*(1-w),0);
  if(tuck>.92)head.visible=false;else head.visible=true;
  if(reduced||t-lastFoot>.036||w>0||tuck>.02){footPose(phase,walking,tuck,w);lastFoot=t;}
 }
 function startle(){if(state==='startled')return;state='startled';age=0;hold=1.1;cooldown=2.4;walking=0;frontTime=0;canScratch=false;show(false);hisses++;hiss();}
 function safeMove(dt,owl){if(!nav)return;pause-=dt;
  if(!route.length&&pause<=0){
   if(!nav.planning){replans++;if(!nav.request([root.position.x,root.position.z]))pause=2.5;}
   if(nav.planning){const result=nav.advance();if(result!==null){route=result||[];goal=route.at(-1)||null;pause=route.length?.4:2.5;}}
  }
  if(!route.length){walking=lerp(walking,0,Math.min(1,dt*4));return;}
  const p=route[0],dx=p[0]-root.position.x,dz=p[1]-root.position.z,d=Math.hypot(dx,dz);if(d<.045){route.shift();if(!route.length)pause=1.1+((replans*7)%11)*.21;return;}
  const desired=Math.atan2(dx,dz),a=ang(root.rotation.y,desired);root.rotation.y+=a*Math.min(1,dt*3.4);const v=Math.min(d,.26*dt*Math.max(.22,1-Math.abs(a)/1.7)),x=root.position.x+dx/d*v,z=root.position.z+dz/d*v;
  const w=root.parent.localToWorld(q.set(x,root.position.y,z));if(Math.hypot(w.x-owl.x,w.z-owl.z)<.58){walking=lerp(walking,0,Math.min(1,dt*9));pause=.5;return;}
  if(!nav.clear(x,z)||!nav.segmentClear([root.position.x,root.position.z],[x,z])){route=[];pause=1;walking=0;return;}
  root.position.set(x,groundY(x,z),z);travel+=v;walking=lerp(walking,1,Math.min(1,dt*4));phase+=v/.11*TAU;
 }
 function tick(dt,t,active,owl,reduced,actor={}){
  root.visible=active;if(!active){if(enabled)cancel();enabled=false;return;}
  if(!enabled){enabled=true;wasReduced=reduced;prevDist=Infinity;}
  if(wasReduced!==reduced){cancel();wasReduced=reduced;}
  if(!actor.present){walking=0;body.visible=fore.visible=hind.visible=shadow.visible=false;far.visible=true;show(false);return;}
  const rel=relation(owl),detailed=rel.d<3.0||state!=='idle';body.visible=fore.visible=hind.visible=shadow.visible=detailed;far.visible=!detailed;cooldown=Math.max(0,cooldown-dt);
  if(state==='idle'&&!reduced&&rel.d>1.02&&rel.y<.7&&!actor.rolling)safeMove(dt,owl);
  else if(state==='idle')walking=lerp(walking,0,Math.min(1,dt*8));
  if(state==='turn'){age+=dt;root.rotation.y=turnStart+ang(turnStart,turnGoal)*smooth(age/.92);phase+=dt*TAU*1.1;walking=.45;
   if(age>.20&&rel.d>.35&&nav){root.getWorldPosition(world);const dx=owl.x-world.x,dz=owl.z-world.z,L=Math.hypot(dx,dz),v=Math.min(rel.d-.35,dt*.36),x=root.position.x+dx/L*v,z=root.position.z+dz/L*v;if(nav.clear(x,z)&&nav.segmentClear([root.position.x,root.position.z],[x,z]))root.position.set(x,groundY(x,z),z);}
   if(age>=.92){root.rotation.y=turnGoal;state='scratch';age=0;walking=0;petAge=0;}}
  else if(state==='scratch'){age+=dt;petAge=age;walking=0;if(age>=2.0){state='idle';petAge=-1;age=0;pause=1.4;cooldown=1.4;frontTime=0;}}
  else if(state==='startled'){age+=dt;walking=0;if(age>=hold&&(rel.d>.76||rel.front>.58&&rel.d>.48&&!actor.rolling)){state='idle';age=0;pause=1.4;frontTime=0;}}
  if(detailed)applyPose(t,dt,reduced);
 }
 function update(dt,t,allow,owl,reduced,actor={}){
  if(!root.visible||!actor.present){if(near)show(false);return null;}
  const rel=relation(owl),closing=Number.isFinite(prevDist)&&dt>0?(prevDist-rel.d)/dt:0;prevDist=rel.d;
  // A deliberate roll or rapidly approaching owl from behind/side triggers
  // one withdrawal. Repeated contact cannot create a hiss loop.
  const threat=rel.y<.23&&rel.d<.66&&(actor.rolling||closing>1.87||rel.front<.25&&closing>.12);
  if(state==='idle'&&cooldown<=0&&threat)startle();
  if(state==='turn'||state==='scratch'){
   if(!allow||rel.d>.84||rel.d<.17||rel.y>.25){cancel();return null;}
   show(false);
   const w=state==='turn'?0:scratchWeight,turn=state==='turn'?smooth(age/.8):1;body.updateWorldMatrix(true,false);
   rear.set(0,.093,-.15).applyMatrix4(body.matrixWorld);
   // Sweep across the rear scutes, from the rear margin to the upper rear
   // dome. The rig chooses the point its fixed-length feather can touch.
   const side=.26*Math.sin(age*13);for(let i=0;i<contacts.length;i++)contacts[i].fromArray(dome(side,-.94+i*.079,.007)).applyMatrix4(body.matrixWorld);
   return{contacts,look:rear,weight:w,phase:age,turn};
  }
  if(state==='startled'){show(false);canScratch=false;return null;}
  const gentle=rel.y<.23&&rel.d>.23&&rel.d<.58&&rel.front>.52&&!actor.rolling;
  frontTime=gentle?Math.min(1,frontTime+dt):0;
  canScratch=gentle&&allow&&(reduced||frontTime>=.18)&&tuck<.12&&cooldown<=0;
  // At the outside of the interaction radius, offer a scratch only when a
  // small checked step toward the owl will actually put the shell in reach.
  if(canScratch&&rel.d>.46&&nav){root.getWorldPosition(world);const dx=owl.x-world.x,dz=owl.z-world.z,L=Math.hypot(dx,dz),v=rel.d-.35,x=root.position.x+dx/L*v,z=root.position.z+dz/L*v;canScratch=nav.clear(x,z)&&nav.segmentClear([root.position.x,root.position.z],[x,z]);}
  show(canScratch);return null;
 }
 function pet(owl,reduced){
  if(!canScratch||!near||state!=='idle')return false;const rel=relation(owl);if(rel.front<.52||rel.d>.61)return false;
  canScratch=false;show(false);turnStart=root.rotation.y;root.getWorldPosition(world);turnGoal=Math.atan2(world.x-owl.x,world.z-owl.z);
  if(reduced){root.rotation.y=turnGoal;
   // The same checked approach is represented as a single restful pose for
   // reduced motion; the chosen position must remain on navigable ground.
   if(nav&&rel.d>.35){root.getWorldPosition(world);const dx=owl.x-world.x,dz=owl.z-world.z,L=Math.hypot(dx,dz),v=Math.min(.23,rel.d-.35),x=root.position.x+dx/L*v,z=root.position.z+dz/L*v;if(nav.clear(x,z)&&nav.segmentClear([root.position.x,root.position.z],[x,z]))root.position.set(x,groundY(x,z),z);}
   state='scratch';age=.9;petAge=.9;applyPose(0,0,true);cooldown=2.0;feedbackTimer=setTimeout(()=>{cancel();requestDraw();},2400);return true;}
  state='turn';age=0;walking=0;return true;
 }
 function blocks(x,z,ox,oz){if(!root.visible)return false;root.getWorldPosition(world);const d=(x-world.x)**2+(z-world.z)**2,old=(ox-world.x)**2+(oz-world.z)**2;return d<.235**2&&d<old-.000001;}
 footPose(0,0,0,0);
 return{root,configure,tick,update,pet,blocks,cancel,owns(o){return o===shell;},get canPet(){return canScratch;},get state(){return{visible:root.visible,near,petAge,mode:state,position:root.position.toArray(),yaw:root.rotation.y,walking,tuck,headVisible:head.visible,hisses,travel,replans,goal,nav:nav?.state,route:route.slice(),rear:root.localToWorld(q.set(0,.10,-.14)).toArray(),triangles:shell.geometry.attributes.position.count/3+head.geometry.attributes.position.count/3+(fore.geometry.attributes.position.count+hind.geometry.attributes.position.count)/3*2+2,farTriangles:far.geometry.attributes.position.count/3};}};
}
