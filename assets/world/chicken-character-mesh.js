// Six individually sculpted domestic chickens at one tiny social camp.
// Anatomical cues: small lateral eyes/short bill, compact keel, folded wing
// coverts, saddle/cushion, raised sickles (rooster), comb/wattles and four
// clawed toes. No breed claim. One dynamic vertex-colored batch for the
// flock; every articulated part is a pre-authored range, not a separate draw.
import { THREE as T } from './kit.js';
import { mergeGeometries } from './vendor/jsm/BufferGeometryUtils.js';
const color=c=>new T.Color(c),warmLeg='#bd8956',tip='#72513a';
const smooth=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);},clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
function mesh(P,I){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P.flat(),3));g.setIndex(I);g.computeVertexNormals();return g;}
function rings(profile,n,axis='z'){
 const P=[],I=[];for(const a of profile)for(let j=0;j<n;j++){const t=j*2*Math.PI/n;if(axis==='z'){const [z,y,rx,ry]=a;P.push([Math.cos(t)*rx,y+Math.sin(t)*ry,z]);}else{const [y,z,rx,rz]=a;P.push([Math.sin(t)*rx,y,z+Math.cos(t)*rz]);}}
 for(let k=0;k<profile.length-1;k++)for(let j=0;j<n;j++){const a=k*n+j,b=k*n+(j+1)%n,c=(k+1)*n+j,d=(k+1)*n+(j+1)%n;if(axis==='z')I.push(a,b,c,b,d,c);else I.push(a,b,c,b,d,c);}
 return mesh(P,I);
}
function blade(a,b,c,d,th=.012){const P=[a,b,c,d,[...a],[...b],[...c],[...d]];for(let i=4;i<8;i++)P[i][0]+=th;return mesh(P,[0,1,2,0,2,3,4,6,5,4,7,6,0,4,5,0,5,1,1,5,6,1,6,2,2,6,7,2,7,3,3,7,4,3,4,0]);}
function tube(points,widths,depths){const P=[],I=[],n=4;for(let j=0;j<points.length;j++){const p=points[j],w=widths[j],d=depths[j];P.push([p[0]-w,p[1],p[2]],[p[0],p[1]+d,p[2]],[p[0]+w,p[1],p[2]],[p[0],p[1]-d,p[2]]);}
 for(let j=0;j<points.length-1;j++)for(let k=0;k<n;k++){const a=j*n+k,b=j*n+(k+1)%n,c=a+n,d=b+n;I.push(a,b,c,b,d,c);}return mesh(P,I);}
function crest(poly,width=.025){const P=poly.map(([y,z])=>[-width/2,y,z]).concat(poly.map(([y,z])=>[width/2,y,z])),I=[],n=poly.length;
 for(let i=1;i<n-1;i++)I.push(0,i,i+1,n,n+i+1,n+i);for(let i=0;i<n;i++){const j=(i+1)%n;I.push(i,n+i,j,j,n+i,n+j);}return mesh(P,I);}
function add(a,g,c,x=0,y=0,z=0,sc=[1,1,1],rot=[0,0,0],paint){
 const q=g.index?g.toNonIndexed():g;if(q!==g)g.dispose();q.scale(...sc);q.rotateX(rot[0]);q.rotateY(rot[1]);q.rotateZ(rot[2]);q.translate(x,y,z);const p=q.attributes.position,n=q.attributes.normal,cs=new Float32Array(p.count*3),base=color(c),v=new T.Color();
 for(let i=0;i<p.count;i++){v.copy(base);paint?.(v,p.getX(i),p.getY(i),p.getZ(i));v.multiplyScalar(.86+.14*Math.max(0,n.getY(i))).toArray(cs,i*3);}q.setAttribute('color',new T.BufferAttribute(cs,3));if(!q.attributes.uv)q.setAttribute('uv',new T.BufferAttribute(new Float32Array(p.count*2),2));a.push(q);
}
const ico=(a,r,c,x,y,z,s)=>add(a,new T.IcosahedronGeometry(r,0),c,x,y,z,s);
function beam(a,A,B,r,c){const u=new T.Vector3(...A),v=new T.Vector3(...B),d=v.clone().sub(u),m=u.clone().lerp(v,.5),g=new T.CylinderGeometry(r*.85,r,d.length(),4,1,true);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));add(a,g,c,...m.toArray());}
function buildBird(a,parts,bird,i,scales){
 const [ang,rad,k,chest,wing,neck,tail,comb,h,tailH]=bird,rooster=i===0,bw=[.94,1.13,.96,1.10,1.04,.88][i],bh=[1.10,.91,1.04,.87,1,.95][i],bl=[.95,1.02,1.10,.93,1,.92][i],scale=k*scales[i],x=Math.cos(ang)*rad,z=Math.sin(ang)*rad,yaw=Math.atan2(-x,-z)+((i%3)-1)*.12;
 const partsStart=parts.length,begin=(kind,pivot)=>({kind,pivot,start:a.length,bird:i}),end=p=>{p.end=a.length;parts.push(p);};
 let p=begin('body',[0,.13,0]);
 const paintBody=(v,xx,yy,zz)=>{const t=clamp((zz+.02)/.26)*.62;v.lerp(color(neck),t);if(i===4&&Math.cos(zz*46+yy*37)*Math.sin(xx*48)>.25)v.lerp(color('#66555d'),.42);if(i===2&&Math.cos(zz*28+yy*39)>.55)v.lerp(color('#afbdba'),.24);};
 add(a,rings([[-.273*bl,.275,.008,.012],[-.218*bl,.270,.099*bw,.10*bh],[-.105*bl,.267,.160*bw,.162*bh],[.035,.262,.151*bw,.177*bh],[.162,.278,.105*bw,.126*bh],[.220,.302,.008,.012]],10),'#ffffff',0,0,0,[1,1,1],[0,0,0],(v,xx,yy,zz)=>{v.copy(color(chest));paintBody(v,xx,yy,zz);});end(p);
 // Compact hen cushions versus copper rooster long, curved saddle sickles.
 p=begin('tail',[0,.32,-.18]);
 for(let j=-1;j<=1;j++){
  const xx=j*.040,tt=rooster?1.10:tailH;
  const points=rooster?[[xx,.33,-.205],[xx+j*.026,.42,-.27],[xx+j*.049,.54,-.31],[xx+j*.057,.53,-.39],[xx+j*.056,.42,-.445]]:[[xx,.32,-.195],[xx+j*.024,.39+.015*tt,-.245],[xx+j*.038,.405+.025*tt,-.310],[xx+j*.04,.36+.018*tt,-.347]];
  add(a,tube(points,rooster?[.026,.044,.041,.032,.007]:[.030,.044,.034,.007],rooster?[.022,.047,.043,.035,.007]:[.022,.045,.037,.006]),j===0?tail:(i===0?'#3e7567':wing));
 }end(p);
 // Swept folded wing: layered feather silhouette and pigment, not spheres.
 for(const sign of [-1,1]){p=begin(sign<0?'wingL':'wingR',[sign*.119*bw,.317,-.025]);
  // A closed, tapered wing shell maintains a readable, broad folded
  // silhouette. Feather bars are painted into that surface instead of
  // tiny overlapping blades which read as wire-like stripes at phone scale.
  add(a,rings([[-.243,.250,.005,.010],[-.183,.268,.027,.042],[-.069,.293,.038,.079],[.032,.312,.034,.063],[.091,.331,.006,.010]],8),'#ffffff',sign*.151*bw,0,0,[1,1,1],[0,0,0],(v,x,y,z)=>{
   v.copy(color(wing));const stripe=Math.sin(29*z+32*y);if(stripe>.46)v.lerp(color(i===4?'#e5d2bc':neck),i===4?.32:.16);if(z<-.13)v.lerp(color(tail),.32);
  });
  // Two rounded leading and trailing coverts maintain tactility; they
  // overlap the full shell and no longer protrude as skeletal quills.
  ico(a,.047,wing,sign*.175*bw,.309,-.015,[.50,.86,1.55]);
  ico(a,.037,i===4?'#ad9485':tail,sign*.155*bw,.265,-.163,[.50,.68,1.60]);
  end(p);
 }
 const headH=rooster?.165*h:.123*h,neckBase=.348,headY=neckBase+headH,headZ=.139+.031*h;
 p=begin('head',[0,.342,.115]);
 // S-shaped hackle transitions the small head into the keel; small lateral
 // eyes and a short bill are characteristic even at phone scale.
 const neckColor=(v,xx,yy,zz)=>{if(i===0&&Math.cos(yy*68+xx*45)>.35)v.lerp(color('#c08243'),.38);};
 add(a,rings([[.319,.116,.061,.064],[.365,.144,.072,.065],[headY-.035,headZ,.052,.051],[headY+.020,headZ,.045,.044]],8,'y'),neck,0,0,0,[1,1,1],[0,0,0],neckColor);
 add(a,rings([[headY-.045,headZ,.002,.003],[headY-.032,headZ,.048,.048],[headY+.020,headZ,.062,.055],[headY+.061,headZ-.007,.039,.035],[headY+.072,headZ-.010,.002,.003]],10,'y'),neck);
 // Wedge-shaped upper bill, inner warm clay glint, eye sockets on both sides.
 const bp=[[ -.029,headY+.003,headZ+.044],[.029,headY+.003,headZ+.044],[.020,headY+.021,headZ+.043],[-.020,headY+.021,headZ+.043],[0,headY-.002,headZ+.116]];
 add(a,mesh(bp,[0,3,4,3,2,4,2,1,4,1,0,4,0,1,2,0,2,3]),'#e5b571');
 for(const side of [-1,1]){ico(a,.024,'#e5c18c',side*.055,headY+.026,headZ+.029,[.52,.95,.90]);ico(a,.014,'#2e2928',side*.065,headY+.027,headZ+.030,[.55,1,1]);ico(a,.004,'#f8e7cf',side*.071,headY+.032,headZ+.033,[.5,1,1]);
  ico(a,rooster?.029:.020,comb,side*.026,headY-.045,headZ+.056,[.62,1.22,.86]);}
 // Real serrated single comb, rose-like low crests on two hens. Distinct,
 // readable male vs female silhouette without disproportionate crown blobs.
 const top=headY+.058,base=headZ-.045;
 const poly=rooster?[[top,base],[top+.021,base-.008],[top+.066,base+.008],[top+.033,base+.024],[top+.078,base+.041],[top+.034,base+.058],[top+.064,base+.081],[top+.018,base+.092],[top,base+.095]]:[[top,base],[top+.020,base+.007],[top+(i%2?.032:.023),base+.028],[top+.013,base+.046],[top+(i%2?.028:.018),base+.067],[top,base+.085]];
 add(a,crest(poly,rooster?.031:.024),comb);end(p);
 p=begin('jaw',[0,headY-.006,headZ+.045]);
 add(a,mesh([[-.026,headY-.006,headZ+.045],[.026,headY-.006,headZ+.045],[0,headY-.008,headZ+.111],[0,headY-.024,headZ+.054]],[0,1,2,0,3,1,1,3,2,2,3,0]),'#c99a61');end(p);
 // Four-toed feet and short tapered shanks. Legs stay independent of torso
 // gestures so a cluck does not lift a perfectly planted bird.
 for(const side of [-1,1]){const x0=side*.064*bw;p=begin(side<0?'footL':'footR',[x0,.01,-.020]);
  beam(a,[x0,.018,-.023],[x0,.126,-.035],.015,warmLeg);beam(a,[x0,.126,-.035],[x0,.19,.001],.019,chest);
  for(const [dx,dz] of [[-.034,.053],[0,.069],[.034,.053],[.012,-.062]]){const q=[x0+dx,.007,-.023+dz];beam(a,[x0,.013,-.023],q,.008,'#d0a06c');beam(a,q,[x0+dx*1.10,.006,-.023+dz*1.13],.005,tip);}
  end(p);
 }
 return {x,z,yaw,scale,phase:i*1.47,bw,headY,headZ,partsStart,partsEnd:parts.length,pivot:[0,.342,.115],anchor:new T.Vector3(0,headY+(rooster?.16:.14),headZ),base:new T.Matrix4(),headMat:new T.Matrix4()};
}
const V=new T.Vector3(),Q=new T.Quaternion(),E=new T.Euler(),U=new T.Vector3(1,1,1),S=new T.Vector3(),M=new T.Matrix4(),A=new T.Matrix4(),B=new T.Matrix4(),tmp=new T.Matrix4();
function around(target,pivot,x=0,y=0,z=0,dx=0,dy=0,dz=0){return target.makeTranslation(pivot[0]+dx,pivot[1]+dy,pivot[2]+dz).multiply(tmp.makeRotationFromEuler(E.set(x,y,z))).multiply(M.makeTranslation(-pivot[0],-pivot[1],-pivot[2]));}
const pulse=(p,d)=>p>=0&&p<d?Math.sin(Math.PI*p/d):0;
export function createCampfireFlock(root,birds,scales){
 const a=[],parts=[],heads=birds.map((b,i)=>buildBird(a,parts,b,i,scales)),offsets=[0];a.forEach(g=>offsets.push(offsets.at(-1)+g.attributes.position.count));
 const geo=mergeGeometries(a);a.forEach(g=>g.dispose());const p=geo.attributes.position,n=geo.attributes.normal,P0=p.array.slice(),N0=n.array.slice(),P=p.array,N=n.array;p.setUsage(T.DynamicDrawUsage);n.setUsage(T.DynamicDrawUsage);
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.88,metalness:0,emissive:0x35271d,emissiveIntensity:.13});
 const flock=new T.Mesh(geo,mat);flock.name='ChickenCampfireArticulatedFlock';flock.castShadow=false;flock.receiveShadow=false;flock.userData.noCollide=true;flock.raycast=()=>{};geo.boundingSphere=new T.Sphere(new T.Vector3(0,.18,0),1.21);root.add(flock);
 const body=new T.Matrix4(),hmat=new T.Matrix4(),limb=new T.Matrix4(),final=new T.Matrix4(),scratch=new T.Matrix4(),normal=new T.Matrix3();
 let maxStep=0;const feet=[...heads].map(()=>[0,0]);
 function pose(t,w,speaker,start,alive,reduced){
  const age=t-start;let peakCluck=0,grounded=0;
  for(let i=0;i<heads.length;i++){
   const h=heads[i],talk=i===speaker&&alive,ph=h.phase,cy=(t+ph)%(3.15+i*.33);
   const cluck=talk?Math.max(0,Math.sin(age*11.7))*(.66+.34*Math.sin(clamp(age/.42)*Math.PI)):0;
   const peck=pulse((cy+1.08)%(3.15+i*.33),.48)*(talk?.22:i%3===1?.94:.44),fidget=pulse((cy+2.1)%(3.15+i*.33),.62),scratchStep=pulse(cy,.42)*(i%3===2?.90:.48),stepSide=(Math.floor((t+ph)/(3.15+i*.33))+i)%2;
   // Distinct cadences: upright copper emphasizes, mottled hen scratches,
   // shy pullet tilts. Neck thrust/hold and tiny wing adjustments replace
   // whole-body bouncing, preserving visibly grounded feet.
   h.base.compose(V.set(h.x,0,h.z),Q.setFromAxisAngle(S.set(0,1,0),h.yaw),S.setScalar(h.scale));
   around(body,[0,.14,0],w*(cluck*.055+peck*.07),w*Math.sin(t*1.7+ph)*.045,w*(Math.sin(t*3.4+ph)*.035+fidget*.045),w*(stepSide?1:-1)*scratchStep*.008,0,0);
   const target=heads[speaker],a=Math.atan2(target.x-h.x,target.z-h.z),own=Math.atan2(-h.x,-h.z),look=talk?Math.sin(age*6.5)*.21:clamp(Math.atan2(Math.sin(a-own),Math.cos(a-own))*.60,-.52,.52);
   const pitch=w*(peck*.76-cluck*.20+Math.sin(t*2.2+ph)*.055),thrust=w*(cluck*.032+peck*.038);
   around(hmat,h.pivot,pitch,w*look,w*Math.sin(t*2.8+ph)*.046,0,-w*peck*.023,thrust);
   h.headMat.copy(h.base).multiply(body).multiply(hmat);peakCluck=Math.max(peakCluck,w*cluck);
   for(let j=h.partsStart;j<h.partsEnd;j++){
    const part=parts[j];limb.identity();const side=part.kind.endsWith('L')?-1:1;
    if(part.kind==='head'||part.kind==='jaw'){final.copy(h.headMat);if(part.kind==='jaw')final.multiply(around(limb,part.pivot,w*cluck*.36,0,0));}
    else if(part.kind==='footL'||part.kind==='footR'){
     const index=side<0?0:1,amp=stepSide===index?w*scratchStep:0;feet[i][index]=amp*.040;
     around(limb,part.pivot,amp*.10,0,0,0,amp*.040,amp*.045);
     final.copy(h.base).multiply(limb);if(amp<1e-9)grounded++;
    }else{
     if(part.kind==='wingL'||part.kind==='wingR'){const flutter=w*(talk?cluck*.36:fidget*.19+scratchStep*.15);around(limb,part.pivot,0,0,side*flutter);}
     else if(part.kind==='tail')around(limb,part.pivot,w*(cluck*.07+fidget*.05),w*Math.sin(t*3+ph)*.065,0);
     final.copy(h.base).multiply(body).multiply(limb);
    }
    const e=final.elements,inv=1/h.scale;
    for(let k=offsets[part.start]*3;k<offsets[part.end]*3;k+=3){
     const x=P0[k],y=P0[k+1],z=P0[k+2],a=N0[k],b=N0[k+1],c=N0[k+2];
     P[k]=e[0]*x+e[4]*y+e[8]*z+e[12];P[k+1]=e[1]*x+e[5]*y+e[9]*z+e[13];P[k+2]=e[2]*x+e[6]*y+e[10]*z+e[14];
     N[k]=(e[0]*a+e[4]*b+e[8]*c)*inv;N[k+1]=(e[1]*a+e[5]*b+e[9]*c)*inv;N[k+2]=(e[2]*a+e[6]*b+e[10]*c)*inv;
    }
   }
  }p.needsUpdate=true;n.needsUpdate=true;
  root.userData.groundedFeet=grounded;root.userData.cluck=peakCluck;
 }
 return{flock,heads,pose,speechAnchor:(i,out)=>out.copy(heads[i].anchor).applyMatrix4(heads[i].headMat),get metrics(){return{triangles:geo.attributes.position.count/3,feet:feet.map(x=>x.slice()),heights:heads.map(h=>h.scale*(h.headY+.16))};}};
}
