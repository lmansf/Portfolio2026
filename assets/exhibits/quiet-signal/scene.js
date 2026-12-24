import * as T from '../../world/vendor/three.module.min.js';
import {mergeGeometries} from '../../world/vendor/jsm/BufferGeometryUtils.js';
import {makeWren} from './wren-model.js';
import {buildOwl} from '../../world/owl.js';
import {createOwlAnim} from '../../world/anim.js';
import {positions,trail as routeTrail,trees,lamps as lampSites} from './route.js';
export {positions} from './route.js';
export function makeScene(canvas,reduce,onLost){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-4,4,4,-4,.1,65);
 const inspect=new URLSearchParams(location.search).has("debug");
 const hemi=new T.HemisphereLight(0xdce8da,0x314342,1.65),sun=new T.DirectionalLight(0xffd5a0,2.7);sun.position.set(-6,10,4);const rim=new T.DirectionalLight(0xacdade,1.35);rim.position.set(7,4,-7);scene.add(hemi,sun,rim);
 const mat=(c,met=0,r=.75)=>met>0?new T.MeshStandardMaterial({color:c,metalness:met,roughness:r}):new T.MeshLambertMaterial({color:c});
 const basic=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
 const m={grass:mat(0x586c4f),grass2:mat(0x526b49),grass3:mat(0x81966a),sand:mat(0xa69373),edge:mat(0x556751),cliff:mat(0x4e5a58),rock:mat(0x737971),rock2:mat(0x555f5d),earth:mat(0x384d4c),root:mat(0x725a43),leaf:mat(0x466b54),leaf2:mat(0x7c9464),leaf3:mat(0x2d5246),fern:mat(0x96ac76),cream:mat(0xc7c2a8),brass:mat(0xa78a54,.6,.3),dark:mat(0x273b3b,.22),silver:mat(0x9fae9d,.42,.42),amber:basic(0xffc985),mint:basic(0xbdf3cd),teal:mat(0x69b7a8,.2,.5),flower:mat(0xd8bb8a)};
 const batches=new Map(),p=new T.Vector3(),q=new T.Quaternion(),sc=new T.Vector3(),e=new T.Euler(),mx=new T.Matrix4();
 function add(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){
  if(g.index){let o=g;g=g.toNonIndexed();o.dispose()}g.deleteAttribute('uv');
  p.set(x,y,z);q.setFromEuler(e.set(rx,ry,rz));sc.set(sx,sy,sz);mx.compose(p,q,sc);g.applyMatrix4(mx);if(!batches.has(m))batches.set(m,[]);batches.get(m).push(g)
 }
 const box=(w,h,d,ma,x,y,z,ry=0)=>add(new T.BoxGeometry(w,h,d),ma,x,y,z,0,ry), cyl=(r,h,ma,x,y,z,n=12,r2=r)=>add(new T.CylinderGeometry(r,r2,h,n),ma,x,y,z),ico=(r,ma,x,y,z,sx=1,sy=1,sz=1,ry=0)=>add(new T.IcosahedronGeometry(r,1),ma,x,y,z,0,ry,0,sx,sy,sz);
 function beam(a,b,r,ma,n=8){const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),c=A.clone().add(B).multiplyScalar(.5),g=new T.CylinderGeometry(r*.7,r,d.length(),n);g.rotateX(Math.PI/2);const Q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),d.normalize());g.applyQuaternion(Q);add(g,ma,c.x,c.y,c.z)}
 let seed=924;function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
 function poly(points,ma){const g=new T.BufferGeometry();let a=[];for(let i=1;i<points.length-1;i++)a.push(...points[0],...points[i+1],...points[i]);g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.computeVertexNormals();add(g,ma)}
 // Hand-shaped irregular island profile, with visible shelf and basalt strata.
 const clamp01=n=>Math.max(0,Math.min(1,n));
 const N=48,outline=[];for(let i=0;i<N;i++){let a=i/N*Math.PI*2,r=1+.065*Math.sin(a*3+.6)+.045*Math.cos(a*5);outline.push([Math.cos(a)*4.25*r,Math.sin(a)*5.35*r])}
 // Color field without triangle-fan wedges: continuous vertex tint over concentric rings.
 {const pos=[],cols=[],idx=[],nr=12;const c=new T.Color(),low=new T.Color(0x425e48),high=new T.Color(0x83966b);
 for(let r=0;r<=nr;r++)for(let i=0;i<N;i++){let [x,z]=outline[i],t=r/nr;x*=t;z*=t;pos.push(x,.015,z);let f=.54+.18*Math.sin(x*1.37+z*.9)+.12*Math.cos(z*2.1-x*.65)+.10*Math.sin(x*3.6+z*2.3);c.copy(low).lerp(high,clamp01(f));cols.push(c.r,c.g,c.b)}
 for(let r=0;r<nr;r++)for(let i=0;i<N;i++){let a=r*N+i,b=r*N+(i+1)%N,c=a+N,d=b+N;idx.push(a,c,b,b,c,d)}
 const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pos,3)).setAttribute('color',new T.Float32BufferAttribute(cols,3));g.setIndex(idx);g.computeVertexNormals();scene.add(new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})))}
 for(let i=0;i<N;i++){const a=outline[i],b=outline[(i+1)%N];for(const [scale1,y1,scale2,y2,ma] of [[1,.015,1.012,-.18,m.edge],[1.012,-.18,.89,-.76,m.cliff],[.89,-.76,.73,-1.38,m.earth]]){let pa=[a[0]*scale1,y1,a[1]*scale1],pb=[b[0]*scale1,y1,b[1]*scale1],pc=[b[0]*scale2,y2,b[1]*scale2],pd=[a[0]*scale2,y2,a[1]*scale2];poly([pa,pb,pc,pd],i%4===0&&ma===m.cliff?m.rock2:ma)}}
 // Path ribbon curving between the clearing, signal relay and outlook.
 const path=new T.CatmullRomCurve3(routeTrail.map(([x,z])=>new T.Vector3(x,.035,z)),false,'centripetal');
 const trail=[];{
   // Continuous painterly lane with feathered moss edges, no coplanar
   // overlapping quads or repeated identical stripes. One opaque draw.
   const P=[],C=[],I=[],stoneA=new T.Color(0xa38a65),stoneB=new T.Color(0xbba687),edge=new T.Color(0x697b53),col=new T.Color();
   for(let i=0;i<=68;i++){const t=i/68,v=path.getPoint(t),n=path.getTangent(t),w=(.39+.045*Math.sin(t*18)+.015*Math.sin(t*46))*Math.min(1,.22+Math.sin(Math.PI*.5*Math.min(1,t/.075)))*Math.min(1,.20+Math.sin(Math.PI*.5*Math.min(1,(1-t)/.065)));trail.push([v.x,v.z]);
    for(const f of [-1,-.68,0,.68,1]){P.push(v.x-n.z*w*f,.045,v.z+n.x*w*f);col.copy(stoneA).lerp(stoneB,.55+.10*Math.sin(i*1.3+f));col.lerp(edge,Math.abs(f)>.9?.65:Math.abs(f)*.17);C.push(col.r,col.g,col.b);}
    if(i<68)for(let j=0;j<4;j++){const a=i*5+j;I.push(a,a+1,a+5,a+1,a+6,a+5);}
   }
   const geo=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(P,3)).setAttribute('color',new T.Float32BufferAttribute(C,3));geo.setIndex(I);geo.computeVertexNormals();scene.add(new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})));
 }
 // Exact low-profile waymarks are flush in the trail, below the owl's feet.
 // Three markers read as places rather than three floating UI labels.
 for(const [j,[x,z]] of [positions.meet,positions.relayStop,positions.outlookStop].entries()){
   cyl(.43,.007,m.cream,x,.050,z,12);cyl(.33,.008,m.rock2,x,.054,z,12);
   for(let k=0;k<4;k++){let a=k*Math.PI/2;box(.034,.005,.12,m.brass,x+Math.sin(a)*.275,.059,z+Math.cos(a)*.275,a);}
   for(let k=0;k<j+1;k++)box(.055,.005,.045,m.brass,x+(k-j/2)*.10,.059,z);
 }
 // Distinct mossy stones and roots mark the walkable route. No collision surprises.
 const nearTrail=(x,z,d)=>trail.some(p=>Math.hypot(p[0]-x,p[1]-z)<d)||[positions.meet,positions.relayStop,positions.outlookStop,...lampSites].some(p=>Math.hypot(p[0]-x,p[1]-z)<d*.85);
 const awayFromProps=(x,z,r=.95,o=1.5)=>Math.hypot(x-positions.relay[0],z-positions.relay[1])>r&&Math.hypot(x-positions.outlook[0],z-positions.outlook[1])>o;
 for(let i=0;i<92;i++){let x=(rnd()-.5)*8,z=(rnd()-.5)*10;if(x*x/17+z*z/24>.88||nearTrail(x,z,.75)||!awayFromProps(x,z,.95,1.5))continue;let r=.055+rnd()*.19;ico(r,i%3?m.rock:m.rock2,x,r*.43,z,1.2,.58,.87,rnd()*6);if(i%3===0)ico(r*.8,m.grass3,x,r*.69,z,.82,.25,.67)}
 const shadowPatches=[];
 function tree(x,z,size){
  shadowPatches.push([x+.25*size,z+.22*size,2.35*size,1.85*size]);
  const y=.04,tx=x+.10*size,tz=z-.10*size;beam([x,y,z],[tx,1.65*size,tz],.14*size,m.root,9);
  for(let i=0;i<4;i++){const a=i*Math.PI/2+.35;beam([tx,.83*size,tz],[tx+Math.cos(a)*.65*size,1.60*size,tz+Math.sin(a)*.65*size],.07*size,m.root);ico(.52*size,i%2?m.leaf:m.leaf3,tx+Math.cos(a)*.51*size,(1.60+.13*Math.sin(i*3))*size,tz+Math.sin(a)*.51*size,1.17,.94,1.02,a);ico(.36*size,m.leaf2,tx+Math.cos(a)*.35*size,1.98*size,tz+Math.sin(a)*.42*size,1.07,.77,1.0,a)}
  ico(.55*size,m.leaf,tx,2.10*size,tz,.89,.78,.92,1.2);for(let i=0;i<3;i++){let a=i*2.1;beam([x,.18,z],[x+Math.cos(a)*.50*size,.035,z+Math.sin(a)*.50*size],.08*size,m.root)}
 }
 // Frame the clearing, leave the camera-side foreground open.
 for(const [x,z,s] of trees)tree(x,z,s);
 function tuft(x,z,s){
  for(let j=0;j<6;j++){const a=j*Math.PI/3+rnd()*.35,vx=Math.cos(a),vz=Math.sin(a),h=s*(.5+rnd()*.6),len=s*.65;beam([x,.03,z],[x+vx*len,h,z+vz*len],s*.034,m.fern,4);
  for(let k=0;k<3;k++){let f=.35+k*.2,px=x+vx*len*f,pz=z+vz*len*f,py=.03+(h-.03)*f;let w=s*.13*(1-f);poly([[px,py,pz],[px-vz*w,py+.03,pz+vx*w],[px+vx*.10*s,py+.05,pz+vz*.10*s],[px+vz*w,py+.03,pz-vx*w]],m.fern)}}
 }
 for(let i=0;i<78;i++){let x=(rnd()-.5)*8,z=(rnd()-.5)*10;if(x*x/17+z*z/24<.86&&!nearTrail(x,z,.75)&&awayFromProps(x,z,.98,1.45)){tuft(x,z,.18+rnd()*.24);if(i%3===0){for(let k=0;k<3;k++){let X=x+rnd()*.13,Z=z+rnd()*.13;beam([X,.025,Z],[X,.18,Z],.012,m.fern,5);ico(.065,m.flower,X,.19,Z,1,.5,1)}}}}
 // A weathered relay Wren can reactivate. Brass band and lens face upward.
 const [rx,rz]=positions.relay;cyl(.65,.11,m.rock2,rx,.06,rz,12);cyl(.51,.09,m.silver,rx,.16,rz,12);cyl(.32,.29,m.dark,rx,.32,rz,12);cyl(.32,.05,m.brass,rx,.49,rz,12);cyl(.29,.09,m.cream,rx,.56,rz,12);cyl(.21,.06,m.dark,rx,.63,rz,16);for(const a of [0,2.09,4.19])box(.08,.25,.20,m.brass,rx+Math.sin(a)*.28,.32,rz+Math.cos(a)*.28,a);
 // Lookout: stone mosaic, an elegant brass orrery and a half-circle balustrade.
 const [ox,oz]=positions.outlook;cyl(1.22,.09,m.rock,ox,.049,oz,24);cyl(1.12,.065,m.cream,ox,.12,oz,24);cyl(.98,.05,m.dark,ox,.17,oz,32);
 for(let i=0;i<16;i++){let a=i/16*Math.PI*2;box(.035,.016,.18,m.brass,ox+Math.sin(a)*.87,.205,oz+Math.cos(a)*.87,a)}
 cyl(.49,.14,m.brass,ox,.275,oz,16);cyl(.35,.40,m.dark,ox,.48,oz,12,.43);cyl(.48,.10,m.silver,ox,.72,oz,16);cyl(.39,.07,m.cream,ox,.79,oz,16);
 for(let i=0;i<7;i++){let a=Math.PI*.43+i*Math.PI*.185,X=ox+1.19*Math.sin(a),Z=oz+1.19*Math.cos(a);cyl(.065,.54,m.rock2,X,.315,Z,8);cyl(.095,.07,m.brass,X,.62,Z,8);if(i<6){let b=a+Math.PI*.185;beam([X,.59,Z],[ox+1.19*Math.sin(b),.59,oz+1.19*Math.cos(b)],.045,m.brass,8)}}
 // A few stone lamps are part of the landscape, not an extra HUD.
 const lamps=[];for(const [x,z] of lampSites){cyl(.115,.045,m.rock2,x,.042,z,8);cyl(.068,.22,m.dark,x,.166,z,8);cyl(.106,.047,m.brass,x,.29,z,8);cyl(.078,.08,m.dark,x,.34,z,8);const l=new T.Mesh(new T.SphereGeometry(.068,8,6),m.amber);l.position.set(x,.372,z);l.visible=false;scene.add(l);lamps.push(l)}
 // Dormant engraved miniature on the actual table. It is present from the
 // beginning: the player is lighting a real object, not walking to empty air.
 for(const [x,z] of [[0,0],[-.22,-.10],[.155,-.12],[.18,.16],[-.12,.19]]){cyl(.075,.008,m.dark,ox+x,.832,oz+z,7);cyl(.034,.010,m.brass,ox+x,.839,oz+z,7);}
 add(new T.TorusGeometry(.35,.014,5,28),m.brass,ox,.834,oz,-Math.PI/2);
 for(const [ma,gs] of batches){const merged=mergeGeometries(gs,false);gs.forEach(g=>g.dispose());if(merged)scene.add(new T.Mesh(merged,ma))}
 // Soft baked-like contact pools for the static canopies, merged into a single draw.
 {let c=document.createElement('canvas');c.width=c.height=64;let ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,4,32,32,32);g.addColorStop(0,'rgba(14,34,28,.40)');g.addColorStop(.6,'rgba(14,34,28,.18)');g.addColorStop(1,'rgba(14,34,28,0)');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);let gs=shadowPatches.map(([x,z,w,h])=>{let geo=new T.PlaneGeometry(w,h);geo.rotateX(-Math.PI/2);geo.translate(x,.043,z);return geo});scene.add(new T.Mesh(mergeGeometries(gs),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false})));gs.forEach(g=>g.dispose())}
 const ringGeo=new T.TorusGeometry(.36,.018,5,32);
 const marker=new T.Mesh(ringGeo,m.mint);marker.rotation.x=-Math.PI/2;marker.position.y=.076;scene.add(marker);
 const relayLens=new T.Mesh(new T.CylinderGeometry(.18,.18,.026,20),m.mint);relayLens.position.set(rx,.675,rz);relayLens.visible=false;scene.add(relayLens);
 const beamMat=new T.MeshBasicMaterial({color:0x92f5cf,transparent:true,opacity:.34,depthWrite:false});const signalBeam=new T.Mesh(new T.CylinderGeometry(.025,.22,1,20,1,true),beamMat);signalBeam.visible=false;scene.add(signalBeam);
 const beamCore=new T.Mesh(new T.CylinderGeometry(.017,.045,1,8),new T.MeshBasicMaterial({color:0xc0ffe1,transparent:true,opacity:.74}));beamCore.visible=false;scene.add(beamCore);
 const relayScan=new T.Mesh(new T.TorusGeometry(.4,.02,6,40),m.mint);relayScan.rotation.x=-Math.PI/2;relayScan.position.set(rx,.72,rz);relayScan.visible=false;scene.add(relayScan);
 // The relay emits a physically visible pulse along the same clear walk.
 // The raised endpoints connect the two objects; the trace sits just above
 // the turf rather than cutting through a structure or the owl.
 const signalPoints=[[rx,.69,rz],...[positions.relayStop,[-.63,.34],[-.39,-.16],positions.outlookStop].map(([x,z])=>[x,.083,z]),[ox,.85,oz]];
 const signalCurve=new T.CurvePath();for(let i=1;i<signalPoints.length;i++)signalCurve.add(new T.LineCurve3(new T.Vector3(...signalPoints[i-1]),new T.Vector3(...signalPoints[i])));
 const signalLine=new T.Line(new T.BufferGeometry().setFromPoints(Array.from({length:45},(_,i)=>signalCurve.getPoint(i/44))),new T.LineBasicMaterial({color:0xc0f8cf,transparent:true,opacity:.8,depthWrite:false,toneMapped:false}));signalLine.visible=false;scene.add(signalLine);
 const pulseHead=new T.Mesh(new T.SphereGeometry(.075,10,6),m.mint);pulseHead.visible=false;scene.add(pulseHead);
 // Five recognizable miniature landmarks, physically anchored to the brass
 // map table. Each rises in sequence as the pulse arrives. The hub connects
 // to the observatory, old oak, maker's village and career garden, not a
 // generic row of cones. A single colored batch per island keeps costs low.
 const holo=new T.Group();holo.position.set(ox,.94,oz);scene.add(holo);holo.visible=false;
 const hologlow=mat(0x456c5b,.12,.65);
 const wire=new T.LineBasicMaterial({color:0xd5ecc6,transparent:true,opacity:.82});
 const ringM=new T.MeshBasicMaterial({color:0xaacbb2});const orbit=new T.Mesh(new T.TorusGeometry(.99,.013,5,42),ringM);orbit.rotation.x=Math.PI/2;holo.add(orbit);
 const islands=[[0,0,'#7ce6b3'],[-.66,-.30,'#69cde5'],[.66,-.13,'#ffce82'],[.37,.79,'#c1e593'],[-.29,.65,'#d3b4ff']];
 const mini=[];
 function miniMesh(i,color){const parts=[],paint=new T.Color(color),pale=paint.clone().lerp(new T.Color(0xfff3d1),.22);function put(g,x=0,y=0,z=0,rx=0,ry=0,rz=0){g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);if(g.index){let old=g;g=g.toNonIndexed();old.dispose()}g.deleteAttribute('uv');const c=parts.length?pale:paint.clone().multiplyScalar(.60),a=new Float32Array(g.attributes.position.count*3);for(let k=0;k<a.length;k+=3)c.toArray(a,k);g.setAttribute('color',new T.BufferAttribute(a,3));parts.push(g)}
   put(new T.CylinderGeometry(.17,.17,.034,7),0,.078,0);
   if(i===0){for(const [x,z,h] of [[-.074,-.02,.16],[.045,.012,.26],[.09,-.07,.12]])put(new T.BoxGeometry(.071,h,.065),x,.097+h*.5,z);}
   else if(i===1){put(new T.CylinderGeometry(.050,.058,.16,7),0,.18,0);put(new T.TorusGeometry(.083,.010,4,12),0,.265,0,Math.PI/2);}
   else if(i===2){put(new T.BoxGeometry(.14,.12,.12),0,.158,0);for(const q of [-1,1])put(new T.BoxGeometry(.087,.025,.15),q*.042,.241,0,0,0,-q*.43);}
   else if(i===3){put(new T.CylinderGeometry(.025,.033,.19,6),0,.193,0);put(new T.IcosahedronGeometry(.105,1),0,.29,0);}
   else{put(new T.CylinderGeometry(.09,.10,.12,8),0,.151,0);put(new T.SphereGeometry(.096,10,6,0,Math.PI*2,0,Math.PI/2),0,.211,0);}
   const mesh=new T.Mesh(mergeGeometries(parts),new T.MeshLambertMaterial({vertexColors:true,emissive:paint,emissiveIntensity:.16}));parts.forEach(g=>g.dispose());return mesh;
 }
 islands.forEach(([x,z,c],i)=>{const g=new T.Group();g.position.set(x,.05,z);const stone=new T.Mesh(new T.CylinderGeometry(.18,.085,.14,7),hologlow);g.add(stone,miniMesh(i,c));holo.add(g);mini.push(g);});
 const verts=[];for(const [a,b] of [[0,1],[0,2],[2,3],[0,4]])verts.push(islands[a][0],.103,islands[a][1],islands[b][0],.103,islands[b][1]);
 const connection=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(verts,3)),wire);holo.add(connection);
 // A short mint wake traces the scout's flight, not a permanently flashing effect.
 const wakeGeo=new T.BufferGeometry();const wakePos=new Float32Array(18*3),wakeCol=new Float32Array(18*3);wakeGeo.setAttribute('position',new T.BufferAttribute(wakePos,3));wakeGeo.setAttribute('color',new T.BufferAttribute(wakeCol,3));const wakeLine=new T.Line(wakeGeo,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.68,depthWrite:false,toneMapped:false}));wakeLine.frustumCulled=false;wakeLine.visible=false;scene.add(wakeLine);const wakeHistory=[];
 const wren=makeWren();wren.scale.setScalar(.77);scene.add(wren);
 const owl=buildOwl();owl.scale.setScalar(.31);scene.add(owl);let animator=createOwlAnim(owl,{reduce:{matches:reduce}});
 // Soft contact disks, tiny low-res procedural mask; no real-time shadow maps.
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=64;const ctx=shadowCanvas.getContext('2d'),grad=ctx.createRadialGradient(32,32,2,32,32,31);grad.addColorStop(0,'rgba(10,28,25,.48)');grad.addColorStop(1,'rgba(10,28,25,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);let tex=new T.CanvasTexture(shadowCanvas);
 function shadow(w,h){let o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));o.rotation.x=-Math.PI/2;o.position.y=.065;scene.add(o);return o}const owShadow=shadow(.85,.65),wrShadow=shadow(1.55,.93);
 let ray=new T.Raycaster(),mouse=new T.Vector2(),ground=new T.Plane(new T.Vector3(0,1,0),-.025),hit=new T.Vector3();
 let cw=0,ch=0,dpr=1,focus=new T.Vector3(0,0,1.8),zoom=1,stats={draws:0,peakCalls:0,peakTriangles:0,lastCalls:0,lastTriangles:0};
 function resize(){const rect=canvas.getBoundingClientRect();cw=Math.max(1,rect.width);ch=Math.max(1,rect.height);dpr=Math.min(devicePixelRatio||1,cw<600?1.25:.96,Math.sqrt(650000/(cw*ch)));renderer.setPixelRatio(dpr);renderer.setSize(cw,ch,false)}
 function projection(point){const p=new T.Vector3(...point).project(camera);return {x:(p.x+1)*cw*.5,y:(1-p.y)*ch*.5,visible:Math.abs(p.x)<.96&&Math.abs(p.y)<.92}}
 function groundAt(x,y){const r=canvas.getBoundingClientRect();mouse.set(2*(x-r.left)/cw-1,1-2*(y-r.top)/ch);ray.setFromCamera(mouse,camera);if(!ray.ray.intersectPlane(ground,hit))return null;return [hit.x,hit.z]}
 function draw(S,dt,time){
  let player=S.player,w=S.wren,stage=S.stage;
  const goal=stage===0?positions.meet:stage<=3?positions.relayStop:positions.outlookStop;
  const focusTarget=stage===0?positions.meet:stage<=3?positions.relay:positions.outlook;
  const fx=player[0]*.46+focusTarget[0]*.54-.06,fz=player[1]*.46+focusTarget[1]*.54-(stage===0?.60:.20);
  let rate=reduce?1:1-Math.exp(-dt*5);let portal=S.portal?S.portalProgress||0:0;const focusX=S.portal?fx+(ox-fx)*portal:fx;
  focus.x+=(focusX-focus.x)*rate;focus.z+=(fz+(S.portal?(oz-fz)*portal:0)-focus.z)*rate;const revealLift=stage>=6?1:stage===5?S.effect:0;focus.y=.34+.68*revealLift+.47*portal;
  const aspect=cw/ch,desired=aspect<.85?(stage>=4?5.8:5.6):Math.max(6.3,Math.min(8.8,aspect*5.6));const portalWidth=Math.max(3.15,aspect*2.20);const scale=(desired+(portalWidth-desired)*portal)/2;camera.left=-scale;camera.right=scale;camera.top=scale/aspect;camera.bottom=-scale/aspect;camera.position.set(focus.x+6.4,8.2+focus.y-.34,focus.z+9.6);camera.lookAt(focus);camera.updateProjectionMatrix();camera.updateMatrixWorld();
  owl.position.set(player[0],.055,player[1]);owl.rotation.y=S.owlYaw;owShadow.position.x=player[0];owShadow.position.z=player[1];
  // Existing owl rig is optional; update only the motion state and preserve its scale.
  if(typeof animator==='function')animator(dt,{speed:S.moving?1.65:0,state:S.moving?'walk':'idle'});
  else if(animator?.update)animator.update(dt,time,{onGround:true});
  wren.position.set(w[0],S.height+(reduce?0:Math.sin(time*3.4)*.055),w[1]);wren.rotation.y=S.wrenYaw;wren.userData.hull.rotation.z=reduce?0:S.bank;wren.userData.hull.rotation.x=reduce?0:S.tilt;wren.userData.eyes.scale.y=S.blink?.08:1;
  wrShadow.position.x=w[0];wrShadow.position.z=w[1];wrShadow.material.opacity=.72;
  const flying=(stage===1&&S.t>.40)||(stage===4&&S.t<1.45)||(stage===6&&S.t<1.7);
  wakeLine.visible=flying&&!reduce;
  if(wakeLine.visible){wakeHistory.unshift([w[0],wren.position.y-.10,w[1]]);if(wakeHistory.length>18)wakeHistory.pop();for(let i=0;i<18;i++){const v=wakeHistory[Math.min(i,wakeHistory.length-1)],f=1-i/18;wakePos.set(v,i*3);wakeCol.set([.10*f,.8*f,.55*f],i*3)}wakeGeo.attributes.position.needsUpdate=true;wakeGeo.attributes.color.needsUpdate=true}else wakeHistory.length=0;

  marker.visible=stage!==3&&stage!==5&&stage!==6;marker.position.set(goal[0],.075,goal[1]);marker.scale.setScalar(reduce?1:1+.055*Math.sin(time*4));
  relayLens.visible=stage>=4;relayScan.visible=stage===3;relayScan.scale.setScalar(.3+S.effect*1.65);relayScan.position.y=.72+S.effect*.42;
  signalBeam.visible=beamCore.visible=stage===3||stage===5;
  if(signalBeam.visible){const A=new T.Vector3(w[0],wren.position.y-.23,w[1]),B=new T.Vector3(stage===3?rx:ox,stage===3?.67:.82,stage===3?rz:oz),d=A.clone().sub(B),c=A.clone().add(B).multiplyScalar(.5);for(const mesh of [signalBeam,beamCore]){mesh.position.copy(c);mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize());mesh.scale.set(1,d.length(),1)}beamMat.opacity=.15+.15*(reduce?1:Math.sin(time*4)**2)}

  const progress=stage===3?S.effect:stage>=4?1:0;
  signalLine.visible=progress>0;signalLine.geometry.setDrawRange(0,Math.max(2,Math.floor(progress*44)+1));signalLine.material.opacity=stage===3?.9:.38;
  pulseHead.visible=stage===3;if(pulseHead.visible)pulseHead.position.copy(signalCurve.getPoint(progress));
  lamps.forEach((l,i)=>{l.visible=stage>=4||(stage===3&&progress>(i+1)*.17)});
  holo.visible=stage>=5;const t=stage===5?S.effect:1;
  holo.scale.setScalar(.18+.94*t);holo.position.y=.95+.72*t;holo.rotation.y=reduce?0:.17+.10*Math.sin(time*.8);
  mini.forEach((g,i)=>{const q=Math.max(0,Math.min(1,(t-i*.11)/.55));g.scale.setScalar(Math.max(.001,q));g.position.y=.05+(.06*(1-q));g.visible=q>.01;});
  connection.visible=t>.48;connection.geometry.setDrawRange(0,Math.floor(Math.max(0,(t-.42)/.58)*4)*2);
  renderer.render(scene,camera);const R=renderer.info.render;stats.draws++;stats.lastCalls=R.calls;stats.lastTriangles=R.triangles;stats.peakCalls=Math.max(stats.peakCalls,R.calls);stats.peakTriangles=Math.max(stats.peakTriangles,R.triangles);
  return {wren:projection([w[0],wren.position.y+.52,w[1]]),player:projection([player[0],.1,player[1]]),goal:projection([marker.position.x,.075,marker.position.z]),...(inspect?{beacon:projection([rx,.69,rz]),map:projection([ox,holo.position.y,oz]),mapBounds:[[ox-1.14,holo.position.y,oz],[ox+1.14,holo.position.y,oz],[ox,holo.position.y,oz-1.14],[ox,holo.position.y,oz+1.14]].map(projection)}:{})}
 }
 resize();canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();onLost()},{once:true});return {draw,resize,groundAt,projection,stats,dispose:()=>renderer.dispose()}
}
