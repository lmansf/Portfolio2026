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
 box(a,1.30,.19,.052,'ink',0,.346,.462);box(a,1.28,.024,.063,'bronze',0,.443,.477);
 box(a,.025,.16,.067,'bronze',0,.346,.472);
 box(a,1.18,.112,.033,'wood',0,.203,.418);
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
 box(a,.31,.033,.105,'darkwood',-.495,.514,-.020);box(a,.30,.013,.085,'ink',-.495,.537,-.020);
 for(const z of [-.069,.029])box(a,.31,.015,.012,'bronze',-.495,.542,z);
 box(a,.19,.018,.10,'bronze',-.44,.50,.084);box(a,.165,.012,.078,'sage',-.44,.514,.084);
 for(const z of [.039,.129])box(a,.19,.022,.012,'wood',-.44,.524,z);
 // Kept clear of the path; the wheel is a physical object with a generous
 // raycast target rather than a new floating button over the world.
 cyl(a,.095,.115,.065,'darkwood',.51,.485,.31,12);cyl(a,.079,.092,.047,'bronze',.51,.543,.31,12);
 parent.add(finish(a,'Workbench'));
 const w=[];tor(w,.077,.018,'bronze',0,0,0,[Math.PI/2,0,0],16);for(const angle of [0,Math.PI/2])box(w,.152,.020,.024,'ivory',0,0,0,[0,angle,0]);cyl(w,.031,.031,.031,'copper',0,0,0,8);const wheel=finish(w,'SweepWheel');wheel.position.set(.51,.594,.31);wheel.userData.atlasControl=true;parent.add(wheel);
 return wheel;
}
function labels(parent){
 const c=document.createElement('canvas');c.width=512;c.height=256;let q=c.getContext('2d');
 const rows=[['ATLAS','RADIOS ALWAYS LISTENING'],['CAT MOTION ONLY','SYNTHETIC · NOT LIVE']];for(let i=0;i<2;i++){const y=128*i;q.fillStyle='#243c3c';q.fillRect(0,y,512,128);q.strokeStyle='#bc9257';q.lineWidth=4;q.strokeRect(7,y+7,498,114);q.fillStyle='#fff0d3';q.textAlign='center';q.font='700 '+(i?40:54)+'px Georgia,serif';q.fillText(rows[i][0],256,y+57);q.fillStyle='#abddce';q.font='700 25px system-ui,sans-serif';q.fillText(rows[i][1],256,y+100);}
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;
 const specs=[[.78,.17,0,.987,.068],[1.12,.108,0,.203,.44]],geos=[];
 for(let i=0;i<2;i++){const [w,h,x,y,z]=specs[i],g=new T.PlaneGeometry(w,h),uv=g.attributes.uv;for(let j=0;j<uv.count;j++)uv.setY(j,1-(i+(1-uv.getY(j)))/2);g.translate(x,y,z);geos.push(g);}
 const m=new T.Mesh(mergeGeometries(geos),new T.MeshBasicMaterial({map:tex,toneMapped:false}));geos.forEach(g=>g.dispose());m.name='WorkshopSliceDetailAtlasPlaques';m.userData.noCollide=true;parent.add(m);
}
// The Workshop's orange RagaMuffin, rebuilt in miniature with a walking rather
// than seated silhouette. All opaque body parts share one vertex-colour mesh;
// deform only the light articulated ranges, not an additional draw per limb.
function testSubject(parent){
 const a=[],parts=[],fur='#d99a56',dark='#bd753d',cream='#f5dfb8',nose='#6f493b',pink='#c78b85',iris='#8caa6b';
 const begin=(pivot)=>({start:a.length,pivot}),end=(p)=>{p.end=a.length;parts.push(p);};
 const shape=(r,c,x,y,z,scale,n=1)=>ico(a,r,c,x,y,z,scale,n);
 // RagaMuffin conformation (CFA 2026): substantial, elongated body and
 // silky plush medium-long coat, longer around the face and neck. Sculpt
 // a soft layered outline and broad cream ruff instead of hair particles.
 shape(.107,fur,-.011,.119,0,[1.13,.78,.56],2);const coat=a.at(-1),cp=coat.attributes.position,cc=coat.attributes.color;
 const base=color(fur),stripe=color(dark),belly=color(cream),tmpC=new T.Color();
 for(let i=0;i<cp.count;i++){const x=cp.getX(i),y=cp.getY(i),z=cp.getZ(i),mark=Math.cos((x+.02)*54+z*7);tmpC.copy(base);if(y<.098)tmpC.lerp(belly,.78);if(y>.145&&mark>.10)tmpC.lerp(stripe,.26);tmpC.multiplyScalar(.93+.07*Math.max(0,coat.attributes.normal.getY(i)));cc.setXYZ(i,tmpC.r,tmpC.g,tmpC.b);}
 shape(.070,fur,-.083,.113,0,[.79,1.04,.83]);
 // Full neck, skirted chest and cheek furnishings: unequal soft lobes
 // catch the painted light and read as a fluffy silhouette at phone size.
 shape(.069,cream,.063,.141,0,[.77,1.08,.88],1);
 shape(.048,cream,.084,.09,0,[.77,1.10,.84],1);
 for(const side of [-1,1]){
   shape(.046,fur,-.026,.091,side*.031,[1.15,.76,.63],1);
   shape(.041,cream,.051,.118,side*.034,[.75,.96,.64],1);
 }
 const head=begin([.078,.149,0]);
 // Broad modified wedge with rounded forehead, heavy cheeks, short and
 // puffy muzzle; avoid the pointed ears and skinny face of the old cat.
 shape(.073,fur,.096,.176,0,[.82,.87,.84],2);
 for(const side of [-1,1]){
  shape(.043,fur,.095,.151,side*.031,[.84,.81,.68],1);
  shape(.032,cream,.135,.148,side*.019,[.80,.70,.89],1);
  // Medium slightly flared, rounded ears with pale inner furnishing.
  shape(.032,fur,.077,.232,side*.038,[.63,.91,.73],1);
  shape(.020,pink,.090,.233,side*.039,[.48,.71,.69],1);
  shape(.013,cream,.094,.220,side*.045,[.59,.60,.77],0);
  // Walnut-shaped expressive eyes: warm green iris, dark pupil and a
  // tiny highlight read sweetly under the asymmetric miniature lighting.
  shape(.016,'#76543b',.121,.186,side*.050,[1.20,.89,.53],1);
  shape(.013,iris,.124,.187,side*.055,[1.10,.87,.53],1);
  shape(.008,'#3b342c',.127,.187,side*.059,[.78,.97,.42],0);
  shape(.004,'#fff2d3',.129,.191,side*.062,[.9,1,.6],0);
 }
 shape(.026,cream,.139,.124,0,[.81,.64,1.05],1);shape(.010,nose,.165,.149,0,[.64,.63,1.13],0);end(head);
 const legs=[];for(const x of [-.082,.077])for(const z of [-.037,.037]){const leg=begin([x,.102,z]);shape(.032,fur,x,.067,z,[.68,1.38,.62],1);shape(.024,cream,x+.010,.024,z,[1.07,.56,.88],1);end(leg);legs.push(leg);}
 // A long plume, thicker through its middle and smoothly tapered at the
 // tip. Curved lift gives the character's slow tail sweep a distinct shape.
 const tail=begin([-.106,.139,0]);const curve=new T.CatmullRomCurve3([[-.106,.139,0],[-.141,.171,0],[-.151,.223,.004],[-.138,.274,.009],[-.104,.302,.012],[-.073,.301,.014]].map(p=>new T.Vector3(...p)));
 const segments=12,radial=8,plume=new T.TubeGeometry(curve,segments,.029,radial,false),pp=plume.attributes.position,pv=new T.Vector3();
 for(let i=0;i<=segments;i++){const f=i/segments,c=curve.getPointAt(f),k=.53+.61*Math.sin(Math.PI*Math.pow(f,.86));for(let j=0;j<=radial;j++){const n=i*(radial+1)+j;pv.fromBufferAttribute(pp,n).sub(c).multiplyScalar(k).add(c);pp.setXYZ(n,pv.x,pv.y,pv.z);}}plume.computeVertexNormals();add(a,plume,fur);const tg=a.at(-1),tp=tg.attributes.position,tc=tg.attributes.color,shade=color(dark),light=color(cream);for(let i=0;i<tp.count;i++){const y=tp.getY(i),c=tmpC.copy(base).lerp(shade,.16+.17*Math.cos(y*44)).lerp(light,Math.max(0,y-.25)*5);tc.setXYZ(i,c.r,c.g,c.b);}shape(.016,cream,-.073,.301,.014,[.77,.88,.95],1);end(tail);
 const counts=a.map(g=>g.attributes.position.count),offsets=[0];for(const n of counts)offsets.push(offsets.at(-1)+n);const m=finish(a,'TestSubject');m.userData.live=true;m.position.set(-.54,.49,-.14);parent.add(m);
 const geo=m.geometry,pos=geo.attributes.position,normal=geo.attributes.normal,restP=pos.array.slice(),restN=normal.array.slice(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3();pos.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage);
 function rotate(part,x,y,z){q.setFromEuler(e.set(x,y,z));const [px,py,pz]=part.pivot;for(let i=offsets[part.start];i<offsets[part.end];i++){const j=i*3;v.set(restP[j]-px,restP[j+1]-py,restP[j+2]-pz).applyQuaternion(q);pos.setXYZ(i,v.x+px,v.y+py,v.z+pz);v.set(restN[j],restN[j+1],restN[j+2]).applyQuaternion(q);normal.setXYZ(i,v.x,v.y,v.z);}}
 let last='';m.userData.animateCat=(walk,clock,mode)=>{const animated=walk||mode==='knock'||mode==='groom',key=animated?clock:mode;if(key===last)return;last=key;const p=clock*10.4,st=walk?.30:0,loaf=mode==='ride'||mode==='lift';for(let i=0;i<4;i++)rotate(legs[i],mode==='groom'&&i===3?-.20:mode==='knock'&&i===3?-.33*Math.abs(Math.sin(clock*10)):0,0,loaf?(i<2?.38:-.38):mode==='groom'&&i===3?1.2+.17*Math.sin(clock*5):mode==='knock'&&i===3?-.48*Math.sin(clock*10):Math.sin(p+((i===0||i===3)?0:Math.PI))*st);rotate(head,0,mode==='groom'?-.15:mode==='knock'?.28*Math.sin(clock*5):walk?Math.sin(clock*2.1)*.11:0,mode==='groom'?-.42+.08*Math.sin(clock*5):mode==='knock'?-.15:walk?-.08-.11*Math.abs(Math.sin(clock*2.5)):0);rotate(tail,0,walk?Math.sin(clock*4)*.19:0,mode==='groom'?-.20:loaf?-.12:walk?Math.sin(clock*2.1)*.10:0);pos.needsUpdate=true;normal.needsUpdate=true;};
 geo.boundingSphere=new T.Sphere(new T.Vector3(-.01,.16,0),.30);return m;
}
// A single extra opaque moving-prop batch: moving tread markings, a cup
// with a thick rim and soft catch tray, and a gentle rising padded platform.
function conveyorProps(parent){
 const a=[],parts=[],part=(kind,center,fn)=>{const first=a.length;fn();parts.push({kind,center,first,last:a.length});};
 for(let i=0;i<10;i++){const x=-.57+i*.126;part('tread',[x,0,0],()=>box(a,.018,.006,.126,'sage',x,.533,-.164));}
 for(let i=0;i<4;i++){const x=-.63+i*.075;part('feed',[x,0,0],()=>box(a,.014,.006,.075,'sage',x,.546,-.020));}
 part('cup',[0,0,0],()=>{cyl(a,.040,.030,.082,'#429fb4',0,.043,0,12);tor(a,.036,.007,'ivory',0,.084,0,[Math.PI/2,0,0],12);tor(a,.025,.006,'ivory',.041,.045,0,[0,Math.PI/2,0],10);cyl(a,.034,.034,.005,'ink',0,.085,0,12);});
 part('lift',[0,0,0],()=>{box(a,.30,.026,.158,'bronze',.53,.531,-.164);box(a,.285,.020,.145,'sage',.53,.553,-.164);for(const z of [-.229,-.099])box(a,.285,.022,.018,'wood',.53,.565,z);});
 part('ram',[0,0,0],()=>box(a,.105,.155,.095,'darkwood',.53,.452,-.164));
 const offsets=[0];for(const g of a)offsets.push(offsets.at(-1)+g.attributes.position.count);const m=finish(a,'ConveyorAction');m.userData.live=true;m.raycast=()=>{};parent.add(m);const geo=m.geometry,p=geo.attributes.position,n=geo.attributes.normal,rp=p.array.slice(),rn=n.array.slice();p.setUsage(T.DynamicDrawUsage);n.setUsage(T.DynamicDrawUsage);geo.boundingSphere=new T.Sphere(new T.Vector3(0,.59,-.16),.84);let last='';
 function update(t,cup,lift){const key=[t,...cup,lift].join(',');if(key===last)return;last=key;for(const r of parts){const x0=r.center[0];let dx=0,dy=0,dz=0,angle=0,scale=1;if(r.kind==='tread')dx=((x0+.63+t*1.26)%1.26+1.26)%1.26-.63-x0;else if(r.kind==='feed')dx=((x0+.65+t*.30)%.30+.30)%.30-.65-x0;else if(r.kind==='cup'){[dx,dy,dz,angle,scale=1]=cup;}else if(r.kind==='lift')dy=lift;else if(r.kind==='ram')dy=lift*.48;const c=Math.cos(angle),s=Math.sin(angle);for(let i=offsets[r.first];i<offsets[r.last];i++){const j=i*3,x=rp[j],y=rp[j+1],z=rp[j+2];p.setXYZ(i,(x*c-y*s)*scale+dx,(x*s+y*c)*scale+dy,z*scale+dz);const nx=rn[j],ny=rn[j+1],nz=rn[j+2];n.setXYZ(i,nx*c-ny*s,nx*s+ny*c,nz);}}p.needsUpdate=true;n.needsUpdate=true;}
 return update;
}
// Two broad concept ribbons cross the test area. No point estimate, signal
// triangulation, or inferred coordinates are ever drawn. Subtle changes in
// the envelopes indicate that motion can alter the radio environment.
const ENDPOINTS=[[-.54,.20,.54,.20],[-.54,.20,.54,-.34]],STEPS=16;
function radioRibbons(parent){
 const pos=new Float32Array(2*STEPS*6*3),cs=new Float32Array(pos.length);
 for(let k=0;k<2;k++){const col=color(k?'amber':'teal');for(let j=k*STEPS*6;j<(k+1)*STEPS*6;j++)col.toArray(cs,j*3);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));g.setAttribute('color',new T.BufferAttribute(cs,3));g.boundingSphere=new T.Sphere(new T.Vector3(0,.50,0),.90);
 const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:T.DoubleSide}));m.name='WorkshopSliceDetailAtlasSignalEnvelopes';m.userData.noCollide=true;m.userData.live=true;m.raycast=()=>{};parent.add(m);
 function update(t,e){let k=0;for(let link=0;link<2;link++){const [x0,z0,x1,z1]=ENDPOINTS[link],dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz),nx=-dz/L,nz=dx/L;
  const sample=(f,s)=>{const mid=Math.sin(f*Math.PI),shift=mid*(.011+e*.080)*Math.sin(f*13+t*(link?2.2:2.7)+link*2),w=.012+e*.082*(.60+.40*Math.sin(f*18-t*2.1+link));return [x0+dx*f+nx*(shift+s*w),.502,z0+dz*f+nz*(shift+s*w)];};
  for(let i=0;i<STEPS;i++){const f=i/STEPS,g=(i+1)/STEPS,a=sample(f,-1),b=sample(f,1),c=sample(g,-1),d=sample(g,1);for(const v of [a,b,c,b,d,c]){pos[k++]=v[0];pos[k++]=v[1];pos[k++]=v[2];}}
 }g.attributes.position.needsUpdate=true;}
 return update;
}
function envelopeBars(parent){
 const g=new T.BoxGeometry(1,1,1),m=new T.InstancedMesh(g,new T.MeshBasicMaterial({toneMapped:false}),24),tmp=new T.Object3D();
 m.name='WorkshopSliceDetailAtlasReceiverTraces';m.userData.noCollide=true;m.userData.live=true;m.raycast=()=>{};m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;
 for(let i=0;i<24;i++)m.setColorAt(i,color(i<12?'teal':'amber'));m.instanceColor.needsUpdate=true;parent.add(m);
 function update(t,e){for(let i=0;i<24;i++){const side=i<12?-1:1,j=i%12,amp=.14+.14*Math.sin(j*.71+t*1.9+side*.7)+e*(.68+.35*Math.sin(j*1.43-t*3.0+side));const h=.022+Math.max(0,Math.min(.12,amp*.128));tmp.position.set(side*.32+(j-5.5)*.047,.281+h*.5,.501);tmp.scale.set(.034,h,.014);tmp.updateMatrix();m.setMatrixAt(i,tmp.matrix);}m.instanceMatrix.needsUpdate=true;}
 return update;
}
export function createAtlasBench(parent,wrap,{requestDraw=()=>{},onEvent=()=>{},isReduced=()=>false,onApproach=()=>{}}={}){
 const group=new T.Group();group.name='WorkshopSliceDetailAtlasBench';group.position.set(ATLAS_CENTER[0],0,ATLAS_CENTER[1]);group.rotation.y=Math.PI;
 group.userData.colliders=[[-.43,0,.36],[0,0,.36],[.43,0,.36]];parent.add(group);
 const wheel=skin(group);wheel.scale.setScalar(1.28);labels(group);const subject=testSubject(group);
 // The ground cat was a decorative orbit (no project click handler). The
 // same orange character now lives here; remove the obsolete orbit/proxy.
 const legacy=parent.userData.ws?.userData;if(legacy?.cat){legacy.cat.removeFromParent();legacy.cat=null;}
 const updateRibbon=radioRibbons(group),updateBars=envelopeBars(group);
 // Only the wheel is an interaction hit. It is the same physical object
 // on desktop and touch, with one larger invisible sibling hitbox.
 const hit=new T.Mesh(new T.BoxGeometry(.42,.26,.36),new T.MeshBasicMaterial({visible:false}));
 hit.name='WorkshopSliceDetailAtlasSweepHit';hit.position.copy(wheel.position);hit.userData.atlasControl=true;hit.userData.noCollide=true;group.add(hit);
 const btn=document.createElement('button');btn.type='button';btn.className='tw-atlas-scan';btn.hidden=true;
 btn.style.cssText='position:absolute;z-index:16;transform:translate(-50%,-50%);max-width:210px;min-width:132px;padding:8px 13px;border-radius:13px;border:1px solid #a0cfc0;background:#233c3d;color:#fff0d5;font:700 14px system-ui,sans-serif;box-shadow:0 3px 9px #101d265e;text-align:center;cursor:pointer;pointer-events:auto;touch-action:manipulation';
 const action=document.createElement('span'),status=document.createElement('small');action.style.display='block';status.style.cssText='display:block;margin-top:2px;color:#bce1cd;font:600 10px system-ui,sans-serif';status.setAttribute('aria-live','polite');btn.append(action,status);wrap.append(btn);
 // Seconds on the demonstration clock, not estimates from actual hardware.
 const propPose=conveyorProps(group);
 const WAIT=2.6,APPROACH=4.8,KNOCK=5.45,BOARD=6.55,HALT=8.75,RESUME=10.45,ARRIVE=13.55,LIFTEND=15.10,LIFTHOLD=15.85,LOWER=16.95,HOP=17.5,RETURN=21.05,TURN=21.55,GROOM=22.65,REPLACE=23.45,END=24.55,LAG=.44,BASE=.10;
 let phase='quiet',progress=0,direction=1,energy=BASE,t=0,active=false,near=false,allowed=false,passes=0,lastText='',discover=false,elapsed=0,running=false,paused=false,responseAge=0,stage=-1,animalX=-.54,animalZ=-.115,animalY=.48,walking=false,poseMode='rest',movement=0,belt=0,cup=[-.63,.549,-.02,0,1],lift=0,yaw=0;
 const anchor=new T.Vector3(),projected=new T.Vector3();let projectTag=null,tagMuted=false;
 function updateTag(){const mute=near&&allowed&&(running||isReduced()&&stage>=0&&stage<12);if(mute&&!projectTag)projectTag=[...(wrap.querySelectorAll?.('.tw-extag')||[])].find(el=>el.textContent==='Wi-Fi Cat Finder');if(projectTag&&mute!==tagMuted){projectTag.style.visibility=mute?'hidden':'';tagMuted=mute;}}
 const statusLabel=()=>({quiet:'Quiet baseline · synthetic cat example',baseline:'Cup moves · cat still · radios on',outside:'Cat moving outside example field',knock:'Cup tipped into catch tray',board:'Cat settles onto conveyor',entering:'Cat enters · waiting for response',disturbance:'Cat carried · motion disturbance',hesitating:'Cat still inside · signal settles',stillInside:'Cat still inside · quiet baseline',leaving:'Cat outside field · signals settling',lift:'A gentle lift carries the cat',settling:'Cat picked up · quiet baseline',lowering:'Lift lowers gently',hop:'Cat hops down',returning:'Cat wanders back outside field',returnMotion:'Cat returning · motion disturbance',groom:'A very unbothered cat · outside field',replace:'New cup lands softly · radios quiet',paused:energy>.25?'Cat paused · signals settling':'Cat paused · quiet baseline'}[phase]||'Synthetic example');
 function text(){updateTag();const next=!near?'Visit Atlas field bench ↗':isReduced()?(stage<0||stage===12?'Start example':'Next observation'):paused?'Resume cat':running?'Pause cat':'Start cat trial';const sub=!near?'Watch two Wi-Fi links react':statusLabel();
  if(next+'|'+sub!==lastText){lastText=next+'|'+sub;action.textContent=next;status.textContent=sub;btn.setAttribute('aria-label',next+'. '+sub+'. Keyboard: F.');}}
 const mix=(a,b,x)=>a+(b-a)*Math.max(0,Math.min(1,x));
 function positionForTime(){const e=elapsed;let x=-.54,z=-.115,y=.48,mode='rest';yaw=0;
  if(e>=WAIT&&e<APPROACH){x=mix(-.54,-.43,(e-WAIT)/(APPROACH-WAIT));mode='walk';}
  else if(e>=APPROACH&&e<KNOCK){x=-.43;mode='knock';}
  else if(e>=KNOCK&&e<BOARD){const f=(e-KNOCK)/(BOARD-KNOCK);x=mix(-.43,-.38,f);z=mix(-.115,-.164,f);y=mix(.48,.521,f);mode='walk';}
  else if(e>=BOARD&&e<HALT){x=mix(-.38,-.04,(e-BOARD)/(HALT-BOARD));z=-.164;y=.521;mode='ride';}
  else if(e>=HALT&&e<RESUME){x=-.04;z=-.164;y=.521;mode='ride';}
  else if(e>=RESUME&&e<ARRIVE){x=mix(-.04,.53,(e-RESUME)/(ARRIVE-RESUME));z=-.164;y=.521+mix(0,.032,(x-.36)/.17);mode='ride';}
  else if(e>=ARRIVE&&e<LIFTHOLD){x=.53;z=-.164;y=.553+mix(0,.145,(e-ARRIVE)/(LIFTEND-ARRIVE));mode='lift';if(e>=LIFTEND)yaw=mix(0,Math.PI,(e-LIFTEND)/(LIFTHOLD-LIFTEND));}
  else if(e>=LIFTHOLD&&e<LOWER){const f=(e-LIFTHOLD)/(LOWER-LIFTHOLD);x=.53;z=-.164;y=.553+mix(.145,0,f);mode='lift';yaw=Math.PI;}
  else if(e>=LOWER&&e<HOP){const f=(e-LOWER)/(HOP-LOWER);x=mix(.53,.42,f);z=-.164;y=mix(.553,.521,f)+.026*Math.sin(Math.PI*f);mode='ride';yaw=Math.PI;}
  else if(e>=HOP&&e<RETURN){const f=(e-HOP)/(RETURN-HOP);x=mix(.42,-.54,f);z=mix(-.164,-.115,(f-.77)/.23);y=mix(.521,.48,(f-.77)/.23);mode='walk';yaw=Math.PI;}
  else if(e>=RETURN&&e<TURN){x=-.54;z=-.115;y=.48;yaw=mix(Math.PI,Math.PI*2,(e-RETURN)/(TURN-RETURN));mode='rest';}
  else if(e>=TURN&&e<GROOM){mode='groom';}
  else if(e>=GROOM){mode='rest';}
  animalX=x;animalZ=z;animalY=y;poseMode=mode;walking=running&&!paused&&mode==='walk';progress=(animalX+.54)/1.08;
  // Cup stays on the left, outside the illustrative central region. A
  // nudge tips it backward into the lined catch area, never off the table.
  if(e<APPROACH)cup=[mix(-.63,-.401,e/WAIT),.549,-.020,0,1];else if(e<KNOCK){const f=(e-APPROACH)/(KNOCK-APPROACH);cup=[mix(-.401,-.44,f),.549+.068*Math.sin(Math.PI*f),mix(-.020,.084,f),-1.35*f,1];}else if(e<GROOM)cup=[-.44,.548,.084,-1.35,mix(1,0,(e-KNOCK)/.48)];else{const f=Math.max(0,Math.min(1,(e-GROOM)/(REPLACE-GROOM))),drop=f<.72?.18*(1-f/.72)**2:.017*Math.sin(Math.PI*(f-.72)/.28);cup=[-.63,.549+drop,-.020,0,1];}
  lift=e<ARRIVE?0:e<LIFTEND?mix(0,.145,(e-ARRIVE)/(LIFTEND-ARRIVE)):e<LIFTHOLD?.145:e<LOWER?mix(.145,0,(e-LIFTHOLD)/(LOWER-LIFTHOLD)):0;
  const held=(HALT+ARRIVE-RESUME)/5.4;belt=e<HALT?e/5.4:e<RESUME?HALT/5.4:e<ARRIVE?(HALT+e-RESUME)/5.4:e<LOWER?held:e<TURN?mix(held,Math.ceil(held),(e-LOWER)/(TURN-LOWER)):0;
 }
 function pose(){subject.position.set(animalX,animalY+(walking?.008*Math.abs(Math.sin(elapsed*20.8)):0),animalZ);subject.rotation.y=yaw;subject.scale.y=poseMode==='ride'||poseMode==='lift'?.86:1;subject.userData.animateCat(walking,elapsed,(poseMode==='knock'||poseMode==='groom')&&running&&!paused?poseMode:(poseMode==='knock'||poseMode==='groom')?'rest':poseMode);wheel.rotation.y=progress*Math.PI*2;propPose(belt,cup,lift);updateRibbon(t,energy);updateBars(t,energy);}
 function reset(){phase='quiet';progress=0;energy=BASE;t=0;elapsed=0;running=paused=walking=false;responseAge=movement=0;stage=-1;positionForTime();pose();text();}
 function reducedStep(){stage=(stage+1)%13;passes+=stage===0?1:0;running=paused=walking=false;const rows=[['baseline',0,BASE],['outside',3.8,BASE],['knock',5.3,BASE],['board',6.6,BASE],['disturbance',7.7,.86],['stillInside',10.2,BASE],['disturbance',11.4,.86],['lift',14.5,BASE],['hop',17.3,BASE],['returnMotion',19,.86],['groom',22,BASE],['replace',23.1,BASE],['quiet',END,BASE]];[phase,elapsed,energy]=rows[stage];positionForTime();pose();text();}
 function trigger(){if(!active||!near||!allowed)return false;if(isReduced()){reducedStep();onEvent('atlas-scan',{kind:'illustrative',phase});requestDraw();return true;}if(running){paused=!paused;responseAge=0;if(paused){phase='paused';walking=false;}}else{elapsed=0;running=true;paused=false;responseAge=0;phase='baseline';positionForTime();passes++;}pose();text();onEvent('atlas-scan',{kind:'illustrative',phase});requestDraw();return true;}
 btn.addEventListener('pointerdown',e=>e.stopPropagation());btn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(trigger()||(!near&&discover&&(onApproach(),true)))wrap.focus({preventScroll:true});});
 function sync(on,player,camera,uiAllowed=true){
  const wasDiscover=discover;active=!!on;allowed=!!uiAllowed;group.getWorldPosition(anchor);const distance=Math.hypot(anchor.x-player.x,anchor.z-player.z);near=active&&distance<1.46;discover=active&&distance<3.8;
  if(!discover){btn.hidden=true;if(wasDiscover)reset();updateTag();return;}
  if(!allowed){btn.hidden=true;updateTag();return;}group.localToWorld(projected.set(0,near?.51:1.19,near?.55:0));projected.project(camera);
  const w=wrap.clientWidth,h=wrap.clientHeight;if(!w||!h){btn.hidden=true;return;}
  const visible=projected.z>=-1&&projected.z<=1&&Math.abs(projected.x)<.88&&Math.abs(projected.y)<.90;
  btn.hidden=false;const left=Math.round(visible?Math.max(104,Math.min(w-104,(projected.x+1)*w*.5)):w/2),top=Math.round(visible?Math.max(98,Math.min(h-155,(1-projected.y)*h*.5+(near?112:-24))):h-164);btn.style.left=left+'px';btn.style.top=top+'px';text();
 }
 function tick(dt,on,reduced=false){if(!on||!active||!discover||reduced)return;dt=Math.min(.10,Math.max(0,dt));t+=dt;let target=BASE;movement=0;
  if(running&&!paused&&near&&allowed){
   const px=animalX,py=animalY,pz=animalZ;elapsed=Math.min(END,elapsed+dt);positionForTime();
   // Model the actual cat's bodily translation (walking, riding or lift),
   // not a nominal event time. Mechanical scenery is not included in this
   // toy model. If the cat remains outside or stops, the response stays low.
   movement=dt>0?Math.hypot(animalX-px,animalY-py,animalZ-pz)/dt:0;const inField=Math.abs(animalX)<.30,moving=movement>.025;
   if(inField&&moving){responseAge+=dt;if(responseAge>=LAG){phase=elapsed>=HOP?'returnMotion':'disturbance';target=.86;}else phase='entering';}
   else {responseAge=0;if(inField){phase=energy>.24?'hesitating':'stillInside';}else if(elapsed<WAIT)phase='baseline';else if(elapsed<APPROACH)phase='outside';else if(elapsed<KNOCK)phase='knock';else if(elapsed<BOARD)phase='board';else if(elapsed<ARRIVE)phase=animalX<0?'board':'leaving';else if(elapsed<LIFTEND)phase='lift';else if(elapsed<LIFTHOLD)phase='settling';else if(elapsed<LOWER)phase='lowering';else if(elapsed<HOP)phase='hop';else if(elapsed<TURN)phase='returning';else if(elapsed<GROOM)phase='groom';else if(elapsed<REPLACE)phase='replace';else if(elapsed<END)phase='replace';else{phase='quiet';running=false;walking=false;energy=BASE;}}
  }else{walking=false;responseAge=0;}
  energy+=(target-energy)*(1-Math.exp(-dt*(target>energy?3.1:2.9)));pose();text();
 }
 function owns(o){return o===wheel||o===hit||o?.parent===group&&o.name==='WorkshopSliceDetailAtlasWorkbench';}
 function approach(){return group.localToWorld(new T.Vector3(0,0,.78));}
 pose();text();
 return {group,tick,sync,trigger,owns,approach,get state(){return{active,near,allowed,phase,direction,progress,energy,passes,anchor:group.position.toArray(),synthetic:true,discover,elapsed,running,paused,walking,animalX,animalY,animalZ,poseMode,movement,responseAge,stage,cup:[...cup],lift,yaw,belt};}};
}
