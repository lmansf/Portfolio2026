// An unnamed red-footed tortoise, an ordinary ambient resident of Rosestone.
// Scale follows the actual workshop cat GLB (~.31 x .38 x .31 units), with a
// low .20-unit carapace and a slightly longer, naturally squat body. No name,
// personal reference, recording, audio, modal or external service.
import { THREE } from './kit.js';
import { mergeGeometries } from './vendor/jsm/BufferGeometryUtils.js';
import { featherShadowTex } from './twilight.js';
export const TORTOISE_HOME=[3.70,-3.35];
const X=.135,Z=.165,BASE=.055,TOP=.153,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const color=new THREE.Color();
function scuteY(x,z){return BASE+TOP*Math.sqrt(Math.max(0,1-x*x-z*z));}
function merged(parts){const g=mergeGeometries(parts);parts.forEach(p=>p.dispose());g.computeBoundingSphere();return g;}
function piece(parts,g,c,x=0,y=0,z=0,s=[1,1,1],r=[0,0,0]){if(g.index){const q=g.toNonIndexed();g.dispose();g=q;}g.scale(...s);g.rotateX(r[0]);g.rotateY(r[1]);g.rotateZ(r[2]);g.translate(x,y,z);for(const k of Object.keys(g.attributes))if(!['position','normal'].includes(k))g.deleteAttribute(k);if(!g.attributes.normal)g.computeVertexNormals();const p=g.attributes.position,cc=new Float32Array(p.count*3);color.set(c);for(let i=0;i<p.count;i++)color.toArray(cc,i*3);g.setAttribute('color',new THREE.BufferAttribute(cc,3));parts.push(g);}
function raw(parts,P,I,C){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();const q=g.toNonIndexed();g.dispose();parts.push(q);}
function shellGeometry(){
 const parts=[],P=[],C=[],I=[],n=16,rs=[.0,.23,.49,.71,.88,1];
 for(let j=0;j<rs.length;j++)for(let i=0;i<n;i++){const a=i*Math.PI*2/n,r=rs[j],x=Math.cos(a)*r,z=Math.sin(a)*r;P.push(x*X,scuteY(x,z),z*Z);color.set(j===5?'#46352b':j===4?'#3c322a':'#302b28');color.multiplyScalar(.92+.10*Math.sin(i*1.7+j*.8));C.push(color.r,color.g,color.b);}
 for(let j=1;j<rs.length;j++)for(let i=0;i<n;i++){const q=(j-1)*n+i,w=(j-1)*n+(i+1)%n,u=j*n+i,v=j*n+(i+1)%n;if(j===1)I.push(q,v,u);else I.push(q,w,u,w,v,u);}
 raw(parts,P,I,C);
 // Hypostyle carapace: each scute has a broad dark perimeter, warm central
 // plate and shallow growth ring. The patch follows the actual dome surface.
 function scute(cx,cz,rx,rz,angle,shade){const A=[],K=[],J=[],nn=6;
  for(let k=0;k<3;k++){const rr=[.14,.52,1][k];for(let i=0;i<nn;i++){const a=i*Math.PI*2/nn+angle;let x=cx+Math.cos(a)*rx*rr,z=cz+Math.sin(a)*rz*rr;const rad=Math.hypot(x,z);if(rad>.968){x*=.968/rad;z*=.968/rad;}A.push(x*X,scuteY(x,z)+.0022,z*Z);color.set(k===0?shade:k===1?'#846443':'#504234');color.multiplyScalar(.96+.05*Math.sin(i*1.9+cx));K.push(color.r,color.g,color.b);}}
  for(let i=1;i<nn-1;i++)J.push(0,i+1,i);for(let k=1;k<3;k++)for(let i=0;i<nn;i++){const a=(k-1)*nn+i,b=(k-1)*nn+(i+1)%nn,c=k*nn+i,d=k*nn+(i+1)%nn;J.push(a,b,c,b,d,c);} // outward dome winding
  raw(parts,A,J,K);
 }
 for(let i=0;i<4;i++)scute(0,-.62+i*.41,.26,.22,Math.PI/6,i%2?'#c49a64':'#af8350');
 for(let s of [-1,1])for(let i=0;i<3;i++)scute(s*(.46+(i===1?.05:0)),-.45+i*.43,.30,.26,Math.PI/6,i===1?'#c29b61':'#a47a48');
 // Margin plates: low scalloped hem and pale plastron under the shell.
 for(let i=0;i<12;i++){const a=i*Math.PI/6,rx=Math.cos(a),rz=Math.sin(a);piece(parts,new THREE.IcosahedronGeometry(1,0),i%3?'#65452f':'#87613c',rx*.119,.061,rz*.147,[.034,.023,.028],[0,-a,0]);}
 piece(parts,new THREE.SphereGeometry(1,10,5),'#6b5338',0,.047,0,[.123,.032,.151]);
 piece(parts,new THREE.ConeGeometry(.026,.075,5),'#3d322d',0,.037,-.169,[.63,1,.63],[-Math.PI/2,0,0]);
 return merged(parts);
}
function headGeometry(){const p=[];
 piece(p,new THREE.SphereGeometry(1,8,4),'#3b332e',0,.015,-.010,[.033,.034,.057]);
 piece(p,new THREE.SphereGeometry(1,8,5),'#463a32',0,.019,.040,[.043,.039,.054]);
 piece(p,new THREE.IcosahedronGeometry(1,0),'#58483b',0,.005,.071,[.037,.024,.021]);
 for(const s of [-1,1]){piece(p,new THREE.IcosahedronGeometry(1,0),'#bd633c',s*.028,.047,.027,[.018,.012,.019]);piece(p,new THREE.IcosahedronGeometry(1,0),'#d88e4d',s*.026,.048,.054,[.015,.010,.012]);piece(p,new THREE.SphereGeometry(1,6,4),'#a88b66',s*.035,.033,.056,[.012,.011,.012]);piece(p,new THREE.SphereGeometry(1,6,4),'#211f20',s*.041,.034,.056,[.008,.008,.008]);}
 piece(p,new THREE.IcosahedronGeometry(1,0),'#c67a48',0,.055,.047,[.017,.010,.014]);return merged(p);
}
function legGeometry(){const p=[];piece(p,new THREE.SphereGeometry(1,7,4),'#3c332d',0,.032,0,[.030,.037,.042]);piece(p,new THREE.IcosahedronGeometry(1,0),'#493831',0,.012,.018,[.033,.020,.040]);
 // Red-footed tortoises have distinct little warm scales along the forelimbs.
 for(let i=0;i<4;i++){const x=(i%2?1:-1)*.018,z=-.009+Math.floor(i/2)*.023;piece(p,new THREE.IcosahedronGeometry(1,0),i%3?'#b55d3a':'#d38c49',x,.033,z,[.012,.014,.014]);}
 for(let i=-1;i<=1;i++)piece(p,new THREE.ConeGeometry(.007,.022,4),'#a9936d',i*.016,.008,.055,[.8,1,.8],[Math.PI/2,0,0]);return merged(p);
}
export function createHomeTortoise(dress,wrap,request){
 const root=new THREE.Group();root.name='HomeTortoise';root.userData.noCollide=true;root.userData.live=true;root.visible=false;root.scale.setScalar(.86);root.position.set(...[TORTOISE_HOME[0],.025,TORTOISE_HOME[1]]);dress.add(root);
 const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.93,metalness:0,emissive:0x31251e,emissiveIntensity:.12,side:THREE.DoubleSide});
 const shell=new THREE.Mesh(shellGeometry(),mat);shell.name='TortoiseCarapace';shell.castShadow=false;shell.receiveShadow=false;root.add(shell);
 const head=new THREE.Mesh(headGeometry(),mat);head.name='TortoiseHead';head.position.set(0,.052,.15);head.raycast=()=>{};root.add(head);
 const legs=new THREE.InstancedMesh(legGeometry(),mat,4);legs.name='TortoiseFeet';legs.raycast=()=>{};legs.instanceMatrix.setUsage(THREE.DynamicDrawUsage);root.add(legs);
 const shadow=new THREE.Mesh(new THREE.PlaneGeometry(.41,.39).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:featherShadowTex(),transparent:true,opacity:.58,depthWrite:false}));shadow.name='TortoiseContactShadow';shadow.position.y=.005;shadow.renderOrder=2;shadow.raycast=()=>{};root.add(shadow);
 const pose=new THREE.Object3D(),local=new THREE.Vector3(),world=new THREE.Vector3(),rear=new THREE.Vector3(),touch=new THREE.Vector3(),q=new THREE.Vector3();
 let angle=.8,gait=0,walking=0,petAge=-1,near=false,enabled=false,feedback=false,feedbackTimer=0,wasReduced=false,lastFoot=-Infinity,feetMoved=false;
 const prompt=document.createElement('button');prompt.type='button';prompt.className='tw-prompt tw-tortoise-prompt';prompt.hidden=true;prompt.setAttribute('aria-label','Scratch the tortoise shell');prompt.innerHTML='<span class="tw-prompt__orb" aria-hidden="true"></span><span class="tw-prompt__txt">Scratch shell</span><kbd aria-hidden="true">F</kbd>';wrap.append(prompt);const text=prompt.querySelector('.tw-prompt__txt');
 prompt.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();request();});
 const defaultRaycast=shell.raycast.bind(shell);shell.raycast=(r,h)=>{if(root.visible&&near)defaultRaycast(r,h);};
 function show(v){if(near===v&&prompt.hidden===!v)return;near=v;prompt.hidden=!v;prompt.classList.toggle('on',v);if(!v){clearTimeout(feedbackTimer);feedback=false;text.textContent='Scratch shell';}}
 function cancel(){petAge=-1;feedback=false;clearTimeout(feedbackTimer);text.textContent='Scratch shell';shell.rotation.set(0,0,0);head.rotation.set(0,0,0);show(false);}
 function rearContact(owl){if(!root.visible)return false;local.copy(owl);root.worldToLocal(local);return Math.abs(local.y)<.22&&local.z<-.075&&Math.hypot(local.x,local.z+.145)<.235&&Math.hypot(local.x,local.z)>.22;}
 function footPose(t,w){for(let i=0;i<4;i++){const s=i%2?1:-1,z=i<2?.089:-.090,f=Math.sin(gait+(i===0||i===3?0:Math.PI)),lift=Math.max(0,f)*.016*w;pose.position.set(s*.101,.003+lift,z+f*.023*w);pose.rotation.set(0,s*(i<2?.28:.45)+f*.14*w,0);pose.scale.setScalar(i<2?1:.90);pose.updateMatrix();legs.setMatrixAt(i,pose.matrix);}legs.instanceMatrix.needsUpdate=true;}
 footPose(0,0);legs.computeBoundingSphere();legs.boundingSphere.radius+=.035;
 function tick(dt,t,active,owl,reduced){root.visible=active;if(!active){if(enabled||near||petAge>=0||feedback)cancel();enabled=false;return;}if(!enabled){enabled=true;wasReduced=reduced;footPose(0,0);}if(wasReduced!==reduced){cancel();wasReduced=reduced;}
  root.getWorldPosition(world);const distant=world.distanceToSquared(owl)>6.7**2;
  const close=world.distanceToSquared(owl)<.7**2;const wander=!reduced&&!distant&&!close&&petAge<0&&(Math.sin(t*.52+.7)>-.28);
  walking+=((wander?1:0)-walking)*Math.min(1,dt*3.2);if(reduced||close||petAge>=0)walking=0;angle+=dt*.28*walking;gait+=dt*5.6*walking;
  root.position.set(TORTOISE_HOME[0]+Math.cos(angle)*.28,.025,TORTOISE_HOME[1]+Math.sin(angle)*.23);root.rotation.y=Math.atan2(-Math.sin(angle)*.28,Math.cos(angle)*.23);
  if(!distant&&!reduced){if(t-lastFoot>.05&&(walking>.004||feetMoved)){footPose(t,walking);lastFoot=t;feetMoved=walking>.004;}head.rotation.y=Math.sin(t*.8)*.09;head.rotation.x=Math.sin(t*1.5)*.035;head.position.z=.15+.007*Math.sin(t*1.4);}
 }
 function update(dt,t,allow,owl,reduced){if(!allow||!root.visible){if(petAge>=0||near||feedback)cancel();return null;}
  if(petAge>=0){if(!rearContact(owl)){cancel();return null;}petAge+=dt;const end=petAge>=1.35;if(end){petAge=-1;shell.rotation.set(0,0,0);head.rotation.set(0,0,0);show(rearContact(owl));return null;}
   const w=clamp(petAge/.22)*clamp((1.35-petAge)/.26);const wave=Math.sin(petAge*19);shell.rotation.set(.03*w*wave,.10*w*wave,.065*w*Math.cos(petAge*19));head.rotation.y=.13*w*Math.sin(petAge*18+.7);head.rotation.x=-.045*w;
   const r=.125+.012*Math.sin(petAge*19);touch.set(.015*Math.sin(petAge*19),.12,-r).applyMatrix4(root.matrixWorld);rear.set(0,.10,-.12).applyMatrix4(root.matrixWorld);return{target:touch,look:rear,weight:w,phase:petAge};}
  show(rearContact(owl));return null;
 }
 function pet(owl,reduced){if(!near||!rearContact(owl)||petAge>=0||feedback)return false;if(reduced){feedback=true;text.textContent='A gentle scratch';feedbackTimer=setTimeout(()=>{feedback=false;text.textContent='Scratch shell';},1000);return true;}petAge=0;prompt.hidden=true;prompt.classList.remove('on');near=false;return true;}
 function blocks(x,z,ox,oz){if(!root.visible)return false;root.getWorldPosition(world);const d=(x-world.x)**2+(z-world.z)**2,old=(ox-world.x)**2+(oz-world.z)**2;return d<.218**2&&d<old-.000001;}
 return{root,tick,update,pet,blocks,cancel,owns(o){return o===shell;},get canPet(){return near;},get state(){return{visible:root.visible,near,petAge,position:root.position.toArray(),yaw:root.rotation.y,walking,rear:root.localToWorld(q.set(0,.10,-.14)).toArray(),triangles:shell.geometry.attributes.position.count/3+head.geometry.attributes.position.count/3+legs.geometry.attributes.position.count/3*4+2};}};
}
