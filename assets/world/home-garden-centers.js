// Removable garden-room architecture, independent of all career exhibit
// records. Disable a single entry when the corresponding future exhibit
// arrives; its court, specimen and associated colliders are removed together.
// Compact handcrafted solids in the existing Home batches; no new renderer,
// textures, animations, lights, prompts or remote services.
import { THREE } from './kit.js';

export const HOME_GARDEN_CENTERS=[
 {id:'orchard-pool',type:'pool',enabled:true,offset:.09,rx:.56,rz:.41},
 {id:'lavender-parterre',type:'parterre',enabled:true,offset:.10,rx:.54,rz:.38},
 {id:'woodland-grove',type:'grove',enabled:true,offset:.11,rx:.52,rz:.37},
 {id:'saffron-pergola',type:'pergola',enabled:true,offset:.10,rx:.54,rz:.38},
 {id:'silver-cairn',type:'cairn',enabled:true,offset:.11,rx:.50,rz:.38},
];
const CREAM='#d1c2a0',SAND='#b5a98b',SHADE='#827766',WOOD='#876443',GREEN='#456c45',LEAF='#5c814d';
function center(A,c){
 const p=A.at(0,c.offset),r=A.r,yaw=Math.atan2(A.ox,A.oz);
 const T={pos:[p[0],0,p[1]],yaw},at=(x,z)=>[p[0]+z*A.ox+x*A.oz,p[1]+z*A.oz-x*A.ox];
 return {p,r,T,at,rx:c.rx*r,rz:c.rz*r};
}
function outline(rx,rz,n=16,phase=0){
 return Array.from({length:n},(_,j)=>{const a=2*Math.PI*j/n,rr=1+.038*Math.sin(a*3+phase)+.019*Math.sin(a*5-phase);
 return [Math.cos(a)*rx*rr,Math.sin(a)*rz*rr];});
}
function shape(pts,holes=[]){
 const sh=new THREE.Shape(),draw=(p,xy)=>{xy.forEach(([x,z],i)=>i?p.lineTo(x,-z):p.moveTo(x,-z));p.closePath();};
 draw(sh,pts);for(const h of holes){const p=new THREE.Path();draw(p,h);sh.holes.push(p);}
 return new THREE.ShapeGeometry(sh);
}
function flat(B,p,c,y,T,holes=[]){ B.geom(shape(p,holes),c,0,y,0,-Math.PI/2,0,0,[1,1,1],T); }
function ellipse(B,x,z,rx,rz,c,y,T,n=12){
 const p=outline(rx,rz,n).map(([a,b])=>[a+x,b+z]);flat(B,p,c,y,T);
}
function rim(B,rx,rz,innerX,innerZ,c,y,T,n=18){
 flat(B,outline(rx,rz,n),c,y,T,[outline(innerX,innerZ,n).reverse()]);
}
function court(B,F,C,c,far){
 // Different finishes define intimate rooms without marking them with a
 // uniform set of circles. Low limestone border and softer interior.
 const outer=outline(C.rx,C.rz,16,c.type==='pool'?1.4:2.2);
 const inner=outline(C.rx*.93,C.rz*.90,16,2.2);
 flat(F,outer,SHADE,.037,C.T);
 flat(B,inner,c.type==='pool'||c.type==='pergola'?CREAM:c.type==='parterre'?'#a6a284':c.type==='grove'?'#748264':'#a8a18a',.047,C.T);
 if(!far&&c.type==='pool')rim(B,C.rx*.88,C.rz*.84,C.rx*.82,C.rz*.77,'#c4b08e',.050,C.T,16);
}
function pool(B,F,fl,C,far){
 const {r,T}=C,rx=.40*r,rz=.29*r;
 // Low basin: two close stone profiles, a blue/green still water surface,
 // shallow water ripples and actual organic lily silhouettes. All opaque.
 B.geom(new THREE.CylinderGeometry(r*.36,r*.39,.068,16),'shade',0,.067,0,0,0,0,[1,1,.743],T);
 // The oval rim is flat topped but its small plinth has a visible profile.
 rim(B,rx,rz,rx*.83,rz*.81,'stone',.113,T,18);
 ellipse(B,0,0,rx*.82,rz*.80,'#387f7c',.103,T,18);
 if(far){B.cyl(.052*r,.076*r,.115*r,'bronze',0,.12+.058*r,0,6,0,0,0,T);B.cyl(.083*r,.052*r,.028*r,'stone',0,.12+.126*r,0,6,0,0,0,T);B.ico(.046*r,'#a6c7bf',0,.12+.176*r,0,[.7,1.2,.7],0,T);return;}
 // Two alternating curved highlight arcs made from one-band polygons, not
 // reflective geometry or an animated shader.
 const arc=(rr,a0,a1,w,c)=>{const p=[],q=[];for(let j=0;j<=9;j++){const a=a0+(a1-a0)*j/9;
 p.push([Math.cos(a)*rx*rr,Math.sin(a)*rz*rr]);q.push([Math.cos(a)*rx*(rr-w),Math.sin(a)*rz*(rr-w)]);}
 flat(B,p.concat(q.reverse()),c,.105,T);};
 arc(.70,.36,2.75,.045,'#71a5a1');arc(.52,3.6,5.8,.038,'#a4c4ad');
 B.cyl(.052*r,.076*r,.115*r,'bronze',0,.12+.058*r,0,7,0,0,0,T);
 B.cyl(.083*r,.052*r,.028*r,'stone',0,.12+.126*r,0,8,0,0,0,T);
 B.ico(.046*r,'#a6c7bf',0,.12+.176*r,0,[.7,1.2,.7],0,T);
 for(const [x,z,q] of [[-.16,.03,.08],[.13,-.11,.07],[.17,.08,.06]]){
  ellipse(B,x*r,z*r,q*r,q*r*.74,'#699b65',.108,T,8);
  for(let s=0;s<4;s++){const a=s*Math.PI/2;fl.geom(new THREE.OctahedronGeometry(.038*r,0),'#c97586',r*(x+.022*Math.cos(a)),.135,r*(z+.022*Math.sin(a)),0,a,0,[.83,.57,.83],T);}
 }
}
function parterre(B,F,fl,C,far){
 const {r,T}=C;
 // Four broad petal beds create a clearly composed central pattern on a
 // compact gravel clearing. It reads at map scale, not as tiny plant dots.
 for(let k=0;k<4;k++){
  const a=Math.PI*.25+k*Math.PI/2,x=Math.cos(a)*r*.215,z=Math.sin(a)*r*.159,rx=r*.205,rz=r*.108,p=outline(rx,rz,12).map(([u,v])=>[x+u*Math.cos(a)-v*Math.sin(a),z+u*Math.sin(a)+v*Math.cos(a)]);
  flat(B,p,k%2?'#55754c':'#526c4e',.070,T);
  const N=far?3:6;for(let j=0;j<N;j++){const t=(-.68+1.36*j/Math.max(1,N-1)),u=x+rx*t*Math.cos(a),v=z+rx*t*Math.sin(a),h=r*(.094+.018*(j%2));
   (far?B:fl).geom(new THREE.ConeGeometry(r*.045,h,5),'#48745b',u,.074+h*.48,v,0,a,0,[.87,1,.87],T);
   (far?B:fl).geom(new THREE.OctahedronGeometry(r*.041,0),k%2?'#e3c78c':'#9864ae',u,.077+h*.93,v,0,a,0,[.85,1.05,.85],T);
  }
 }
 ellipse(B,0,0,.065*r,.052*r,'#ba9261',.074,T,8);
}
function grove(B,F,fl,C,far){
 const {r,T}=C;
 // One sculptural specimen tree beyond the clearing centre. A pair of
 // open low stone benches frames the path-facing vista. It is low enough
 // to leave the interior exhibits visible across the safari lane.
 const z=r*.137,h=r*.51;
 ellipse(F,0,z,.26*r,.22*r,'#58654c',.054,T,14);
 B.cyl(.035*r,.062*r,h*.88,'darkwood',0,h*.44,z,7,0,0,0,T);
 if(!far)for(const s of [-1,1])B.beam([0,h*.49,z],[s*.15*r,h*.94,z+.025*r],r*.041,'wood',T,true);
 B.ico(.23*r,'#325c42',0,h*.87,z,[1.02,.73,.89],0,T);
 B.ico(.19*r,'#547b46',-.165*r,h*.85,z+.032*r,[.86,.87,.86],0,T);
 B.ico(.19*r,'#648a4c',.14*r,h*.91,z-.009*r,[.86,.87,.9],0,T);
 if(!far){
  fl.ico(.17*r,'#719650',0,h*1.04,z-.035*r,[1,.74,.9],0,T);
  for(const s of [-1,1])for(let j=0;j<3;j++){const a=j*1.4+s,px=s*.20*r+Math.sin(a)*.066*r,pz=z+.045*r+Math.cos(a)*.054*r;
   fl.geom(new THREE.OctahedronGeometry(.060*r,0),'#4b7850',px,.10+.03*(j%2),pz,.27*Math.cos(a),a,.3*Math.sin(a),[1.6,.82,.55],T);}
 }
 for(const s of [-1,1])B.box(.21*r,.065*r,.075*r,'stone',s*.32*r,.043*r,-.12*r,0,s*.28,0,T);
}
function pergola(B,F,fl,C,far){
 const {r,T}=C,w=.37*r,d=.25*r,h=.55*r;
 // An airy walk-through cedar pergola, deliberately roofless between slats.
 // The solid posts are small and all four thresholds remain legible.
 for(const s of [-1,1])for(const t of [-1,1]){
  B.box(.075*r,h,.075*r,'darkwood',s*w,h*.5,t*d,0,0,0,T);
  B.box(.12*r,.050*r,.12*r,'stone',s*w,.026*r,t*d,0,0,0,T);
 }
 for(const s of [-1,1]){
  B.box(.85*r,.075*r,.10*r,'wood',0,h,s*d,0,0,0,T);
  B.box(.095*r,.068*r,.58*r,'warmwood',s*w,h,0,0,0,0,T);
 }
 for(let j=0;j<(far?3:7);j++){const z=(-.25+.5*j/((far?3:7)-1))*r;
 B.box(.86*r,.035*r,.042*r,'darkwood',0,h+.048*r,z,0,0,0,T);
 }
 if(far)return;
 for(const s of [-1,1]){
  // Climbing flowering vine, low ornament on the beam and soft foliage on
  // the outward side. No large opaque roof or realtime shadows.
  for(let j=0;j<5;j++){const px=s*(w+.017*r),pz=d-.105*r*j,y=h*.23+j*(h*.16);
   fl.ico(.077*r, j%2?'#557e48':'#395f3d',px,y,pz,[.73,1.19,.86],0,T);
   fl.geom(new THREE.OctahedronGeometry(.042*r,0),'#ce8659',px+s*.035*r,y+.047*r,pz,0,j*.7,0,[.9,.69,1],T);}
  B.box(.065*r,.07*r,.37*r,'stone',s*.29*r,.060*r,0,0,0,0,T);
 }
}
function cairn(B,F,fl,C,far){
 const {r,T}=C;
 // An intentionally asymmetric limestone cairn/low herb spiral, fitting the
 // intimate small room rather than shrinking the large fountain.
 ellipse(F,0,0,.34*r,.24*r,'#7a806b',.057,T,12);
 const n=far?5:9;for(let j=0;j<n;j++){
 const a=-.6+j*2*Math.PI/n,k=.28-.14*j/n,x=Math.cos(a)*r*k,z=Math.sin(a)*r*k*.78;
 B.ico((.057+.023*Math.sin(j*.8))*r,j%2?SAND:'ivory',x,.056*r+j*.007*r,z,[1.18,.54,.86],0,T);
 if(!far&&j%2===0)fl.geom(new THREE.OctahedronGeometry(.059*r,0),'#7e97a2',x,.11*r+j*.007*r,z,0,a,0,[.75,1.08,.75],T);
 }
 B.ico(.14*r,'stone',0,.116*r,0,[1.08,.70,.89],0,T);
 B.ico(.095*r,SAND,.018*r,.236*r,-.01*r,[.91,.80,.91],0,T);
 B.ico(.055*r,'ivory',-.009*r,.34*r,.01*r,[.92,.73,1],0,T);
}
export function gardenCenterLayout(A,i){
 const c=HOME_GARDEN_CENTERS[i];if(!c?.enabled)return null;
 const C=center(A,c),{r,T,p,at}=C;
 const blocks=[];
 if(c.type==='pool')blocks.push([...p,.34*r]);
 if(c.type==='grove')blocks.push([...at(0,r*.137),.075*r]);
 if(c.type==='pergola')for(const s of [-1,1])for(const t of [-1,1])blocks.push([...at(s*.37*r,t*.25*r),.058*r]);
 if(c.type==='cairn')blocks.push([...p,.13*r]);
 // Entry is the pathward lip of the courtyard; center remains removable.
 return {id:c.id,type:c.type,p,rx:C.rx,rz:C.rz,entry:[p[0]-A.ox*C.rz,p[1]-A.oz*C.rz],colliders:blocks};
}
export function buildGardenCenter(B,F,flora,A,i,far=false){
 const c=HOME_GARDEN_CENTERS[i];if(!c?.enabled)return;
 const C=center(A,c);court(B,F,C,c,far);
 ({pool,parterre,grove,pergola,cairn}[c.type])?.(B,F,flora,C,far);
}
