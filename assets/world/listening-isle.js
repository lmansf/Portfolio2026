import {EXPANSE_ON,EXPANSE_LISTENING} from './spacious-world.js';
import * as THREE from './vendor/three.module.min.js';
import { mergeGeometries } from './vendor/jsm/BufferGeometryUtils.js';

// A little unmarked oasis within the Crescent's open interior, deliberately
// outside the authored island catalog and flight routes.
export const LISTENING_ISLE = EXPANSE_ON?EXPANSE_LISTENING:Object.freeze({x:.5,y:1.2,z:-5.5,r:1.85});
export const SPOTIFY_PROFILE = 'https://open.spotify.com/user/1299351342?si=af313becf887464d';
export const LISTENING_RECORD = Object.freeze({x:.52,z:-.35});
const obstacles=[[-.77,-.65,.27], [.52,-.35,.35],[-.30,.81,.37]];
export function listeningGround(x,z,ox=x,oz=z){
  const lx=x-LISTENING_ISLE.x,lz=z-LISTENING_ISLE.z,r=LISTENING_ISLE.r*.91;
  if(lx*lx+lz*lz>=r*r)return null;
  const dx=x-ox,dz=z-oz,L=dx*dx+dz*dz;
  if(L>1e-10)for(const [cx,cz,R] of obstacles){
    const px=ox-LISTENING_ISLE.x-cx,pz=oz-LISTENING_ISLE.z-cz;
    const t=Math.max(0,Math.min(1,-(px*dx+pz*dz)/L));
    const before=px*px+pz*pz,after=(px+dx)**2+(pz+dz)**2;
    if((px+dx*t)**2+(pz+dz*t)**2<R*R&&!(before<R*R&&after>before))return {blocked:true};
  }
  return {y:LISTENING_ISLE.y+.025,isle:-1,listening:true};
}

export function createListeningIsle(scene,wrap){
  const group=new THREE.Group();group.name='ListeningIsle';group.position.set(LISTENING_ISLE.x,LISTENING_ISLE.y,LISTENING_ISLE.z);
  // Deterministic local geometry: no world RNG or external image/audio.
  let pieces=[];
  function piece(g,color,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){
    g.scale(sx,sy,sz);g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);
    const b=g.index?g.toNonIndexed():g;if(b!==g)g.dispose();
    const p=b.attributes.position,c=new Float32Array(p.count*3),col=new THREE.Color(color);
    for(let i=0;i<p.count;i++)col.toArray(c,3*i);
    b.setAttribute('color',new THREE.BufferAttribute(c,3));if(b.attributes.uv)b.deleteAttribute('uv');pieces.push(b);
  }
  function batch(parent,name){
    const geo=mergeGeometries(pieces);pieces.forEach(p=>p.dispose());pieces=[];
    const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.91}));
    m.name=name;parent.add(m);return m;
  }
  const cyl=(a,b,h,n=16)=>new THREE.CylinderGeometry(a,b,h,n);
  const box=(x,y,z)=>new THREE.BoxGeometry(x,y,z);
  const rock=(r)=>new THREE.IcosahedronGeometry(r,0);
  // Rock, thin warm soil lip, meadow top and a paved listening circle.
  piece(cyl(1.83,.76,.70,24),'#50536b',0,-.42,0);
  piece(cyl(.78,.12,.60,18),'#3c3b59',0,-1.07,0);
  piece(cyl(1.86,1.83,.12,32),'#71664a',0,-.07,0);
  piece(cyl(1.84,1.84,.045,32),'#668360',0,-.022,0);
  piece(cyl(.84,.84,.018,24),'#a39473',.12,.013,.12);
  batch(group,'ListeningIsleGround');
  // Windswept tree: branched silhouette and clusters, not random foliage.
  piece(cyl(.07,.145,1.30,8),'#66513c',-.77,.65,-.65,0,0,-.10);
  piece(cyl(.045,.08,.65,7),'#66513c',-.52,1.08,-.65,0,0,-.65);
  piece(cyl(.035,.065,.54,7),'#66513c',-.94,1.14,-.52,.3,0,.52);
  for(const [x,y,z,r,col,sx,sy,sz] of [
    [-.85,1.48,-.68,.54,'#42706a',1.28,.66,1],[-.45,1.50,-.7,.46,'#648b68',1.12,.75,.9],
    [-1.1,1.38,-.4,.38,'#315b54',1,.8,1],[-.58,1.77,-.55,.38,'#79966d',1.2,.63,.94]
  ])piece(rock(r),col,x,y,z,0,0,0,sx,sy,sz);
  // Bench faces toward the record player. Empty walkable front remains open.
  for(const x of [-.56,-.04])piece(box(.075,.28,.10),'#534b41',x,.14,.85);
  for(const z of [.76,.86,.96])piece(box(.73,.047,.086),'#987651',-.3,.28,z);
  for(const x of [-.59,-.01])piece(box(.055,.49,.052),'#5a5045',x,.45,1.02);
  for(const y of [.43,.56])piece(box(.73,.08,.046),'#987651',-.3,y,1.03);
  for(let i=0;i<9;i++){const a=.45+i*.61,rr=1.45+.12*Math.sin(i*8);
    const x=Math.cos(a)*rr,z=Math.sin(a)*rr;piece(rock(.12+.035*(i%3)),i%2?'#587b56':'#799467',x,.07,z,0,0,0,1,.63,1);}
  batch(group,'ListeningIsleFurniture');
  const record=new THREE.Group();record.name='ListeningRecordPlayer';record.position.set(LISTENING_RECORD.x,0,LISTENING_RECORD.z);group.add(record);
  piece(box(.57,.07,.49),'#3d322b',0,.43,0);
  piece(box(.52,.18,.43),'#9d714e',0,.55,0);
  piece(box(.54,.036,.45),'#c39b6c',0,.655,0);
  for(const x of [-.19,.19])for(const z of [-.15,.15])piece(box(.052,.42,.052),'#514237',x,.21,z);
  piece(cyl(.179,.179,.026,32),'#211f29',-.06,.688,.006);
  piece(cyl(.051,.051,.031,16),'#d3a151',-.06,.696,.006);
  piece(cyl(.011,.011,.05,8),'#fce2a4',-.06,.72,.006);
  piece(cyl(.025,.036,.13,10),'#b78a52',.17,.704,.12);
  piece(box(.016,.022,.15),'#e2b775',.13,.755,.064,0,-.5,0);
  // Brass acoustic horn: deliberately no audio or simulated playback.
  piece(cyl(.045,.035,.26,12),'#aa7845',.17,.86,-.13,0,0,-.22);
  piece(cyl(.17,.043,.30,18),'#d4a456',.235,1.02,-.13,0,0,-.56);
  piece(cyl(.159,.159,.012,18),'#78512e',.313,1.143,-.13,0,0,-.56);
  batch(record,'ListeningRecordMesh');
  scene.add(group);
  const dock=document.createElement('div');dock.hidden=true;dock.style.cssText='position:absolute;z-index:15;bottom:22px;left:50%;transform:translateX(-50%);width:max-content;max-width:92%;padding:8px;border:1px solid #927c58;border-radius:12px;background:#222035ea;color:#f6e7bc;display:none;gap:8px;align-items:center;flex-wrap:wrap';
  const title=document.createElement('small');title.textContent='Listening Isle · a quiet discovery';
  const link=document.createElement('a');link.href=SPOTIFY_PROFILE;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Open Spotify ↗';link.setAttribute('aria-label','Open Logan’s public Spotify profile in a new tab');
  const flight=document.createElement('button');flight.type='button';flight.textContent='Take flight';flight.setAttribute('aria-label','Take flight from Listening Isle');
  for(const el of [link,flight])el.style.cssText='box-sizing:border-box;min-height:44px;display:inline-flex;align-items:center;justify-content:center;padding:8px 12px;background:#e6d3ab;color:#292438;border:0;border-radius:8px;font-family:inherit;font-size:14px;font-weight:600;text-decoration:none;cursor:pointer';
  dock.append(title,link,flight);wrap.append(dock);
  let active=false,near=false;
  function onLand(p){return Math.abs(p.y-(LISTENING_ISLE.y+.025))<.18&&!!listeningGround(p.x,p.z);}
  function sync(walk,p,allowed,map){
    // A subtle physical silhouette on the map, never a destination.
    // World picking only includes this group when active in ground walk.
    group.visible=true;
    active=!!(!map&&walk&&allowed&&onLand(p));near=active&&Math.hypot(p.x-LISTENING_ISLE.x-LISTENING_RECORD.x,p.z-LISTENING_ISLE.z-LISTENING_RECORD.z)<1.13;
    dock.hidden=!active;dock.style.display=active?'flex':'none';link.hidden=!near;link.style.display=near?'inline-flex':'none';
  }
  function owns(o){for(let q=o;q;q=q.parent)if(q===record)return true;return false;}
  function open(){if(!near)return false;link.click();return true;}
  return {group,record,sync,owns,open,onLand,flight,get active(){return active;}};
}
