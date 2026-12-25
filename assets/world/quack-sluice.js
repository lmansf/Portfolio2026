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
export function createQuackSluice(mill,wrap,{reduced,requestDraw,onEvent}){
 const g=new T.Group();g.name='QuackSluice';g.userData.noCollide=true;g.userData.live=true;mill.add(g);g.visible=false;
 const palette={blue:'#60b7c8',gold:'#e7bc71'};const tint=new T.Color();
 const frame=batch([
 [new T.BoxGeometry(1.36,.05,.48),'#45565b',0,.38,.78],
 [new T.BoxGeometry(1.31,.018,.43),'#427e83',0,.415,.78],
 [new T.BoxGeometry(1.39,.036,.028),'#b49b69',0,.44,1.02],
 [new T.BoxGeometry(1.39,.036,.028),'#b49b69',0,.44,.54],
 [new T.BoxGeometry(.027,.036,.48),'#b49b69',-.69,.44,.78],
 [new T.BoxGeometry(.027,.036,.48),'#b49b69',.69,.44,.78],
 [new T.BoxGeometry(1.34,.035,.24),'#705b40',0,.40,1.10],
 [new T.BoxGeometry(.14,.15,.22),'#526067',-.52,.31,.87],
 [new T.BoxGeometry(.14,.15,.22),'#526067',.52,.31,.87],
 [new T.BoxGeometry(1.28,.010,.015),'#c5bd92',0,.432,.775]
 ]);
 const surface=new T.Mesh(frame,new T.MeshStandardMaterial({vertexColors:true,roughness:.84,metalness:.05,emissive:'#30474d',emissiveIntensity:.12}));surface.userData.noCollide=true;surface.raycast=()=>{};g.add(surface);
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
 const ducks=new T.InstancedMesh(duckGeo,new T.MeshStandardMaterial({vertexColors:true,roughness:.65,metalness:.05,emissive:'#48595b',emissiveIntensity:.18}),DUCKS.length);ducks.name='QuackCeramicRows';ducks.frustumCulled=false;ducks.userData.noCollide=true;ducks.raycast=()=>{};g.add(ducks);
 const tex=tileTexture(),tileMat=new T.MeshBasicMaterial({map:tex,toneMapped:false,side:T.DoubleSide});
 const tiles=PHRASES.map((phrase,i)=>{const geo=new T.PlaneGeometry(.398,.24);const uv=geo.attributes.uv;for(let n=0;n<uv.count;n++)uv.setX(n,(uv.getX(n)+i)/3);geo.rotateX(-Math.PI*.35);
 const tile=new T.Mesh(geo,tileMat);tile.position.set((i-1)*.43,.48,1.115);tile.name='QuackPhrase'+phrase.key;tile.userData.noCollide=true;tile.userData.phrase=phrase.key;const raycast=tile.raycast;tile.raycast=function(...args){if(near)raycast.apply(this,args);};g.add(tile);return tile;});
 const panel=document.createElement('section');panel.className='tw-quack-sluice';panel.setAttribute('aria-label','Query Mill demo');
 panel.style.cssText='position:absolute;z-index:8;left:50%;transform:translateX(-50%);bottom:max(86px,env(safe-area-inset-bottom));width:max-content;max-width:min(94%,440px);padding:9px 12px;border:1px solid #c3a775;background:#172c32ee;color:#efe1b9;border-radius:10px;box-shadow:0 6px 22px #0004;font:500 12px system-ui;text-align:center;display:none';
 const title=document.createElement('strong');title.textContent='QUERY MILL · WORDS MOVE ROWS';title.style.cssText='font:700 12px Georgia;letter-spacing:.07em';panel.append(title);
 const line=document.createElement('div');line.style.cssText='display:flex;justify-content:center;gap:5px;margin:6px 0';panel.append(line);
 const status=document.createElement('div');status.setAttribute('role','status');status.style.cssText='font-size:11px;color:#cfe3db';panel.append(status);
 const code=document.createElement('code');code.style.cssText='display:block;font-size:10px;overflow-wrap:anywhere;margin-top:4px;color:#f5d69b';panel.append(code);
 const disclaimer=document.createElement('small');disclaimer.textContent='Illustrative fixed records · not a live AI or database query';disclaimer.style.cssText='display:block;color:#b9c8c4;margin-top:4px';panel.append(disclaimer);
 let active=false,near=false,key='all',rows=[],age=1;
 const positions=DUCKS.map(()=>new T.Vector3()),from=DUCKS.map(()=>new T.Vector3()),goal=DUCKS.map(()=>new T.Vector3());
 function targets(result){const selected=new Set(result.rows.map(x=>x.id)),others=DUCKS.filter(x=>!selected.has(x.id));
 for(let i=0;i<DUCKS.length;i++){const r=DUCKS[i],j=result.rows.findIndex(x=>x.id===r.id),k=others.findIndex(x=>x.id===r.id);
 // Selected records sail into the near result lane; unselected remain intact
 // in a separate holding lane. Ranking is genuinely left-to-right.
 const n=j>=0?result.rows.length:others.length,at=j>=0?j:k;goal[i].set((at-(n-1)/2)*.216,.44,j>=0?.90:.64);}
 }
 function choose(next,announce=true){const result=resultFor(next);if(!result)return false;
 key=next;rows=result.rows.map(r=>r.id);positions.forEach((v,i)=>from[i].copy(v));targets(result);age=announce&&!reduced()?0:1;
 status.textContent=rows.length+' of '+DUCKS.length+' records in the front channel'+(key==='large'?' · biggest to smallest':'');code.textContent=result.sql;
 for(const b of line.children)b.setAttribute('aria-pressed',String(b.dataset.key===key));
 if(announce)onEvent?.('quack-sluice-query',{key,rows:rows.slice()});
 update(0);if(announce)requestDraw?.();return true;}
 function update(dt){age=Math.min(1,age+dt/1.05);const t=age*age*(3-2*age);
 for(let i=0;i<DUCKS.length;i++){const r=DUCKS[i];positions[i].lerpVectors(from[i],goal[i],t);const v=positions[i],k=.78+r.size*.12;
 p.copy(v);if(age<1&&!reduced())p.y+=Math.sin(age*Math.PI)*.075;
 q.setFromAxisAngle(yaw,(age<1&&!reduced()?Math.sin(age*Math.PI)*.25:0));s.setScalar(k);m.compose(p,q,s);ducks.setMatrixAt(i,m);ducks.setColorAt(i,tint.set(palette[r.color]).multiplyScalar(rows.includes(r.id)?1:.68));}
 ducks.instanceMatrix.needsUpdate=true;ducks.instanceColor.needsUpdate=true;
 tiles.forEach((tile,i)=>{tile.position.y=PHRASES[i].key===key?.455:.48;});}
 for(const phrase of PHRASES){const b=document.createElement('button');b.type='button';b.dataset.key=phrase.key;b.textContent=phrase.label;b.style.cssText='color:#eadcbb;background:#324c4d;border:1px solid #819b94;padding:6px 8px;min-height:44px;border-radius:5px;font:600 11px system-ui;cursor:pointer';b.addEventListener('click',e=>{if(near){choose(phrase.key);if(e.detail>0)wrap.focus({preventScroll:true});}});line.append(b);}
 wrap.append(panel);choose('all',false);
 const center=new T.Vector3();
 function sync(isActive,owl,camera,allowed){active=isActive;if(!active){near=false;g.visible=false;panel.style.display='none';return;}
 mill.getWorldPosition(center);const distance=Math.hypot(owl.x-center.x,owl.z-center.z);g.visible=distance<6;
 center.y+=.6;center.project(camera);near=allowed&&distance<2.15&&Math.abs(center.x)<.98&&Math.abs(center.y)<.98&&center.z<1&&center.z>-1;
 panel.style.display=near?'block':'none';
 if(near){const wide=wrap.clientWidth>=760;panel.style.left=wide?'18px':'50%';panel.style.transform=wide?'none':'translateX(-50%)';}
 if(near)for(const b of line.children)b.style.background=b.dataset.key===key?'#647d70':'#324c4d';}
 return {group:g,sync,tick(dt){if(active&&g.visible&&age<1)update(dt);},hit(o){if(!near||!tiles.includes(o))return false;return choose(o.userData.phrase);},get state(){return{active,near,key,rows:rows.slice(),age,positions:positions.map(v=>v.toArray())}}};
}
