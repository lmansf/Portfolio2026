// Wren's original Lantern Scout: a hand-authored barn owl character.
// Every sculpt uses simple indexed surfaces and painted vertex albedo; no
// external model, generated image, or imported protected media. Compatible
// with the existing procedural owl animation and its contact-locking feet.
import * as THREE from './vendor/three.module.min.js';
import {mergeGeometries} from './vendor/jsm/BufferGeometryUtils.js';
const C=x=>new THREE.Color(x), cream=C('#f5e8d0'), ivory=C('#fff4df'), honey=C('#c89558'),
 tawny=C('#9c7958'), russet=C('#8c7461'), umber=C('#654336'), milk=C('#ebd5b7');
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
    const rr=front?.65+r()*.85:.80+r()*1.8,elong=front?1.5:1.0+r()*1.8,ang=(r()-.5)*1.25;
    const a=front?.28+r()*.18:.24+r()*.22;
    wrapDraw(x,y,(X,Y)=>{g.fillStyle='rgba(75,54,45,'+a+')';g.beginPath();g.ellipse(X,Y,rr,rr*elong,ang,0,6.283);g.fill();
     if(!front){g.strokeStyle='rgba(255,241,213,.83)';g.lineWidth=1.7;g.beginPath();g.moveTo(X-rr*.8,Y+rr*1.22);g.quadraticCurveTo(X,Y+rr*2.10,X+rr*.8,Y+rr*1.22);g.stroke();}});
    // Some coverts have tiny broken pale bars, never identical repeated arcs.
    if(!front&&r()<.31)wrapDraw(x+5,y-5,(X,Y)=>{g.strokeStyle='rgba(149,140,128,.26)';g.lineWidth=2.7;g.beginPath();g.moveTo(X-3,Y);g.lineTo(X+2,Y+1.2);g.stroke();});
   }
   if(slot===2){
    // Barred remiges. Each broad band crosses the feather along its span;
    // small irregularities imply layered quills without repeating a cartoon
    // spot pattern. The shared map wraps at the atlas's horizontal seam.
    for(let j=0;j<7;j++){const y=12+j*34+(r()-.5)*9;g.beginPath();g.moveTo(0,y);
     for(let x=0;x<=w;x+=w/12)g.lineTo(x,y+Math.sin(x/w*Math.PI*2+j*.7)*2.5);
     g.lineTo(w,y+4.5);for(let x=w;x>=0;x-=w/12)g.lineTo(x,y+4.5+Math.sin(x/w*Math.PI*2+j*.7)*2.5);g.closePath();
     g.fillStyle=j%2?'rgba(87,72,65,.19)':'rgba(102,87,72,.20)';g.fill();
    }
   }
   for(let i=0;i<20;i++){const x=r()*w,y=r()*w,rad=9+r()*19;wrapDraw(x,y,(X,Y)=>{const grad=g.createRadialGradient(X,Y,0,X,Y,rad);grad.addColorStop(0,'rgba(168,151,127,.16)');grad.addColorStop(1,'rgba(168,151,127,0)');g.fillStyle=grad;g.fillRect(X-rad,Y-rad,rad*2,rad*2);});}
   if(slot===1){const fade=g.createLinearGradient(0,w*.77,0,w);fade.addColorStop(0,'rgba(255,253,248,0)');fade.addColorStop(1,'#fffdf8');g.fillStyle=fade;g.fillRect(0,w*.77,w,w*.23);}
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
 return ellipsoid(.548,.745,.445,0,.845,-.047,(x,y,z,u,v)=>{
  let back=mix(tawny,honey,smooth(-.7,.8,y));back=mix(back,C('#a3967c'),smooth(-.95,-.35,z)*(.16+.10*Math.sin(x*7+y*6)));let c=mix(back,cream,smooth(.05,.68,z));
  // Asymmetric warm saddle and pale shoulder give recognizable rear view.
  c=mix(c,milk,smooth(.55,.98,z)*smooth(-.45,.85,y)*.38);
  const shade=.86+.125*smooth(-1,1,y)+.035*Math.sin(x*13+z*9+y*9);
  return c.multiplyScalar(shade);
 },0,low?12:24,low?8:16,(p,x,y,z)=>{const a=Math.atan2(x,z),mantle=smooth(.28,.72,y)*(1-smooth(.85,1,y))*smooth(.08,.78,-z);
  return [p[0]*(1+.25*smooth(-.20,.65,y)),p[1]+.022*mantle,p[2]*(1+.15*y)+.069*z*mantle];});
}
function headZ(x,y){return .505*Math.sqrt(Math.max(.0,1-(x/.598)**2-(y/.515)**2));}
const heartPoints=[[0,.230],[-.14,.407],[-.31,.414],[-.46,.306],[-.539,.118],[-.465,-.135],[-.24,-.34],[-.07,-.447],[0,-.469],[.07,-.447],[.24,-.34],[.465,-.135],[.539,.118],[.46,.306],[.31,.414],[.14,.407]];
function facialSurfaceZ(x,y,r){const near=Math.min(Math.hypot((x-.215)/.17,(y-.055)/.17),Math.hypot((x+.215)/.17,(y-.055)/.17)),orbital=Math.exp(-near*near*1.7);
 return headZ(x,y)-.030+.081*(1-r*r)+.009*(1-r)-.029*orbital;
}
function faceDisc(low=false){
 const curve=new THREE.CatmullRomCurve3(heartPoints.map(([x,y])=>new THREE.Vector3(x,y,0)),true,'centripetal'),N=low?24:48,R=low?3:6,P=[],U=[],K=[],I=[];
 const warm=C('#be9a73'),edge=C('#92765d'),shadow=C('#a99b87');
 // Eye depressions are sculpted in the same radial disc, not black rings.
 for(let j=0;j<=R;j++){let r=j/R;
  for(let i=0;i<=N;i++){const pt=curve.getPoint(i/N),x=pt.x*r,y=pt.y*r-.012*(1-r);
   const near=Math.min(Math.hypot((x-.215)/.17,(y-.055)/.17),Math.hypot((x+.215)/.17,(y-.055)/.17));
   const orbital=Math.exp(-near*near*1.7),z=facialSurfaceZ(x,y,r);
   P.push(x,y,z);U.push(...uvTile(3,.5,.5));
   let c=mix(ivory,cream,r*.32);c=mix(c,shadow,orbital*.42);c=mix(c,warm,smooth(.79,.95,r)*.49);c=mix(c,edge,smooth(.86,1,r)*.64);
   // Soft feather fluting along the heart rim, not an artificial outline.
   c.multiplyScalar(1-.062*Math.sin(i*1.71+r*2)*smooth(.35,.92,r));
   K.push(c.r,c.g,c.b);
  }
 }
 for(let j=0;j<R;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+1,c=a+N+1,d=c+1;if(j>0)I.push(a,c,b);I.push(b,c,d);}
 return geometry(P,I,U,K);
}
// Continuous head sculpt. The face's outer heart ring is the exact first
// ring of the rear hemisphere, rather than two ever-intersecting surfaces.
// Front/back normals are shared at the boundary; the seam is painted plumage.
function headShell(low=false){
 const curve=new THREE.CatmullRomCurve3(heartPoints.map(([x,y])=>new THREE.Vector3(x,y,0)),true,'centripetal'),N=low?24:48,M=low?4:8,P=[],U=[],K=[],I=[];
 for(let j=0;j<=M;j++){const t=j/M,blend=smooth(0,.42,t),sc=Math.cos(t*Math.PI*.5)*(1+.10*Math.sin(t*Math.PI));
  for(let i=0;i<=N;i++){const pt=curve.getPoint(i/N),a=Math.atan2(pt.y,pt.x),ex=.598*Math.cos(a),ey=.515*Math.sin(a),x=(pt.x*(1-blend)+ex*blend)*sc,y=(pt.y*(1-blend)+ey*blend)*sc;
   const front=facialSurfaceZ(pt.x,pt.y,1),z=front*(1-t)-.510*t-.115*Math.sin(Math.PI*t);
   P.push(x,y,z);U.push(...uvTile(1,i/N,1-t));
   let c=mix(tawny,honey,smooth(-.3,.55,y));c=mix(c,C('#a29986'),smooth(.10,.92,t)*(.14+.10*Math.sin(i*.76+j*.8)));
   c=mix(c,C('#ab8b68'),(1-smooth(0,.23,t))*.55);c.multiplyScalar(.92+.075*smooth(-.35,.55,y));
   K.push(c.r,c.g,c.b);
  }
 }
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+1,c=a+N+1,d=c+1;I.push(a,c,b);if(j<M-1)I.push(b,c,d);}
 return seamNormals(geometry(P,I,U,K),N,M,false);
}
function sculptedHead(low=false){
 const face=faceDisc(low),shell=headShell(low),N=low?24:48,R=low?3:6,fn=face.attributes.normal,sn=shell.attributes.normal;
 for(let i=0;i<=N;i++){const a=R*(N+1)+i,v=new THREE.Vector3(fn.getX(a)+sn.getX(i),fn.getY(a)+sn.getY(i),fn.getZ(a)+sn.getZ(i)).normalize();fn.setXYZ(a,v.x,v.y,v.z);sn.setXYZ(i,v.x,v.y,v.z);}
 fn.needsUpdate=true;sn.needsUpdate=true;return merge([face,shell,beakGeo()]);
}
function beakGeo(){
 // A single small down-curved horn bill, root sunk into the facial disc.
 // Beak is smooth/tapered with shaded tip rather than an open mouth.
 return ellipsoid(.042,.073,.045,0,-.137,.519,(x,y,z)=>mix(C('#79695a'),C('#e0ceaa'),smooth(-.75,.5,y)*.85),3,12,8,
 (p,x,y,z)=>[p[0]*(.12+.88*smooth(-.9,.4,y)),p[1],p[2]+.022*Math.exp(-(((y+.15)/.43)**2))-.013*smooth(.45,1,-y)]);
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
 const p=[ellipsoid(.117,.450,.295,s*.025,-.355,-.069,(x,y,z)=>mix(C('#88745f'),honey,.40+.21*y+.11*z),0,low?8:12,low?5:9)];
 // A distinctive long tapered feather fan, with four distinct primary tips.
 const colors=['#ad905f','#977a58','#9b8568','#786657'];
 const feathers=low?2:4;
 for(let i=0;i<feathers;i++){const k=low?i*2:i;p.push(feather([s*.040,-.22-k*.038,.16-k*.107],[s*(.038+.017*k),-.86-k*.039,-.21-k*.085],.16-.012*k,.035,s,colors[k],2,6,low?3:4));}
 return merge(p);
}
function tailGeo(low=false){
 const p=[];for(let i=-1;i<=1;i++)p.push(feather([i*.075,.39,-.33],[i*.105,.17,-.68],.112,.035,1,i===0?'#88715a':'#a48b64',2,6,low?3:4,[1,0,0]));return merge(p);
}
function feetGeo(low=false){
 const p=[];for(const s of [-1,1]){
  const x=s*.225;
  p.push(ellipsoid(.087,.070,low?.14:.105,x,.078,.05,'#91745c',3,low?6:10,low?4:5));
  if(low)continue;
  for(let j=-1;j<=1;j++){
   p.push(ellipsoid(.024,.031,.101,x+j*.050,.034,.14-j*j*.013,'#b9a084',3,6,4,(v)=>[v[0]+v[2]*j*.18,v[1],v[2]]));
   p.push(ellipsoid(.017,.018,.043,x+j*.066,.021,.229-j*j*.013,'#554941',3,6,3,(p,x,y,z)=>[p[0]*(1-.48*smooth(0,1,z)),p[1]-.007*smooth(.3,1,z),p[2]]));
  }
 }
 return merge(p);
}
function eyesRig(head){
 const eyes=[],lids=[];
 if(!eyeMaterial)eyeMaterial=new THREE.MeshStandardMaterial({color:'#241d1a',roughness:.29,metalness:.02,emissive:'#201710',emissiveIntensity:.13});
 if(!glintMaterial){glintMaterial=new THREE.MeshBasicMaterial({color:'#fff4dd',toneMapped:false});glintMaterial.userData.unlit=true;}
 for(const s of [-1,1]){
  const eye=new THREE.Group();eye.position.set(s*.215,.055,.470);eye.rotation.y=s*.27;head.add(eye);
  const e=mesh(eye,shared('eye',()=>new THREE.SphereGeometry(.126,14,9)),eyeMaterial,'BarnEye');e.scale.set(1,.86,.27);
  // Off-centred small catchlight and pin reflection, combined into one mesh.
  const gl=mesh(eye,shared('glints',()=>{const a=new THREE.SphereGeometry(.013,8,4);a.scale(1,.84,.23);a.translate(-.030,.035,.029);
   const b=new THREE.SphereGeometry(.0055,6,4);b.scale(1,1,.25);b.translate(.028,-.025,.030);return merge([a,b]);}),glintMaterial,'BarnEyeGlints');gl.castShadow=false;
  eyes.push(eye);
  // The lid rotates in a flattened orbital parent, so it closes fully
  // over the oval eye without white slivers in the open position.
  const orbit=new THREE.Group();orbit.position.copy(eye.position);orbit.rotation.y=eye.rotation.y;orbit.scale.set(1,.86,.27);head.add(orbit);
  const lid=new THREE.Group();lid.userData.glints=gl;orbit.add(lid);
  const lg=shared('lid',()=>{const g=new THREE.SphereGeometry(.136,14,7,0,Math.PI*2,0,Math.PI*.5);
   const pp=g.attributes.position,cl=new Float32Array(pp.count*3),uv=new Float32Array(pp.count*2),p=uvTile(3,.5,.5);
   for(let i=0;i<pp.count;i++){mix(milk,cream,smooth(-.06,.18,pp.getY(i))).toArray(cl,i*3);uv.set(p,i*2);}
   g.setAttribute('color',new THREE.BufferAttribute(cl,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));return g;});
  mesh(lid,lg,material(),'BarnLid');lid.rotation.x=-1.60;lids.push(lid);
 }
 return {eyes,lids};
}
function farOwl(){
 const geom=shared('far',()=>{const p=[bodyGeo(true),tailGeo(true),feetGeo(true)];
 const h=sculptedHead(true);h.translate(0,1.555,.105);p.push(h);
 for(const s of [-1,1]){
  const w=wingGeo(s,true);w.rotateZ(s*.14).translate(s*.475,1.13,-.068);p.push(w);
  p.push(ellipsoid(.126,.108,.034,s*.215,1.610,.575,'#291b19',3,8,5));
 }
 return merge(p);});return new THREE.Mesh(geom,material());
}
export function buildBarnOwl(){
 const owl=new THREE.Group(),rig=new THREE.Group();
 const body=mesh(rig,shared('body',()=>bodyGeo()),material(),'BarnBody');
 mesh(rig,shared('tail',()=>tailGeo()),material(),'Tail');mesh(rig,shared('feet',()=>feetGeo()),material(),'Feet');
 const wing=s=>{const g=new THREE.Group();g.name=s<0?'WingL':'WingR';g.position.set(s*.475,1.13,-.068);rig.add(g);mesh(g,shared('wing'+s,()=>wingGeo(s)),material(),'BarnWing');g.rotation.z=s*.14;return g;};
 const wingL=wing(-1),wingR=wing(1),neck=new THREE.Group(),head=new THREE.Group();neck.position.y=1.34;head.position.set(0,.215,.105);rig.add(neck);neck.add(head);
 mesh(head,shared('head',()=>sculptedHead()),material(),'BarnFaceAndHead');
 const {eyes,lids}=eyesRig(head);
 const lod=new THREE.LOD();lod.name='OwlLOD';lod.autoUpdate=true;
 const far=farOwl();far.name='BarnOwlFar';far.castShadow=true;far.visible=false;far.userData.noCollide=true;
 lod.addLevel(rig,0);lod.addLevel(far,11);owl.add(lod);
 Object.assign(owl.userData,{neck,head,eyes,lids,body,wingL,wingR,rig,lod,sculpted:true,barnOwl:true});
 return owl;
}
