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
const C={back:'#334c58',dark:'#22353f',shoulder:'#405e68',ivory:'#f0e0c1',cream:'#ffedce',shade:'#c8c1a5',eye:'#253039',white:'#fff0d4',bill:'#ce8a47',billTip:'#f0b66b',feet:'#c98d54',web:'#edb477',claw:'#6e503d'};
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
function bodyPaint(v,x,y,z){const side=Math.abs(x)/Math.max(.01,Math.hypot(x,z-.006)),front=z>.005?1:0;
 const b=front*smooth((.82-side)/.19)*smooth((y-.11)/.08)*smooth((.472-y)/.055);v.lerp(color('ivory'),b);if(b<.3&&y>.33)v.lerp(color('shoulder'),.19);}
export function createPenguinCharacter(parent,MAT){
 const a=[],parts=[];const begin=(name,pivot,body=true)=>({name,start:a.length,pivot,body});const end=p=>{p.end=a.length;parts.push(p);return p;};
 // A real continuous profile, broader at lower chest and tapering into a
 // neck rather than two stacked spheres. Mapped countershading survives
 // side views, and the vertex-painted breast has no overlapping shell.
 let body=begin('body',[0,.14,0]);
 painted(a,ringSurface([[.075,.001,.001,-.006],[.090,.051,.067,-.006],[.135,.106,.097,-.008],[.213,.142,.122,-.008],[.287,.135,.117,0],[.360,.110,.093,.010],[.423,.073,.066,.009],[.457,.038,.030,.006],[.468,.001,.001,.005]],16),'back',0,0,0,[1,1,1],[0,0,0],bodyPaint);
 // Wedge tail and a small dark rump: avoid the round blob silhouette.
 painted(a,wedge([[-.054,.15,-.075],[.054,.15,-.075],[-.040,.105,-.125],[.040,.105,-.125],[0,.105,-.181],[0,.195,-.085]],[0,2,4,0,4,5,0,5,1,1,5,4,1,4,3,2,3,4,0,1,3,0,3,2]),'dark');end(body);
 const head=begin('head',[0,.415,.008]);
 // Forehead round but small enough to keep the upright bird silhouette;
 // white throat sweeps naturally under the dark crest.
 painted(a,ringSurface([[.390,.001,.001,.006],[.399,.064,.068,.012],[.442,.092,.085,.012],[.488,.093,.082,.013],[.527,.077,.065,.012],[.549,.044,.041,.009],[.557,.001,.001,.006]],16),'back',0,0,0,[1,1,1],[0,0,0],(v,x,y,z)=>{const near=Math.abs(x)/Math.max(.01,Math.hypot(x,z-.01));v.lerp(color('ivory'),(z>.012?1:0)*smooth((.74-near)/.23)*smooth((.481-y)/.05));});
 // Short, subtly hooked two-tone beak. Bill axis points forward (+z).
 const bill=[[ -.037,.452,.079],[.037,.452,.079],[.031,.470,.085],[-.031,.470,.085],[0,.452,.160],[0,.443,.156]];
 painted(a,wedge(bill,[0,3,4,3,2,4,2,1,4,1,0,4,0,5,1,1,5,4,4,5,0]),'bill');
 painted(a,wedge([[-.029,.446,.082],[.029,.446,.082],[0,.440,.151],[0,.431,.085]],[0,1,2,0,3,1,1,3,2,2,3,0]),'billTip');
 end(head);
 const eyes=[];
 for(const sign of [-1,1]){
  const p=begin('eye'+sign,[sign*.060,.497,.076]);const x=sign*.060;
  ell(a,.039,'shade',x,.497,.077,[.80,.85,.55],1);
  ell(a,.028,'white',x,.496,.092,[.85,.91,.50],1);
  ell(a,.016,'eye',x+sign*.004,.497,.105,[.72,1,.40],1);
  ell(a,.0058,'white',x-sign*.002,.503,.113,[1,.9,.50],0);
  eyes.push(end(p));
 }
 const flippers=[];
 for(const sign of [-1,1]){
  const p=begin('flipper'+sign,[sign*.108,.345,.008]);
  // Elliptic paddle cross sections, curved away from the flank. A dark
  // outer face and pale inner edge retain recognition at walking scale.
  const sections=[[.108,.350,.010,.033,.055],[.139,.291,.000,.027,.049],[.161,.214,-.020,.018,.035],[.157,.159,-.041,.004,.007]],P=[],I=[];
  for(const [x,y,z,th,depth] of sections)for(let j=0;j<8;j++){const t=j*Math.PI/4;P.push(sign*(x+Math.cos(t)*th),y,z+Math.sin(t)*depth);}
  for(let k=0;k<sections.length-1;k++)for(let j=0;j<8;j++){let x=k*8+j,y=k*8+(j+1)%8,z=x+8,w=y+8;if(sign===1)I.push(x,y,z,y,w,z);else I.push(x,z,y,y,z,w);}
  painted(a,geom(P,I),'dark',0,0,0,[1,1,1],[0,0,0],(v,x,y,z)=>{if(Math.abs(x)<.142&&z>.012)v.lerp(color('shade'),.62);});flippers.push(end(p));
 }
 const feet=[];
 for(const sign of [-1,1]){
  const x=sign*.061,p=begin('foot'+sign,[x,.018,.006],false);
  // Low ankle and genuine broad webbed foot with three minute toe points.
  ell(a,.032,'feet',x,.067,.004,[.63,1.70,.70],0);
  const rim=[[-.032,-.037],[.031,-.037],[.040,.015],[.044,.067],[.018,.083],[0,.072],[-.018,.083],[-.043,.065],[-.040,.015]];
  const P=[],I=[],n=rim.length;for(const y of [.003,.024])for(const [u,v] of rim)P.push(x+u,y,v);
  for(let j=0;j<n;j++){const k=(j+1)%n;I.push(j,n+j,k,k,n+j,n+k);}
  for(let j=1;j<n-1;j++)I.push(0,j,j+1,n,n+j+1,n+j);
  painted(a,geom(P,I),'web');for(const u of [-.021,0,.021])ell(a,.009,'claw',x+u,.014,.078,[.60,.50,1.1],0);feet.push(end(p));
 }
 const offsets=[0];a.forEach(g=>offsets.push(offsets.at(-1)+g.attributes.position.count));
 const m=buildMesh(a,'FieldGuidePenguin',MAT,parent),geo=m.geometry,pos=geo.attributes.position,norm=geo.attributes.normal,P0=pos.array.slice(),N0=norm.array.slice();
 pos.setUsage(T.DynamicDrawUsage);norm.setUsage(T.DynamicDrawUsage);geo.boundingSphere=new T.Sphere(new T.Vector3(0,.29,0),.39);
 // Ticket and reaction mark are children, following the animated bill/head.
 const b=[];solidBox(b,.12,.012,.070,'cream',0,0,0);solidBox(b,.074,.014,.009,'bill',0,0,.017);const tk=buildMesh(b,'TicketInBeak',MAT,m);tk.visible=false;
 const h=[];solidBox(h,.023,.074,.023,'billTip',0,.04,0,[0,0,-.08]);ell(h,.016,'billTip',0,-.014,0,[.85,.85,.7]);const surprise=buildMesh(h,'DoubleTake',MAT,m);surprise.visible=false;
 const bodyQ=new T.Quaternion(),headQ=new T.Quaternion(),partQ=new T.Quaternion(),E=new T.Euler(),V=new T.Vector3(),N=new T.Vector3(),B=new T.Vector3(),H=new T.Vector3(),bodyPivot=new T.Vector3(0,.14,0),headPivot=new T.Vector3(0,.415,.008);
 let dist=0,oldX=NaN,oldZ=NaN,oldYaw=NaN,lastKey='',lastMode='',feetLift=[0,0],eyeOpen=1;
 function pivot(v,origin,q){return v.sub(origin).applyQuaternion(q).add(origin);}
 function animate({dt=.033,t=0,mode='idle',reduced=false,take=0,pick=0,ticket=false,react=false}={}){
  const rawYaw=m.rotation.y,x=m.position.x,z=m.position.z;let delta=Number.isFinite(oldX)?Math.hypot(x-oldX,z-oldZ):0;if(delta>.23)delta=0;oldX=x;oldZ=z;dist+=delta;
  // Avoid twisting in one frame: foot-shuffle turns instead of instant yaw.
  if(!Number.isFinite(oldYaw)||reduced)oldYaw=rawYaw;else{const th=Math.atan2(Math.sin(rawYaw-oldYaw),Math.cos(rawYaw-oldYaw));oldYaw+=Math.max(-dt*8,Math.min(dt*8,th));}
  m.rotation.set(0,oldYaw,0);m.position.y=.06;
  const gait=reduced?0:Math.min(1,delta/Math.max(.004,dt*.28)),clock=dist/.165,theta=clock*Math.PI*2;
  const lean=gait*.05+pick*.28,roll=gait*Math.sin(theta)*.085,side=gait*Math.sin(theta)*.011,bodyY=gait*(.004+.004*Math.cos(theta*2))-pick*.038;
  bodyQ.setFromEuler(E.set(lean,0,roll));headQ.setFromEuler(E.set(pick*.22-take*.10+(mode==='idle'&&!reduced?.018*Math.sin(t*2.7):0),gait?-.035*Math.sin(theta):take*.05, -take*.11));
  eyeOpen=1+take*.48;
  const idleBlink=!reduced&&gait<.1&&Math.sin(t*1.41+.2)>.995&&!take&&!pick;const eyelid=idleBlink?.24:eyeOpen;
  // Update only while walking, animated expression, or occasional idle
  // blink. A paused/reduced motion tableau is not re-uploaded each frame.
  const key=[mode,Math.round(gait*100),Math.round(theta*100),Math.round(take*100),Math.round(pick*100),Math.round(eyelid*100),ticket?1:0,react?1:0,Math.round(t*10)].join(',');
  if(key!==lastKey){lastKey=key;
   for(const part of parts){const origin=new T.Vector3(...part.pivot),isEye=part.name.startsWith('eye'),fl=part.name.startsWith('flipper'),foot=part.name.startsWith('foot'),left=part.name.endsWith('-1'),sideSign=left?-1:1;
    let fx=0,fy=0,fz=0;partQ.identity();
    if(fl){partQ.setFromEuler(E.set(gait*.06*Math.cos(theta)*sideSign-take*.09,0,sideSign*((mode==='reset'?-.19:gait*.12)+.35*take+.12*pick))); }
    if(foot){let f=(clock+(left?0:.5))%1;if(f<0)f+=1;let span=.051;
     if(f<.62){fz=lerp(span,-span,f/.62)*gait;fy=0;}else{const u=(f-.62)/.38;fz=lerp(-span,span,smooth(u))*gait;fy=Math.sin(Math.PI*u)*.029*gait;}
     feetLift[left?0:1]=fy;partQ.setFromEuler(E.set(foot&&fy>0?-.10*Math.sin(Math.PI*(f-.62)/.38)*gait:0,0,0));}
    for(let i=offsets[part.start];i<offsets[part.end];i++){const j=i*3;V.set(P0[j],P0[j+1],P0[j+2]);N.set(N0[j],N0[j+1],N0[j+2]);
     if(isEye){V.x=origin.x+(V.x-origin.x)*(1+take*.22);V.y=origin.y+(V.y-origin.y)*eyelid;V.z=origin.z+(V.z-origin.z)*(1+take*.08);}
     if(fl||foot){pivot(V,origin,partQ);N.applyQuaternion(partQ);}
     if(foot){V.x+=fx;V.y+=fy;V.z+=fz;}
     else{if(part.name==='head'||isEye){pivot(V,headPivot,headQ);N.applyQuaternion(headQ);}pivot(V,bodyPivot,bodyQ);N.applyQuaternion(bodyQ);V.x+=side;V.y+=bodyY;}
     pos.setXYZ(i,V.x,V.y,V.z);norm.setXYZ(i,N.x,N.y,N.z);
    }
   }pos.needsUpdate=true;norm.needsUpdate=true;
  }
  const anchor=(x,y,z)=>{B.set(x,y,z);pivot(B,headPivot,headQ);pivot(B,bodyPivot,bodyQ);B.x+=side;B.y+=bodyY;return B;};
  tk.visible=ticket;tk.position.copy(anchor(0,.445,.171));tk.quaternion.copy(bodyQ).multiply(headQ);tk.rotateX(.16);
  surprise.visible=react;surprise.position.copy(anchor(0,.63,.014));surprise.quaternion.copy(bodyQ).multiply(headQ);
 }
 animate({reduced:true});
 return{m,tk,surprise,animate,get metrics(){return{triangles:geo.attributes.position.count/3,feetLift:feetLift.slice(),eyeOpen,distance:dist};}};
}
