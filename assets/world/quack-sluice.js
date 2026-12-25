// Query Mill: six fictional rows become little ceramic ducks. A preset
// language request is interpreted locally into its corresponding read-only
// SELECT illustration; this is NOT the live LLM or DuckDB runtime.
import * as T from './vendor/three.module.min.js';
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
export const QUACK_CENTER=[-4.80,1.12], QUACK_FACING=Math.PI/2, QUACK_APPROACH=[-3.12,1.12];
export const QUACK_COLLIDERS=[[-.66,0,.45],[0,0,.50],[.66,0,.45]];
const q=new T.Quaternion(),m=new T.Matrix4(),p=new T.Vector3(),s=new T.Vector3(),yaw=new T.Vector3(0,1,0);
function batch(parts){
 let geos=[];for(const [g,col,x,y,z,sx,sy,sz] of parts){
 const a=g.index?g.toNonIndexed():g;if(a!==g)g.dispose();a.scale(sx??1,sy??1,sz??1);a.translate(x,y,z);
 const c=new T.Color(col),arr=new Float32Array(a.attributes.position.count*3);for(let i=0;i<arr.length;i+=3)c.toArray(arr,i);a.setAttribute('color',new T.BufferAttribute(arr,3));geos.push(a);}
 const out=mergeGeometries(geos);geos.forEach(g=>g.dispose());return out;
}
function tileTexture(){
 const c=document.createElement('canvas');c.width=768;c.height=192;const x=c.getContext('2d');
 for(let i=0;i<3;i++){const a=i*256;x.fillStyle='#d1b47c';x.fillRect(a,0,256,192);x.fillStyle='#293b40';x.fillRect(a+9,9,238,174);x.strokeStyle='#bfa16c';x.lineWidth=3;x.strokeRect(a+16,16,224,160);x.fillStyle='#e8dfbd';x.textAlign='center';x.font='bold 38px Georgia';const lines=[['ALL','DUCKS'],['ONLY','BLUE'],['BIGGEST','FIRST']][i];x.fillText(lines[0],a+128,81);x.fillText(lines[1],a+128,125);x.fillStyle='#b8c8be';x.font='bold 20px sans-serif';x.fillText(String(i+1),a+128,159);}
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex;
}
export function createQuackSluice(dress,wrap,{reduced,requestDraw,onEvent}){
 const g=new T.Group();g.name='QuackSluice';g.position.set(QUACK_CENTER[0],0,QUACK_CENTER[1]);g.rotation.y=QUACK_FACING;g.userData.colliders=QUACK_COLLIDERS;dress.add(g);
 const live=new T.Group();live.name='QuackCanalActivity';live.userData.live=true;live.userData.noCollide=true;g.add(live);live.visible=false;
 const palette={blue:'#75cbdb',gold:'#f3c880'};const tint=new T.Color();
 const parts=[],box=(w,h,d,c,x,y,z)=>parts.push([new T.BoxGeometry(w,h,d),c,x,y,z]),cyl=(r,t,h,c,x,y,z,n=10)=>parts.push([new T.CylinderGeometry(r,t,h,n),c,x,y,z]);
 // A standalone hand-built stone canal. Three basins physically separate
 // the source, held rows and ordered result. All masonry is one draw.
 box(2.05,.13,1.19,'#374c53',0,.065,0);
 box(1.99,.05,1.14,'#9caaa1',0,.15,0);
 box(1.88,.19,1.04,'#52676e',0,.25,0);
 box(1.74,.03,.95,'#396a73',0,.35,0);
 // Rear source tank and side holding basin use distinct mineral water.
 box(1.62,.018,.30,'#6ba3a2',0,.375,-.31);
 box(.48,.018,.40,'#648e90',-.59,.375,.06);
 box(1.72,.022,.27,'#85bec0',0,.375,.365);
 // Stone walls, brass rail caps and split gates; aperture lets toys sail.
 for(const [x,z,w,d] of [[0,-.52,1.91,.09],[-.91,0,.09,1.03],[.91,0,.09,1.03],[0,.51,1.91,.09],[-.58,-.105,.52,.05],[.57,-.105,.68,.05],[-.33,.04,.05,.29]]) {
  box(w,.17,d,'#a5b4a6',x,.42,z);box(w+.015,.025,d+.015,'#bd9d67',x,.517,z);
 }
 for(let i=0;i<6;i++){const x=(i-2.5)*.26;box(.012,.009,.21,'#d0c6a2',x+.13,.399,.365);}
 // Six source berth marks, without numerical signs that would clutter view.
 for(let i=0;i<6;i++)box(.094,.009,.035,'#c3c7a5',(i-2.5)*.26,.399,-.40);
 // The request bar is a distinct leaning brass console near the visitor.
 box(1.93,.07,.32,'#614c39',0,.32,.61);
 for(const x of [-.75,.75]){box(.17,.20,.19,'#74858a',x,.19,.58);box(.21,.035,.23,'#a1ada3',x,.30,.58);}
 // A small masonry wheel tower on the rear-right corner, arch and axle.
 for(const x of [.66,.94])box(.13,.65,.16,'#85958f',x,.46,-.47);
 box(.36,.07,.22,'#b6915b',.80,.80,-.47);
 for(const x of [-.57,.29])box(.045,.30,.045,'#7b664a',x,.62,-.52);
 for(const x of [-.91,.91]){cyl(.052,.08,.33,'#847051',x,.30,-.31,8);cyl(.10,.10,.04,'#b59c66',x,.49,-.31,8);}
 const frame=batch(parts);
 const surface=new T.Mesh(frame,new T.MeshStandardMaterial({vertexColors:true,roughness:.84,metalness:.05,emissive:'#30474d',emissiveIntensity:.12}));surface.userData.noCollide=true;surface.raycast=()=>{};g.add(surface);
 // A little water wheel, animated only for the duration of each request.
 const wp=[];wp.push([new T.TorusGeometry(.21,.035,5,12),'#ae915e',0,0,0]);
 for(let i=0;i<8;i++){const a=i*Math.PI/4,b=new T.BoxGeometry(.07,.12,.09);b.rotateZ(a);wp.push([b,'#7f7150',Math.sin(a)*.165,Math.cos(a)*.165,0]);}
 wp.push([new T.CylinderGeometry(.048,.048,.15,8).rotateX(Math.PI/2),'#d9b56e',0,0,0]);
 const wheel=new T.Mesh(batch(wp),surface.material);wheel.position.set(.80,.58,-.38);wheel.userData.noCollide=true;wheel.raycast=()=>{};g.add(wheel);
 // A permanent engraved sign and three basin labels share a single atlas.
 const signCanvas=document.createElement('canvas');signCanvas.width=768;signCanvas.height=256;const ctx=signCanvas.getContext('2d');
 ctx.fillStyle='#243c42';ctx.fillRect(0,0,768,256);ctx.fillStyle='#c1aa79';ctx.fillRect(6,6,756,244);ctx.fillStyle='#253e43';ctx.fillRect(12,12,744,232);
 ctx.fillStyle='#f1dfb7';ctx.textAlign='center';ctx.font='700 48px Georgia';ctx.fillText('QUERY CANAL',384,68);ctx.font='600 27px sans-serif';ctx.fillText('WORDS MOVE ROWS',384,105);ctx.font='700 31px Georgia';
 for(const [i,label] of ['HELD','SOURCE','RESULT'].entries())ctx.fillText(label,128+256*i,204);
 const signTex=new T.CanvasTexture(signCanvas);signTex.colorSpace=T.SRGBColorSpace;const signMat=new T.MeshBasicMaterial({map:signTex,toneMapped:false,side:T.DoubleSide});
 const sg=[];const plate=(w,h,x,y,z,u0,u1,v0,v1,rot=0)=>{const a=new T.PlaneGeometry(w,h),uv=a.attributes.uv;for(let i=0;i<uv.count;i++){uv.setX(i,u0+uv.getX(i)*(u1-u0));uv.setY(i,v0+uv.getY(i)*(v1-v0));}a.rotateX(rot);a.translate(x,y,z);sg.push(a);};
 plate(1.05,.20,-.13,.82,-.50,0,1,.51,1);plate(.37,.085,-.59,.542,-.105,0,1/3,0,.49,-.86);plate(.43,.085,.08,.542,-.52,1/3,2/3,0,.49,-.86);plate(.45,.085,.30,.542,.51,2/3,1,0,.49,-.86);
 const sign=new T.Mesh(mergeGeometries(sg),signMat);sg.forEach(x=>x.dispose());sign.userData.noCollide=true;sign.raycast=()=>{};g.add(sign);
 // One instanced draw for all six original duck figurines, with ceramic
 // white base geometry tinted by per-instance color and contrasting beak.
 const duckGeo=batch([
 [new T.SphereGeometry(.074,8,5),'#faf1d9',0,.069,0,1,.74,1.24],
 [new T.SphereGeometry(.049,8,5),'#f9f1da',0,.133,.049,1,1,.96],
 [new T.SphereGeometry(.038,7,4),'#e0aa63',0,.118,.102,1,.37,1.6],
 [new T.SphereGeometry(.009,5,3),'#233238',-.039,.142,.077],
 [new T.SphereGeometry(.009,5,3),'#233238',.039,.142,.077],
 [new T.IcosahedronGeometry(.041,0),'#f6e5b9',0,.079,-.084,.72,.75,1.15]
 ]);
 const ducks=new T.InstancedMesh(duckGeo,new T.MeshStandardMaterial({vertexColors:true,roughness:.65,metalness:.05,emissive:'#48595b',emissiveIntensity:.18}),DUCKS.length);ducks.name='QuackCeramicRows';ducks.frustumCulled=false;ducks.userData.noCollide=true;ducks.raycast=()=>{};live.add(ducks);
 const tex=tileTexture(),tileMat=new T.MeshBasicMaterial({map:tex,toneMapped:false,side:T.DoubleSide});
 const tiles=PHRASES.map((phrase,i)=>{const geo=new T.PlaneGeometry(.53,.27);const uv=geo.attributes.uv;for(let n=0;n<uv.count;n++)uv.setX(n,(uv.getX(n)+i)/3);geo.rotateX(-Math.PI*.35);
 const tile=new T.Mesh(geo,tileMat);tile.position.set((i-1)*.60,.40,.65);tile.name='QuackPhrase'+phrase.key;tile.userData.noCollide=true;tile.userData.phrase=phrase.key;const raycast=tile.raycast;tile.raycast=function(...args){if(near)raycast.apply(this,args);};live.add(tile);return tile;});
 const panel=document.createElement('section');panel.className='tw-quack-sluice';panel.setAttribute('aria-label','Query Mill demo');
 panel.style.cssText='position:absolute;z-index:8;left:50%;transform:translateX(-50%);bottom:max(12px,env(safe-area-inset-bottom));width:max-content;max-width:min(94%,440px);padding:9px 12px;border:1px solid #c3a775;background:#172c32ee;color:#efe1b9;border-radius:10px;box-shadow:0 6px 22px #0004;font:500 12px system-ui;text-align:center;display:none';
 const title=document.createElement('strong');title.textContent='QUERY CANAL · WORDS MOVE ROWS';title.style.cssText='font:700 12px Georgia;letter-spacing:.07em';panel.append(title);
 const line=document.createElement('div');line.style.cssText='display:flex;justify-content:center;gap:5px;margin:6px 0';panel.append(line);
 const status=document.createElement('div');status.setAttribute('role','status');status.style.cssText='font-size:11px;color:#cfe3db';panel.append(status);
 const code=document.createElement('code');code.style.cssText='display:block;font-size:10px;overflow-wrap:anywhere;margin-top:4px;color:#f5d69b';panel.append(code);
 const disclaimer=document.createElement('small');disclaimer.textContent='Illustrative fixed records · not a live AI or database query';disclaimer.style.cssText='display:block;color:#b9c8c4;margin-top:4px';panel.append(disclaimer);
 let active=false,near=false,key='all',rows=[],age=1;
 const waypoints=DUCKS.map(()=>[]);
 const positions=DUCKS.map(()=>new T.Vector3()),from=DUCKS.map(()=>new T.Vector3()),goal=DUCKS.map(()=>new T.Vector3());
 function targets(result){const selected=new Set(result.rows.map(x=>x.id)),others=DUCKS.filter(x=>!selected.has(x.id));
 for(let i=0;i<DUCKS.length;i++){const r=DUCKS[i],j=result.rows.findIndex(x=>x.id===r.id),k=others.findIndex(x=>x.id===r.id);
 // Selected records sail into the near result lane; unselected remain intact
 // in a separate holding lane. Ranking is genuinely left-to-right.
 const n=j>=0?result.rows.length:others.length,at=j>=0?j:k;goal[i].set(j>=0?(at-(n-1)/2)*.26:-.63+(at%2)*.19,.398,j>=0?.365:-.015+(Math.floor(at/2)*.19));}
 }
 function choose(next,announce=true){const result=resultFor(next);if(!result)return false;
 key=next;rows=result.rows.map(r=>r.id);positions.forEach((v,i)=>from[i].copy(v));targets(result);age=announce&&!reduced()?0:1;
 waypoints.forEach((w,i)=>{const r=DUCKS[i],f=from[i],v=goal[i],held=v.x<-.40&&v.z<.30;w.length=0;w.push([f.x,f.z],[f.x,.245],[0,.245],[0,-.085],[(i-2.5)*.26,-.31],[0,-.085],[0,.245]);if(held)w.push([v.x,.245]);else w.push([v.x,.245]);w.push([v.x,v.z]);});
 status.textContent=rows.length+' of '+DUCKS.length+' in the result canal · '+(DUCKS.length-rows.length)+' held'+(key==='large'?' · biggest to smallest':'');code.textContent=result.sql;
 for(const b of line.children)b.setAttribute('aria-pressed',String(b.dataset.key===key));
 if(announce)onEvent?.('quack-sluice-query',{key,rows:rows.slice()});
 update(0);if(announce)requestDraw?.();return true;}
 function update(dt){age=Math.min(1,age+dt/3.20);wheel.rotation.z=age*Math.PI*4;
 for(let i=0;i<DUCKS.length;i++){const r=DUCKS[i],a=reduced()?1:Math.max(0,Math.min(1,(age-i*.034)/.83)),way=waypoints[i];
 const seg=Math.min(way.length-2,Math.floor(a*(way.length-1))),f=a===1?1:a*(way.length-1)-seg,e=f*f*(3-2*f),u=way[seg],v=way[seg+1];
 positions[i].set(u[0]+(v[0]-u[0])*e,.398,u[1]+(v[1]-u[1])*e);
 const k=1.03+r.size*.14;p.copy(positions[i]);if(a>0&&a<1&&!reduced())p.y+=Math.sin(f*Math.PI)*.025;
 const heading=a===1?0:Math.atan2(v[0]-u[0],v[1]-u[1]);q.setFromAxisAngle(yaw,heading);s.setScalar(k);m.compose(p,q,s);ducks.setMatrixAt(i,m);ducks.setColorAt(i,tint.set(palette[r.color]).multiplyScalar(rows.includes(r.id)?1:.78));}
 ducks.instanceMatrix.needsUpdate=true;ducks.instanceColor.needsUpdate=true;
 tiles.forEach((tile,i)=>{tile.position.y=PHRASES[i].key===key?.375:.40;});}
 for(const phrase of PHRASES){const b=document.createElement('button');b.type='button';b.dataset.key=phrase.key;b.textContent=phrase.label;b.style.cssText='color:#eadcbb;background:#324c4d;border:1px solid #819b94;padding:6px 8px;min-height:44px;border-radius:5px;font:600 11px system-ui;cursor:pointer';b.addEventListener('click',e=>{if(near){choose(phrase.key);if(e.detail>0)wrap.focus({preventScroll:true});}});line.append(b);}
 wrap.append(panel);choose('all',false);
 const center=new T.Vector3();
 function sync(isActive,owl,camera,allowed){active=isActive;if(!active){near=false;g.visible=false;live.visible=false;panel.style.display='none';return;}
 g.getWorldPosition(center);const distance=Math.hypot(owl.x-center.x,owl.z-center.z);g.visible=true;live.visible=distance<5;
 center.y+=.42;center.project(camera);near=allowed&&distance<1.92&&Math.abs(center.x)<.98&&Math.abs(center.y)<.98&&center.z<1&&center.z>-1;
 panel.style.display=near?'block':'none';
 if(near){const wide=wrap.clientWidth>=760;panel.style.left=wide?'18px':'50%';panel.style.transform=wide?'none':'translateX(-50%)';}
 if(near)for(const b of line.children)b.style.background=b.dataset.key===key?'#647d70':'#324c4d';}
 return {group:g,get near(){return near;},approach:()=>g.localToWorld(new T.Vector3(0,0,1.66)),sync,tick(dt){if(active&&live.visible&&age<1)update(dt);},hit(o){if(!near||!tiles.includes(o))return false;return choose(o.userData.phrase);},get state(){return{active,near,key,rows:rows.slice(),age,positions:positions.map(v=>v.toArray())}}};
}
