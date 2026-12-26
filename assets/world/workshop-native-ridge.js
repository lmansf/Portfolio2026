// Native rock passage: cut two top patches from the exact F terrain and
// stitch their existing boundary vertices into one connected rock mass.
// The portal is a topological handle in the landform rather than an arch prop.
import * as T from './vendor/three.module.min.js';
export function ridgeColor(x,y,z,variant){const str=.5+.5*Math.sin(y*5.5+.38*x+.22*Math.sin(z*.9)),fleck=.5+.5*Math.sin(x*2.2+z*3.1+y*1.7),moss=Math.max(0,Math.min(.48,(2.85-y)*.35))*(.35+.65*fleck);const dark=variant==='I'?16:0;return [Math.round((139-dark+18*str-8*fleck)*(1-moss)+105*moss),Math.round((139-dark+14*str-6*fleck)*(1-moss)+126*moss),Math.round((126-dark+13*str-6*fleck)*(1-moss)+99*moss)];}
let weathered;
function weatheredTexture(){if(weathered||typeof document==='undefined')return weathered;const c=document.createElement('canvas');c.width=c.height=512;const a=c.getContext('2d');a.fillStyle='#e6e3da';a.fillRect(0,0,512,512);let seed=9123,r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};for(let b=0;b<19;b++){let y=b*512/19+(r()-.5)*6;a.beginPath();for(let x=0;x<=512;x+=16){const yy=y+2.4*Math.sin(x*.023+b*.9)+1.9*Math.sin(x*.074+b);x?a.lineTo(x,yy):a.moveTo(x,yy);}a.strokeStyle=b%4===0?'#9c9b91':'#c1beb2';a.lineWidth=b%4===0?2.4:1.3;a.stroke();a.beginPath();for(let x=0;x<=512;x+=16){const yy=y+3.3+2.4*Math.sin(x*.023+b*.9)+1.9*Math.sin(x*.074+b);x?a.lineTo(x,yy):a.moveTo(x,yy);}a.strokeStyle='#f4f0e6';a.lineWidth=1.6;a.stroke();}for(let i=0;i<1600;i++){const x=r()*512,y=r()*512,w=1+r()*4,h=.6+r()*1.6;a.fillStyle=i%3===0?'#92998c44':'#fffdf244';a.fillRect(x,y,w,h);}weathered=new T.CanvasTexture(c);weathered.colorSpace=T.SRGBColorSpace;weathered.wrapS=weathered.wrapT=T.RepeatWrapping;weathered.anisotropy=2;return weathered;}
export function ridgeMaterial(variant){const m=new T.MeshStandardMaterial({color:'#fff',vertexColors:true,map:weatheredTexture(),roughness:.99,flatShading:true,side:T.DoubleSide});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n#ifdef USE_COLOR\ntotalEmissiveRadiance += vColor.rgb * '+(variant==='I'?'.28':'.40')+';\n#endif');};m.customProgramCacheKey=()=>'workshop-ridge-weathered-'+variant;return m;}
export function ridgeUV(geometry,variant){const p=geometry.attributes.position,uv=[],c=[];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),rgb=ridgeColor(x,y,z,variant),col=new T.Color().setRGB(...rgb.map(v=>v/255),T.SRGBColorSpace);uv.push(x*.17+z*.13,y*.125);c.push(col.r,col.g,col.b);}geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setAttribute('color',new T.Float32BufferAttribute(c,3));return geometry;}

export function cutNativeRidge(pos,idx,art=false){
 const xyz=i=>[pos[i*3],pos[i*3+1],pos[i*3+2]],key=(a,b)=>a<b?a+','+b:b+','+a;
 const roots=[{x:-3.46,z:-7.95,rx:.75,rz:1.28},{x:.61,z:-7.78,rx:.78,rz:1.15}],removed=roots.map(()=>[]),kept=[];
 for(let i=0;i<idx.length;i+=3){const face=Array.from(idx.slice(i,i+3)),p=face.map(xyz),x=p.reduce((s,q)=>s+q[0]/3,0),z=p.reduce((s,q)=>s+q[2]/3,0),j=roots.findIndex(r=>((x-r.x)/r.rx)**2+((z-r.z)/r.rz)**2<1);if(j<0)kept.push(...face);else removed[j].push(face);}
 const loops=removed.map((fs,j)=>{const counts=new Map(),edges=[];for(const f of fs)for(let i=0;i<3;i++){const a=f[i],b=f[(i+1)%3],k=key(a,b);counts.set(k,(counts.get(k)||0)+1);edges.push([a,b]);}const rim=edges.filter(([a,b])=>counts.get(key(a,b))===1),next=new Map(rim);if(next.size!==rim.length||rim.length<6)throw Error('native root boundary malformed');const s=rim[0][0],loop=[s];let p=next.get(s);while(p!==s&&loop.length<=rim.length){if(p==null)throw Error('native root broken');loop.push(p);p=next.get(p);}if(p!==s||loop.length!==rim.length)throw Error('native root disconnected');const r=roots[j],sign=j?-1:1;
  const angle=i=>{const v=xyz(i);return Math.atan2((v[2]-r.z)/r.rz,sign*(v[0]-r.x)/r.rx);};
  let first=0;for(let i=1;i<loop.length;i++)if(Math.abs(angle(loop[i]))<Math.abs(angle(loop[first])))first=i;
  const out=[...loop.slice(first),...loop.slice(0,first)];if(Math.sin(angle(out[1])-angle(out[0]))<0)out.splice(1,out.length-1,...out.slice(1).reverse());return out;
 });
 const vp=Array.from(pos),faces=[],rings=[loops[0]],N=28;
 // Strong uneven abutments are broad at the roots and narrow across the air.
 // Axis follows a bent stone ridge rather than a regular semicircular tube.
 const sections=[
  {x:-3.41,y:2.72,z:-7.95,rx:.84,rz:1.14,a:.12},
  {x:-3.14,y:3.53,z:-7.95,rx:.92,rz:1.06,a:.38},
  {x:-2.60,y:4.43,z:-8.02,rx:.85,rz:.85,a:.94},
  {x:-1.61,y:5.07,z:-8.12,rx:.68,rz:.66,a:1.45},
  {x:-.68,y:4.91,z:-8.06,rx:.62,rz:.59,a:1.91},
  {x:.02,y:4.19,z:-7.96,rx:.76,rz:.72,a:2.48},
  {x:.50,y:3.20,z:-7.83,rx:.88,rz:1.02,a:2.95}
 ];
 sections.forEach((r,j)=>{const ring=[];for(let k=0;k<N;k++){const t=k*2*Math.PI/N,asym=1+.12*Math.sin(t*3+j*.55)+.08*Math.cos(t*5-j*.62),nx=Math.cos(r.a),ny=-Math.sin(r.a);const u=r.rx*Math.cos(t)*asym,v=r.rz*Math.sin(t)*(1+.10*Math.sin(t*4+j*.73));ring.push(vp.length/3);vp.push(r.x+nx*u,r.y+ny*u,r.z+v+.060*Math.sin(t*3+j));}rings.push(ring);});rings.push(loops[1]);
 if(art){
  // Transitional root courses preserve the welded seam and ease the jagged
  // height differences into the wider rock body rather than an abrupt lip.
  const transition=(root,body)=>root.map((v,i)=>{const q=body[Math.round(i*body.length/root.length)%body.length],t=.44,k=vp.length/3;const x=vp[3*v]*(1-t)+vp[3*q]*t,y=vp[3*v+1]*(1-t)+vp[3*q+1]*t+.09,z=vp[3*v+2]*(1-t)+vp[3*q+2]*t;vp.push(x,y,z);return k;});
  rings.splice(1,0,transition(rings[0],rings[1]));rings.splice(rings.length-1,0,transition(rings.at(-1),rings.at(-2)));
 }
 // Zipper joins retain every original root edge exactly, even if the two
 // cut polygons have differing vertex counts. No cracks, duplicate rims or
 // caps under the rock. Geology + remaining turf + underside is one mesh.
 function zipper(A,B){let i=0,j=0;while(i<A.length||j<B.length){const a=A[i%A.length],b=B[j%B.length],ni=(i+1)/A.length,nj=(j+1)/B.length;if(i<A.length&&(j>=B.length||ni<=nj)){faces.push(a,A[(i+1)%A.length],b);i++;}else{faces.push(a,B[(j+1)%B.length],b);j++;}}}
 for(let j=0;j<rings.length-1;j++)zipper(rings[j],rings[j+1]);
 for(let i=0;i<faces.length;i+=3){const t=faces[i+1];faces[i+1]=faces[i+2];faces[i+2]=t;}
 const allPos=new Float32Array(vp),archIndices=new Uint16Array(faces),topIndices=new Uint16Array(kept);
 const mapping=new Map(),compact=[],cols=[],remap=[];
 for(const i of archIndices){if(!mapping.has(i)){mapping.set(i,compact.length/3);const x=allPos[3*i],y=allPos[3*i+1],z=allPos[3*i+2];compact.push(x,y,z);const band=.5+.5*Math.sin(y*7.2+x*.55+.48*Math.sin(z*1.7));const c=new T.Color('#797d70').lerp(new T.Color('#b6b3a0'),band*.68);if(y<2.75)c.lerp(new T.Color('#64755f'),Math.max(0,Math.min(.64,(2.75-y)*.55)));cols.push(c.r,c.g,c.b);}remap.push(mapping.get(i));}
 const rock=new T.BufferGeometry();rock.setAttribute('position',new T.Float32BufferAttribute(compact,3));rock.setAttribute('color',new T.Float32BufferAttribute(cols,3));rock.setIndex(remap);rock.computeVertexNormals();rock.computeBoundingSphere();rock.computeBoundingBox();if(art)ridgeUV(rock,art);
 return {topIndices,rock,rawPos:allPos,rawRockIndices:archIndices,rootVertexCounts:loops.map(x=>x.length),removedTriangles:removed.map(x=>x.length)};
}
export function nativeRidgeMesh(geometry,art=false){
 const material=art?ridgeMaterial(art):new T.MeshStandardMaterial({color:'#ffffff',vertexColors:true,roughness:.99,flatShading:true,side:T.DoubleSide,emissive:0x858478,emissiveIntensity:.23});
 const mesh=new T.Mesh(geometry,material);mesh.name='WorkshopNativeErodedRidge';mesh.userData.terrainCameraSolid=true;mesh.userData.workshopNativeRock=true;mesh.userData.workshopCaveSolid=true;return mesh;
}
