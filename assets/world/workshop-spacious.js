// Two independently authored opt-in, exact-native working territories.  Neither
// changes the accepted N control.  Existing real props are translated, not scaled.
import * as T from './vendor/three.module.min.js';
import {nativeRidgeMesh,ridgeUV,ridgeMaterial,ridgeColor} from './workshop-native-ridge.js';
export const SPACE_ID=typeof location!=='undefined'?new URLSearchParams(location.search).get('workshopSpace'):typeof process!=='undefined'?process.env.WORKSHOP_SPACE:null;
// Optional large study data stays out of the ordinary world bundle.
const spaceModule=SPACE_ID==='A'?'./workshop-space-A-data.js':SPACE_ID==='B'?'./workshop-space-B-data.js':null;
export const WS_SPACE=spaceModule?(await import(spaceModule)).SPACE_DATA:null;
// The B working-circuit narrative is independent of the receiver art option.
// Keep native terrain, existing nine routes, landings and project courts exact.
export const FIELD_CIRCUIT=SPACE_ID==='B'&&(typeof location!=='undefined'?new URLSearchParams(location.search).get('workshopCircuit')==='field':typeof process!=='undefined'&&process.env.WORKSHOP_CIRCUIT==='field');
export const FIELD_CROSS_LINK=SPACE_ID==='B'?[WS_SPACE.paths[0][11],[-4.73,-3.63],[-2.53,-3.85],[-1.21,-4.58],[.11,-5.06],[1.43,-4.78],[3.19,-2.97],[4.73,-1.43],[6.27,.11],[7.15,.55],[9.35,.55],[10.67,.77],WS_SPACE.paths[5][1]]:[];
export function spacePaths(){return !WS_SPACE?[]:FIELD_CIRCUIT?[...WS_SPACE.paths,FIELD_CROSS_LINK]:WS_SPACE.paths;}

export const spaceOffset=(name,p)=>{if(!WS_SPACE)return p;const [dx,dy,dz]=WS_SPACE.courts[name].delta;return [p[0]+dx,p[1]+dz];};
export function spaceShape(a){if(!WS_SPACE)return 1;const d=[Math.cos(a),Math.sin(a)],p=WS_SPACE.outline;let far=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length],v=[q[0]-p[i][0],q[1]-p[i][1]],r=p[i],det=d[0]*v[1]-d[1]*v[0];if(Math.abs(det)<1e-8)continue;const t=(r[0]*v[1]-r[1]*v[0])/det,u=(r[0]*d[1]-r[1]*d[0])/det;if(t>0&&u>=0&&u<1)far=Math.max(far,t);}return (far||WS_SPACE.radius)/WS_SPACE.radius;}
export const spaceSpots=()=>WS_SPACE?Object.fromEntries([['roku-takeover','roku'],['owl-os','survey'],['ring-unlock','key'],['cat-finder','atlas']].map(([k,n])=>[k,WS_SPACE.courts[n].point])):null;
export function spaceClearings(){if(!WS_SPACE)return [];const out=Object.values(WS_SPACE.courts).map(({point,r})=>[...point,r]);for(const line of spacePaths())for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.65);for(let j=0;j<=n;j++){const t=j/Math.max(1,n);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,1.12]);}}return out;}
const dec=(s,C)=>new C(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
export function spaceMesh(){const D=WS_SPACE;if(!D)throw Error('space not chosen');const pos=dec(D.positions,Float32Array),top=dec(D.topIndices,Uint16Array),side=dec(D.sideIndices,Uint16Array),rock=dec(D.rockIndices,Uint16Array),R=D.radius*1.04;
 function geom(idx,uv=false,compact=false){const g=new T.BufferGeometry();let pp=pos,ii=idx;if(compact){const seen=new Map(),v=[],f=[];for(const i of idx){if(!seen.has(i)){seen.set(i,v.length/3);v.push(pos[i*3],pos[i*3+1],pos[i*3+2]);}f.push(seen.get(i));}pp=new Float32Array(v);ii=new Uint16Array(f);}g.setAttribute('position',new T.BufferAttribute(pp,3));g.setIndex(new T.BufferAttribute(ii,1));const col=new Float32Array(pp.length),tex=[];for(let i=0;i<pp.length;i+=3){col[i]=col[i+1]=col[i+2]=1;if(uv)tex.push(.5+pp[i]/(2*R),.5+pp[i+2]/(2*R));}g.setAttribute('color',new T.BufferAttribute(col,3));if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(tex,2));g.computeVertexNormals();g.computeBoundingSphere();g.computeBoundingBox();return g;}
 const geometry=geom(top,true),sideGeometry=geom(side),nativeRock=geom(rock,false,true);ridgeUV(sideGeometry,'I');ridgeUV(nativeRock,'I');return {geometry,sideGeometry,native:{rock:nativeRock,rawPos:pos,rawRockIndices:rock},R,triangles:top.length/3,rimTriangles:side.length/3,samples:pos.length/3};}
export function spaceTerrain(base){const top=base.children.find(o=>o.isMesh&&o.userData.ground),m=spaceMesh();if(!top)throw Error('spacious native top missing');top.geometry.dispose();top.geometry=m.geometry;const R=m.R,S=1536,c=document.createElement('canvas');c.width=c.height=S;const q=c.getContext('2d'),X=x=>S*(x+R)/(2*R),Y=z=>S*(R-z)/(2*R),U=u=>S*u/(2*R);
 // Subtle continuous land cover, no per-acre foliage allocation.
 q.fillStyle='#78896d';q.fillRect(0,0,S,S);let seed=4387,rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};for(let i=0;i<48000;i++){q.fillStyle=i%3?'#b3b28c0d':'#324b3b12';q.fillRect(rand()*S,rand()*S,1+rand()*3,1+rand()*2);}
 for(const [name,k] of Object.entries(WS_SPACE.courts)){const [x,z]=k.point,g=q.createRadialGradient(X(x),Y(z),U(k.r*.70),X(x),Y(z),U(k.r));g.addColorStop(0,name==='survey'?'#a9a795':'#b8ad8f');g.addColorStop(.86,name==='survey'?'#a5a392':'#b6a98c');g.addColorStop(1,'#78896d00');q.fillStyle=g;q.beginPath();q.arc(X(x),Y(z),U(k.r),0,Math.PI*2);q.fill();}
 // The work circuit is a tool-to-field excursion and return, not a climb to
 // a trophy. Keep the high survey/terminal loop as an equally accessible
 // secondary route. Lower service lanes receive a maintained gravel finish;
 // the high traverse uses naturally weathered shale rather than a grand road.
 const paint=FIELD_CIRCUIT?[
  {line:WS_SPACE.paths[0].slice(0,12),w:1.38,col:'#c5b79a',edge:'#777966'},
  {line:WS_SPACE.paths[0].slice(11,23),w:1.06,col:'#ada99a',edge:'#7c7c70'},
  {line:WS_SPACE.paths[0].slice(22),w:1.24,col:'#c0b398',edge:'#777966'},
  ...WS_SPACE.paths.slice(1).map((line,i)=>({line,w:i===4?1.18:1.06,col:i===4?'#bfb79d':'#b7af90',edge:'#777666'})),
  {line:FIELD_CROSS_LINK,w:1.12,col:'#b8bba2',edge:'#747967'}
 ]:WS_SPACE.paths.map((line,i)=>({line,w:i===0?1.4:1.06,col:i===0?'#cbbb98':'#b7af90',edge:'#777666'}));
 q.lineCap=q.lineJoin='round';for(const pass of [0,1])for(const {line,w,col,edge} of paint){q.beginPath();for(const [j,[x,z]] of line.entries())j?q.lineTo(X(x),Y(z)):q.moveTo(X(x),Y(z));q.lineWidth=U(w+(pass?0:.19));q.strokeStyle=pass?col:edge;q.stroke();}
 if(FIELD_CIRCUIT){
  // Three small laid-stone threshold sets visibly establish the maintained
  // field trail at both connections and avoid spoiler signage or a UI arrow.
  const bands=(a,b,first=.37)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),nx=-dz/L,nz=dx/L;q.lineCap='butt';
   for(let j=0;j<3;j++){const t=(first+j*.19)/L,x=a[0]+dx*t,z=a[1]+dz*t;for(const side of [-1,1]){
     q.beginPath();q.moveTo(X(x+side*nx*.10),Y(z+side*nz*.10));q.lineTo(X(x+side*nx*.47),Y(z+side*nz*.47));q.strokeStyle=j===1?'#868b7b':'#999e88';q.lineWidth=U(.074);q.stroke();
   }}q.lineCap='round';};
  bands(FIELD_CROSS_LINK[0],FIELD_CROSS_LINK[1]);bands(FIELD_CROSS_LINK.at(-1),FIELD_CROSS_LINK.at(-2));bands(FIELD_CROSS_LINK[6],FIELD_CROSS_LINK[7],.22);
 }

 // Paint every exact over-steep triangle as visibly exposed native rock after
 // the lane and court colors.  Same support thresholds, no invisible green.
 const a=m.geometry.attributes.position,i=m.geometry.index;for(let k=0;k<i.count;k+=3){const f=[i.getX(k),i.getX(k+1),i.getX(k+2)].map(j=>[a.getX(j),a.getY(j),a.getZ(j)]),[p,b,d]=f,u=[b[0]-p[0],b[1]-p[1],b[2]-p[2]],v=[d[0]-p[0],d[1]-p[1],d[2]-p[2]],det=u[0]*v[2]-u[2]*v[0];if(Math.abs(det)<1e-10)continue;const grade=Math.hypot((u[1]*v[2]-v[1]*u[2])/det,(u[0]*v[1]-v[0]*u[1])/det);if(grade<=.65-1e-6)continue;const p0=f.reduce((acc,r)=>acc.map((v,j)=>v+r[j]/3),[0,0,0]),col=ridgeColor(...p0,'I');q.fillStyle=q.strokeStyle='rgb('+col.join(',')+')';q.beginPath();f.forEach(([x,y,z],j)=>j?q.lineTo(X(x),Y(z)):q.moveTo(X(x),Y(z)));q.closePath();q.fill();q.lineWidth=U(.10);q.stroke();}
 const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=2;top.material=new T.MeshStandardMaterial({map:tx,color:'#fff',vertexColors:true,roughness:1});top.name='WorkshopSwitchbackTerrain';
 for(const ch of [...base.children])if(ch!==top)base.remove(ch);delete base.userData.underLod;delete base.userData.underFar;const side=new T.Mesh(m.sideGeometry,ridgeMaterial('I'));side.name='WorkshopSwitchbackRim';side.userData.noCollide=true;base.add(side);base.add(nativeRidgeMesh(m.native.rock,'I'));}
export function translateSpaceObject(o,name){if(!o||!WS_SPACE)return;const [x,y,z]=WS_SPACE.courts[name].delta;o.position.add(new T.Vector3(x,y,z));}
export function archSpaceObject(o){if(!o||!WS_SPACE)return;const {old,new:into,angle,dy}=WS_SPACE.arch,c=Math.cos(angle),s=Math.sin(angle),x=o.position.x-old[0],z=o.position.z-old[1];o.position.set(into[0]+c*x-s*z,o.position.y+dy,into[1]+s*x+c*z);o.rotation.y-=angle;}
