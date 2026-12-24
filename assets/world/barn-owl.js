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
  if(slot===3){
   for(let i=0;i<320;i++){const a=r()*Math.PI*2,d=.10+r()*.60,x=w*(.5+Math.cos(a)*d),y=w*(.5+Math.sin(a)*d);g.strokeStyle='rgba(134,112,91,'+(.025+r()*.060)+')';g.lineWidth=.6+r()*.6;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*(3+r()*8),y+Math.sin(a)*(3+r()*8));g.stroke();}
  }else{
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
     g.fillStyle=j%2?'rgba(87,72,65,.07)':'rgba(102,87,72,.09)';g.fill();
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
 const rows=[[.17,.05,.08,-.12],[.21,.23,.19,-.13],[.34,.32,.30,-.12],[.56,.425,.365,-.075],[.76,.46,.40,-.034],[.96,.455,.425,.002],[1.15,.432,.345,-.035],[1.31,.402,.295,-.045],[1.43,.35,.257,-.045],[1.53,.25,.19,-.035],[1.62,.02,.025,.018]];
 const P=[],I=[],U=[],K=[],N=low?12:32,M=rows.length-1;
 for(let j=0;j<=M;j++){const [y,rx,rz,cz]=rows[j];for(let i=0;i<=N;i++){const t=i/N,a=(t-.5)*Math.PI*2,x=Math.sin(a),z=Math.cos(a);
 P.push(x*rx,y,cz+z*rz);U.push(...uvTile(0,t,j/M));let b=mix(C('#8e795f'),honey,.45+.25*Math.sin(j*.39));b=mix(b,C('#a79a87'),smooth(.18,.87,-z)*.47);
 let c=mix(b,C('#f3e7d0'),smooth(-.08,.64,z)*(1-.78*smooth(.72,.94,j/M)));c.multiplyScalar(.82+.17*smooth(0,.85,j/M)+.027*Math.sin(a*5+j*.31));K.push(c.r,c.g,c.b);}}
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){let a=j*(N+1)+i,b=a+1,c=a+N+1,d=c+1;I.push(a,b,c,b,d,c);}
 return seamNormals(geometry(P,I,U,K),N,M,true);
}
const heartPoints=[[0,.342],[-.11,.418],[-.25,.429],[-.383,.339],[-.451,.17],[-.43,-.035],[-.329,-.233],[-.17,-.39],[0,-.469],[.17,-.39],[.329,-.233],[.43,-.035],[.451,.17],[.383,.339],[.25,.429],[.11,.418]];
function facialSurfaceZ(x,y,r){const near=Math.min(Math.hypot((x-.177)/.12,(y-.092)/.13),Math.hypot((x+.177)/.12,(y-.092)/.13));return .394-.060*(1-r*r)-.014*Math.exp(-near*near*1.9)+.023*Math.exp(-((x/.10)**2))*Math.exp(-(((y+.08)/.29)**2))-.09*smooth(.2,.48,Math.abs(x))-.025*smooth(.23,.48,-y);}
function faceDisc(low=false){
 const curve=new THREE.CatmullRomCurve3(heartPoints.map(([x,y])=>new THREE.Vector3(x,y,0)),true,'centripetal'),N=low?24:48,R=low?3:6,P=[],U=[],K=[],I=[];
 const warm=C('#be9a73'),edge=C('#92765d'),shadow=C('#92816e');
 // Eye depressions are sculpted in the same radial disc, not black rings.
 for(let j=0;j<=R;j++){let r=j/R;
  for(let i=0;i<=N;i++){const pt=curve.getPoint(i/N),x=pt.x*r,y=pt.y*r-.012*(1-r);
   const near=Math.min(Math.hypot((x-.177)/.13,(y-.092)/.17),Math.hypot((x+.177)/.13,(y-.092)/.17));
   const orbital=Math.exp(-near*near*1.7),z=facialSurfaceZ(x,y,r);
   P.push(x,y,z);U.push(...uvTile(3,.5+x*.98,.5+y*.95));
   let c=mix(ivory,cream,r*.32);c=mix(c,shadow,orbital*.74);c=mix(c,warm,smooth(.76,.94,r)*.64);c=mix(c,edge,smooth(.87,1,r)*.98);
   // Soft feather fluting along the heart rim, not an artificial outline.
   c.multiplyScalar(1-.118*(.55+.45*Math.sin(i*1.71+r*4))*smooth(.32,.92,r)-.024*Math.cos(i*.9-r*19));
   K.push(c.r,c.g,c.b);
  }
 }
 for(let j=0;j<R;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+1,c=a+N+1,d=c+1;if(j>0)I.push(a,c,b);I.push(b,c,d);}
 const g=geometry(P,I,U,K);const nn=g.attributes.normal;for(let i=0;i<=N;i++)nn.setXYZ(i,0,0,1);const v=new THREE.Vector3();for(let j=1;j<=R;j++){const a=j*(N+1),b=a+N;v.set(nn.getX(a)+nn.getX(b),nn.getY(a)+nn.getY(b),nn.getZ(a)+nn.getZ(b)).normalize();nn.setXYZ(a,v.x,v.y,v.z);nn.setXYZ(b,v.x,v.y,v.z);}return g;
}
// Continuous head sculpt. The face's outer heart ring is the exact first
// ring of the rear hemisphere, rather than two ever-intersecting surfaces.
// Front/back normals are shared at the boundary; the seam is painted plumage.
function headShell(low=false){
 const curve=new THREE.CatmullRomCurve3(heartPoints.map(([x,y])=>new THREE.Vector3(x,y,0)),true,'centripetal'),N=low?24:48,M=low?4:8,P=[],U=[],K=[],I=[];
 for(let j=0;j<=M;j++){const t=j/M,blend=smooth(0,.26,t),sc=Math.sqrt(Math.max(0,1-t*t))*(1+.055*Math.sin(t*Math.PI));
  for(let i=0;i<=N;i++){const pt=curve.getPoint(i/N),a=Math.atan2(pt.y,pt.x),ex=.475*Math.cos(a),ey=(Math.sin(a)<0?.46:.50)*Math.sin(a),x=(pt.x*(1-blend)+ex*blend)*sc,y=(pt.y*(1-blend)+ey*blend)*sc;
   const front=facialSurfaceZ(pt.x,pt.y,1),z=front*(1-t)-.395*t-.045*Math.sin(Math.PI*t);
   P.push(x,y,z);U.push(...uvTile(1,i/N,1-t));
   let c=mix(tawny,honey,smooth(-.3,.55,y));c=mix(c,C('#a29986'),smooth(.10,.92,t)*(.37+.15*Math.sin(i*.76+j*.8)));
   c=mix(c,C('#ab8b68'),(1-smooth(0,.23,t))*.55);c.multiplyScalar(.92+.075*smooth(-.35,.55,y));
   K.push(c.r,c.g,c.b);
  }
 }
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+1,c=a+N+1,d=c+1;I.push(a,c,b);if(j<M-1)I.push(b,c,d);}
 return seamNormals(geometry(P,I,U,K),N,M,true);
}
function sculptedHead(low=false){
 const face=faceDisc(low),shell=headShell(low),N=low?24:48,R=low?3:6,fn=face.attributes.normal,sn=shell.attributes.normal;
 for(let i=0;i<=N;i++){const a=R*(N+1)+i,v=new THREE.Vector3(fn.getX(a)+sn.getX(i),fn.getY(a)+sn.getY(i),fn.getZ(a)+sn.getZ(i)).normalize();fn.setXYZ(a,v.x,v.y,v.z);sn.setXYZ(i,v.x,v.y,v.z);}
 fn.needsUpdate=true;sn.needsUpdate=true;return merge([face,shell,beakGeo()]);
}
function beakGeo(){
 // A single small down-curved horn bill, root sunk into the facial disc.
 // Beak is smooth/tapered with shaded tip rather than an open mouth.
 return ellipsoid(.035,.069,.054,0,-.128,.367,(x,y,z)=>mix(C('#79695a'),C('#e0ceaa'),smooth(-.75,.5,y)*.85),3,12,8,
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
 const P=[],I=[],U=[],K=[],N=low?12:24,R=low?3:6;
 const outline=[[.10,.24],[.24,.13],[.27,-.08],[.21,-.32],[.075,-.55],[-.075,-.77],[-.18,-.92],[-.24,-.88],[-.31,-.94],[-.37,-.85],[-.43,-.83],[-.49,-.62],[-.51,-.40],[-.46,-.19],[-.29,.005],[-.14,.145]];
 const curve=new THREE.CatmullRomCurve3(outline.map(([z,y])=>new THREE.Vector3(z,y,0)),true,'centripetal');
 for(const face of [1,-1])for(let j=0;j<=R;j++){const r=j/R;for(let i=0;i<=N;i++){const pt=curve.getPoint(i/N),y=-.35+(pt.y+.35)*r,z=-.10+(pt.x+.10)*r,x=s*(.016+face*.125*Math.sqrt(Math.max(0,1-r*r))-.05*smooth(.25,.88,-y));
 P.push(x,y,z);U.push(...uvTile(0,i/N,1-smooth(-.94,.25,y)));let c=mix(C('#ad916a'),C('#796f61'),smooth(.22,.9,-y)*(.55+.12*Math.sin(i*.82)));c=mix(c,C('#a29a8d'),smooth(.14,.42,-z)*.3);if(face<0)c=mix(c,cream,.10);c.multiplyScalar(.9+.095*smooth(.1,.8,1-r));K.push(c.r,c.g,c.b);}}
 let n=(R+1)*(N+1);
 for(let f=0;f<2;f++)for(let j=0;j<R;j++)for(let i=0;i<N;i++){let a=f*n+j*(N+1)+i,b=a+1,c=a+N+1,d=c+1;if(s*(f===0?1:-1)>0){if(j)I.push(a,c,b);I.push(b,c,d);}else{if(j)I.push(a,b,c);I.push(b,d,c);}}
 const g=geometry(P,I,U,K);if(g.attributes.normal.getX((N+1)*2)*s<0){const ix=g.index.array;for(let i=0;i<ix.length;i+=3)[ix[i+1],ix[i+2]]=[ix[i+2],ix[i+1]];g.computeVertexNormals();}if(low)return g;
 const p=[g];for(let i=0;i<4;i++)p.push(feather([s*.097,-.23-i*.063,.10-i*.092],[s*.045,-.72-i*.045,-.16-i*.057],.113,.012,s,['#b8a27c','#a89a80','#978a74','#8c8073'][i],2,8,5,[0,0,1]));return merge(p);
}
function tailGeo(low=false){const p=[];for(let i=-2;i<=2;i++)p.push(feather([i*.048,.48,-.30],[i*.064,.18,-.64],.081,.022,1,i===0?'#88715a':'#a48b74',2,6,low?3:4,[1,0,0]));return merge(p);}
function feetGeo(low=false){const p=[];for(const s of [-1,1]){const x=s*.225,c='#9c846a';p.push(ellipsoid(.045,.059,.048,x,.079,.052,c,3,8,5));for(let j=-1;j<=1;j++){const a=[x+j*.016,.052,.055],b=[x+j*.073,.027,.172-j*j*.016],e=[x+j*.085,.017,.204-j*j*.019];p.push(feather(a,b,.017,.018,1,c,3,6,4,[1,0,0]));p.push(feather([b[0],b[1],b[2]-.018],e,.012,.012,1,'#51463e',3,6,3,[1,0,0]));}p.push(feather([x,.052,.055],[x+s*.028,.022,-.054],.014,.014,1,c,3,6,4,[1,0,0]));}return merge(p);}
function eyesRig(head){
 const eyes=[],lids=[];
 if(!eyeMaterial)eyeMaterial=new THREE.MeshStandardMaterial({color:'#241d1a',roughness:.29,metalness:.02,emissive:'#201710',emissiveIntensity:.13});
 if(!glintMaterial){glintMaterial=new THREE.MeshBasicMaterial({color:'#fff4dd',toneMapped:false});glintMaterial.userData.unlit=true;}
 for(const s of [-1,1]){
  const eye=new THREE.Group();eye.position.set(s*.177,.092,.326);eye.rotation.y=s*.08;head.add(eye);
  const e=mesh(eye,shared('eye',()=>new THREE.SphereGeometry(.089,14,9)),eyeMaterial,'BarnEye');e.scale.set(1,.84,.22);
  // Off-centred small catchlight and pin reflection, combined into one mesh.
  const gl=mesh(eye,shared('glints',()=>{const a=new THREE.SphereGeometry(.007,8,4);a.scale(1,.84,.23);a.translate(-.017,.018,.022);
   const b=new THREE.SphereGeometry(.0035,6,4);b.scale(1,1,.25);b.translate(.016,-.014,.022);return merge([a,b]);}),glintMaterial,'BarnEyeGlints');gl.castShadow=false;
  eyes.push(eye);
  // The lid rotates in a flattened orbital parent, so it closes fully
  // over the oval eye without white slivers in the open position.
  const orbit=new THREE.Group();orbit.position.copy(eye.position);orbit.rotation.y=eye.rotation.y;orbit.scale.set(1,.84,.22);head.add(orbit);
  const lid=new THREE.Group();lid.userData.glints=gl;orbit.add(lid);
  const lg=shared('lid',()=>{const g=new THREE.SphereGeometry(.096,14,7,0,Math.PI*2,0,Math.PI*.5);
   const pp=g.attributes.position,cl=new Float32Array(pp.count*3),uv=new Float32Array(pp.count*2),p=uvTile(3,.5,.5);
   for(let i=0;i<pp.count;i++){mix(milk,cream,smooth(-.06,.18,pp.getY(i))).toArray(cl,i*3);uv.set(p,i*2);}
   g.setAttribute('color',new THREE.BufferAttribute(cl,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));return g;});
  mesh(lid,lg,material(),'BarnLid');lid.rotation.x=-1.60;lids.push(lid);
 }
 return {eyes,lids};
}
function farOwl(){
 const geom=shared('far',()=>{const p=[bodyGeo(true),tailGeo(true),feetGeo(true)];
 const h=sculptedHead(true);h.translate(0,1.510,.115);p.push(h);
 for(const s of [-1,1]){
  const w=wingGeo(s,true);w.rotateZ(s*.14).translate(s*.365,1.18,-.045);p.push(w);
  p.push(ellipsoid(.089,.074,.018,s*.177,1.602,.441,'#291b19',3,8,5));
 }
 return merge(p);});return new THREE.Mesh(geom,material());
}
export function buildBarnOwl(){
 const owl=new THREE.Group(),rig=new THREE.Group();
 const body=mesh(rig,shared('body',()=>bodyGeo()),material(),'BarnBody');
 mesh(rig,shared('tail',()=>tailGeo()),material(),'Tail');mesh(rig,shared('feet',()=>feetGeo()),material(),'Feet');
 const wing=s=>{const g=new THREE.Group();g.name=s<0?'WingL':'WingR';g.position.set(s*.365,1.18,-.045);rig.add(g);mesh(g,shared('wing'+s,()=>wingGeo(s)),material(),'BarnWing');g.rotation.z=s*.14;return g;};
 const wingL=wing(-1),wingR=wing(1),neck=new THREE.Group(),head=new THREE.Group();neck.position.y=1.37;head.position.set(0,.140,.115);rig.add(neck);neck.add(head);
 mesh(head,shared('head',()=>sculptedHead()),material(),'BarnFaceAndHead');
 const {eyes,lids}=eyesRig(head);
 const lod=new THREE.LOD();lod.name='OwlLOD';lod.autoUpdate=true;
 const far=farOwl();far.name='BarnOwlFar';far.castShadow=true;far.visible=false;far.userData.noCollide=true;
 lod.addLevel(rig,0);lod.addLevel(far,11);owl.add(lod);
 Object.assign(owl.userData,{neck,head,eyes,lids,body,wingL,wingR,rig,lod,sculpted:true,barnOwl:true});
 return owl;
}
