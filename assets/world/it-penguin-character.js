// Original miniature field-guide penguin. Form cues: streamlined dark back,
// ivory countershaded breast, a short wedge bill, low paddle-like flippers,
// short webbed feet. The jointed painted shell is one opaque draw, not a
// collection of independently rendered spheres; only the expression glyph
// and paper ticket add temporary draws.
// Gait reference: Griffin & Kram, Nature 408 (2000), penguin lateral energy
// recovery; we use alternating planted stance/short swing and restrained
// lateral weight transfer. This is expressive animation, not a biomechanical
// measurement or a claim about any particular penguin species.
import { THREE as T } from './kit.js';
import { mergeGeometries } from './vendor/jsm/BufferGeometryUtils.js';
const C={back:'#2d4654',dark:'#1e323d',shoulder:'#3a5967',ivory:'#eee1cd',cream:'#f7ebd5',shade:'#bba98d',eye:'#202a30',white:'#e9dcc2',bill:'#695747',billTip:'#bd8250',feet:'#af794d',web:'#d7a167',claw:'#694e3e'};
const color=k=>new T.Color(C[k]||k);
const smooth=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
const lerp=(a,b,t)=>a+(b-a)*t;
function geom(P,I){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g;}
function ringSurface(profile,n=16){const P=[],I=[];for(const [y,rx,rz,cz=0] of profile)for(let j=0;j<n;j++){const a=j*Math.PI*2/n;P.push(Math.sin(a)*rx,y,cz+Math.cos(a)*rz);}
 for(let i=0;i<profile.length-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n,c=(i+1)*n+j,d=(i+1)*n+(j+1)%n;I.push(a,b,c,b,d,c);}return geom(P,I);}
function wedge(P,I){return geom(P.flat(),I);}
function painted(a,g,c,x=0,y=0,z=0,s=[1,1,1],r=[0,0,0],paint=null){
 const q=g.index?g.toNonIndexed():g;if(q!==g)g.dispose();q.scale(...s);q.rotateX(r[0]);q.rotateY(r[1]);q.rotateZ(r[2]);q.translate(x,y,z);const pos=q.attributes.position,n=q.attributes.normal,cs=new Float32Array(pos.count*3),v=new T.Color(),base=color(c);
 for(let i=0;i<pos.count;i++){v.copy(base);if(paint)paint(v,pos.getX(i),pos.getY(i),pos.getZ(i),i);v.multiplyScalar(.92+.08*Math.max(0,n.getY(i))).toArray(cs,i*3);}
 q.setAttribute('color',new T.BufferAttribute(cs,3));if(!q.attributes.uv)q.setAttribute('uv',new T.BufferAttribute(new Float32Array(pos.count*2),2));a.push(q);return q;
}
function solidBox(a,w,h,d,c,x,y,z,r=[0,0,0]){painted(a,new T.BoxGeometry(w,h,d),c,x,y,z,[1,1,1],r);}
function ell(a,r,c,x,y,z,s,n=0,paint=null){painted(a,new T.IcosahedronGeometry(r,n),c,x,y,z,s,[0,0,0],paint);}
function buildMesh(a,name,mat,parent){const g=mergeGeometries(a);a.forEach(x=>x.dispose());g.computeBoundingSphere();const m=new T.Mesh(g,mat);m.name='AboutSliceDetailITStory'+name;m.userData.noCollide=true;parent.add(m);return m;}
function bodyPaint(v,x,y,z){
 const side=Math.abs(x)/Math.max(.01,Math.hypot(x,z-.006)),front=z>.005?1:0;
 const bib=front*smooth((.87-side)/.19)*smooth((y-.108)/.072)*smooth((.473-y)/.035);
 v.lerp(color('ivory'),bib);if(bib<.4){v.lerp(color('shoulder'),.16*smooth((y-.22)/.30));if(y<.15)v.lerp(color('dark'),.22);}
}
export function createPenguinCharacter(parent,MAT){
 const a=[],parts=[];const begin=(name,pivot,body=true)=>({name,start:a.length,pivot,body});const end=p=>{p.end=a.length;parts.push(p);return p;};
 // A real continuous profile, broader at lower chest and tapering into a
 // neck rather than two stacked spheres. Mapped countershading survives
 // side views, and the vertex-painted breast has no overlapping shell.
 let body=begin('body',[0,.14,0]);
 // One continuous feathered surface from belly through neck to forehead;
 // the upper rings are blended into the head articulation, removing the
 // former spherical seam. Tapered head with a fuller breast and short tail.
 painted(a,ringSurface([[.072,.001,.002,-.009],[.098,.063,.078,-.008],[.151,.115,.106,-.008],[.220,.145,.128,-.006],[.289,.140,.122,.002],[.351,.111,.096,.010],[.396,.077,.073,.010],[.433,.080,.075,.013],[.477,.089,.079,.014],[.515,.077,.065,.012],[.542,.045,.042,.008],[.557,.001,.001,.005]],20),'back',0,0,0,[1,1,1],[0,0,0],bodyPaint);
 // Low, broad, tapered tail feathers form the tail edge instead of a
 // rounded lump. Slight charcoal/blue variation is carved in the vertices.
 painted(a,wedge([[-.061,.15,-.073],[.061,.15,-.073],[-.041,.103,-.132],[.041,.103,-.132],[.008,.101,-.170],[0,.187,-.077]],[0,2,4,0,4,5,0,5,1,1,5,4,1,4,3,2,3,4,0,1,3,0,3,2]),'dark');end(body);
 const head=begin('head',[0,.415,.008]);
 // Short, subtly hooked two-tone beak. Bill axis points forward (+z).
 const bill=[[-.031,.454,.081],[.031,.454,.081],[.025,.470,.083],[-.025,.470,.083],[-.016,.468,.139],[.016,.468,.139],[0,.449,.190],[0,.439,.186]];
 painted(a,wedge(bill,[0,3,4,0,4,6,3,2,5,3,5,4,2,1,5,1,6,5,4,5,6,0,6,1]),'bill',0,0,0,[1,1,1],[0,0,0],(v,x,y,z)=>v.lerp(color('billTip'),.45*smooth((z-.08)/.09)));
 painted(a,wedge([[-.028,.448,.083],[.028,.448,.083],[0,.442,.183],[0,.435,.089]],[0,1,2,0,3,1,1,3,2,2,3,0]),'billTip');
 end(head);
 // Little-penguin reference (SEA LIFE Sydney animal-passport photograph):
 // dark lateral eye set into blue feathers, subtle iris/lid, no pale goggles.
 // Place the dark oval along the actual head's side normal, not forward of it.
 const eyes=[];
 for(const sign of [-1,1]){
  const x=sign*.066,y=.494,z=.064,nx=sign*.68,nz=.73;
  const p=begin('eye'+sign,[x,y,z]);
  const yaw=Math.atan2(nx,nz);
  painted(a,new T.IcosahedronGeometry(.019,1),'#384953',x,y,z,[1.05,.86,.29],[0,yaw,0]);
  painted(a,new T.IcosahedronGeometry(.015,1),'#535650',x+nx*.0035,y,z+nz*.0035,[1,.91,.25],[0,yaw,0]);
  painted(a,new T.IcosahedronGeometry(.0125,1),'#101920',x+nx*.0058,y,z+nz*.0058,[1,.94,.34],[0,yaw,0]);
  painted(a,new T.IcosahedronGeometry(.0031,0),'#aaa79a',x+nx*.009,y+.003,z+nz*.009,[.9,.85,.40],[0,yaw,0]);
  eyes.push(end(p));
 }
 const flippers=[];
 for(const sign of [-1,1]){
  const p=begin('flipper'+sign,[sign*.108,.345,.008]);
  // Elliptic paddle cross sections, curved away from the flank. A dark
  // outer face and pale inner edge retain recognition at walking scale.
  const sections=[[.105,.351,.011,.030,.058],[.136,.304,.003,.028,.054],[.156,.249,-.014,.022,.044],[.164,.191,-.036,.014,.027],[.154,.145,-.054,.004,.009]],P=[],I=[];
  for(const [x,y,z,th,depth] of sections)for(let j=0;j<8;j++){const t=j*Math.PI/4;P.push(sign*(x+Math.cos(t)*th),y,z+Math.sin(t)*depth);}
  for(let k=0;k<sections.length-1;k++)for(let j=0;j<8;j++){let x=k*8+j,y=k*8+(j+1)%8,z=x+8,w=y+8;if(sign===1)I.push(x,y,z,y,w,z);else I.push(x,z,y,y,z,w);}
  painted(a,geom(P,I),'dark',0,0,0,[1,1,1],[0,0,0],(v,x,y,z)=>{if(Math.abs(x)<.142&&z>.012)v.lerp(color('shade'),.62);});flippers.push(end(p));
 }
 const feet=[];
 for(const sign of [-1,1]){
  const x=sign*.061,p=begin('foot'+sign,[x,.018,.006],false);
  // Low ankle and genuine broad webbed foot with three minute toe points.
  ell(a,.032,'feet',x,.067,.004,[.63,1.70,.70],0);
  const rim=[[-.026,-.039],[.026,-.039],[.037,-.010],[.043,.032],[.043,.057],[.020,.081],[.004,.075],[-.018,.081],[-.042,.057],[-.043,.032],[-.037,-.010]];
  const P=[],I=[],n=rim.length;for(const y of [.003,.024])for(const [u,v] of rim)P.push(x+u,y,v);
  for(let j=0;j<n;j++){const k=(j+1)%n;I.push(j,n+j,k,k,n+j,n+k);}
  for(let j=1;j<n-1;j++)I.push(0,j,j+1,n,n+j+1,n+j);
  painted(a,geom(P,I),'web');for(const u of [-.021,0,.021])ell(a,.0068,'claw',x+u,.012,.077,[.62,.45,1.1],0);feet.push(end(p));
 }
 const offsets=[0];a.forEach(g=>offsets.push(offsets.at(-1)+g.attributes.position.count));
 const m=buildMesh(a,'FieldGuidePenguin',MAT,parent),geo=m.geometry,pos=geo.attributes.position,norm=geo.attributes.normal,P0=pos.array.slice(),N0=norm.array.slice();
 pos.setUsage(T.DynamicDrawUsage);norm.setUsage(T.DynamicDrawUsage);geo.boundingSphere=new T.Sphere(new T.Vector3(0,.29,0),.39);
 // Ticket and reaction mark are children, following the animated bill/head.
 const b=[];solidBox(b,.12,.012,.070,'cream',0,0,0);solidBox(b,.074,.014,.009,'bill',0,0,.017);const tk=buildMesh(b,'TicketInBeak',MAT,m);tk.visible=false;
 const h=[];solidBox(h,.023,.074,.023,'billTip',0,.04,0,[0,0,-.08]);ell(h,.016,'billTip',0,-.014,0,[.85,.85,.7]);const surprise=buildMesh(h,'DoubleTake',MAT,m);surprise.visible=false;
 const bodyQ=new T.Quaternion(),headQ=new T.Quaternion(),partQ=new T.Quaternion(),E=new T.Euler(),V=new T.Vector3(),N=new T.Vector3(),V2=new T.Vector3(),N2=new T.Vector3(),B=new T.Vector3(),H=new T.Vector3(),bodyPivot=new T.Vector3(0,.14,0),headPivot=new T.Vector3(0,.415,.008);
 let dist=0,oldX=NaN,oldZ=NaN,oldYaw=NaN,lastKey='',lastMode='',feetLift=[0,0],eyeOpen=1;
 function pivot(v,origin,q){return v.sub(origin).applyQuaternion(q).add(origin);}
 function animate({dt=.033,t=0,mode='idle',reduced=false,take=0,pick=0,ticket=false,react=false,floorY=.06,air=0}={}){
  const rawYaw=m.rotation.y,x=m.position.x,z=m.position.z;let delta=Number.isFinite(oldX)?Math.hypot(x-oldX,z-oldZ):0;if(delta>.23)delta=0;oldX=x;oldZ=z;dist+=delta;
  // Avoid twisting in one frame: foot-shuffle turns instead of instant yaw.
  if(!Number.isFinite(oldYaw)||reduced)oldYaw=rawYaw;else{const th=Math.atan2(Math.sin(rawYaw-oldYaw),Math.cos(rawYaw-oldYaw));oldYaw+=Math.max(-dt*8,Math.min(dt*8,th));}
  m.rotation.set(0,oldYaw,0);m.position.y=floorY;
  const gait=reduced||mode==='ride'||mode==='boarding'?0:Math.min(1,delta/Math.max(.004,dt*.28)),clock=dist/.165,theta=clock*Math.PI*2;
  const lean=gait*.05+pick*.28,roll=gait*Math.sin(theta)*.085,side=gait*Math.sin(theta)*.011,bodyY=gait*(.004+.004*Math.cos(theta*2))-pick*.038;
  bodyQ.setFromEuler(E.set(lean,0,roll));headQ.setFromEuler(E.set(pick*.22-take*.10+(mode==='idle'&&!reduced?.018*Math.sin(t*2.7):0),gait?-.035*Math.sin(theta):take*.05, -take*.11-roll*.60));
  eyeOpen=1+take*.16;
  const idleBlink=!reduced&&gait<.1&&Math.sin(t*1.41+.2)>.995&&!take&&!pick;const eyelid=idleBlink?.24:eyeOpen;
  // Update only while walking, animated expression, or occasional idle
  // blink. A paused/reduced motion tableau is not re-uploaded each frame.
  const key=[mode,Math.round(gait*100),Math.round(theta*100),Math.round(take*100),Math.round(pick*100),Math.round(eyelid*100),Math.round(air*100),ticket?1:0,react?1:0,Math.round(t*10)].join(',');
  if(key!==lastKey){lastKey=key;
   for(const part of parts){const origin=new T.Vector3(...part.pivot),isEye=part.name.startsWith('eye'),fl=part.name.startsWith('flipper'),foot=part.name.startsWith('foot'),left=part.name.endsWith('-1'),sideSign=left?-1:1;
    let fx=0,fy=0,fz=0;partQ.identity();
    if(fl){partQ.setFromEuler(E.set(gait*.06*Math.cos(theta)*sideSign-take*.09,0,sideSign*((mode==='reset'?-.19:gait*.12)+.35*take+.12*pick+.36*air))); }
    if(foot){let f=(clock+(left?0:.5))%1;if(f<0)f+=1;let span=.051;
     if(f<.62){fz=lerp(span,-span,f/.62)*gait;fy=0;}else{const u=(f-.62)/.38;fz=lerp(-span,span,smooth(u))*gait;fy=Math.sin(Math.PI*u)*.029*gait;}
     feetLift[left?0:1]=fy;partQ.setFromEuler(E.set(foot&&fy>0?-.10*Math.sin(Math.PI*(f-.62)/.38)*gait:0,0,0));}
    for(let i=offsets[part.start];i<offsets[part.end];i++){const j=i*3;V.set(P0[j],P0[j+1],P0[j+2]);N.set(N0[j],N0[j+1],N0[j+2]);
     if(isEye){V.x=origin.x+(V.x-origin.x)*(1+take*.035);V.y=origin.y+(V.y-origin.y)*eyelid;V.z=origin.z+(V.z-origin.z)*(1+take*.02);}
     if(fl||foot){pivot(V,origin,partQ);N.applyQuaternion(partQ);}
     if(foot){V.x+=fx;V.y+=fy+air*.025;V.z+=fz;}
     else{if(part.name==='head'||isEye){pivot(V,headPivot,headQ);N.applyQuaternion(headQ);}else if(part.name==='body'&&V.y>.35){const blend=smooth((V.y-.35)/.09);V2.copy(V);N2.copy(N);pivot(V2,headPivot,headQ);N2.applyQuaternion(headQ);V.lerp(V2,blend);N.lerp(N2,blend).normalize();}pivot(V,bodyPivot,bodyQ);N.applyQuaternion(bodyQ);V.x+=side;V.y+=bodyY;}
     pos.setXYZ(i,V.x,V.y,V.z);norm.setXYZ(i,N.x,N.y,N.z);
    }
   }pos.needsUpdate=true;norm.needsUpdate=true;
  }
  const anchor=(x,y,z)=>{B.set(x,y,z);pivot(B,headPivot,headQ);pivot(B,bodyPivot,bodyQ);B.x+=side;B.y+=bodyY;return B;};
  tk.visible=ticket;tk.position.copy(anchor(0,.444,.194));tk.quaternion.copy(bodyQ).multiply(headQ);tk.rotateX(.16);
  surprise.visible=react;surprise.position.copy(anchor(0,.63,.014));surprise.quaternion.copy(bodyQ).multiply(headQ);
 }
 animate({reduced:true});
 return{m,tk,surprise,animate,get metrics(){return{triangles:geo.attributes.position.count/3,feetLift:feetLift.slice(),eyeOpen,distance:dist};}};
}
