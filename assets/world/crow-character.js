// Original little field-guide crow. Anatomy references: American Crow photos
// by Annie Lavoie and Melissa Hafting, Cornell Lab/Macaulay Library, and Cornell
// crow/raven identification guide (moderate bill, dark lateral eye, broad
// rounded fingered wing and squared tail). Stylized, not species ID artwork.
import * as T from './vendor/three.module.min.js';
import { mergeGeometries } from './vendor/jsm/BufferGeometryUtils.js';
const C={black:'#20252d',blue:'#293443',shade:'#181e27',wing:'#28333f',sheen:'#344354',charcoal:'#272a30',bill:'#1c252e',billEdge:'#3a4651',foot:'#37383a',claw:'#25272d',iris:'#50433b',pupil:'#111820',lid:'#39414a'};
const color=c=>new T.Color(C[c]||c),clamp=x=>Math.max(0,Math.min(1,x));
const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.52,metalness:0});
function meshGeom(P,I){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g;}
function piece(list,g,c,x=0,y=0,z=0,s=[1,1,1],r=[0,0,0],paint=null){g.scale(...s);g.rotateX(r[0]);g.rotateY(r[1]);g.rotateZ(r[2]);g.translate(x,y,z);const q=g.index?g.toNonIndexed():g;if(q!==g)g.dispose();const p=q.attributes.position,n=q.attributes.normal,colors=new Float32Array(p.count*3),v=new T.Color(),base=color(c);for(let i=0;i<p.count;i++){v.copy(base);if(paint)paint(v,p.getX(i),p.getY(i),p.getZ(i),i);v.multiplyScalar(.90+.10*Math.max(0,n.getY(i))).toArray(colors,i*3);}q.setAttribute('color',new T.BufferAttribute(colors,3));for(const k of Object.keys(q.attributes))if(!/^(position|normal|color)$/.test(k))q.deleteAttribute(k);list.push(q);}
function tube(a,p,q,r,rr,c){const A=new T.Vector3(...p),B=new T.Vector3(...q),d=B.clone().sub(A),g=new T.CylinderGeometry(rr,r,d.length(),6,1);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize()));g.translate(...A.add(B).multiplyScalar(.5).toArray());piece(a,g,c);}
function ell(a,c,x,y,z,s,n=0){piece(a,new T.IcosahedronGeometry(1,n),c,x,y,z,s);}
function body(){const a=[],legRanges=[],P=[],I=[],N=16,profile=[[-.145,.106,.013,.018],[-.116,.116,.044,.041],[-.075,.127,.062,.060],[-.028,.144,.069,.077],[.019,.167,.064,.086],[.066,.197,.052,.076],[.100,.221,.041,.052],[.132,.228,.040,.041],[.158,.224,.032,.032],[.177,.217,.005,.008]];
 // One continuous rump, breast, neck and head surface, not perched spheres.
 for(const [z,y,rx,ry] of profile)for(let k=0;k<N;k++){const t=2*Math.PI*k/N;P.push(Math.sin(t)*rx,y+Math.cos(t)*ry,z)}
 for(let i=0;i<profile.length-1;i++)for(let k=0;k<N;k++){const p=i*N+k,q=i*N+(k+1)%N,r=p+N,s=q+N;I.push(p,r,q,q,r,s);}
 for(let k=1;k<N-1;k++){I.push(0,k,k+1);const b=(profile.length-1)*N;I.push(b,b+k+1,b+k);}
 piece(a,meshGeom(P,I),'black',0,0,0,[1,1,1],[0,0,0],(v,x,y,z)=>{v.lerp(color('blue'),.6*clamp((y-.13)/.13));if(z>.08)v.lerp(color('black'),.35);if(y<.12)v.lerp(color('shade'),.25);});
 // Tapered, squared fan: short primaries overlap, not a raven diamond tail.
 for(let i=-3;i<=3;i++){const x=i*.013,z=-.259+Math.abs(i)*.004,y=.091+Math.abs(i)*.002;const q=[[-.011,.122,-.121],[.011,.122,-.121],[x+.010,y,z+.008],[x-.010,y,z+.006],[x,y+.004,z-.001],[-.010,.113,-.121],[.010,.113,-.121],[x+.009,y-.004,z+.007],[x-.009,y-.004,z+.006]];piece(a,meshGeom(q.flat(),[0,1,2,0,2,3,3,2,4,5,7,6,5,8,7,0,5,6,0,6,1,1,6,7,1,7,2,0,3,8,0,8,5,2,7,8,2,8,3]),i%2?'wing':'blue');}
 // Strong but moderate straight bill with separate mandible seam/point.
 const beak=[[-.024,.224,.158],[.024,.224,.158],[-.020,.240,.158],[.020,.240,.158],[-.017,.230,.189],[.017,.230,.189],[-.012,.224,.213],[.012,.224,.213],[0,.215,.235],[0,.211,.232],[-.020,.214,.158],[.020,.214,.158]];
 piece(a,meshGeom(beak.flat(),[0,2,4,0,4,6,2,3,5,2,5,4,3,1,5,1,7,5,4,5,7,4,7,6,6,7,8,0,6,10,6,8,9,6,9,10,1,11,7,7,11,9,7,9,8,10,9,11,0,10,11,0,11,1]),'bill',0,0,0,[1,1,1],[0,0,0],(v,x,y,z)=>v.lerp(color('billEdge'),.32*clamp((y-.213)/.025)));
 for(const s of [-1,1]){
  // Restrained dark iris on the lateral face; one very small painted catchlight.
  const x=s*.036,y=.234,z=.142,yaw=s*1.02;piece(a,new T.IcosahedronGeometry(1,0),'lid',x,y,z,[.0105,.0100,.004],[0,yaw,0]);piece(a,new T.IcosahedronGeometry(1,1),'iris',x+s*.003,y,z+.002,[.0085,.0083,.0035],[0,yaw,0]);piece(a,new T.IcosahedronGeometry(1,0),'pupil',x+s*.005,y,z+.003,[.0066,.0063,.0038],[0,yaw,0]);ell(a,'#9d9c90',x+s*.007,y+.0023,z+.004,[.0017,.0017,.0017]);
  // Real standing tarsus and three forward toes / rear toe rooted at y=0.
  const start=a.reduce((n,q)=>n+q.attributes.position.count,0),xx=s*.031;tube(a,[xx,.105,-.024],[xx,.066,-.020],.014,.009,'shade');tube(a,[xx,.066,-.020],[xx,.016,.007],.006,.005,'foot');ell(a,'foot',xx,.016,.009,[.009,.008,.010]);
  for(const [dx,z] of [[-.014,.040],[0,.050],[.014,.039]]){tube(a,[xx,.012,.007],[xx+dx,.007,z-.006],.004,.0036,'foot');tube(a,[xx+dx,.007,z-.006],[xx+dx,.003,z],.0035,.0016,'claw');}
  tube(a,[xx,.012,.007],[xx+s*.008,.007,-.019],.004,.0031,'foot');tube(a,[xx+s*.008,.007,-.019],[xx+s*.011,.003,-.027],.003,.0016,'claw');legRanges.push([start,a.reduce((n,q)=>n+q.attributes.position.count,0)]);
 }
 const rest=mergeGeometries(a);a.forEach(x=>x.dispose());rest.computeBoundingBox();rest.computeBoundingSphere();const flight=rest.clone(),p=flight.attributes.position;for(const [start,end] of legRanges)for(let i=start;i<end;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=clamp((.105-y)/.095);p.setXYZ(i,x*(1-.20*u),y+.067*u,z-.075*u);}flight.computeVertexNormals();flight.computeBoundingSphere();return{rest,flight,legRanges};
}
// A wing has real broad rounded primaries in flight and the same surface
// folds back against the flank at rest. Vertex topology is stable; three
// total meshes. Only the summoned bird allocates dynamic wing buffers.
const OUT=[[0,.045],[.10,.068],[.20,.064],[.285,.040],[.354,.005],[.405,-.040],[.364,-.069],[.390,-.101],[.337,-.111],[.352,-.151],[.294,-.149],[.301,-.181],[.247,-.171],[.244,-.204],[.191,-.184],[.135,-.174],[.065,-.130],[0,-.079]];
function wingFlight(sign){const a=[],P=[],I=[],n=OUT.length,center=[.17,-.055],camber=(x,z)=>.019*Math.sin(Math.PI*clamp(x/.41))+.006*Math.sin(Math.PI*clamp((z+.20)/.27));for(const dy of [.006,-.006]){P.push(sign*center[0],camber(...center)+dy,center[1]);for(const [x,z] of OUT)P.push(sign*x,camber(x,z)+dy,z);}
 const off=n+1;for(let j=0;j<n;j++){const k=(j+1)%n;I.push(0,j+1,k+1,off,off+k+1,off+j+1,j+1,off+j+1,k+1,k+1,off+j+1,off+k+1);}if(sign<0)for(let k=0;k<I.length;k+=3){const b=I[k+1];I[k+1]=I[k+2];I[k+2]=b;}
 piece(a,meshGeom(P,I),'wing',0,0,0,[1,1,1],[0,0,0],(v,x,y,z)=>v.lerp(color('sheen'),.30*clamp((z+.18)/.24)));
 // Five flight feathers and small coverts, softly raised on the same wing.
 function feather(coords,c){const q=coords.map(([x,z])=>[sign*x,camber(x,z)+.010,z]);const P=q.flat(),I=sign>0?[0,1,2,0,2,3]:[0,2,1,0,3,2];piece(a,meshGeom(P,I),c);}
 for(let i=0;i<5;i++){const tip=[OUT[5+i*2],OUT[6+i*2]],x=.18-i*.018,z=.020-i*.014;feather([[x,z],tip[0],tip[1],[x-.034,z-.036]],i%2?'blue':'wing');}
 for(let i=0;i<4;i++){const x=.038+i*.048,z=.034-i*.012;feather([[x,z],[x+.074,z-.025],[x+.051,z-.060],[x-.005,z-.048]],i%2?'blue':'sheen');}
 const geo=mergeGeometries(a);a.forEach(x=>x.dispose());geo.computeBoundingSphere();return geo;
}
function fold(geo,sign){const q=geo.clone(),p=q.attributes.position;for(let i=0;i<p.count;i++){const x=Math.abs(p.getX(i)),y=p.getY(i),z=p.getZ(i),u=clamp(x/.405);const xx=sign*(.005+.007*Math.sin(Math.PI*u)+.006*clamp((z+.19)/.26)+y*.25),yy=.025-.048*u-z*.20,zz=.018-x*.56+z*.30;p.setXYZ(i,xx,yy,zz);}q.computeVertexNormals();q.computeBoundingBox();q.computeBoundingSphere();return q;}
let shared=null;
function assets(){if(shared)return shared;const b=body(),w=[-1,1].map(sign=>{const flight=wingFlight(sign),rest=fold(flight,sign);return{rest,flight};});shared={b,w};return shared;}
function mesh(g,geo,n){const m=new T.Mesh(geo,mat);m.name=n;m.castShadow=true;m.receiveShadow=true;m.userData.noCollide=true;g.add(m);return m;}
export function buildCrow(){const {b,w}=assets(),g=new T.Group();g.name='Crow';g.userData.noCollide=true;const shell=mesh(g,b.rest,'CrowStatic');const wings=w.map((a,i)=>{const m=mesh(g,a.rest,i?'CrowWingR':'CrowWingL');m.position.set(i?.055:-.055,.13052763,.033037595);return m;});g.userData.wings=wings;
 const feet=[];for(const [start,end] of b.legRanges)for(let i=start;i<end;i++)if(b.rest.attributes.position.getY(i)<.031)feet.push(b.rest.attributes.position.getX(i),b.rest.attributes.position.getY(i),b.rest.attributes.position.getZ(i));const contactTmp=new T.Vector3();g.userData.supportOffset=()=>{let y=Infinity;for(let i=0;i<feet.length;i+=3)y=Math.min(y,contactTmp.set(feet[i],feet[i+1],feet[i+2]).multiply(g.scale).applyQuaternion(g.quaternion).y);return Number.isFinite(y)?-y:0;};
 let spread=0,dyn=null,dynBody=null;g.userData.setSpread=(amount,dt=null)=>{const goal=clamp(amount),t=dt===null?goal:spread+Math.max(-dt*9,Math.min(dt*9,goal-spread));if(Math.abs(t-spread)<.012&&t>0&&t<1)return;if(t===spread)return;spread=t;if(t===0){shell.geometry=b.rest;wings.forEach((m,i)=>m.geometry=w[i].rest);return;}if(t===1){shell.geometry=b.flight;wings.forEach((m,i)=>m.geometry=w[i].flight);return;}if(!dynBody){dynBody=b.rest.clone();dynBody.attributes.position.setUsage(T.DynamicDrawUsage);dynBody.attributes.normal.setUsage(T.DynamicDrawUsage);}const bp=dynBody.attributes.position,bn=dynBody.attributes.normal,Rb=b.rest.attributes,Fb=b.flight.attributes;for(const [start,end] of b.legRanges)for(let j=start;j<end;j++){const k=j*3,ip=axis=>Rb.position.array[axis]*(1-t)+Fb.position.array[axis]*t;bp.setXYZ(j,ip(k),ip(k+1),ip(k+2));let x=Rb.normal.getX(j)*(1-t)+Fb.normal.getX(j)*t,y=Rb.normal.getY(j)*(1-t)+Fb.normal.getY(j)*t,z=Rb.normal.getZ(j)*(1-t)+Fb.normal.getZ(j)*t,l=Math.hypot(x,y,z)||1;bn.setXYZ(j,x/l,y/l,z/l);}bp.needsUpdate=bn.needsUpdate=true;shell.geometry=dynBody;if(!dyn)dyn=w.map(a=>{const q=a.rest.clone();q.attributes.position.setUsage(T.DynamicDrawUsage);q.attributes.normal.setUsage(T.DynamicDrawUsage);q.boundingSphere=new T.Sphere(new T.Vector3(0,0,-.05),.47);return q;});for(let i=0;i<2;i++){const q=dyn[i],p=q.attributes.position,n=q.attributes.normal,R=w[i].rest.attributes,F=w[i].flight.attributes;for(let j=0;j<p.count;j++){const f=(k)=>R.position.array[k]*(1-t)+F.position.array[k]*t,k=j*3;p.setXYZ(j,f(k),f(k+1),f(k+2));let x=R.normal.getX(j)*(1-t)+F.normal.getX(j)*t,y=R.normal.getY(j)*(1-t)+F.normal.getY(j)*t,z=R.normal.getZ(j)*(1-t)+F.normal.getZ(j)*t;const l=Math.hypot(x,y,z)||1;n.setXYZ(j,x/l,y/l,z/l);}p.needsUpdate=n.needsUpdate=true;wings[i].geometry=q;}};
 return g;
}
