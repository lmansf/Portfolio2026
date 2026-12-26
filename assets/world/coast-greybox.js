import * as T from './vendor/three.module.min.js';
import {COAST_DATA} from './coast-greybox-data.js';
export const coastStudy=()=>typeof location!=='undefined'&&new URLSearchParams(location.search).get('coastStudy')==='on';
export function coastGreybox(base){
 const dec=(s,C)=>new C(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),v=dec(COAST_DATA.positions,Float32Array),idx=dec(COAST_DATA.faces,Uint16Array),r=dec(COAST_DATA.role,Uint8Array);
 const p=new Float32Array(idx.length*3),col=new Float32Array(p.length),uv=new Float32Array(idx.length*2),palette=['#72876e','#b8ab8a','#83966b','#b7c2be','#6f7875'].map(c=>new T.Color(c)),norm=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),u=new T.Vector3(),w=new T.Vector3(),light=new T.Vector3(-.62,.83,.38).normalize();
 for(let i=0;i<idx.length;i+=3){a.fromArray(v,idx[i]*3);b.fromArray(v,idx[i+1]*3);c.fromArray(v,idx[i+2]*3);norm.crossVectors(u.subVectors(b,a),w.subVectors(c,a)).normalize();const rr=r[i/3],shade=.72+.28*Math.max(0,norm.dot(light)),color=palette[rr].clone().multiplyScalar(shade);for(let j=0;j<3;j++){const x=idx[i+j]*3;p.set(v.subarray(x,x+3),(i+j)*3);color.toArray(col,(i+j)*3);uv.set([(v[x]+12)/27,(v[x+2]+18)/28],(i+j)*2)}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(p,3));geo.setAttribute('color',new T.BufferAttribute(col,3));geo.setAttribute('uv',new T.BufferAttribute(uv,2));geo.computeVertexNormals();geo.computeBoundingSphere();
 const top=base.children.find(o=>o.isMesh&&o.userData.ground);if(!top)throw Error('coast terrain missing');top.geometry.dispose();top.geometry=geo;top.name='SignalAscentTerrain';top.material=new T.MeshBasicMaterial({vertexColors:true,color:'#ffffff'});top.castShadow=false;top.receiveShadow=false;
 // The exterior cliff and underside are already physically included in new
 // closed mesh, so no old shell, strata, or overset decoration survives.
 for(const ch of [...base.children])if(ch!==top)base.remove(ch);base.userData.underLod=null;
 return top;
}
