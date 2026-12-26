import {signalQuayArt} from './nautilus-art-mode.js';
// AI island: Signal Loom. A low stone courtyard, a suspended lens, and a
// four-station illustrated relay. No network or model execution happens here.
import * as THREE from './vendor/three.module.min.js';
import {mergeGeometries} from './vendor/jsm/BufferGeometryUtils.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
// Small, deterministic tileable surfaces: brushed brass and stippled stone.
let surfaceCache;
function surfaceMaps(){
 if(surfaceCache)return surfaceCache;
 const N=64,make=(fn)=>{
   const data=new Uint8Array(N*N*4);
   for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4;data.set([...fn(x,y),255],i);}
   const t=new THREE.DataTexture(data,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;
 };
 const rnd=(x,y)=>{const k=Math.sin((x%N+N)%N*127.1+(y%N+N)%N*311.7)*43758.5453;return k-Math.floor(k);};
 const height=(x,y,metal)=>metal?.45*Math.sin(2*Math.PI*y/8)+.08*rnd(x,y):.32*rnd(x,y)+.19*Math.sin(2*Math.PI*(x+y)/16);
 const material=metal=>{
   const normalMap=make((x,y)=>{const dx=(height(x+1,y,metal)-height(x-1,y,metal))*.33,dy=(height(x,y+1,metal)-height(x,y-1,metal))*.33,inv=1/Math.hypot(dx,dy,1);return [Math.round(128-dx*127*inv),Math.round(128-dy*127*inv),Math.round(128+127*inv)];});
   const roughnessMap=make((x,y)=>{const v=Math.round((metal?175:211)+(rnd(x,y)-.5)*(metal?46:32));return [v,v,v];});
   const map=make((x,y)=>{const v=Math.round(230+height(x,y,metal)*24);return [v,v,v];});map.colorSpace=THREE.SRGBColorSpace;
   return {normalMap,normalScale:new THREE.Vector2(.40,.40),roughnessMap,map};
 };
 return surfaceCache={solid:material(false),metal:material(true)};
}
function groupBuilder(name){
 const group=new THREE.Group();group.name=name;const buckets={solid:[],metal:[],glass:[]};const c=new THREE.Color();
 const paint=(k,geom,hex,xyz=[0,0,0],rot=[0,0,0])=>{
   const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot));
   geom.applyMatrix4(new THREE.Matrix4().compose(V(...xyz),q,V(1,1,1)));
   const g=geom.index?geom.toNonIndexed():geom; if(g!==geom)geom.dispose();
   const p=g.attributes.position,a=new Float32Array(p.count*3);
   for(let i=0;i<p.count;i++){c.set(hex);const f=.92+.08*THREE.MathUtils.clamp((p.getY(i)+.02)/1.2,0,1);c.multiplyScalar(f).toArray(a,i*3);}
   g.setAttribute('color',new THREE.BufferAttribute(a,3));
   if(!g.attributes.uv){const uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){uv[i*2]=p.getX(i)*2;uv[i*2+1]=p.getZ(i)*2;}g.setAttribute('uv',new THREE.BufferAttribute(uv,2));}
   for(const n of Object.keys(g.attributes))if(!['position','normal','color','uv'].includes(n))g.deleteAttribute(n);buckets[k].push(g);return g;
 };
 const cyl=(r1,r2,h,y,hex,k='solid',x=0,z=0,n=12)=>paint(k,new THREE.CylinderGeometry(r1,r2,h,n),hex,[x,y,z]);
 const box=(wx,hy,dz,x,y,z,hex,k='solid',rot=[0,0,0])=>paint(k,new THREE.BoxGeometry(wx,hy,dz),hex,[x,y,z],rot);
 const tube=(a,b,rad,hex,k='metal',n=8)=>{let d=b.clone().sub(a),q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize());const r=new THREE.Euler().setFromQuaternion(q);paint(k,new THREE.CylinderGeometry(rad,rad,d.length(),n),hex,a.clone().add(b).multiplyScalar(.5).toArray(),[r.x,r.y,r.z]);};
 const curve=(pts,rad,hex,k='metal',steps=20)=>paint(k,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p))),steps,rad,6,false),hex);
 const tor=(r,t,y,hex,k='metal',rot=[Math.PI/2,0,0],x=0,z=0)=>paint(k,new THREE.TorusGeometry(r,t,6,32),hex,[x,y,z],rot);
 const ball=(r,x,y,z,hex,k='glass',detail=1)=>paint(k,new THREE.IcosahedronGeometry(r,detail),hex,[x,y,z]);
 const finish=()=>{
  for(const [k,geos] of Object.entries(buckets)){if(!geos.length)continue;const geo=mergeGeometries(geos);geos.forEach(g=>g.dispose());if(!geo)continue;
   const mat=k==='glass'?new THREE.MeshStandardMaterial({vertexColors:true,roughness:.27,metalness:.27,emissive:new THREE.Color('#3a7a9a'),emissiveIntensity:.32}):new THREE.MeshStandardMaterial({vertexColors:true,roughness:k==='metal'?.56:.91,metalness:k==='metal'?.48:.05,...surfaceMaps()[k]});
   mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n#ifdef USE_COLOR\ntotalEmissiveRadiance += vColor.rgb * .24;\n#endif');};mat.customProgramCacheKey=()=> 'wrenArrivalLit';
   const mesh=new THREE.Mesh(geo,mat);mesh.name=name+k;mesh.castShadow=k!=='glass';mesh.receiveShadow=true;group.add(mesh);
  } return group;
 };
 return {group,paint,cyl,box,tube,curve,tor,ball,finish};
}
// These are the four existing exhibit positions, not additional project content.
const STOPS = [[-.85,-.62],[.85,-.62],[.92,.62],[-.92,.62]];
const INK = '#302f40', SILT = '#53616c', BRONZE = '#8b5936', HONEY = '#e7b87b', IVORY = '#eee2c8';
export function signalLoom(){
 const f=groupBuilder('SignalLoom');
 const {cyl,box,tube,curve,tor,ball}=f;
 // Stone foundation with beveled lip and recessed dark enamel collar.
 cyl(.34,.39,.05,.025,INK);cyl(.31,.34,.07,.085,SILT);cyl(.31,.31,.021,.13,BRONZE,'metal');
 cyl(.285,.295,.055,.168,INK);cyl(.24,.26,.035,.213,HONEY,'metal');
 // Four curved forged struts, with fine warm brass edges and bolted heels.
 for(let i=0;i<4;i++){
   const a=Math.PI/4+i*Math.PI/2,x=Math.cos(a),z=Math.sin(a);
   cyl(.056,.076,.085,.20,BRONZE,'metal',x*.27,z*.27,8);
   const profile=[[x*.26,.24,z*.26],[x*.40,.47,z*.40],[x*.37,.79,z*.37],[x*.24,1.01,z*.24],[0,1.23,0]];
   curve(profile,.033,BRONZE,'metal',16);
   curve(profile.map(([px,py,pz])=>[px*.98,py+.029,pz*.98]),.012,HONEY,'metal',16);
   ball(.048,x*.37,.79,z*.37,HONEY,'metal',0);
 }
 // A narrow faceted crown and hanging pendant, open enough to see the sky.
 cyl(.095,.060,.11,1.20,BRONZE,'metal');cyl(.065,.095,.040,1.27,HONEY,'metal');
 cyl(.018,.018,.28,1.08,HONEY,'metal',0,0,8);
 tor(.28,.019,.87,HONEY,'metal');tor(.24,.015,.57,BRONZE,'metal');
 for(let i=0;i<12;i++){const a=i*Math.PI/6;box(.027,.018,.055,Math.sin(a)*.284,.87,Math.cos(a)*.284,IVORY,'metal',[0,a,0]);}
 // Dark pedestal and a copper socket beneath the lens.
 cyl(.095,.14,.11,.31,INK);cyl(.13,.095,.06,.395,BRONZE,'metal');cyl(.105,.13,.035,.442,HONEY,'metal');
 const g=f.finish();g.name='AiResearchHub';g.userData.toy='swarm';g.userData.colliders=[[0,0,.39]];
 const lens=new THREE.Mesh(new THREE.IcosahedronGeometry(.18,1),new THREE.MeshStandardMaterial({color:'#397f94',metalness:.17,roughness:.27,flatShading:true,emissive:'#2a8cad',emissiveIntensity:.45}));
 lens.name='LoomLens';lens.position.y=.74;lens.scale.y=1.25;g.add(lens);
 // One thin orbit gives the suspended lens a distinct orientation.
 const orbit=new THREE.Mesh(new THREE.TorusGeometry(.245,.010,5,32),new THREE.MeshBasicMaterial({color:'#e0c896'}));
 orbit.rotation.set(.8,0,.35);orbit.position.y=.74;orbit.name='LoomOrbit';g.add(orbit);
 // One low, physical-looking wake ripple when the owl lands. The loom
 // moves only while responding; this is hidden at rest and in reduced motion.
 const wake=new THREE.Mesh(new THREE.RingGeometry(.92,1,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#dfb57a',transparent:true,opacity:0,depthWrite:false,toneMapped:false}));
 wake.name='LoomWake';wake.position.y=.007;wake.scale.setScalar(.40);wake.visible=false;wake.userData.noCollide=true;g.add(wake);
 g.userData.lens=lens;g.userData.orbit=orbit;g.userData.wake=wake;return g;
}
export function relayGateway(){
 const f=groupBuilder('RelayGateway');
 // Low stone posts at the rear are a frame, not a competing landmark.
 for(const x of [-.45,.45]){f.box(.22,.065,.30,x,.033,0,INK);f.box(.15,.37,.19,x,.252,0,SILT);f.box(.18,.035,.23,x,.46,0,BRONZE,'metal');f.ball(.057,x,.53,0,'#b0d1ce','glass');}
 f.curve([[-.45,.47,0],[-.32,.64,0],[0,.69,0],[.32,.64,0],[.45,.47,0]],.027,BRONZE);
 const g=f.finish();g.name='AiCoreArch';g.userData.toy='swarm';g.userData.colliders=[[-.45,0,.19],[.45,0,.19]];return g;
}
export function signalCourtyard(S=1,stops=STOPS){
 const f=groupBuilder('RelayCourtyard');
 // A single material batch: radial slate segments and the mineral inlays
 // beyond the walkable focal dais. No simulated glow at idle.
 const {paint,cyl,box,tube}=f;
 const tri=(points,hex)=>{const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(points.flat(),3));geo.computeVertexNormals();paint('solid',geo,hex);};
 const at=(r,a,y)=>[r*Math.sin(a),y,r*Math.cos(a)];
 for(let i=0;i<24;i++){
   const a=i*Math.PI/12+.008,b=(i+1)*Math.PI/12-.008;
   const r0=.91,r1=1.32*S,r2=1.47*S;
   const quay=signalQuayArt(),shade=quay?(i%3===0?'#98aa9c':i%3===1?'#879b90':'#91a397'):(i%3===0?'#a0a4ad':i%3===1?'#858f9c':'#929ba6');
   const y=.026;
   tri([at(r0,a,y),at(r1,a,y),at(r1,b,y),at(r0,a,y),at(r1,b,y),at(r0,b,y)],shade);
   tri([at(r1,a,y),at(r2,a,y),at(r2,b,y),at(r1,a,y),at(r2,b,y),at(r1,b,y)],quay?'#87958b':'#777982');
 }
 // Four brushed-metal conductors deliberately stop short of the selectable
 // exhibit rings: the rings remain the only project navigation targets.
 for(const [x,z] of stops){
   const d=Math.hypot(x,z),dx=x/d,dz=z/d,a=Math.atan2(dx,dz);
   const end=Math.max(.98,d*S-.09),start=.92,L=Math.max(.07,end-start),mid=(start+end)/2;
   box(.075,.013,L,dx*mid,.032,dz*mid,BRONZE,'metal',[0,a,0]);
   box(.012,.010,L,dx*mid,.042,dz*mid,HONEY,'metal',[0,a,0]);
   cyl(.085,.100,.04,.047,INK,'solid',dx*end,dz*end,8);
   cyl(.061,.085,.016,.076,BRONZE,'metal',dx*end,dz*end,8);
 }
 const g=f.finish();g.name='SignalCourtyard';g.userData.noCollide=true;g.traverse(o=>{o.userData.noCollide=true;if(o.isMesh){o.castShadow=false;if(o.name==='RelayCourtyardsolid')o.userData.ground=true;}});return g;
}
// Four identical, inexpensive instanced light capsules: one draw for the
// traveling signals and one for the receiver lights; no point lights.
export const RELAY_STEP=1.35, RELAY_LEAD=.35, RELAY_TRAVEL=1.02, RELAY_DURATION=6.7;
export function makeRelay(S=1,stops=STOPS){
 const g=new THREE.Group();g.name='SignalRelay';g.userData.noCollide=true;
 const make=(geom,name,n)=>{const m=new THREE.InstancedMesh(geom,new THREE.MeshBasicMaterial({color:'#ffffff',toneMapped:false}),n);m.name=name;m.frustumCulled=false;m.castShadow=false;m.userData.noCollide=true;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);g.add(m);return m;};
 const packets=make(new THREE.IcosahedronGeometry(.055,1),'RelayPackets',12);
 // A tiny brass courier with two swept fins and a lantern nose. Built in a
 // single geometry (no glTF fetch): the four couriers share one draw.
 const pieces=[],color=new THREE.Color();
 const part=(geo,hex)=>{const a=new Float32Array(geo.attributes.position.count*3);color.set(hex);for(let i=0;i<geo.attributes.position.count;i++)color.toArray(a,i*3);geo.setAttribute('color',new THREE.BufferAttribute(a,3));for(const n of Object.keys(geo.attributes))if(!['position','normal','color'].includes(n))geo.deleteAttribute(n);const flat=geo.index?geo.toNonIndexed():geo;if(flat!==geo)geo.dispose();pieces.push(flat);};
 part(new THREE.IcosahedronGeometry(.072,0).scale(.78,.72,1.38),'#d6a66e');
 part(new THREE.IcosahedronGeometry(.042,1).translate(0,0,.085),'#fff0bc');
 for(const side of [-1,1]){
   const wing=new THREE.BufferGeometry();
   const A=[0,.012,.045],B=[side*.155,-.008,-.034],C=[side*.041,-.016,-.057],D=[side*.043,.028,-.012];
   const center=V(...A).add(V(...B)).add(V(...C)).add(V(...D)).multiplyScalar(.25),faces=[];
   for(const [a,b,c] of [[A,B,D],[B,C,D],[C,A,D],[A,C,B]]){
     const av=V(...a),bv=V(...b),cv=V(...c),normal=bv.clone().sub(av).cross(cv.clone().sub(av));
     const mid=av.clone().add(bv).add(cv).multiplyScalar(1/3).sub(center);
     faces.push(...(normal.dot(mid)>0?[a,b,c]:[a,c,b]));
   }
   wing.setAttribute('position',new THREE.Float32BufferAttribute(faces.flat(),3));wing.computeVertexNormals();part(wing,'#e9cf9b');
 }
 part(new THREE.BoxGeometry(.042,.034,.061).translate(0,.006,-.083),'#7b684d');
 const courierGeo=mergeGeometries(pieces);pieces.forEach(p=>p.dispose());
 const couriers=make(courierGeo,'RelayCouriers',4);couriers.material.vertexColors=true;couriers.material.side=THREE.DoubleSide;couriers.material.needsUpdate=true;

 const docks=make(new THREE.CylinderGeometry(.064,.064,.025,12),'RelayReceivers',4);
 const mat=new THREE.Matrix4(),q=new THREE.Quaternion(),v=V(0,0,0),sc=V(1,1,1);
 const colors=['#ffcf8a','#b9e3d5','#f6ce9b','#a8d6df'].map(c=>new THREE.Color(c));
 const ends=stops.map(([x,z])=>{const d=Math.hypot(x,z),e=Math.max(.98,d*S-.09);return [x/d*e,z/d*e];});
 const set=(m,i,x,y,z,s,sy=s)=>{mat.compose(v.set(x,y,z),q.identity(),sc.set(s,sy,s));m.setMatrixAt(i,mat);};
 for(let i=0;i<4;i++){docks.setColorAt(i,colors[i]);for(let j=0;j<3;j++)packets.setColorAt(i*3+j,colors[i]);}
 packets.instanceColor.needsUpdate=docks.instanceColor.needsUpdate=true;
 let start=-100,instant=false,last=-1;
 const run=(t,reduced)=>{start=t;instant=reduced;last=-1;};
 const update=(t,reduced=false)=>{
   const age=t-start,active=age>=0&&age<RELAY_DURATION,quiet=instant||reduced;
   if(!active&&last===0)return;
   if(active&&quiet&&last===4)return;
   packets.visible=couriers.visible=active&&!quiet;docks.visible=active;
   for(let i=0;i<4;i++){
     const dt=age-(RELAY_LEAD+i*RELAY_STEP),[x,z]=ends[i];
     for(let j=0;j<3;j++){
       const delay=j*.075,flight=dt-delay,travel=flight>=0&&flight<RELAY_TRAVEL&&!quiet;
       const a=Math.max(0,Math.min(1,flight/RELAY_TRAVEL)),ease=a*a*(3-2*a);
       const y=.84*(1-ease)+.108*ease+.32*Math.sin(Math.PI*ease);
       set(packets,i*3+j,x*ease,y,z*ease,travel&&j>0?(1-j*.19):0);
       if(j===0){const bank=Math.sin(Math.PI*ease)*.24;q.setFromEuler(new THREE.Euler(-.18,Math.atan2(x,z),bank,'YXZ'));mat.compose(v.set(x*ease,y,z*ease),q,sc.setScalar(travel?1:0));couriers.setMatrixAt(i,mat);}
     }
     const dock=active&&(quiet||dt>=RELAY_TRAVEL);
     const pulse=quiet?1:1+.28*Math.max(0,1-Math.abs(dt-RELAY_TRAVEL-.16)*4);
     set(docks,i,x,.10,z,dock?pulse:0,dock?1:0);
   }
   packets.instanceMatrix.needsUpdate=docks.instanceMatrix.needsUpdate=couriers.instanceMatrix.needsUpdate=true;
   last=active?(quiet?4:1):0;
 };
 update(0);return {group:g,run,update};
}
