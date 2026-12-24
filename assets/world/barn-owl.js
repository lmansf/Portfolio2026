// Wren's original Lantern Scout: a hand-authored barn owl character.
// Every sculpt uses simple indexed surfaces and painted vertex albedo; no
// external model, generated image, or imported protected media. Compatible
// with the existing procedural owl animation and its contact-locking feet.
import * as THREE from './vendor/three.module.min.js';
import {mergeGeometries} from './vendor/jsm/BufferGeometryUtils.js';
const C=x=>new THREE.Color(x), cream=C('#f5e8d0'), ivory=C('#fff4df'), honey=C('#c89558'),
 tawny=C('#a77a50'), russet=C('#947157'), umber=C('#654336'), milk=C('#ebd5b7');
const mix=(a,b,t)=>a.clone().lerp(b,THREE.MathUtils.clamp(t,0,1));
const smooth=(a,b,x)=>{let t=THREE.MathUtils.clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
function rng(seed){let x=seed>>>0;return()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296);}
let atlas,plumeMaterial,eyeMaterial,glintMaterial;
// Immutable static geometry shared by the hero and small resident owls.
// Animation only changes the Mesh/Group transforms; split Feet clones first.
const sharedGeometry=new Map();function shared(name,make){if(!sharedGeometry.has(name))sharedGeometry.set(name,make());return sharedGeometry.get(name);}
function paintAtlas(){
 if(atlas)return atlas;
 const sz=512,cell=256,pad=12,w=cell-pad*2,c=document.createElement('canvas');c.width=c.height=sz;const q=c.getContext('2d');
 q.fillStyle='#fff9ed';q.fillRect(0,0,sz,sz);
 for(let slot=0;slot<4;slot++){
  const t=document.createElement('canvas');t.width=t.height=w;const g=t.getContext('2d'),r=rng(4601+slot*2781);
  g.fillStyle='#fffdf8';g.fillRect(0,0,w,w);
  if(slot!==3){
   // Barn owl mantle: irregular charcoal/buff flecks and silvery
   // streaks, sparse fine breast dots. Horizontal wrap is genuinely periodic.
   const wrapDraw=(x,y,draw)=>{for(const dx of [-w,0,w])draw(x+dx,y);};
   for(let j=0;j<12;j++)for(let k=0;k<15;k++){
    const x=(k+.5*(j%2))*w/15+(r()-.5)*11,y=(j+.5)*w/12+(r()-.5)*13,u=((x/w)%1+1)%1,front=slot!==2&&Math.abs(u-.5)<.22;
    if(front&&r()<.52)continue;
    const rr=front?.9+r()*1.1:1.2+r()*2.9,elong=front?1.25:.80+r()*1.5,ang=(r()-.5)*1.25;
    const a=front?.23+r()*.12:.23+r()*.24;
    wrapDraw(x,y,(X,Y)=>{g.fillStyle='rgba(75,54,45,'+a+')';g.beginPath();g.ellipse(X,Y,rr,rr*elong,ang,0,6.283);g.fill();
     if(!front){g.strokeStyle='rgba(255,241,213,.73)';g.lineWidth=1.7;g.beginPath();g.moveTo(X-rr*.8,Y+rr*1.22);g.quadraticCurveTo(X,Y+rr*2.10,X+rr*.8,Y+rr*1.22);g.stroke();}});
    // Some coverts have tiny broken pale bars, never identical repeated arcs.
    if(!front&&r()<.31)wrapDraw(x+5,y-5,(X,Y)=>{g.strokeStyle='rgba(149,140,128,.26)';g.lineWidth=2.7;g.beginPath();g.moveTo(X-3,Y);g.lineTo(X+2,Y+1.2);g.stroke();});
   }
   for(let i=0;i<20;i++){const x=r()*w,y=r()*w,rad=9+r()*19;wrapDraw(x,y,(X,Y)=>{const grad=g.createRadialGradient(X,Y,0,X,Y,rad);grad.addColorStop(0,'rgba(168,151,127,.16)');grad.addColorStop(1,'rgba(168,151,127,0)');g.fillStyle=grad;g.fillRect(X-rad,Y-rad,rad*2,rad*2);});}
  }
  const X=(slot%2)*cell,Y=Math.floor(slot/2)*cell;
  q.drawImage(t,X+pad,Y+pad);q.drawImage(t,0,0,1,w,X,Y+pad,pad,w);q.drawImage(t,w-1,0,1,w,X+pad+w,Y+pad,pad,w);
  q.drawImage(t,0,0,w,1,X+pad,Y,w,pad);q.drawImage(t,0,w-1,w,1,X+pad,Y+pad+w,w,pad);
  for(const [sx,sy,x,y] of [[0,0,X,Y],[w-1,0,X+pad+w,Y],[0,w-1,X,Y+pad+w],[w-1,w-1,X+pad+w,Y+pad+w]])q.drawImage(t,sx,sy,1,1,x,y,pad,pad);
 }
 atlas=new THREE.CanvasTexture(c);atlas.colorSpace=THREE.SRGBColorSpace;atlas.anisotropy=2;return atlas;
}
function material(){
 if(plumeMaterial)return plumeMaterial;
 const m=new THREE.MeshStandardMaterial({map:paintAtlas(),vertexColors:true,roughness:.83,metalness:0,emissive:'#342923',emissiveIntensity:.10});
 // One restrained painted fill using the existing albedo (no texture read
 // beyond the ordinary material). Keeps ivory and warm back legible in dusk.
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n#ifdef USE_COLOR\ntotalEmissiveRadiance += diffuseColor.rgb * .30;\n#endif');};
 m.customProgramCacheKey=()=> 'barnOwlPaintedFill1';
 return plumeMaterial=m;
}
function uvTile(slot,u,v){const p=12,w=232,c=256,n=512;return [((slot%2)*c+p+w*u)/n,1-(Math.floor(slot/2)*c+p+w*(1-v))/n];}
function geometry(P,I,U,K){
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));g.setIndex(I);g.computeVertexNormals();return g;
}
function paintGeo(g,color,slot=3){
 const p=g.attributes.position,cc=new Float32Array(p.count*3),uu=new Float32Array(p.count*2),o=color instanceof THREE.Color?color:C(color),uv=uvTile(slot,.5,.5);
 for(let i=0;i<p.count;i++){o.toArray(cc,i*3);uu.set(uv,i*2);}g.setAttribute('color',new THREE.BufferAttribute(cc,3));g.setAttribute('uv',new THREE.BufferAttribute(uu,2));return g;
}
function merge(parts){const g=mergeGeometries(parts);for(const p of parts)p.dispose();if(!g)throw Error('barn owl sculpt merge');g.computeBoundingSphere();return g;}
function mesh(parent,g,m=material(),name=''){const a=new THREE.Mesh(g,m);a.name=name;a.castShadow=true;parent.add(a);return a;}
function seamNormals(g,N,M,poles=false){
 const n=g.attributes.normal;
 for(let j=0;j<=M;j++){const a=j*(N+1),b=a+N;
  const v=new THREE.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z);
 }
 if(poles)for(const j of [0,M]){let v=new THREE.Vector3();for(let i=0;i<=N;i++)v.add(new THREE.Vector3().fromBufferAttribute(n,j*(N+1)+i));v.normalize();for(let i=0;i<=N;i++)n.setXYZ(j*(N+1)+i,v.x,v.y,v.z);}
 n.needsUpdate=true;return g;
}
function ellipsoid(rx,ry,rz,x,y,z,col,slot=3,N=24,M=16,shaper=null){
 const P=[],I=[],U=[],K=[];
 for(let j=0;j<=M;j++){let v=j/M,t=(v-.5)*Math.PI,ct=Math.cos(t),sy=Math.sin(t);
  for(let i=0;i<=N;i++){const u=i/N,a=u*6.283185307-Math.PI,sx=Math.sin(a)*ct,sz=Math.cos(a)*ct;
   let p=[sx*rx,sy*ry,sz*rz];if(shaper)p=shaper(p,sx,sy,sz);
   P.push(p[0]+x,p[1]+y,p[2]+z);U.push(...uvTile(slot,u,v));
   const k=typeof col==='function'?col(sx,sy,sz,u,v):C(col);K.push(k.r,k.g,k.b);
  }
 }
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+1,c=a+N+1,d=c+1;if(j!==0)I.push(a,b,c);if(j!==M-1)I.push(b,d,c);}
 return seamNormals(geometry(P,I,U,K),N,M,true);
}
function bodyGeo(low=false){
 return ellipsoid(.585,.67,.475,0,.77,-.035,(x,y,z,u,v)=>{
  let back=mix(tawny,honey,smooth(-.7,.8,y));back=mix(back,C('#a3967c'),smooth(-.95,-.35,z)*(.16+.10*Math.sin(x*7+y*6)));let c=mix(back,cream,smooth(.15,.76,z));
  // Asymmetric warm saddle and pale shoulder give recognizable rear view.
  c=mix(c,milk,smooth(.55,.98,z)*smooth(-.45,.85,y)*.38);
  const shade=.86+.125*smooth(-1,1,y)+.035*Math.sin(x*13+z*9+y*9);
  return c.multiplyScalar(shade);
 },0,low?12:24,low?8:16,(p,x,y,z)=>{const a=Math.atan2(x,z),mantle=smooth(.28,.72,y)*(1-smooth(.85,1,y))*smooth(.08,.78,-z);
  return [p[0]*(1+.11*y),p[1]+.07*Math.sin(a*7+.5)*mantle,p[2]*(1+.12*y)+.065*z*mantle];});
}
function headZ(x,y){return .585*Math.sqrt(Math.max(.0,1-(x/.705)**2-(y/.595)**2));}
function headBase(low=false){
 return ellipsoid(.705,.595,.585,0,0,-.025,(x,y,z,u,v)=>{
  let c=mix(tawny,honey,smooth(-.65,.8,y));c=mix(c,C('#a99c84'),smooth(-.95,-.35,z)*(.19+.09*Math.sin(x*9+y*8)));c=mix(c,milk,smooth(.15,.8,z)*.45);c=mix(c,honey,smooth(.15,.96,-y)*smooth(.1,.9,-z)*.53);
  return c.multiplyScalar(.90+.10*smooth(-1,1,y)+.035*Math.sin(9*x+13*y-5*z));
 },1,low?14:24,low?8:16,(p,x,y,z)=>{const t=smooth(.12,.87,-y)*(.45+.55*smooth(0,.8,-z));return [p[0]*(1-.20*t),p[1]+.052*Math.sin(Math.atan2(x,z)*7+.6)*t,p[2]*(1-.14*t*smooth(0,.8,-z))];});
}
const heartPoints=[[0,.293],[-.16,.485],[-.36,.485],[-.54,.358],[-.637,.128],[-.55,-.145],[-.305,-.362],[-.10,-.493],[0,-.535],[.10,-.493],[.305,-.362],[.55,-.145],[.637,.128],[.54,.358],[.36,.485],[.16,.485]];
function faceDisc(low=false){
 const curve=new THREE.CatmullRomCurve3(heartPoints.map(([x,y])=>new THREE.Vector3(x,y,0)),true,'centripetal'),N=low?24:48,R=low?3:6,P=[],U=[],K=[],I=[];
 const warm=C('#be9a73'),edge=C('#9c714e'),shadow=C('#b7a08a');
 // Eye depressions are sculpted in the same radial disc, not black rings.
 for(let j=0;j<=R;j++){let r=j/R;
  for(let i=0;i<=N;i++){const pt=curve.getPoint(i/N),x=pt.x*r,y=pt.y*r-.012*(1-r);
   const near=Math.min(Math.hypot((x-.265)/.24,(y-.075)/.25),Math.hypot((x+.265)/.24,(y-.075)/.25));
   const orbital=Math.exp(-near*near*1.7),z=headZ(x,y)-.025+.052*(1-r*r)+.025-.018*orbital;
   P.push(x,y,z);U.push(...uvTile(3,.5,.5));
   let c=mix(ivory,cream,r*.32);c=mix(c,shadow,orbital*.33);c=mix(c,warm,smooth(.79,.95,r)*.49);c=mix(c,edge,smooth(.91,1,r)*.78);
   // Soft feather fluting along the heart rim, not an artificial outline.
   c.multiplyScalar(1-.038*Math.sin(i*1.71+r*2)*smooth(.44,.92,r));
   K.push(c.r,c.g,c.b);
  }
 }
 for(let j=0;j<R;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+1,c=a+N+1,d=c+1;if(j>0)I.push(a,c,b);I.push(b,c,d);}
 return geometry(P,I,U,K);
}
function beakGeo(){
 // A single small down-curved horn bill, root sunk into the facial disc.
 // Beak is smooth/tapered with shaded tip rather than an open mouth.
 return ellipsoid(.053,.079,.059,0,-.164,.625,(x,y,z)=>mix(C('#66574b'),C('#c3ae92'),smooth(-.75,.5,y)*.85),3,12,8,
 (p,x,y,z)=>[p[0]*(.45+.55*smooth(-1,.4,y)),p[1],p[2]+.028*(1-smooth(-1,.9,y))]);
}
function feather(a,b,width,thickness,side,col,slot=2,N=8,M=5,axis=[0,0,1]){
 const A=new THREE.Vector3(...a),D=new THREE.Vector3(...b).sub(A),U=new THREE.Vector3(...axis);U.addScaledVector(D,-U.dot(D)/D.lengthSq()).normalize();const V=new THREE.Vector3().crossVectors(D,U).normalize();
 const P=[],I=[],UV=[],K=[];
 for(let j=0;j<=M;j++){const t=j/M,rr=Math.max(.015,Math.sin(Math.PI*t)**.64)*(1-.18*t),p=A.clone().addScaledVector(D,t);
  for(let i=0;i<=N;i++){const a=i/N*6.283185307,v=p.clone().addScaledVector(U,Math.cos(a)*width*rr).addScaledVector(V,Math.sin(a)*thickness*rr);
    P.push(v.x,v.y,v.z);UV.push(...uvTile(slot,i/N,t));let c=mix(C(col),russet,.20*t+.08*Math.cos(t*27));c=mix(c,honey,.20*Math.max(0,Math.cos(a)));K.push(c.r,c.g,c.b);}
 }
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){let a=j*(N+1)+i,b=a+1,c=a+N+1,d=c+1;I.push(a,b,c,b,d,c);}
 const g=geometry(P,I,UV,K);
 // Determine front orientation via normal at middle circumference.
 const n=g.attributes.normal,p=g.attributes.position;let i=(Math.floor(M/2))*(N+1);const radial=new THREE.Vector3(p.getX(i),p.getY(i),p.getZ(i)).sub(A.clone().addScaledVector(D,Math.floor(M/2)/M));
 if(new THREE.Vector3(n.getX(i),n.getY(i),n.getZ(i)).dot(radial)<0){const a=g.index.array;for(let i=0;i<a.length;i+=3)[a[i+1],a[i+2]]=[a[i+2],a[i+1]];g.computeVertexNormals();}
 return seamNormals(g,N,M,true);
}
function wingGeo(s,low=false){
 const p=[ellipsoid(.142,.345,.242,s*.012,-.210,-.056,(x,y,z)=>mix(tawny,honey,.36+.28*y+.08*z),2,low?8:12,low?5:9)];
 // A distinctive long tapered feather fan, with four distinct primary tips.
 const colors=['#ae7646','#c38a50','#a66e47','#87563d'];
 const feathers=low?2:4;
 for(let i=0;i<feathers;i++){const k=low?i*2:i;p.push(feather([s*.038,-.13-k*.035,.12-k*.092],[s*(.026+.045*k),-.79-k*.029,-.18-k*.085],.132-.009*k,.049,s,colors[k],2,6,low?3:4));}
 if(!low)p.push(feather([s*.105,.015,.075],[s*.114,-.48,-.12],.165,.047,s,'#c89759',2,6,4));
 return merge(p);
}
function tailGeo(low=false){
 const p=[];for(let i=-1;i<=1;i++)p.push(feather([i*.075,.39,-.33],[i*.105,.17,-.68],.112,.035,1,i===0?'#8f5a3d':'#ae7549',2,6,low?3:4,[1,0,0]));return merge(p);
}
function feetGeo(low=false){
 const p=[];for(const s of [-1,1]){
  const x=s*.225;
  p.push(ellipsoid(.098,.070,low?.14:.105,x,.078,.05,'#91745c',3,low?6:10,low?4:5));
  if(low)continue;
  for(let j=-1;j<=1;j++){
   p.push(ellipsoid(.028,.031,.100,x+j*.050,.034,.14-j*j*.013,'#b9a084',3,6,4,(v)=>[v[0]+v[2]*j*.18,v[1],v[2]]));
   p.push(ellipsoid(.020,.018,.042,x+j*.066,.021,.229-j*j*.013,'#554a44',3,6,3));
  }
 }
 return merge(p);
}
function eyesRig(head){
 const eyes=[],lids=[];
 if(!eyeMaterial)eyeMaterial=new THREE.MeshStandardMaterial({color:'#251b19',roughness:.17,metalness:.04,emissive:'#241a17',emissiveIntensity:.19});
 if(!glintMaterial){glintMaterial=new THREE.MeshBasicMaterial({color:'#fff4dd',toneMapped:false});glintMaterial.userData.unlit=true;}
 for(const s of [-1,1]){
  const eye=new THREE.Group();eye.position.set(s*.266,.071,.536);head.add(eye);
  const e=mesh(eye,shared('eye',()=>new THREE.SphereGeometry(.159,14,9)),eyeMaterial,'BarnEye');e.scale.set(1,1.04,.66);
  // Off-centred small catchlight and pin reflection, combined into one mesh.
  const gl=mesh(eye,shared('glints',()=>{const a=new THREE.SphereGeometry(.0195,8,4);a.scale(1,.82,.30);a.translate(-.043,.050,.096);
   const b=new THREE.SphereGeometry(.0085,6,4);b.scale(1,1,.30);b.translate(.043,-.034,.100);return merge([a,b]);}),glintMaterial,'BarnEyeGlints');gl.castShadow=false;
  eyes.push(eye);
  // The lid rotates in a flattened orbital parent, so it closes fully
  // over the oval eye without white slivers in the open position.
  const orbit=new THREE.Group();orbit.position.copy(eye.position);orbit.scale.set(1,1.04,.66);head.add(orbit);
  const lid=new THREE.Group();orbit.add(lid);
  const lg=shared('lid',()=>{const g=new THREE.SphereGeometry(.171,14,7,0,Math.PI*2,0,Math.PI*.5);
   const pp=g.attributes.position,cl=new Float32Array(pp.count*3),uv=new Float32Array(pp.count*2),p=uvTile(3,.5,.5);
   for(let i=0;i<pp.count;i++){mix(milk,cream,smooth(-.06,.18,pp.getY(i))).toArray(cl,i*3);uv.set(p,i*2);}
   g.setAttribute('color',new THREE.BufferAttribute(cl,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));return g;});
  mesh(lid,lg,material(),'BarnLid');lid.rotation.x=-1.60;lids.push(lid);
 }
 return {eyes,lids};
}
function farOwl(){
 const geom=shared('far',()=>{const p=[bodyGeo(true),tailGeo(true),feetGeo(true)];
 const h=merge([headBase(true),faceDisc(true),beakGeo()]);h.translate(0,1.58,0);p.push(h);
 for(const s of [-1,1]){
  const w=wingGeo(s,true);w.rotateZ(s*.14).translate(s*.55,1.04,-.035);p.push(w);
  p.push(ellipsoid(.159,.165,.105,s*.266,1.651,.536,'#291b19',3,8,5));
 }
 return merge(p);});return new THREE.Mesh(geom,material());
}
export function buildBarnOwl(){
 const owl=new THREE.Group(),rig=new THREE.Group();
 const body=mesh(rig,shared('body',()=>bodyGeo()),material(),'BarnBody');
 mesh(rig,shared('tail',()=>tailGeo()),material(),'Tail');mesh(rig,shared('feet',()=>feetGeo()),material(),'Feet');
 const wing=s=>{const g=new THREE.Group();g.name=s<0?'WingL':'WingR';g.position.set(s*.55,1.04,-.035);rig.add(g);mesh(g,shared('wing'+s,()=>wingGeo(s)),material(),'BarnWing');g.rotation.z=s*.14;return g;};
 const wingL=wing(-1),wingR=wing(1),neck=new THREE.Group(),head=new THREE.Group();neck.position.y=1.34;head.position.y=.24;rig.add(neck);neck.add(head);
 mesh(head,shared('head',()=>merge([headBase(),faceDisc(),beakGeo()])),material(),'BarnFaceAndHead');
 const {eyes,lids}=eyesRig(head);
 const lod=new THREE.LOD();lod.name='OwlLOD';lod.autoUpdate=true;
 const far=farOwl();far.name='BarnOwlFar';far.castShadow=true;far.visible=false;far.userData.noCollide=true;
 lod.addLevel(rig,0);lod.addLevel(far,11);owl.add(lod);
 Object.assign(owl.userData,{neck,head,eyes,lids,body,wingL,wingR,rig,lod,sculpted:true,barnOwl:true});
 return owl;
}
