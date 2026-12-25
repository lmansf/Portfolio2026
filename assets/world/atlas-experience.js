// Atlas · an illustrative RF field bench beside the Listening Garden.
// Public project is early ESP32 Wi-Fi sensing research (motion/stillness/
// direction/room). This is a fictional laboratory example, not captured
// data, a location estimator, or a demonstration of working hardware.
import { THREE as T } from './kit.js';
import { paintLit } from './models.js';
import { mergeGeometries } from './vendor/jsm/BufferGeometryUtils.js';

export const ATLAS_CENTER=[2.95,3.55],ATLAS_APPROACH=[2.95,2.77];
const MAT=new T.MeshStandardMaterial({vertexColors:true,roughness:.80,metalness:.06,emissive:'#35443c',emissiveIntensity:.14});
paintLit(MAT,.36);
const palette={wood:'#925d38',darkwood:'#583e2e',stone:'#acb1a4',ivory:'#e0d6b8',slate:'#53645e',ink:'#253c41',bronze:'#c79b5b',copper:'#bd8251',sage:'#6a9275',teal:'#88d9cd',amber:'#f3c487',wall:'#c3b39c',shadow:'#726b5a',subject:'#e6ae60'};
const color=c=>new T.Color(palette[c]||c);
function add(a,geom,c,x=0,y=0,z=0,rot=[0,0,0],scale=[1,1,1]){
 const g=geom.index?geom.toNonIndexed():geom;if(g!==geom)geom.dispose();g.scale(...scale);g.rotateX(rot[0]);g.rotateY(rot[1]);g.rotateZ(rot[2]);g.translate(x,y,z);
 const p=g.attributes.position,n=g.attributes.normal,cs=new Float32Array(p.count*3),col=color(c),v=new T.Color();for(let i=0;i<p.count;i++){v.copy(col).multiplyScalar(.9+Math.max(0,n?.getY(i)||0)*.10).toArray(cs,i*3);}g.setAttribute('color',new T.BufferAttribute(cs,3));if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(p.count*2),2));for(const k of Object.keys(g.attributes))if(!['position','normal','uv','color'].includes(k))g.deleteAttribute(k);a.push(g);
}
const box=(a,w,h,d,c,x,y,z,r=[0,0,0])=>add(a,new T.BoxGeometry(w,h,d),c,x,y,z,r);
const cyl=(a,r1,r2,h,c,x,y,z,n=10,r=[0,0,0])=>add(a,new T.CylinderGeometry(r1,r2,h,n),c,x,y,z,r);
const ico=(a,r,c,x,y,z,s=[1,1,1],n=0)=>add(a,new T.IcosahedronGeometry(r,n),c,x,y,z,[0,0,0],s);
const tor=(a,r,t,c,x,y,z,rot=[0,0,0],n=16)=>add(a,new T.TorusGeometry(r,t,4,n),c,x,y,z,rot);
function beam(a,p,q,w,c){const d=new T.Vector3(...q).sub(new T.Vector3(...p)),mid=new T.Vector3(...p).add(new T.Vector3(...q)).multiplyScalar(.5),g=new T.BoxGeometry(w,d.length(),w);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));add(a,g,c,...mid.toArray());}
function finish(a,name){const g=mergeGeometries(a);a.forEach(x=>x.dispose());if(!g)throw Error('Atlas batch failed');g.computeBoundingSphere();const m=new T.Mesh(g,MAT);m.name='WorkshopSliceDetailAtlas'+name;m.userData.noCollide=true;m.castShadow=false;m.receiveShadow=false;return m;}
function skin(parent){
 const a=[];
 // Splayed oak trestle, inset bronze joinery and slate working surface.
 box(a,1.48,.075,.88,'stone',0,.048,0);box(a,1.41,.050,.81,'shadow',0,.105,0);
 for(const side of [-1,1]){box(a,.12,.26,.52,'darkwood',side*.53,.235,0);box(a,.17,.045,.62,'wood',side*.53,.13,0);
  beam(a,[side*.53,.17,-.21],[side*.34,.33,.18],.045,'wood');box(a,.16,.034,.57,'bronze',side*.53,.345,0);}
 box(a,1.48,.075,.88,'wood',0,.382,0);box(a,1.44,.028,.84,'bronze',0,.432,0);
 box(a,1.38,.025,.78,'slate',0,.457,0);
 // Corridor floor and stone edges; a short wall occludes the subject.
 for(let i=0;i<8;i++)box(a,.15,.012,.48,i%2?'stone':'ivory',-.55+i*.155,.478,-.045);
 // The central illustrative field is distinguished from the two outer approach pads.
 // These inlays mark a demonstration region, not a measured RF boundary.
 for(const x of [-.32,.32])box(a,.025,.009,.53,'teal',x,.491,-.045);
 for(const x of [-.58,.58])box(a,.21,.008,.12,'sage',x,.491,-.16);
 for(const z of [-.37,.36])box(a,1.32,.035,.045,'shadow',0,.496,z);
 box(a,.67,.028,.20,'stone',0,.494,-.045);
 for(let row=0;row<4;row++){
  const yy=.52+row*.092;for(let i=0;i<3;i++){
   const x=(i-1)*.209;box(a,.201,.086,.080,(i+row)%3?'wall':'ivory',x,yy,.012);
   box(a,.20,.013,.083,'shadow',x,yy-.043,.012);
  }
 }
 box(a,.67,.029,.105,'bronze',0,.856,.012);
 // Backed plaque on two bronze struts, no floating caption.
 for(const side of [-1,1])box(a,.045,.16,.07,'bronze',side*.30,.91,.008);
 box(a,.85,.205,.042,'darkwood',0,.987,.021);box(a,.81,.187,.028,'bronze',0,.987,.05);
 // Receiver instrument in the horizontal front fascia. Dark face and
 // brass separator hold the coarse non-numerical A/B envelope displays.
 box(a,1.30,.255,.052,'ink',0,.316,.462);box(a,1.28,.024,.063,'bronze',0,.443,.477);
 box(a,1.20,.058,.033,'wood',0,.158,.418);
 // Three fixed miniature board housings. These illustrative modules are
 // not electronics diagrams; each has a distinct light-colored badge.
 for(const [i,x,z] of [[0,-.56,.225],[1,.56,.225],[2,.56,-.34]]){
  box(a,.17,.033,.17,'darkwood',x,.502,z);box(a,.145,.055,.13,'ink',x,.547,z);box(a,.123,.017,.112,'sage',x,.583,z);
  box(a,.070,.012,.065,'ink',x,.602,z-.014);for(let j=0;j<3;j++){box(a,.014,.014,.025,'bronze',x-.052+j*.052,.609,z+.044);}
  box(a,.055,.017,.028,i===0?'ivory':i===1?'teal':'amber',x,.615,z+.004);
  beam(a,[x-.06,.58,z-.05],[x-.06,.72,z-.05],.018,'bronze');beam(a,[x-.06,.72,z-.05],[x+.037,.72,z-.05],.018,'bronze');
  beam(a,[x+.037,.72,z-.05],[x+.037,.63,z-.05],.018,'bronze');
 }
 // A narrow rear conveyor, teal tread and a padded side catch tray.
 // The machine is miniature stage scenery; the illustrative sensor response
 // models only the cat, not this conveyor or cup.
 box(a,1.29,.037,.17,'darkwood',0,.497,-.164);
 box(a,1.26,.014,.145,'ink',0,.523,-.164);
 for(const z of [-.246,-.082])box(a,1.29,.021,.012,'bronze',0,.518,z);
 for(const x of [-.62,.62])cyl(a,.032,.032,.15,'bronze',x,.515,-.164,10,[Math.PI/2,0,0]);
 // A short connected left feeder puts the little blue cup visibly in
 // front of the wall edge, still behind the front radio instrument.
 box(a,.31,.033,.105,'darkwood',.495,.514,-.020);box(a,.30,.013,.085,'ink',.495,.537,-.020);
 for(const z of [-.069,.029])box(a,.31,.015,.012,'bronze',.495,.542,z);
 // No catch tray: this tiny fictional cup falls visibly past the table edge.
 // Kept clear of the path; the wheel is a physical object with a generous
 // raycast target rather than a new floating button over the world.
 cyl(a,.095,.115,.065,'darkwood',.51,.485,.31,12);cyl(a,.079,.092,.047,'bronze',.51,.543,.31,12);
 parent.add(finish(a,'Workbench'));
 const w=[];tor(w,.077,.018,'bronze',0,0,0,[Math.PI/2,0,0],16);for(const angle of [0,Math.PI/2])box(w,.152,.020,.024,'ivory',0,0,0,[0,angle,0]);cyl(w,.031,.031,.031,'copper',0,0,0,8);const wheel=finish(w,'SweepWheel');wheel.position.set(.51,.594,.31);wheel.userData.atlasControl=true;parent.add(wheel);
 return wheel;
}
function labels(parent){
 const c=document.createElement('canvas');c.width=512;c.height=256;let q=c.getContext('2d');
 const rows=[['ATLAS','RADIOS ALWAYS LISTENING'],['ILLUSTRATIVE SIGNAL','SYNTHETIC · NOT LIVE']];for(let i=0;i<2;i++){const y=128*i;q.fillStyle='#243c3c';q.fillRect(0,y,512,128);q.strokeStyle='#bc9257';q.lineWidth=4;q.strokeRect(7,y+7,498,114);q.fillStyle='#fff0d3';q.textAlign='center';q.font='700 '+(i?40:54)+'px Georgia,serif';q.fillText(rows[i][0],256,y+57);q.fillStyle='#abddce';q.font='700 25px system-ui,sans-serif';q.fillText(rows[i][1],256,y+100);}
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;
 const specs=[[.78,.17,0,.987,.068],[1.12,.060,0,.158,.44]],geos=[];
 for(let i=0;i<2;i++){const [w,h,x,y,z]=specs[i],g=new T.PlaneGeometry(w,h),uv=g.attributes.uv;for(let j=0;j<uv.count;j++)uv.setY(j,1-(i+(1-uv.getY(j)))/2);g.translate(x,y,z);geos.push(g);}
 const m=new T.Mesh(mergeGeometries(geos),new T.MeshBasicMaterial({map:tex,toneMapped:false}));geos.forEach(g=>g.dispose());m.name='WorkshopSliceDetailAtlasPlaques';m.userData.noCollide=true;parent.add(m);
}
// Ragamuffin V8 · sculpted tortoiseshell character, revised for dusk readability. One continuous broad
// wedge head, eyelids inset on the actual skull surface, robust elongated
// torso and a softly layered ruff. Animation ranges and physical scene
// remain unchanged. The almond eyes are surface patches, not eyeball beads.
function testSubject(parent){
 const a=[],parts=[],fur='#4a3932',dark='#362d2c',cream='#a57d60',nose='#31272b',pink='#8a6057';
 const charcoal=color('#403638'),espresso=color('#5b4236'),chestnut=color('#8d6044'),tan=color('#bc895f'),ivory=color('#d2a77e'),furC=new T.Color();
 // Broad softly irregular tortie regions. Mostly black/espresso and warm
 // deep brown with small tan islands, never uniform stripes or bright noise.
 function patch(g,soft=0){const p=g.attributes.position,c=g.attributes.color,n=g.attributes.normal;for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),v=Math.sin(x*22+y*18+Math.sin(z*24)*1.45)+.63*Math.cos(z*32-x*12+y*7)+.26*Math.sin(y*49+z*22)+.80*Math.exp(-((x+.085)**2+(y-.10)**2+(z-.045)**2)/.0024)+.43*Math.exp(-((x-.072)**2+(y-.135)**2+(z+.044)**2)/.0011);
  const ramp=(v,a,b)=>T.MathUtils.smoothstep(v,a,b);
  furC.copy(charcoal).lerp(espresso,ramp(v,-.85,-.24)).lerp(chestnut,ramp(v,.05,.70)).lerp(tan,ramp(v,1.04,1.60)*.82);
  // Hand-painted warm underfur on limited cheek/neck shapes, while keeping
  // the coat dark. Directional highlight reveals the plush shape at dusk.
  if(soft)furC.lerp(ivory,soft*.69);
  // Warm directional fur-lock accents: broad on the side facing a visitor,
  // narrow on the chest and cheek; preserve dark base masses.
  const edge=Math.pow(Math.max(0,Math.abs(n.getZ(i))*.60+n.getY(i)*.40),2);
  furC.lerp(chestnut,edge*.075).multiplyScalar(.98+.13*Math.max(0,n.getY(i)));c.setXYZ(i,furC.r,furC.g,furC.b);
 }}
 const begin=pivot=>({start:a.length,pivot}),end=p=>{p.end=a.length;parts.push(p);};
 const shape=(r,c,x,y,z,scale,n=1)=>ico(a,r,c,x,y,z,scale,n);
 // Continuous loft follows measured cat proportions with rounded wedge
 // cross sections. Smooth normals across the ring: no ball-like seams.
 function loft(profile,n=18){
  const pos=[],index=[];
  for(const [x,y,h,w] of profile)for(let i=0;i<n;i++){const t=i*Math.PI*2/n;pos.push(x,y+h*Math.cos(t),w*Math.sin(t));}
  for(let k=0;k<profile.length-1;k++)for(let i=0;i<n;i++){const x=k*n+i,y=k*n+(i+1)%n,u=x+n,v=y+n;index.push(x,y,u,y,v,u);}
  const cap0=pos.length/3;pos.push(profile[0][0],profile[0][1],0);const cap1=pos.length/3,p=profile.at(-1);pos.push(p[0],p[1],0);
  for(let i=0;i<n;i++){const j=(i+1)%n;index.push(cap0,j,i,cap1,(profile.length-1)*n+i,(profile.length-1)*n+j);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals();return g;
 }
 // Robust body with sloping shoulder and full chest, deliberately no
 // floating separate hip spheres. Fur grows around the body via short,
 // broad teardrop clumps at ruff, flanks and cheeks rather than spikes.
 const torso=[[-.137,.119,.009,.009],[-.125,.119,.037,.035],[-.108,.122,.055,.050],[-.086,.124,.066,.058],[-.054,.132,.063,.058],[-.021,.133,.064,.056],[.012,.135,.061,.052],[.043,.140,.062,.050],[.068,.143,.060,.050],[.089,.146,.050,.042],[.101,.150,.026,.026]];
 add(a,loft(torso,18),fur);patch(a.at(-1));
 shape(.058,fur,.063,.143,0,[.75,1.04,.91],1);patch(a.at(-1),.20);
 shape(.043,cream,.082,.091,0,[.69,1.06,.87],1);patch(a.at(-1),.37);
 for(const s of [-1,1]){shape(.038,fur,-.060,.095,s*.029,[1.26,.80,.65],1);patch(a.at(-1));shape(.037,fur,.052,.120,s*.033,[.82,.97,.68],1);patch(a.at(-1),s===1?.20:.27);}
 const head=begin([.078,.149,0]);
 // Broad rounded forehead and substantial cheeks. Wedge width changes
 // gradually into the tiny muzzle, which makes a convincing face profile.
 const skull=[ [.047,.172,.030,.037],[.057,.176,.046,.055],[.070,.180,.056,.065],[.087,.180,.060,.071],[.104,.178,.058,.073],[.118,.174,.052,.069],[.129,.169,.046,.064],[.140,.161,.039,.055],[.148,.152,.028,.043],[.153,.146,.018,.028],[.157,.145,.006,.009] ];
 const skullMesh=loft(skull,24),surface=skullMesh.index.array.slice(),sp=skullMesh.attributes.position.array.slice();
 add(a,skullMesh,fur);patch(a.at(-1));
 // Project the eye patch against the actual triangulated skull, not a
 // guessed outer sphere. Barycentric interpolation chooses the visible
 // surface, giving the lids a proper recessed impression.
 function faceZ(x,y){
  let best=-Infinity;
  for(let i=0;i<surface.length;i+=3){
   const a=surface[i]*3,b=surface[i+1]*3,c=surface[i+2]*3,ax=sp[a],ay=sp[a+1],ux=sp[b]-ax,uy=sp[b+1]-ay,vx=sp[c]-ax,vy=sp[c+1]-ay,det=ux*vy-uy*vx;
   if(Math.abs(det)<1e-10)continue;
   const dx=x-ax,dy=y-ay,u=(dx*vy-dy*vx)/det,v=(ux*dy-uy*dx)/det;
   if(u<-.0001||v<-.0001||u+v>1.0001)continue;
   best=Math.max(best,sp[a+2]+u*(sp[b+2]-sp[a+2])+v*(sp[c+2]-sp[a+2]));
  }
  return best===-Infinity?null:best;
 }
 // One nonoverlapping nested almond mesh. Dark espresso iris and eyelid
 // boundary are shared vertices, so there are no stacked/bug-eyed beads.
 function darkEye(side){
  const N=24,cx=.130,cy=.1855,rx=.0142,ry=.0145,rad=[.14,.33,.55,.73,.88,1],pos=[],cols=[],idx=[];
  const shades=['#29202a','#60443b','#63453b','#33262c','#473236',side===1?'#74604c':'#8e664f'].map(color);
  const point=(f,t)=>{const u=Math.cos(t),v=Math.sin(t);let x=cx+rx*f*u,y=cy+ry*f*v*Math.pow(Math.max(0,1-Math.abs(u)),.10)+.10*(x-cx),z=faceZ(x,y);while(z===null){x=cx+(x-cx)*.94;y=cy+(y-cy)*.94;z=faceZ(x,y);}return [x,y,side*(z+.0023)]};
  pos.push(cx,cy,side*(faceZ(cx,cy)+.0023));cols.push(shades[0].r,shades[0].g,shades[0].b);
  for(let k=0;k<rad.length;k++)for(let i=0;i<N;i++){
   const t=i*Math.PI*2/N,p=point(rad[k],t),C=shades[k].clone();
   // Tiny warm reflection painted into the dark iris, not a glowing disk.
   if(k===1&&i>=2&&i<=4)C.lerp(color('#dcc29a'),.78);
   pos.push(...p);cols.push(C.r,C.g,C.b);
  }
  const tri=(a,b,c)=>side>0?idx.push(a,b,c):idx.push(a,c,b);
  for(let i=0;i<N;i++)tri(0,1+i,1+(i+1)%N);
  for(let k=0;k<rad.length-1;k++)for(let i=0;i<N;i++){const a=1+k*N+i,b=1+k*N+(i+1)%N;tri(a,a+N,b);tri(b,a+N,b+N);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.setIndex(idx);geo.computeVertexNormals();
  const flat=geo.toNonIndexed();geo.dispose();flat.setAttribute('uv',new T.BufferAttribute(new Float32Array(flat.attributes.position.count*2),2));a.push(flat);
 }
 // Rounded triangular ear, long low-polygon furnishings and a soft edge.
 function ear(side){
  const points=[[.057,.213,.016],[.061,.239,.023],[.071,.268,.038],[.080,.273,.047],[.092,.265,.056],[.104,.239,.067],[.108,.215,.057],[.090,.213,.025]],
    ring=points.map(([x,y,z])=>[x,y,side*z]),front=[.106,.240,side*.043],back=[.064,.242,side*.043],P=[];
  const tri=(p,q,r)=>P.push(...p,...q,...r);
  for(let i=0;i<ring.length;i++){const j=(i+1)%ring.length;if(side>0){tri(front,ring[i],ring[j]);tri(back,ring[j],ring[i]);}else{tri(front,ring[j],ring[i]);tri(back,ring[i],ring[j]);}}
  const mesh=new T.BufferGeometry();mesh.setAttribute('position',new T.Float32BufferAttribute(P,3));mesh.computeVertexNormals();add(a,mesh,fur);patch(a.at(-1));
  shape(.016,'#77544b',.106,.242,side*.043,[.32,.98,.69],1);
  shape(.014,fur,.107,.220,side*.050,[.50,.64,.82],1);patch(a.at(-1),.14);
 }
 for(const side of [-1,1]){
  // Cheek fur sweeps backwards below eye socket, and the muzzle is
  // deliberately subdued. The darker face has a little warm contrast.
  shape(.039,fur,.098,.148,side*.046,[.82,.77,.72],1);patch(a.at(-1),side===1?.16:.31);
  shape(.026,cream,.141,.138,side*.025,[.55,.72,.94],1);patch(a.at(-1),side===1?.27:.36);
  ear(side);
  darkEye(side);
 }
 // Short puffy muzzle, separate little triangular nose (not a black ball);
 // fine mouth seam makes a coy, relaxed expression at close view.
 shape(.024,cream,.140,.123,0,[.63,.64,1.02],1);patch(a.at(-1),.35);
 const np=[.158,.152,-.011,.158,.152,.011,.161,.140,0,.165,.150,0],ng=new T.BufferGeometry();ng.setAttribute('position',new T.Float32BufferAttribute(np,3));ng.setIndex([0,2,3,3,2,1,0,3,1]);ng.computeVertexNormals();add(a,ng,nose);
 for(const side of [-1,1]){const curve=new T.CatmullRomCurve3([[.161,.140,0],[.157,.133,side*.003],[.153,.129,side*.011],[.149,.132,side*.021]].map(p=>new T.Vector3(...p)));add(a,new T.TubeGeometry(curve,5,.0013,4,false),'#392a2b');}
 end(head);
 const legs=[];for(const x of [-.082,.077])for(const z of [-.037,.037]){const leg=begin([x,.102,z]);shape(.028,fur,x,.078,z,[.84,.98,.77],1);patch(a.at(-1));cyl(a,.018,.014,.054,fur,x,.045,z,9);patch(a.at(-1));shape(.022,cream,x+.010,.022,z,[1.12,.56,.93],1);patch(a.at(-1),.22);end(leg);legs.push(leg);}
 // A long plume, thicker through its middle and smoothly tapered at the
 // tip. Curved lift gives the character's slow tail sweep a distinct shape.
 const tail=begin([-.106,.139,0]);const curve=new T.CatmullRomCurve3([[-.106,.139,0],[-.145,.162,0],[-.170,.209,.004],[-.176,.246,.009],[-.159,.277,.012],[-.134,.288,.014]].map(p=>new T.Vector3(...p)));
 const segments=12,radial=8,plume=new T.TubeGeometry(curve,segments,.024,radial,false),pp=plume.attributes.position,pv=new T.Vector3();
 for(let i=0;i<=segments;i++){const f=i/segments,c=curve.getPointAt(f),k=.42+.68*Math.sin(Math.PI*Math.pow(f,.84));for(let j=0;j<=radial;j++){const n=i*(radial+1)+j;pv.fromBufferAttribute(pp,n).sub(c).multiplyScalar(k).add(c);pp.setXYZ(n,pv.x,pv.y,pv.z);}}plume.computeVertexNormals();add(a,plume,fur);patch(a.at(-1));shape(.011,fur,-.134,.288,.014,[.77,.88,.95],1);patch(a.at(-1),.04);end(tail);
 const counts=a.map(g=>g.attributes.position.count),offsets=[0];for(const n of counts)offsets.push(offsets.at(-1)+n);const m=finish(a,'TestSubject');
 // Single opaque character draw, no realtime lights. A slight warm painted
 // fill makes dark fur readable under the actual dusk sky, not tan/white.
 m.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.83,metalness:0,emissive:'#382d28',emissiveIntensity:.08});paintLit(m.material,.58);m.userData.live=true;m.position.set(-.54,.49,-.14);parent.add(m);
 const geo=m.geometry,pos=geo.attributes.position,normal=geo.attributes.normal,restP=pos.array.slice(),restN=normal.array.slice(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3();pos.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage);
 function rotate(part,x,y,z,stretch=1){q.setFromEuler(e.set(x,y,z));const [px,py,pz]=part.pivot;for(let i=offsets[part.start];i<offsets[part.end];i++){const j=i*3;v.set(restP[j]-px,(restP[j+1]-py)*stretch,restP[j+2]-pz).applyQuaternion(q);pos.setXYZ(i,v.x+px,v.y+py,v.z+pz);v.set(restN[j],restN[j+1]/stretch,restN[j+2]).normalize().applyQuaternion(q);normal.setXYZ(i,v.x,v.y,v.z);}}
 let last='';m.userData.animateCat=(mode,clock,gesture=0)=>{const dynamic=['walk','meerkat','crouch','jump','swat','hop','groom'].includes(mode),key=dynamic?mode+':'+clock+':'+gesture:mode;if(key===last)return;last=key;
  const walk=mode==='walk',w=walk?gesture:clock*11.0,stand=mode==='meerkat',sit=mode==='sit',jump=mode==='jump'||mode==='hop',crouch=mode==='crouch',swat=mode==='swat',groom=mode==='groom';
  for(let i=0;i<4;i++){let rz=0,rx=0;const front=i>=2;if(walk){rz=Math.sin(w+((i===0||i===3)?0:Math.PI))*.37;}else if(stand){rz=front?-.82:-.84;rx=front?(i===2?.13:-.13):0;}else if(sit){rz=front?-.70:.46;}else if(crouch){rz=front?-.30:.38;}else if(jump){rz=front?mixPose(-.65,.30,gesture):mixPose(.58,-.35,gesture);}else if(swat&&i===3){rz=.72*Math.sin(Math.PI*gesture);rx=-.55*Math.sin(Math.PI*gesture);}else if(groom&&i===3){rz=1.18+.15*Math.sin(clock*6);rx=-.20;}rotate(legs[i],rx,0,rz,sit&&front?1.75:1);}
  const look=stand?(gesture<.52?-.24:Math.sin((gesture-.52)*Math.PI*4)*.35):groom?-.15:swat?.20:walk?Math.sin(clock*2.1)*.12:0;
  const dip=stand?(-.89+(gesture<.52?-.09:0))*Math.min(1,gesture/.22):sit?-.58:crouch?-.15:jump?-.12:swat?-.12:groom?-.42+.08*Math.sin(clock*5):walk?-.08-.09*Math.abs(Math.sin(clock*2.5)):0;
  rotate(head,0,look,dip);rotate(tail,0,walk?Math.sin(clock*4)*.19:stand?.12:0,stand?-1.0:sit?-.50:crouch?-.18:jump?-.30:groom?-.20:walk?Math.sin(clock*2.1)*.10:0);pos.needsUpdate=true;normal.needsUpdate=true;
 };
 function mixPose(a,b,f){return a+(b-a)*Math.max(0,Math.min(1,f));}
 // Exact paw contact: compute minimum transformed y from the actual
 // articulated mesh, not a conservative rotated bounding box.
 m.userData.floorOffset=(roll,sy)=>{let y=Infinity;const C=Math.cos(roll),S=Math.sin(roll);for(let i=0;i<pos.count;i++)y=Math.min(y,pos.getX(i)*S+pos.getY(i)*sy*C);return -y;};
 geo.boundingSphere=new T.Sphere(new T.Vector3(-.01,.16,0),.30);return m;
}
// A single extra opaque moving-prop batch: moving tread markings, a cup
// with a thick rim and soft catch tray, and a gentle rising padded platform.
function conveyorProps(parent){
 const a=[],parts=[],part=(kind,center,fn)=>{const first=a.length;fn();parts.push({kind,center,first,last:a.length});};
 for(let i=0;i<10;i++){const x=-.57+i*.126;part('tread',[x,0,0],()=>box(a,.018,.006,.126,'sage',x,.533,-.164));}
 for(let i=0;i<4;i++){const x=.63-i*.075;part('feed',[x,0,0],()=>box(a,.014,.006,.075,'sage',x,.546,-.020));}
 part('cup',[0,0,0],()=>{cyl(a,.040,.030,.082,'#429fb4',0,.043,0,12);tor(a,.036,.007,'ivory',0,.084,0,[Math.PI/2,0,0],12);tor(a,.025,.006,'ivory',.041,.045,0,[0,Math.PI/2,0],10);cyl(a,.034,.034,.005,'ink',0,.085,0,12);});

 const offsets=[0];for(const g of a)offsets.push(offsets.at(-1)+g.attributes.position.count);const m=finish(a,'ConveyorAction');m.userData.live=true;m.raycast=()=>{};parent.add(m);const geo=m.geometry,p=geo.attributes.position,n=geo.attributes.normal,rp=p.array.slice(),rn=n.array.slice();p.setUsage(T.DynamicDrawUsage);n.setUsage(T.DynamicDrawUsage);geo.boundingSphere=new T.Sphere(new T.Vector3(-.08,.37,-.12),1.11);let last='';
 function update(t,cup,lift){const key=[t,...cup,lift].join(',');if(key===last)return;last=key;for(const r of parts){const x0=r.center[0];let dx=0,dy=0,dz=0,angle=0,scale=1;if(r.kind==='tread')dx=((x0+.63-t*1.26)%1.26+1.26)%1.26-.63-x0;else if(r.kind==='feed')dx=((x0-.35-t*.30)%.30+.30)%.30+.35-x0;else if(r.kind==='cup'){[dx,dy,dz,angle,scale=1]=cup;}else if(r.kind==='lift')dy=lift;else if(r.kind==='ram')dy=lift*.48;const c=Math.cos(angle),s=Math.sin(angle);for(let i=offsets[r.first];i<offsets[r.last];i++){const j=i*3,x=rp[j],y=rp[j+1],z=rp[j+2];p.setXYZ(i,(x*c-y*s)*scale+dx,(x*s+y*c)*scale+dy,z*scale+dz);const nx=rn[j],ny=rn[j+1],nz=rn[j+2];n.setXYZ(i,nx*c-ny*s,nx*s+ny*c,nz);}}p.needsUpdate=true;n.needsUpdate=true;}
 return update;
}
// One front-center visual, not three redundant graphs. Cat-like outline
// is an illustrative metaphor for a motion event, NOT measured body shape
// or location. Actual cat translation gates energy in tick below.
const CAT_TRACE=[[-.47,.13],[-.53,.29],[-.47,.43],[-.36,.40],[-.35,.28],[-.34,.10],[-.23,.14],[-.02,.13],[.12,.18],[.18,.34],[.22,.48],[.27,.32],[.33,.45],[.36,.25],[.47,.14],[.44,.06],[.36,.02],[.32,-.34],[.25,-.34],[.22,-.10],[.04,-.14],[-.02,-.34],[-.12,-.34],[-.15,-.10],[-.28,-.05],[-.35,.06],[-.47,.13]];
function singleSignal(parent){
 const N=CAT_TRACE.length-1,positions=new Float32Array(N*18),cols=new Float32Array(N*18),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));g.setAttribute('color',new T.BufferAttribute(cols,3).setUsage(T.DynamicDrawUsage));g.boundingSphere=new T.Sphere(new T.Vector3(0,.316,.498),.70);const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:T.DoubleSide}));mesh.name='WorkshopSliceDetailAtlasIllustrativeSignal';mesh.userData.noCollide=true;mesh.userData.live=true;mesh.raycast=()=>{};parent.add(mesh);const low=color('#77bdba'),hi=color('#f3d298'),cc=new T.Color();
 function update(t,e){const morph=Math.max(0,Math.min(1,(e-.10)/.62)),blend=morph*morph*(3-2*morph);let k=0;const point=i=>{const f=i/N,[cx,cy]=CAT_TRACE[i],x0=(f-.5)*.56,y0=.011*Math.sin(i*1.7+t*2.1);return[x0+(cx*.66-x0)*blend,.316+y0+(cy*.25-y0)*blend];};
 for(let i=0;i<N;i++){let [ax,ay]=point(i),[bx,by]=point(i+1);let dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1;const half=.0035+.0065*blend,nx=-dy/L*half,ny=dx/L*half;
  // Broken carrier segments only join once motion meaningfully disturbs the
  // sample: quiet is unobtrusive; the complete symbolic profile is obvious.
  const gap=(i%5===2||i%5===3)?(1-blend)*.95:0;ax+=dx*gap*.50;ay+=dy*gap*.50;bx-=dx*gap*.50;by-=dy*gap*.50;cc.copy(low).lerp(hi,blend).multiplyScalar(.82+.18*blend);for(const q of [[ax+nx,ay+ny],[ax-nx,ay-ny],[bx+nx,by+ny],[ax-nx,ay-ny],[bx-nx,by-ny],[bx+nx,by+ny]]){positions[k]=q[0];cols[k++]=cc.r;positions[k]=q[1];cols[k++]=cc.g;positions[k]=.497;cols[k++]=cc.b;}}
 g.attributes.position.needsUpdate=true;g.attributes.color.needsUpdate=true;
 }return update;
}
export function createAtlasBench(parent,wrap,{requestDraw=()=>{},onEvent=()=>{},isReduced=()=>false,onApproach=()=>{}}={}){
 const group=new T.Group();group.name='WorkshopSliceDetailAtlasBench';group.position.set(ATLAS_CENTER[0],0,ATLAS_CENTER[1]);group.rotation.y=Math.PI;
 group.userData.colliders=[[-.43,0,.36],[0,0,.36],[.43,0,.36]];parent.add(group);
 const wheel=skin(group);wheel.scale.setScalar(1.28);labels(group);const subject=testSubject(group);
 // The ground cat was a decorative orbit (no project click handler). The
 // same orange character now lives here; remove the obsolete orbit/proxy.
 const legacy=parent.userData.ws?.userData;if(legacy?.cat){legacy.cat.removeFromParent();legacy.cat=null;}
 const updateSignal=singleSignal(group);
 // Only the wheel is an interaction hit. It is the same physical object
 // on desktop and touch, with one larger invisible sibling hitbox.
 const hit=new T.Mesh(new T.BoxGeometry(.42,.26,.36),new T.MeshBasicMaterial({visible:false}));
 hit.name='WorkshopSliceDetailAtlasSweepHit';hit.position.copy(wheel.position);hit.userData.atlasControl=true;hit.userData.noCollide=true;group.add(hit);
 const btn=document.createElement('button');btn.type='button';btn.className='tw-atlas-scan';btn.hidden=true;
 btn.style.cssText='position:absolute;z-index:16;transform:translate(-50%,-50%);max-width:210px;min-width:132px;padding:8px 13px;border-radius:13px;border:1px solid #a0cfc0;background:#233c3d;color:#fff0d5;font:700 14px system-ui,sans-serif;box-shadow:0 3px 9px #101d265e;text-align:center;cursor:pointer;pointer-events:auto;touch-action:manipulation';
 const action=document.createElement('span'),status=document.createElement('small');action.style.display='block';status.style.cssText='display:block;margin-top:2px;color:#bce1cd;font:600 10px system-ui,sans-serif';status.setAttribute('aria-live','polite');btn.append(action,status);wrap.append(btn);
 // Seconds on the demonstration clock, not estimates from actual hardware.
 const propPose=conveyorProps(group);
 const HOME=[-1.09,.027,-.22],CORNER=[-1.07,.027,-.48],DECK=.535,GROUND=.027;
 const ARRANGE=1.5,STAND=3.75,DOWN=4.25,WAIT=4.95,JUMP=5.72,SWAT=6.65,FALL=7.45,BOARD=8.10,HALT=10.2,RESUME=11.9,ARRIVE=15.05,SEAT=16.0,HOP=16.85,RETURN=21.0,GROOM=22.0,REPLACE=22.85,END=24.0,LAG=.44,BASE=.10;
 let phase='quiet',progress=0,direction=1,energy=BASE,t=0,active=false,near=false,allowed=false,passes=0,lastText='',discover=false,resident=false,elapsed=0,running=false,paused=false,responseAge=0,stage=-1,animalX=-HOME[0],animalY=HOME[1],animalZ=HOME[2],walking=false,poseMode='rest',movement=0,belt=0,cup=[.63,.549,-.02,0,1],lift=0,yaw=Math.PI,roll=0,sy=1,gesture=0,gaitPhase=0,idleAge=0,origin=[...HOME,0];
 const anchor=new T.Vector3(),projected=new T.Vector3();let projectTag=null,tagMuted=false;
 const rows=[['baseline',0,BASE],['outside',1,BASE],['meerkat',2.5,BASE],['crouch',4.6,BASE],['jump',5.38,BASE],['swat',7.05,BASE],['cupgone',7.85,BASE],['board',8.3,BASE],['disturbance',9.4,.86],['stillInside',11.7,BASE],['disturbance',13,.86],['seat',15.65,BASE],['hop',16.45,BASE],['returning',19,BASE],['groom',21.6,BASE],['replace',22.4,BASE],['quiet',END,BASE]];
 function updateTag(){const mute=near&&allowed&&(running||isReduced()&&stage>=0&&stage<rows.length-1);if(mute&&!projectTag)projectTag=[...(wrap.querySelectorAll?.('.tw-extag')||[])].find(el=>el.textContent==='Wi-Fi Cat Finder');if(projectTag&&mute!==tagMuted){projectTag.style.visibility=mute?'hidden':'';tagMuted=mute;}}
 const statusLabel=()=>({quiet:'Quiet baseline · synthetic cat example',baseline:'Cup moves · radios always on',outside:'Cat moving outside example field',meerkat:'Curious cat stands to inspect',crouch:'A moment of anticipation',jump:'Cat jumps up onto the belt',swat:'The cup tumbles off the table',cupgone:'Cup gone · cat unbothered',board:'Cat sits on the moving belt',entering:'Cat enters · waiting for response',disturbance:'Cat carried · motion disturbance',hesitating:'Cat still inside · signal settles',stillInside:'Cat still inside · quiet baseline',leaving:'Cat outside example field · settling',seat:'Cat sits at far side',hop:'Cat hops down gently',returning:'Cat wanders back on ground',groom:'A very unbothered cat · outside field',replace:'New cup lands softly · radios quiet',paused:energy>.25?'Cat paused · signals settling':'Cat paused · quiet baseline'}[phase]||'Synthetic example');
 function text(){updateTag();const next=!near?'Visit Atlas field bench ↗':isReduced()?(stage<0||stage===rows.length-1?'Start example':'Next observation'):paused?'Resume cat':running?'Pause cat':'Start cat trial';const sub=!near?'Watch two Wi-Fi links react':statusLabel();if(next+'|'+sub!==lastText){lastText=next+'|'+sub;action.textContent=next;status.textContent=sub;btn.setAttribute('aria-label',next+'. '+sub+'. Keyboard: F.');}}
 const mix=(a,b,x)=>a+(b-a)*Math.max(0,Math.min(1,x)),ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);},angle=(a,b,f)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*ease(f);
 function positionForTime(){const e=elapsed;let x=HOME[0],y=GROUND,z=HOME[2],mode='rest';yaw=0;roll=0;sy=1;gesture=0;
  if(e<ARRANGE){const f=e/ARRANGE;x=mix(origin[0],CORNER[0],ease(f));y=GROUND;z=mix(origin[2],CORNER[2],ease(f));yaw=angle(origin[3],-.52,f);mode='walk';}
  else if(e<STAND){x=CORNER[0];z=CORNER[2];yaw=-.52;gesture=(e-ARRANGE)/(STAND-ARRANGE);roll=1.26*ease(gesture/.22);mode='meerkat';}
  else if(e<DOWN){const f=(e-STAND)/(DOWN-STAND);x=CORNER[0];z=CORNER[2];yaw=-.52;roll=1.26*(1-ease(f));mode='meerkat';gesture=1;}
  else if(e<WAIT){x=CORNER[0];z=CORNER[2];yaw=-.52;mode='crouch';sy=.84;roll=-.10;}
  else if(e<JUMP){const f=(e-WAIT)/(JUMP-WAIT);x=mix(CORNER[0],-.54,f);z=mix(CORNER[2],-.164,f);y=mix(GROUND,DECK,f)+.255*Math.sin(Math.PI*f);yaw=angle(-.52,0,f);roll=.32*Math.sin(Math.PI*f);mode='jump';gesture=f;}
  else if(e<SWAT){x=mix(-.54,-.43,(e-JUMP)/(SWAT-JUMP));z=-.164;y=DECK;yaw=0;mode='walk';}
  else if(e<FALL){x=-.43;z=-.164;y=DECK;mode='swat';gesture=(e-SWAT)/(FALL-SWAT);}
  else if(e<BOARD){x=-.43;z=-.164;y=DECK;mode='sit';roll=.70*ease((e-FALL)/(BOARD-FALL));}
  else if(e<HALT){x=mix(-.43,-.04,(e-BOARD)/(HALT-BOARD));z=-.164;y=DECK;mode='sit';roll=.70;}
  else if(e<RESUME){x=-.04;z=-.164;y=DECK;mode='sit';roll=.70;}
  else if(e<ARRIVE){x=mix(-.04,.54,(e-RESUME)/(ARRIVE-RESUME));z=-.164;y=DECK;mode='sit';roll=.70;}
  else if(e<SEAT){x=.54;z=-.164;y=DECK;mode='sit';roll=.70;}
  else if(e<HOP){const f=(e-SEAT)/(HOP-SEAT);x=mix(.54,.96,f);z=mix(-.164,-.53,f);y=mix(DECK,GROUND,f)+.105*Math.sin(Math.PI*f);yaw=angle(0,-.65,f);roll=.30*(1-f)-.20*Math.sin(Math.PI*f);mode='hop';gesture=f;}
  else if(e<RETURN){const f=(e-HOP)/(RETURN-HOP);mode='walk';if(f<.16){const g=f/.16;x=mix(.96,.92,g);z=mix(-.53,-.63,g);yaw=angle(-.65,Math.PI,g);}else if(f<.83){const g=(f-.16)/.67;x=mix(.92,HOME[0],g);z=-.63;yaw=Math.PI;}else{const g=(f-.83)/.17;x=HOME[0];z=mix(-.63,HOME[2],g);yaw=angle(Math.PI,0,g);}}
  else if(e<GROOM){mode='groom';}
  animalX=-x;animalY=y;animalZ=z;yaw=Math.PI-yaw;poseMode=mode;walking=running&&!paused&&mode==='walk';progress=Math.max(0,Math.min(1,(x+.54)/1.08));
  // The fictional cup actually clears the left table edge before falling
  // all the way to the ground. It disappears only after visibly landing.
  if(e<SWAT)cup=[mix(.63,.401,e/ARRANGE),.549,-.020,0,1];else if(e<FALL){const f=(e-SWAT)/(FALL-SWAT);if(f<.43){const g=f/.43;cup=[mix(.401,.83,g),.549+.04*Math.sin(Math.PI*g),mix(-.020,-.08,g),1.2*g,1];}else{const g=(f-.43)/.57;cup=[mix(.83,1.05,g),mix(.549,.027,g*g),mix(-.08,-.20,g),1.2+1.4*g,1];}}
  else if(e<GROOM)cup=[1.05,.027,-.20,2.6,mix(1,0,(e-FALL)/.36)];else{const f=Math.max(0,Math.min(1,(e-GROOM)/(REPLACE-GROOM))),drop=f<.72?.18*(1-f/.72)**2:.017*Math.sin(Math.PI*(f-.72)/.28);cup=[.63,.549+drop,-.020,0,1];}
  const held=(HALT+ARRIVE-RESUME)/5.4;belt=e<HALT?e/5.4:e<RESUME?HALT/5.4:e<ARRIVE?(HALT+e-RESUME)/5.4:e<SEAT?held:e<RETURN?mix(held,Math.ceil(held),(e-SEAT)/(RETURN-SEAT)):0;
 }
 function pose(){if(!paused)subject.userData.animateCat(poseMode,elapsed,poseMode==='walk'?gaitPhase:gesture);subject.rotation.set(0,yaw,roll);subject.scale.set(1,sy,1);const foot=subject.userData.floorOffset(roll,sy);subject.position.set(animalX,animalY+foot+(walking?.004*Math.abs(Math.sin(gaitPhase*2)):0),animalZ);wheel.rotation.y=belt*Math.PI*2;propPose(belt,cup,0);updateSignal(t,energy);}
 function reset(){phase='quiet';progress=0;energy=BASE;t=0;elapsed=0;running=paused=walking=false;responseAge=movement=0;stage=-1;idleAge=0;gaitPhase=0;origin=[...HOME,0];animalX=-HOME[0];animalY=HOME[1];animalZ=HOME[2];yaw=Math.PI;roll=gesture=0;sy=1;poseMode='rest';belt=0;cup=[.63,.549,-.02,0,1];pose();text();}
 function reducedStep(){stage=(stage+1)%rows.length;passes+=stage===0?1:0;running=paused=walking=false;[phase,elapsed,energy]=rows[stage];origin=[...HOME,0];positionForTime();if(stage===rows.length-1){elapsed=END;positionForTime();}pose();text();}
 function trigger(){if(!active||!near||!allowed)return false;if(isReduced()){reducedStep();onEvent('atlas-scan',{kind:'illustrative',phase});requestDraw();return true;}if(running){paused=!paused;responseAge=0;if(paused){phase='paused';walking=false;}}else{origin=[-animalX,animalY,animalZ,Math.PI-yaw];elapsed=0;running=true;paused=false;responseAge=0;phase='baseline';positionForTime();passes++;}pose();text();onEvent('atlas-scan',{kind:'illustrative',phase});requestDraw();return true;}
 btn.addEventListener('pointerdown',e=>e.stopPropagation());btn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(trigger()||(!near&&discover&&(onApproach(),true)))wrap.focus({preventScroll:true});});
 function sync(on,player,camera,uiAllowed=true){active=!!on;allowed=!!uiAllowed;group.getWorldPosition(anchor);const distance=Math.hypot(anchor.x-player.x,anchor.z-player.z);near=active&&distance<1.46;discover=active&&distance<3.8;resident=active&&distance<6.0;if(!discover){btn.hidden=true;updateTag();return;}if(!allowed){btn.hidden=true;updateTag();return;}group.localToWorld(projected.set(0,near?.51:1.19,near?.55:0));projected.project(camera);const w=wrap.clientWidth,h=wrap.clientHeight;if(!w||!h){btn.hidden=true;return;}const visible=projected.z>=-1&&projected.z<=1&&Math.abs(projected.x)<.88&&Math.abs(projected.y)<.90;btn.hidden=false;const left=Math.round(visible?Math.max(104,Math.min(w-104,(projected.x+1)*w*.5)):w/2),top=Math.round(visible?Math.max(98,Math.min(h-155,(1-projected.y)*h*.5+(near?112:-24))):h-164);btn.style.left=left+'px';btn.style.top=top+'px';text();}
 function tick(dt,on,reduced=false){if(!on||!active||!resident||reduced)return;dt=Math.min(.10,Math.max(0,dt));t+=dt;let target=BASE;movement=0;
  if(running&&!paused&&near&&allowed){const px=animalX,py=animalY,pz=animalZ;elapsed=Math.min(END,elapsed+dt);positionForTime();movement=dt>0?Math.hypot(animalX-px,animalY-py,animalZ-pz)/dt:0;if(poseMode==='walk')gaitPhase+=Math.hypot(animalX-px,animalZ-pz)*Math.PI*2/.12;const inField=Math.abs(animalX)<.30&&animalY>.44&&Math.abs(animalZ+.164)<.18,moving=movement>.025;
   if(inField&&moving){responseAge+=dt;if(responseAge>=LAG){phase='disturbance';target=.86;}else phase='entering';}
   else {responseAge=0;if(inField){phase=energy>.24?'hesitating':'stillInside';}else if(elapsed<ARRANGE)phase=elapsed<.38?'baseline':'outside';else if(elapsed<DOWN)phase='meerkat';else if(elapsed<WAIT)phase='crouch';else if(elapsed<JUMP)phase='jump';else if(elapsed<SWAT)phase='board';else if(elapsed<FALL)phase='swat';else if(elapsed<BOARD)phase='cupgone';else if(elapsed<ARRIVE)phase=animalX>0?'board':'leaving';else if(elapsed<SEAT)phase='seat';else if(elapsed<HOP)phase='hop';else if(elapsed<RETURN)phase='returning';else if(elapsed<GROOM)phase='groom';else if(elapsed<END)phase='replace';else{phase='quiet';running=false;walking=false;energy=BASE;idleAge=0;}}}
  else if(!running){idleAge+=dt;if(idleAge>1.5){const px=animalX,pz=animalZ,w=(idleAge-1.5)*.72;animalX=-HOME[0]-.055*Math.sin(w);animalZ=HOME[2]-.08*(1-Math.cos(w))/2;animalY=GROUND;const dx=.055*Math.cos(w),dz=-.04*Math.sin(w);yaw=Math.PI-Math.atan2(-dz,dx);gaitPhase+=Math.hypot(animalX-px,animalZ-pz)*Math.PI*2/.12;roll=0;sy=1;poseMode='walk';walking=true;elapsed=END+idleAge;}else{walking=false;poseMode='rest';}responseAge=0;}
  else{walking=false;responseAge=0;}
  energy+=(target-energy)*(1-Math.exp(-dt*(target>energy?3.1:2.9)));pose();text();
 }
 function owns(o){return o===wheel||o===hit||o?.parent===group&&o.name==='WorkshopSliceDetailAtlasWorkbench';}
 function approach(){return group.localToWorld(new T.Vector3(0,0,.78));}
 reset();
 return {group,tick,sync,trigger,owns,approach,get state(){return{active,near,allowed,phase,direction,progress,energy,passes,anchor:group.position.toArray(),synthetic:true,discover,elapsed,running,paused,walking,animalX,animalY,animalZ,poseMode,movement,responseAge,stage,cup:[...cup],lift,yaw,belt,roll,sy,gesture,resident,gaitPhase};}};
}
