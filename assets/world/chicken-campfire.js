// Rosestone's little evening gossip circle. All six authored birds share one
// articulated geometry batch; close viewers get energetic grounded gestures.
// The physical camp stays in view from Home arrival; only motion is distance-gated.
import { THREE } from './kit.js';
import { createCampfireFlock } from './chicken-character-mesh.js';

export const CAMPFIRE_CENTER = [.85,4.18];
const BIRDS = [
 // angle, radial distance, size, chest, wing, neck, tail, comb, head height, tail height
 [ .16,.72,1.12,'#b96138','#923d29','#e4a554','#254e49','#bd423b',1.07,1.24], // tall copper rooster
 [1.21,.82,.87,'#e7cfaa','#ae8665','#e6d4b6','#bd9b7c','#c46057',.91,.85], // cream hen
 [2.20,.77,1.01,'#84959a','#536b78','#afbdba','#344954','#ad5557',.98,.98], // silver slate hen
 [3.35,.83,.91,'#bf823f','#e1ad56','#d9b86b','#a36b38','#bd594a',.93,.78], // buff hen
 [4.36,.72,1.05,'#d0b6a0','#887164','#eeceb4','#493c43','#b54d4d',1.02,1.02], // mottled hen
 [5.42,.82,.89,'#9d5234','#b87549','#d69a6d','#6d473b','#b64d43',.94,.89]  // russet pullet
];
const color = new THREE.Color(), obj = new THREE.Object3D(), mat4 = new THREE.Matrix4();
// Calibrated from actual .36-unit owl and each bird silhouette. Shorter hens
// keep close to the requested 2/3 scale; the tall rooster needs more reduction.
const BIRD_SCALES=[.43,.58,.47,.56,.49,.52];
function speechAtlas(){
 const canvas=document.createElement('canvas');canvas.width=128;canvas.height=256;
 const ctx=canvas.getContext('2d');
 for(let i=0;i<4;i++){
  const y=i*64;ctx.fillStyle='#302c2b';ctx.strokeStyle='#e6c18d';ctx.lineWidth=2.5;
  ctx.beginPath();ctx.roundRect(13,y+8,102,38,17);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(55,y+45);ctx.lineTo(64,y+58);ctx.lineTo(74,y+45);ctx.fill();ctx.stroke();
  ctx.fillStyle='#f5e2bb';ctx.strokeStyle='#f5e2bb';ctx.lineWidth=4;ctx.lineCap='round';
  // Deliberate nonsense: round clucks, little squiggles, and diamond chirps.
  for(let j=0;j<3;j++){
   const x=39+j*25,cy=y+27,k=(i+j*2)%4;
   if(k===0){ctx.beginPath();ctx.arc(x,cy,3.4,0,Math.PI*2);ctx.fill();}
   else if(k===1){ctx.beginPath();ctx.moveTo(x-5,cy+2);ctx.quadraticCurveTo(x,cy-7,x+5,cy+2);ctx.stroke();}
   else if(k===2){ctx.beginPath();ctx.moveTo(x,cy-5);ctx.lineTo(x+5,cy);ctx.lineTo(x,cy+5);ctx.lineTo(x-5,cy);ctx.closePath();ctx.fill();}
   else{ctx.beginPath();ctx.moveTo(x-5,cy-3);ctx.lineTo(x+5,cy+3);ctx.stroke();}
  }
 }
 const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.repeat.set(1,.25);tex.offset.y=.75;tex.generateMipmaps=false;tex.minFilter=THREE.LinearFilter;tex.magFilter=THREE.LinearFilter;return tex;
}
function localMatrix(p,scale,rot=[0,0,0]){
 obj.position.set(...p);obj.rotation.set(...rot);obj.scale.set(...scale);obj.updateMatrix();return obj.matrix.clone();
}
function writePart(mesh,index,part,base,extra){
 mat4.copy(base);if(extra)mat4.multiply(extra);mat4.multiply(part.local);mesh.setMatrixAt(index,mat4);
}
export function createChickenCampfire(dress){
 const root=new THREE.Group();root.name='ChickenCampfire';root.position.set(CAMPFIRE_CENTER[0],.025,CAMPFIRE_CENTER[1]);root.visible=false;root.userData.noCollide=true;dress.add(root);
 // A small pit is a real obstacle; the open lawn and established career path
 // remain unobstructed. The root itself is ignored by automatic mesh colliders.
 const barrier=new THREE.Group();barrier.name='ChickenCampfirePitCollider';barrier.position.copy(root.position);barrier.userData.colliders=[[0,0,.27]];dress.add(barrier);
 const solid=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0,flatShading:true,emissive:0x35271d,emissiveIntensity:.13});
 const soft=new THREE.IcosahedronGeometry(1,0),sculpted=new THREE.SphereGeometry(1,7,4);const cone=new THREE.ConeGeometry(1,1,5,1,false);
 const I=new THREE.Matrix4(),baseMat=new THREE.Matrix4(),q=new THREE.Quaternion(),hP=new THREE.Vector3(),unit=new THREE.Vector3(1,1,1),e=new THREE.Euler();
 const orb=[],major=[],point=[],fire=[],sculptedFlock=createCampfireFlock(root,BIRDS,BIRD_SCALES),heads=sculptedFlock.heads;let owner=-1,speaker=0,next=0,start=0,last=-Infinity,seed=765128,showing=false,wasAnimated=false,prevReduced=false;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const add=(a,b,p,s,c,r=[0,0,0],h=-1,w=0)=>a.push({base:b.clone(),p,s,c,r,h,w,owner,local:localMatrix(p,s,r)});
 const S=(b,p,s,c,r,h,w=0)=>add(Math.max(...s)>=.105?major:orb,b,p,s,c,r,h,w),T=(b,p,s,c,r,h)=>add(point,b,p,s,c,r,h);
 owner=-1;
 // Uneven stones and crossed logs, all in the same shape batches.
 for(let i=0;i<10;i++){const a=i*Math.PI*.2,r=.255+(i%3)*.013;S(I,[Math.cos(a)*r,.043,Math.sin(a)*r],[.092,.061,.075],i%3===0?'#a4977d':i%3===1?'#746a62':'#b5a18b',[i*.34,a,.17]);}
 for(let i=0;i<3;i++){const a=i*Math.PI/3+.2;S(I,[0,.082+i*.017,0],[.051,.052,.225],i%2?'#765038':'#9c6c47',[0,a,.12]);}
 for(let i=0;i<4;i++){const a=i*1.74,r=.11;add(fire,I,[Math.cos(a)*r,.14+(i%2)*.015,Math.sin(a)*r],[.075,.165+(i%3)*.031,.068],i%2?'#ffce71':'#dd6b38',[.23*Math.sin(a),a,.23*Math.cos(a)]);}
 add(fire,I,[0,.16,0],[.088,.25,.074],'#ffe6a1',[.1,0,.1]);
 // Baked earthen hearth and warm ember pool; no new real-time lights.
 const hearthGeo=new THREE.CircleGeometry(.39,16);hearthGeo.rotateX(-Math.PI/2);const P=hearthGeo.attributes.position,C=[];for(let i=0;i<P.count;i++){const m=i===0?'#8f6140':'#64533e';color.set(m);C.push(color.r,color.g,color.b);}hearthGeo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
 const hearth=new THREE.Mesh(hearthGeo,new THREE.MeshBasicMaterial({vertexColors:true}));hearth.name='ChickenCampfireHearth';hearth.position.y=.007;hearth.userData.noCollide=true;hearth.raycast=()=>{};root.add(hearth);
 const mk=(name,g,m,parts)=>{const mesh=new THREE.InstancedMesh(g,m,parts.length);mesh.name=name;mesh.castShadow=false;mesh.receiveShadow=false;mesh.userData.noCollide=true;mesh.raycast=()=>{};mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);root.add(mesh);
  for(let i=0;i<parts.length;i++){const p=parts[i];mesh.setColorAt(i,color.set(p.c));writePart(mesh,i,p,p.base,p.h<0?null:new THREE.Matrix4().makeTranslation(...heads[p.h].pivot));}mesh.instanceColor.needsUpdate=true;mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.boundingSphere.radius+=.16;return mesh;};
 const balls=mk('ChickenCampfireBirdDetails',soft,solid,orb),forms=mk('ChickenCampfireSculptedBirds',sculpted,solid,major),flames=mk('ChickenCampfireFlames',cone,new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false}),fire);
 const tex=speechAtlas(),speech=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,depthWrite:false,toneMapped:false,transparent:true}));speech.name='ChickenCampfireSpeech';speech.scale.set(.34,.17,1);speech.visible=false;speech.raycast=()=>{};speech.userData.noCollide=true;root.add(speech);
 const world=new THREE.Vector3(),local=new THREE.Vector3(),pose=new THREE.Matrix4(),wingTurn=new THREE.Matrix4(),tmp=new THREE.Matrix4();
 const batches=[[balls,orb],[forms,major]];
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),pulse=(p,d)=>p>=0&&p<d?Math.sin(Math.PI*p/d):0;
 function choose(t){speaker=(speaker+1+Math.floor(rand()*(heads.length-1)))%heads.length;start=t;next=t+(rand()<.18?.48+rand()*.25:1.05+rand()*.95);tex.offset.y=(3-Math.floor(rand()*4))*.25;}
 function sculpt(t,w,reduced){
  const alive=w>0&&!reduced;sculptedFlock.pose(t,w,speaker,start,alive,reduced);
  for(let i=0;i<fire.length;i++){const p=fire[i],f=1+w*.10*Math.sin(t*5+i*2.7),v=1+w*.10*Math.sin(t*6.9+i*1.4);mat4.copy(p.base).multiply(p.local).multiply(tmp.makeScale(f,v,f));flames.setMatrixAt(i,mat4);}flames.instanceMatrix.needsUpdate=true;
  sculptedFlock.speechAnchor(speaker,local);speech.position.copy(local);speech.visible=alive&&w>.18;
  root.userData.speaker=speaker;root.userData.motion=w;
 }
 root.userData.birdCount=BIRDS.length;root.userData.birdScale=BIRD_SCALES.slice();root.userData.flockBudget=sculptedFlock.metrics;
 return {root,update(walking,onHome,owl,t,reduced,grounded){
  if(!walking){root.visible=false;showing=false;speech.visible=false;return;}
  root.getWorldPosition(world);const d=world.distanceToSquared(owl);
  // Keep the *whole* camp stable from normal Home arrival and nearby aerial
  // approach; don't suddenly reveal furniture/creatures at the old 4.7u gate.
  // Only gestures and glyphs fade in with proximity, no mesh/material swap.
  const visible=onHome||d<(showing?10.7:9.8)**2;root.visible=visible;
  if(!visible){showing=false;speech.visible=false;return;}
  const motion=!reduced&&grounded&&onHome?clamp((5.5-Math.sqrt(d))/2.1):0;
  if(!showing||prevReduced!==reduced){last=-Infinity;showing=true;prevReduced=reduced;wasAnimated=false;if(reduced){speaker=0;start=t;next=Infinity;}else choose(t);}
  if(motion>0&&t>=next)choose(t);
  if(motion<=0&&last!==-Infinity&&!wasAnimated){speech.visible=false;return;}
  if(t-last<.05&&motion>0)return;last=t;sculpt(t,motion,reduced);wasAnimated=motion>0;
 }};
}
