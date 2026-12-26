// Query Mill: six fictional rows become little ceramic ducks. A preset
// language request is interpreted locally into its corresponding read-only
// SELECT illustration; this is NOT the live LLM or DuckDB runtime.
import * as T from './vendor/three.module.min.js';
import { createQuackMotion,duckScale } from './quack-motion.js';
import { mergeGeometries } from './vendor/jsm/BufferGeometryUtils.js';
export const DUCKS=Object.freeze([
 {id:1,color:'blue',size:2},{id:2,color:'gold',size:1},{id:3,color:'blue',size:3},
 {id:4,color:'gold',size:3},{id:5,color:'blue',size:1},{id:6,color:'gold',size:2}
].map(Object.freeze));
export const PHRASES=Object.freeze([
 {key:'all',label:'All ducks',sql:'SELECT * FROM ducks ORDER BY id'},
 {key:'blue',label:'Only blue ducks',sql:"SELECT * FROM ducks WHERE color = 'blue' ORDER BY id"},
 {key:'large',label:'Biggest first',sql:'SELECT * FROM ducks ORDER BY size DESC, id'}
].map(Object.freeze));
export function resultFor(key){
 const p=PHRASES.find(q=>q.key===key);if(!p)return null;
 let rows=DUCKS.slice();if(key==='blue')rows=rows.filter(r=>r.color==='blue');
 if(key==='large')rows.sort((a,b)=>b.size-a.size||a.id-b.id);
 return {sql:p.sql,rows};
}
import { QUACK_CENTER, QUACK_APPROACH, QUACK_INFO } from './ai-terrace-layout.js';
import { AI_SOLID_COLS } from './ai-solid-footprints.js';
import {signalQuayArt} from './nautilus-art-mode.js';
export { QUACK_CENTER, QUACK_APPROACH, QUACK_INFO };
export const QUACK_FACING=Math.PI/2;
export const QUACK_COLLIDERS=AI_SOLID_COLS.quack;
const q=new T.Quaternion(),m=new T.Matrix4(),p=new T.Vector3(),s=new T.Vector3(),yaw=new T.Vector3(0,1,0);
function batch(parts){
 let geos=[];for(const [g,col,x,y,z,sx,sy,sz] of parts){
 const a=g.index?g.toNonIndexed():g;if(a!==g)g.dispose();a.scale(sx??1,sy??1,sz??1);a.translate(x,y,z);
 const c=new T.Color(col),arr=new Float32Array(a.attributes.position.count*3);for(let i=0;i<arr.length;i+=3)c.toArray(arr,i);a.setAttribute('color',new T.BufferAttribute(arr,3));geos.push(a);}
 const out=mergeGeometries(geos);geos.forEach(g=>g.dispose());return out;
}
export function buildDuckGeometry(){return batch([
 [new T.SphereGeometry(.074,8,5),'#faf1d9',0,.069,0,1,.74,1.24],
 [new T.SphereGeometry(.049,8,5),'#f9f1da',0,.133,.049,1,1,.96],
 [new T.SphereGeometry(.030,7,4),'#e0aa63',0,.116,.083,1,.42,1.0],
 [new T.SphereGeometry(.009,5,3),'#233238',-.039,.142,.077],
 [new T.SphereGeometry(.009,5,3),'#233238',.039,.142,.077],
 [new T.IcosahedronGeometry(.034,0),'#f6e5b9',0,.079,-.075,.72,.75,1.0]
 ]);}

function tileTexture(){
 const c=document.createElement('canvas');c.width=768;c.height=192;const x=c.getContext('2d');
 for(let i=0;i<3;i++){const a=i*256;x.fillStyle='#d1b47c';x.fillRect(a,0,256,192);x.fillStyle='#293b40';x.fillRect(a+9,9,238,174);x.strokeStyle='#bfa16c';x.lineWidth=3;x.strokeRect(a+16,16,224,160);x.fillStyle='#e8dfbd';x.textAlign='center';x.font='bold 38px Georgia';const lines=[['ALL','DUCKS'],['ONLY','BLUE'],['BIGGEST','FIRST']][i];x.fillText(lines[0],a+128,81);x.fillText(lines[1],a+128,125);x.fillStyle='#b8c8be';x.font='bold 20px sans-serif';x.fillText(String(i+1),a+128,159);}
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex;
}
// Pure static geometry export for exact offline mesh/material QA.
export function buildQuackFrameGeometry(quay=false){
 const parts=[],box=(w,h,d,c,x,y,z)=>parts.push([new T.BoxGeometry(w,h,d),c,x,y,z]),cyl=(r,t,h,c,x,y,z,n=10)=>parts.push([new T.CylinderGeometry(r,t,h,n),c,x,y,z]);
 // A standalone hand-built stone canal. Three basins physically separate
 // the source, held rows and ordered result. All masonry is one draw.
 const bevelBlock=(w,h,d,c,x,y,z,k=.045)=>{
  const rx=w/2,rz=d/2,e=Math.min(k,w*.18,d*.18,h*.20),A=[[-rx+e,-rz],[rx-e,-rz],[rx,-rz+e],[rx,rz-e],[rx-e,rz],[-rx+e,rz],[-rx,rz-e],[-rx,-rz+e]],P=[],I=[];
  for(const [yy,sc]of [[-h/2,1],[h/2-e,1],[h/2,1-e/Math.max(rx,rz)]])for(const [a,b]of A)P.push(a*sc,yy,b*sc);
  for(let j=0;j<2;j++)for(let i=0;i<8;i++){const a=j*8+i,b=j*8+(i+1)%8,c=b+8,d=a+8;I.push(a,d,c,a,c,b);}
  for(let i=1;i<7;i++)I.push(0,i,i+1,16,16+i+1,16+i);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals();parts.push([g,c,x,y,z]);
 };
 if(quay){
  // Actual continuous quarried canal foundations, shared with the Shipwright
  // quay. Water/duck floor stays at precisely its previous active elevation.
  bevelBlock(2.05,.13,1.19,'#736d59',0,.065,0,.04);
  bevelBlock(1.99,.055,1.14,'#b7a68b',0,.15,0,.022);
  bevelBlock(1.88,.19,1.04,'#71877e',0,.25,0,.035);
  bevelBlock(1.74,.030,.95,'#416c6e',0,.35,0,.007);
  // Fine recessed course seams on the original grounded body.
  for(const x of [-.63,0,.63])box(.018,.14,.012,'#4f655f',x,.25,.525);
  for(const z of [-.34,0,.34])for(const x of [-.944,.944])box(.012,.14,.018,'#4f655f',x,.25,z);
 }else{box(2.05,.13,1.19,'#374c53',0,.065,0);box(1.99,.05,1.14,'#9caaa1',0,.15,0);box(1.88,.19,1.04,'#52676e',0,.25,0);box(1.74,.03,.95,'#396a73',0,.35,0);}
 // Rear source tank and side holding basin use distinct mineral water.
 box(1.62,.018,.30,'#6ba3a2',0,.375,-.31);
 box(.48,.018,.40,'#648e90',-.59,.375,.06);
 box(1.72,.022,.27,'#85bec0',0,.375,.365);
 // Stone walls, brass rail caps and split gates; aperture lets toys sail.
 for(const [x,z,w,d] of [[0,-.52,1.91,.09],[-.91,0,.09,1.03],[.91,0,.09,1.03],[0,.51,1.91,.09]]) {
  if(quay){bevelBlock(w,.17,d,'#9eaa97',x,.42,z,.012);bevelBlock(w+.015,.025,d+.015,'#bd9d67',x,.517,z,.008);}else{box(w,.17,d,'#a5b4a6',x,.42,z);box(w+.015,.025,d+.015,'#bd9d67',x,.517,z);}
 }
 for(const [x,z,w,d] of [[-.58,-.105,.52,.05],[.57,-.105,.68,.05],[-.33,.04,.05,.29]]){box(w,.026,d,'#8baaa8',x,.365,z);box(w,.008,d,'#bda674',x,.382,z);}
 for(let i=0;i<6;i++){const x=(i-2.5)*.26;box(.012,.009,.21,'#d0c6a2',x+.13,.385,.275);}
 // Six source berth marks, without numerical signs that would clutter view.
 for(let i=0;i<6;i++)box(.094,.009,.035,'#c3c7a5',(i-2.5)*.26,.385,-.40);
 // The request bar is a distinct leaning brass console near the visitor.
 if(quay){bevelBlock(1.93,.07,.32,'#80674b',0,.32,.61,.014);box(1.87,.021,.29,'#b9905b',0,.365,.61);}else box(1.93,.07,.32,'#614c39',0,.32,.61);
 for(const x of [-.75,.75]){box(.17,.20,.19,'#74858a',x,.19,.58);box(.21,.035,.23,'#a1ada3',x,.30,.58);}
 // A small masonry wheel tower on the rear-right corner, arch and axle.
 for(const x of [.66,.94]){if(quay)bevelBlock(.13,.65,.16,'#958a70',x,.46,-.62,.02);else box(.13,.65,.16,'#85958f',x,.46,-.62);}
 box(.36,.07,.22,'#b6915b',.80,.80,-.62);
 for(const x of [-.57,.29])box(.045,.30,.045,'#7b664a',x,.62,-.52);
 // A small cast-brass duck crest, mounted on the single Quack Query
 // nameplate rather than another monument. Entirely behind the wet plane.
 parts.push([new T.SphereGeometry(.13,9,6),'#b38a51',-.45,.965,-.57,1.24,.64,.44],
 [new T.SphereGeometry(.082,9,6),'#c4a36a',-.365,1.04,-.57,.95,1.16,.48],
 [new T.SphereGeometry(.055,8,5),'#edc17a',-.285,1.013,-.57,1.1,.42,.55],
 [new T.IcosahedronGeometry(.055,0),'#b38a51',-.59,.98,-.57,1,.64,.43],
 [new T.SphereGeometry(.012,5,4),'#213343',-.346,1.063,-.527]);
 for(const x of [-.98,.98]){cyl(.052,.08,.33,'#847051',x,.30,-.45,8);cyl(.10,.10,.04,'#b59c66',x,.49,-.45,8);}
 return batch(parts);
}
export function createQuackSluice(dress,wrap,{reduced,requestDraw,onEvent,onDetails,onApproach}){
 const g=new T.Group();g.name='QuackSluice';g.position.set(QUACK_CENTER[0],0,QUACK_CENTER[1]);g.rotation.y=QUACK_FACING;g.userData.colliders=QUACK_COLLIDERS;dress.add(g);
 const live=new T.Group();live.name='QuackCanalActivity';live.userData.live=true;live.userData.noCollide=true;g.add(live);live.visible=false;
 const palette={blue:'#75cbdb',gold:'#f3c880'};const tint=new T.Color();
 const frame=buildQuackFrameGeometry(signalQuayArt());

 const surface=new T.Mesh(frame,new T.MeshStandardMaterial({vertexColors:true,roughness:.84,metalness:.05,emissive:'#30474d',emissiveIntensity:.12}));surface.userData.noCollide=true;surface.userData.quackLandmark=true;const surfaceRay=surface.raycast;surface.raycast=function(...args){if(active)surfaceRay.apply(this,args);};g.add(surface);
 // A little water wheel, animated only for the duration of each request.
 const wp=[];wp.push([new T.TorusGeometry(.21,.035,5,12),'#ae915e',0,0,0]);
 for(let i=0;i<8;i++){const a=i*Math.PI/4,b=new T.BoxGeometry(.07,.12,.09);b.rotateZ(a);wp.push([b,'#7f7150',Math.sin(a)*.165,Math.cos(a)*.165,0]);}
 wp.push([new T.CylinderGeometry(.048,.048,.15,8).rotateX(Math.PI/2),'#d9b56e',0,0,0]);
 const wheel=new T.Mesh(batch(wp),surface.material);wheel.position.set(.80,.58,-.60);wheel.userData.noCollide=true;wheel.raycast=()=>{};g.add(wheel);
 // A permanent engraved sign and three basin labels share a single atlas.
 const signCanvas=document.createElement('canvas');signCanvas.width=768;signCanvas.height=256;const ctx=signCanvas.getContext('2d');
 ctx.fillStyle='#243c42';ctx.fillRect(0,0,768,256);ctx.fillStyle='#c1aa79';ctx.fillRect(6,6,756,244);ctx.fillStyle='#253e43';ctx.fillRect(12,12,744,232);
 ctx.fillStyle='#f1dfb7';ctx.textAlign='center';ctx.font='700 48px Georgia';ctx.fillText('QUACK QUERY',384,68);ctx.font='600 27px sans-serif';ctx.fillText('QUERY CANAL · WORDS MOVE ROWS',384,105);ctx.font='700 31px Georgia';
 for(const [i,label] of ['HELD','SOURCE','RESULT'].entries())ctx.fillText(label,128+256*i,204);
 const signTex=new T.CanvasTexture(signCanvas);signTex.colorSpace=T.SRGBColorSpace;const signMat=new T.MeshBasicMaterial({map:signTex,toneMapped:false,side:T.DoubleSide});
 const sg=[];const plate=(w,h,x,y,z,u0,u1,v0,v1,rot=0)=>{const a=new T.PlaneGeometry(w,h),uv=a.attributes.uv;for(let i=0;i<uv.count;i++){uv.setX(i,u0+uv.getX(i)*(u1-u0));uv.setY(i,v0+uv.getY(i)*(v1-v0));}a.rotateX(rot);a.translate(x,y,z);sg.push(a);};
 plate(1.05,.20,-.13,.82,-.50,0,1,.51,1);plate(.37,.085,-.59,.386,-.105,0,1/3,0,.49,-Math.PI/2);plate(.43,.085,.08,.542,-.52,1/3,2/3,0,.49,-.86);plate(.45,.085,.30,.542,.51,2/3,1,0,.49,-.86);
 const sign=new T.Mesh(mergeGeometries(sg),signMat);sg.forEach(x=>x.dispose());sign.userData.noCollide=true;sign.userData.quackLandmark=true;const signRay=sign.raycast;sign.raycast=function(...args){if(active)signRay.apply(this,args);};g.add(sign);
 // One instanced draw for all six original duck figurines, with ceramic
 // white base geometry tinted by per-instance color and contrasting beak.
 const duckGeo=buildDuckGeometry();
 const ducks=new T.InstancedMesh(duckGeo,new T.MeshStandardMaterial({vertexColors:true,roughness:.65,metalness:.05,emissive:'#48595b',emissiveIntensity:.18}),DUCKS.length);ducks.name='QuackCeramicRows';ducks.frustumCulled=false;ducks.userData.noCollide=true;ducks.raycast=()=>{};live.add(ducks);
 const tex=tileTexture(),tileMat=new T.MeshBasicMaterial({map:tex,toneMapped:false,side:T.DoubleSide});
 const tiles=PHRASES.map((phrase,i)=>{const geo=new T.PlaneGeometry(.53,.27);const uv=geo.attributes.uv;for(let n=0;n<uv.count;n++)uv.setX(n,(uv.getX(n)+i)/3);geo.rotateX(-Math.PI*.35);
 const tile=new T.Mesh(geo,tileMat);tile.position.set((i-1)*.60,.40,.65);tile.name='QuackPhrase'+phrase.key;tile.userData.noCollide=true;tile.userData.phrase=phrase.key;const raycast=tile.raycast;tile.raycast=function(...args){if(near)raycast.apply(this,args);};live.add(tile);return tile;});
 const panel=document.createElement('section');panel.className='tw-quack-sluice';panel.setAttribute('aria-label','Query Mill demo');
 panel.style.cssText='position:absolute;z-index:8;left:50%;transform:translateX(-50%);bottom:max(12px,env(safe-area-inset-bottom));width:max-content;max-width:min(94%,440px);padding:9px 12px;border:1px solid #c3a775;background:#172c32ee;color:#efe1b9;border-radius:10px;box-shadow:0 6px 22px #0004;font:500 12px system-ui;text-align:center;display:none';
 const header=document.createElement('div');header.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:9px';panel.append(header);const title=document.createElement('strong');title.textContent='QUACK QUERY · QUERY CANAL';title.style.cssText='font:700 12px Georgia;letter-spacing:.04em';header.append(title);
 const line=document.createElement('div');line.style.cssText='display:flex;justify-content:center;gap:5px;margin:6px 0';panel.append(line);
 const status=document.createElement('div');status.setAttribute('role','status');status.style.cssText='font-size:11px;color:#cfe3db';panel.append(status);
 const code=document.createElement('code');code.style.cssText='display:block;font-size:10px;overflow-wrap:anywhere;margin-top:4px;color:#f5d69b';panel.append(code);
 const disclaimer=document.createElement('small');disclaimer.textContent='Illustrative fixed records · not a live AI or database query';disclaimer.style.cssText='display:block;color:#b9c8c4;margin-top:4px';panel.append(disclaimer);
 const details=document.createElement('button');details.type='button';details.className='tw-quack-details';details.textContent='Project details ↗';details.style.cssText='display:block;flex:none;min-height:44px;color:#f1dbad;background:transparent;border:1px solid #a88f62;border-radius:5px;padding:5px 10px;font:600 11px system-ui;cursor:pointer';details.addEventListener('click',()=>{if(near)onDetails?.()});header.append(details);
 let active=false,near=false;
 const motion=createQuackMotion(DUCKS,resultFor);let lastKey=null,lastQueued=undefined,lastMoving=-2;
 function updateStatus(st,announce=false){
  if(st.key!==lastKey||st.queued!==lastQueued||(st.moving>=0)!==lastMoving){
   const result=resultFor(st.key);
   status.textContent=(st.moving>=0?'Routing rows… · target ':'')+st.ids.length+' of '+DUCKS.length+' in result · '+(DUCKS.length-st.ids.length)+' held'+(st.queued?' · Next: '+PHRASES.find(p=>p.key===st.queued).label:'');
   code.textContent=result.sql;
   for(const b of line.children)b.setAttribute('aria-pressed',String(b.dataset.key===(st.queued||st.key)));
   if(announce&&st.key!==lastKey)onEvent?.('quack-sluice-query',{key:st.key,rows:st.ids.slice()});
   lastKey=st.key;lastQueued=st.queued;lastMoving=st.moving>=0;
  }
 }
 function choose(next,announce=true){
  if(!motion.request(next,reduced()))return false;
  updateStatus(motion.state,announce);update(0);if(announce)requestDraw?.();return true;
 }
 function update(dt){
  motion.tick(dt);const st=motion.state;updateStatus(st,true);wheel.rotation.z=st.age*Math.PI*4;
  for(let i=0;i<DUCKS.length;i++){const r=DUCKS[i],v=st.positions[i],k=duckScale(r.size);
   p.set(v[0],.398+(st.moving===i&&!reduced()?.011*Math.sin(st.age*Math.PI*20):0),v[1]);
   q.setFromAxisAngle(yaw,st.heading[i]);s.setScalar(k);m.compose(p,q,s);ducks.setMatrixAt(i,m);
   ducks.setColorAt(i,tint.set(palette[r.color]).multiplyScalar(st.ids.includes(r.id)?1:.78));
  }
  ducks.instanceMatrix.needsUpdate=true;ducks.instanceColor.needsUpdate=true;
  tiles.forEach((tile,i)=>{tile.position.y=PHRASES[i].key===(st.queued||st.key)?.375:.40;});
 }
 for(const phrase of PHRASES){const b=document.createElement('button');b.type='button';b.dataset.key=phrase.key;b.textContent=phrase.label;b.style.cssText='color:#eadcbb;background:#324c4d;border:1px solid #819b94;padding:6px 8px;min-height:44px;border-radius:5px;font:600 11px system-ui;cursor:pointer';b.addEventListener('click',e=>{if(near){choose(phrase.key);if(e.detail>0)wrap.focus({preventScroll:true});}});line.append(b);}
 wrap.append(panel);choose('all',false);
 const center=new T.Vector3();
 function sync(isActive,owl,camera,allowed){active=isActive;if(!active){near=false;g.visible=false;live.visible=false;panel.style.display='none';return;}
 g.getWorldPosition(center);const distance=Math.hypot(owl.x-center.x,owl.z-center.z);g.visible=true;live.visible=distance<5;
 center.y+=.42;center.project(camera);near=allowed&&distance<1.92&&Math.abs(center.x)<.98&&Math.abs(center.y)<.98&&center.z<1&&center.z>-1;
 panel.style.display=near?'block':'none';
 if(near){const wide=wrap.clientWidth>=760;panel.style.left=wide?'18px':'50%';panel.style.transform=wide?'none':'translateX(-50%)';}
 if(near)for(const b of line.children)b.style.background=b.dataset.key===(motion.state.queued||motion.state.key)?'#647d70':'#324c4d';}
 return {group:g,get near(){return near;},approach:()=>g.localToWorld(new T.Vector3(0,0,1.66)),sync,tick(dt){if(active&&live.visible&&motion.state.moving>=0)update(dt);},hit(o,ringAhead=false){if(!active)return false;if(near&&tiles.includes(o))return choose(o.userData.phrase);if(o?.userData?.quackLandmark&&!ringAhead){if(!near)onApproach?.();return true;}return false;},get state(){const st=motion.state;return{active,near,key:st.key,rows:st.ids,age:st.age,positions:st.positions.map(v=>[v[0],.398,v[1]]),heading:st.heading,queued:st.queued,moving:st.moving}}};
}
