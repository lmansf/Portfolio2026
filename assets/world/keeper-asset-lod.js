// Compact, original far proxy derived from the exact authored landmark.
// Weld actual topology, preserve connected structural components, omit
// genuinely subpixel fittings and collapse only within each component.
// Existing texture is sampled into painted face color: no new atlas or draw.
import * as T from './vendor/three.module.min.js';
export function keeperAssetLod(mesh,{cell=.105,omit=.095,name='AiVillageFarProxy',distance=14}={}){
 const g=mesh.geometry,p=g.attributes.position,uv=g.attributes.uv,idx=g.index,source=idx?Array.from(idx.array):Array.from({length:p.count},(_,i)=>i);
 const welded=[],wmap=new Map(),vmap=new Int32Array(p.count);
 const key=(x,y,z)=>[x,y,z].map(v=>Math.round(v*1e5)).join(',');
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=key(x,y,z);let j=wmap.get(k);if(j===undefined){j=welded.length;welded.push([x,y,z]);wmap.set(k,j);}vmap[i]=j;}
 const par=Int32Array.from(welded,(_,i)=>i);const find=i=>{while(par[i]!==i){par[i]=par[par[i]];i=par[i];}return i;};
 for(let i=0;i<source.length;i+=3){const a=find(vmap[source[i]]);par[find(vmap[source[i+1]])]=a;par[find(vmap[source[i+2]])]=a;}
 const groups=new Map();
 for(let i=0;i<source.length;i+=3){const r=find(vmap[source[i]]);if(!groups.has(r))groups.set(r,[]);groups.get(r).push(source.slice(i,i+3));}
 const im=mesh.material?.map?.image;let pixels=null,W=0,H=0;
 if(im&&uv){try{W=im.width;H=im.height;const c=document.createElement('canvas');c.width=W;c.height=H;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0);pixels=ctx.getImageData(0,0,W,H).data;}catch{}}
 const P=[],C=[],samples=new T.Color(),tint=new T.Color(),base=new T.Color('#a6a598');
 function faceColor(f){if(!pixels||!uv)return base.clone();let sx=0,sy=0;for(const j of f){sx+=uv.getX(j)/3;sy+=uv.getY(j)/3;}if(mesh.material.map.flipY)sy=1-sy;const X=Math.max(0,Math.min(W-1,Math.floor(sx*W))),Y=Math.max(0,Math.min(H-1,Math.floor(sy*H))),k=(Y*W+X)*4;return samples.setRGB(pixels[k]/255,pixels[k+1]/255,pixels[k+2]/255,T.SRGBColorSpace).clone();}
 let omitted=0;
 for(const faces of groups.values()){
  const ids=[...new Set(faces.flat().map(i=>vmap[i]))],mins=[Infinity,Infinity,Infinity],maxs=[-Infinity,-Infinity,-Infinity];for(const i of ids)for(let k=0;k<3;k++){mins[k]=Math.min(mins[k],welded[i][k]);maxs[k]=Math.max(maxs[k],welded[i][k]);}
  const span=Math.max(...maxs.map((x,k)=>x-mins[k]));if(span<omit){omitted+=faces.length;continue;}
  // Components such as book covers and thin brackets retain their corners
  // unless genuinely smaller than the selected far-distance screen scale.
  const step=faces.length<=18?Math.min(cell,span*.28):cell,cluster=new Map(),remap=new Map(),points=[];
  for(const i of ids){const v=welded[i],q=v.map((x,k)=>Math.floor((x-mins[k])/step+.5)).join(',');let o=cluster.get(q);if(!o){o={id:points.length,P:[0,0,0],n:0};cluster.set(q,o);points.push(o);}for(let k=0;k<3;k++)o.P[k]+=v[k];o.n++;remap.set(i,o.id);}
  for(const o of points)o.P=o.P.map(v=>v/o.n);
  const seen=new Set();
  for(const f of faces){const I=f.map(i=>remap.get(vmap[i]));if(new Set(I).size<3)continue;const k=[...I].sort((a,b)=>a-b).join(',');if(seen.has(k))continue;seen.add(k);
   const [a,b,c]=I.map(i=>points[i].P),A=new T.Vector3(...a),B=new T.Vector3(...b),D=new T.Vector3(...c);const n=B.sub(A).cross(D.sub(A));if(n.lengthSq()<1e-10)continue;n.normalize();
   tint.copy(faceColor(f)).multiplyScalar(.80+.13*Math.max(0,n.y)+.07*Math.abs(n.z));for(const q of [a,b,c]){P.push(...q);C.push(tint.r,tint.g,tint.b);}
  }
 }
 if(P.length<9||P.length/9>=source.length/3*.92)return mesh.clone();
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('color',new T.Float32BufferAttribute(C,3));geo.computeVertexNormals();geo.computeBoundingSphere();
 const proxy=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,color:'#d2d2d2'}));proxy.name=name;proxy.userData.noCollide=true;proxy.userData.lodStats={high:source.length/3,low:P.length/9,omitted,components:groups.size};proxy.castShadow=false;
 const lod=new T.LOD();lod.name=name+'LOD';lod.userData.noCollide=true;lod.addLevel(mesh.clone(),0);lod.addLevel(proxy,distance,.12);return lod;
}
