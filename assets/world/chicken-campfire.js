// Rosestone's little evening gossip circle. All creatures share three instanced
// shape batches; only the head matrices and one speech sprite change.
import { THREE } from './kit.js';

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
function write(mesh,index,base,p,scale,rot=[0,0,0],head){
 obj.position.set(...p);obj.rotation.set(...rot);obj.scale.set(...scale);obj.updateMatrix();
 mat4.multiplyMatrices(base,head||new THREE.Matrix4());mat4.multiply(obj.matrix);mesh.setMatrixAt(index,mat4);
}
export function createChickenCampfire(dress){
 const root=new THREE.Group();root.name='ChickenCampfire';root.position.set(CAMPFIRE_CENTER[0],.025,CAMPFIRE_CENTER[1]);root.visible=false;root.userData.noCollide=true;dress.add(root);
 // A small pit is a real obstacle; the open lawn and established career path
 // remain unobstructed. The root itself is ignored by automatic mesh colliders.
 const barrier=new THREE.Group();barrier.name='ChickenCampfirePitCollider';barrier.position.copy(root.position);barrier.userData.colliders=[[0,0,.27]];dress.add(barrier);
 const solid=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0,flatShading:true,emissive:0x35271d,emissiveIntensity:.13});
 const soft=new THREE.IcosahedronGeometry(1,0),sculpted=new THREE.SphereGeometry(1,8,5);const cone=new THREE.ConeGeometry(1,1,5,1,false);
 const I=new THREE.Matrix4(),baseMat=new THREE.Matrix4(),hMat=new THREE.Matrix4(),q=new THREE.Quaternion(),hP=new THREE.Vector3(),unit=new THREE.Vector3(1,1,1),e=new THREE.Euler();
 const orb=[],major=[],point=[],fire=[],heads=[];let speaker=0,next=0,start=0,last=-Infinity,seed=765128,showing=false,prevReduced=false;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const add=(a,b,p,s,c,r=[0,0,0],h=-1)=>a.push({base:b.clone(),p,s,c,r,h});
 const S=(b,p,s,c,r,h)=>add(Math.max(...s)>=.105?major:orb,b,p,s,c,r,h),T=(b,p,s,c,r,h)=>add(point,b,p,s,c,r,h);
 for(let i=0;i<BIRDS.length;i++){
  const [a,rad,k,chest,wing,neck,tail,comb,h,tailH]=BIRDS[i],x=Math.cos(a)*rad,z=Math.sin(a)*rad,yaw=Math.atan2(-x,-z)+((i%3)-1)*.12;
  baseMat.compose(new THREE.Vector3(x,0,z),q.setFromAxisAngle(new THREE.Vector3(0,1,0),yaw),new THREE.Vector3(k,k,k));const b=baseMat.clone();
  // Each bird has a different proportion, not just a color. Copper's upright
  // chest, cream's low round haunch, slate's long wings and pullet's slim form.
  const bw=[.94,1.13,.96,1.10,1.04,.88][i],bh=[1.10,.91,1.04,.87,1,.95][i],bl=[.95,1.02,1.10,.93,1,.92][i];
  S(b,[0,.255,-.04],[.165*bw,.205*bh,.238*bl],chest,[.09,0,0]);
  S(b,[0,.27,.10],[.137*bw,.18*bh,.144],neck,[.14,0,0]);
  for(let j of [-1,1]){
   S(b,[j*.126*bw,.286,-.075],[.056,.142*bh,.186*bl],wing,[.20,0,j*.18]);
   S(b,[j*.139*bw,.299,-.06],[.039,.088,.113],i===4?'#e5d2bc':chest,[.24,0,j*.20]);
   // Distinct lower feathers give the outline a layered 'carved' look.
   for(let f=0;f<2;f++)S(b,[j*(.132*bw+.004*f),.245-f*.019,-.135-.040*f],[.028,.052,.091*bl],f?tail:wing,[.27+j*.04,0,j*.14]);
   if(i===4){S(b,[j*.153,.35,-.07],[.025,.036,.045],'#66555d',[0,0,0]);S(b,[j*.153,.27,-.145],[.022,.029,.04],'#66555d',[0,0,0]);}
   // Tapered legs with three little front-facing toes.
   T(b,[j*.070,.092,-.015],[.022,.15,.022],'#be8c5c',[Math.PI,0,0]);
   for(let k2 of [-1,1])S(b,[j*.070+k2*.023,.022,.019],[.012,.012,.045],'#c39870',[0,k2*.40,0]);
  }
  // Rooster's raised sickle feathers are deliberately unlike the flatter hens.
  for(let j=-1;j<=1;j++){
   const long=i===0?1.26:tailH, bend=i===0?.55:1.03;
   S(b,[j*.05,.33+.105*long,-.245],[.046,.20*long,.069],tail,[bend,j*.19,j*.24]);
   if(i===0)S(b,[j*.04,.54,-.34],[.035,.132,.05],j===0?'#416d61':'#31564e',[-.53,0,j*.14]);
  }
  const pivot=[0,.36+.018*h,.125],hp=[0,.105*h,.048];heads.push({base:b,pivot,h,k,phase:i*1.47,x,z});
  // Head parts are relative to a neck pivot, so nods move beak/comb together.
  S(b,[0,.025,.012],[.085,.135*h,.082],neck,[.12,0,0],i);
  S(b,hp,[.089,.108,.091],neck,[0,0,0],i);
  if(i===0)for(let j of [-1,1])S(b,[j*.056,.032,.046],[.031,.085,.045],'#bf783f',[.31,0,j*.24],i);
  if(i===4)S(b,[0,hp[1]+.062,hp[2]-.025],[.061,.043,.067],'#66555d',[0,0,0],i);
  // An ochre tapered beak sits below close-set bright black bead eyes.
  T(b,[0,hp[1]-.013,hp[2]+.108],[.044,.115,.04],'#e4b46a',[Math.PI/2,0,0],i);
  for(let j of [-1,1]){
   S(b,[j*.074,hp[1]+.016,hp[2]+.049],[.025,.025,.027],'#f4dbac',[0,0,0],i);
   S(b,[j*.090,hp[1]+.017,hp[2]+.056],[.016,.018,.016],'#30292b',[0,0,0],i);
   S(b,[j*.028,hp[1]-.073,hp[2]+.066],[.023,.037,.029],comb,[0,0,0],i);
  }
  for(let j=0;j<(i===0?3:2);j++)S(b,[0,hp[1]+.093+(i===0&&j===1?.017:0),hp[2]+.023-j*.045],[.026,(i===0?.057:.033)-j*.003,.034],comb,[0,0,0],i);
 }
 // Uneven stones and crossed logs, all in the same shape batches.
 for(let i=0;i<10;i++){const a=i*Math.PI*.2,r=.255+(i%3)*.013;S(I,[Math.cos(a)*r,.043,Math.sin(a)*r],[.092,.061,.075],i%3===0?'#a4977d':i%3===1?'#746a62':'#b5a18b',[i*.34,a,.17]);}
 for(let i=0;i<3;i++){const a=i*Math.PI/3+.2;S(I,[0,.082+i*.017,0],[.051,.052,.225],i%2?'#765038':'#9c6c47',[0,a,.12]);}
 for(let i=0;i<4;i++){const a=i*1.74,r=.11;add(fire,I,[Math.cos(a)*r,.19+(i%2)*.025,Math.sin(a)*r],[.080,.28+(i%3)*.045,.074],i%2?'#ffce71':'#dd6b38',[.23*Math.sin(a),a,.23*Math.cos(a)]);}
 add(fire,I,[0,.25,0],[.095,.43,.078],'#ffe6a1',[.1,0,.1]);
 // Baked earthen hearth and warm ember pool; no new real-time lights.
 const hearthGeo=new THREE.CircleGeometry(.39,16);hearthGeo.rotateX(-Math.PI/2);const P=hearthGeo.attributes.position,C=[];for(let i=0;i<P.count;i++){const m=i===0?'#8f6140':'#64533e';color.set(m);C.push(color.r,color.g,color.b);}hearthGeo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
 const hearth=new THREE.Mesh(hearthGeo,new THREE.MeshBasicMaterial({vertexColors:true}));hearth.name='ChickenCampfireHearth';hearth.position.y=.007;hearth.userData.noCollide=true;hearth.raycast=()=>{};root.add(hearth);
 const mk=(name,g,m,parts)=>{const mesh=new THREE.InstancedMesh(g,m,parts.length);mesh.name=name;mesh.castShadow=false;mesh.receiveShadow=false;mesh.userData.noCollide=true;mesh.raycast=()=>{};mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);root.add(mesh);
  for(let i=0;i<parts.length;i++){const p=parts[i];mesh.setColorAt(i,color.set(p.c));write(mesh,i,p.base,p.p,p.s,p.r,p.h<0?I:new THREE.Matrix4().makeTranslation(...heads[p.h].pivot));}mesh.instanceColor.needsUpdate=true;mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.boundingSphere.radius+=.16;return mesh;};
 const balls=mk('ChickenCampfireBirdDetails',soft,solid,orb),forms=mk('ChickenCampfireSculptedBirds',sculpted,solid,major),beaks=mk('ChickenCampfireBeaks',cone,solid,point),flames=mk('ChickenCampfireFlames',cone,new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false}),fire);
 const tex=speechAtlas(),speech=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,depthWrite:false,toneMapped:false,transparent:true}));speech.name='ChickenCampfireSpeech';speech.scale.set(.40,.20,1);speech.raycast=()=>{};speech.userData.noCollide=true;root.add(speech);
 const world=new THREE.Vector3(),local=new THREE.Vector3();
 function choose(t){speaker=(speaker+1+Math.floor(rand()*(heads.length-1)))%heads.length;start=t;next=t+2.2+rand()*1.4;tex.offset.y=(3-Math.floor(rand()*4))*.25;}
 function sculpt(t,reduced){
  const phase=(t-start),talk=reduced?0:Math.max(0,1-phase/(next-start));
  const mats=heads.map((h,i)=>{let pitch=reduced?0:Math.sin(t*(i===speaker?9:2.0)+h.phase)*(i===speaker?.095:.027)*(.55+.45*talk);let yaw=0;
   if(!reduced){const a=heads[speaker],angle=Math.atan2(a.x-h.x,a.z-h.z),own=Math.atan2(-h.x,-h.z);yaw=i===speaker?Math.sin(t*3.1)*.16:Math.max(-.25,Math.min(.25,Math.atan2(Math.sin(angle-own),Math.cos(angle-own))*.43))+Math.sin(t*.85+h.phase)*.05;}
   return new THREE.Matrix4().compose(hP.set(...h.pivot),q.setFromEuler(e.set(pitch,yaw,reduced?0:Math.sin(t*2+h.phase)*.035)),unit);});
  for(const [mesh,parts] of [[balls,orb],[forms,major],[beaks,point]]){for(let i=0;i<parts.length;i++){const p=parts[i];if(p.h>=0)write(mesh,i,p.base,p.p,p.s,p.r,mats[p.h]);}mesh.instanceMatrix.needsUpdate=true;}
  if(!reduced){for(let i=0;i<fire.length;i++){const p=fire[i],w=1+.09*Math.sin(t*5+i*2.7),v=1+.08*Math.sin(t*6.9+i*1.4);write(flames,i,p.base,p.p,[p.s[0]*w,p.s[1]*v,p.s[2]*w],p.r,I);}flames.instanceMatrix.needsUpdate=true;}
  const h=heads[speaker];local.set(0,.14*h.h+.15,.02).add(new THREE.Vector3(...h.pivot)).applyMatrix4(h.base);speech.position.copy(local);speech.visible=true;
 }
 root.userData.birdCount=BIRDS.length;
 return {root,update(active,owl,t,reduced){root.getWorldPosition(world);const d=world.distanceToSquared(owl);const visible=active&&d<(showing?5.3:4.7)**2;root.visible=visible;if(!visible){showing=false;return;}if(!showing||prevReduced!==reduced){last=-Infinity;showing=true;prevReduced=reduced;if(reduced){speaker=0;start=t;next=Infinity;}else choose(t);}if(!reduced&&t>=next)choose(t);if(reduced&&last!==-Infinity)return;if(t-last<.05)return;last=t;sculpt(t,reduced);root.userData.speaker=speaker;}};
}
