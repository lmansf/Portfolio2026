import * as T from './vendor/three.module.min.js';
import {COAST_DATA} from './coast-greybox-data.js';
import {COAST_FOUNDATION_DATA} from './coast-foundation-data.js';
import {COAST_HARBOR_DATA} from './coast-harbor-data.js';
import {COAST_SPATIAL_DATA} from './coast-spatial-data.js';
import {spatialId} from './spatial-village-layout.js';
import {ridgeFinish,ridgeMaterial,ridgeTerrainUV} from './ridge-finish.js';
import {morphologyEnabled,morphologyGreybox} from './signal-morphology.js';
const spatial=()=>typeof location!=='undefined'&&new URLSearchParams(location.search).has('spatial');
import {mergeVertices} from './vendor/jsm/BufferGeometryUtils.js';
export const coastStudy=()=>spatial()||typeof location!=='undefined'&&new URLSearchParams(location.search).get('coastStudy')==='on';
export const coastArt=()=>!spatial()&&coastStudy()&&new URLSearchParams(location.search).get('coastArt')==='on';
export const coastDusk=()=>coastArt()&&new URLSearchParams(location.search).get('coastDusk')==='on';
export const coastFoundation=()=>spatial()||coastDusk()&&new URLSearchParams(location.search).get('coastFoundation')==='on';
export const coastHarbor=()=>spatial()||coastFoundation()&&new URLSearchParams(location.search).get('coastHarbor')==='on';
let artMat,terrainMat;export function coastMaterial(){if(!artMat){const tex=new T.TextureLoader().load(coastHarbor()?'/assets/world/coast-harbor-atlas.webp':coastFoundation()?'/assets/world/coast-foundation-kit-atlas.webp':coastDusk()?'/assets/world/coast-campus-dusk-atlas.webp':'/assets/world/coast-campus-atlas.webp');tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;artMat=new T.MeshBasicMaterial({vertexColors:true,map:tex,color:'#ffffff'});}return artMat;}
// A single atlas with macro role/shadow color and locally repeated fine
// surface swatch. Only one additional opaque sample; no normal/bump map,
// derivatives, transparency, real light or second draw. World coordinates
// stay shared across every junction and don't stretch with triangle shape.
function coastTerrainMaterial(){if(!coastDusk()||coastFoundation())return coastMaterial();if(!terrainMat){terrainMat=coastMaterial().clone();terrainMat.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 coastPosition;varying vec3 coastNormal;varying float coastSteep;attribute float coastSlope;').replace('#include <begin_vertex>','#include <begin_vertex>\ncoastPosition=position;coastNormal=normal;coastSteep=coastSlope;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 coastPosition;varying vec3 coastNormal;varying float coastSteep;').replace('#include <map_fragment>',`#ifdef USE_MAP
 vec4 macro=texture2D(map,vMapUv);vec3 base=macro.rgb;
 if(vMapUv.x<.748&&vMapUv.y>.251){
  float role=clamp((macro.a-.20)/.85,0.,1.), q=role*3.;float code=floor(q+.5),blend=1.-smoothstep(.13,.46,abs(q-code));
  bool stone=code>.5;float scale=code>1.5?2.16:1.48;vec2 r=fract(coastPosition.xz/scale);
  vec2 tile=stone?vec2(896.,384.):vec2(768.,384.);
  vec2 uv=vec2((tile.x+8.+112.*r.x)/1024.,1.-(tile.y+8.+112.*(1.-r.y))/1024.);
  if(coastSteep>.16){
    float h=abs(coastNormal.x)>abs(coastNormal.z)?coastPosition.z:coastPosition.x;
    vec2 local=fract(vec2(h/1.7,coastPosition.y/1.1));vec2 rockUV=vec2((768.+8.+112.*local.x)/1024.,1.-(512.+8.+112.*(1.-local.y))/1024.);
    float theta=(atan(coastPosition.z,coastPosition.x)+3.14159265)/6.2831853;vec2 cliffUV=vec2((8.+1008.*theta)/1024.,1.-(776.+240.*clamp((3.5-coastPosition.y)/7.2,0.,1.))/1024.);
    vec3 rock=texture2D(map,role>.45?rockUV:cliffUV).rgb;float m=smoothstep(.16,.90,coastSteep);base=mix(base,rock*.73,m);
  }else{vec3 detail=texture2D(map,uv).rgb,mean=stone?vec3(.61,.57,.48):vec3(.205,.266,.162);base*=mix(vec3(1.),clamp(detail/mean,.55,1.16),(stone?.51:.20)*blend); }
 }
 diffuseColor.rgb*=base;
 #endif`);};terrainMat.customProgramCacheKey=()=> 'CoastDuskRoleAtlas';}return terrainMat;}

export const coastUV=(i,u,v)=>[(768+i%2*128+8+112*T.MathUtils.clamp(u,0,1))/1024,1-(Math.floor(i/2)*128+8+112*(1-T.MathUtils.clamp(v,0,1)))/1024];
export function coastGreybox(base){
 if(morphologyEnabled())return morphologyGreybox(base);
 const D=spatial()?COAST_SPATIAL_DATA[spatialId]:coastHarbor()?COAST_HARBOR_DATA:coastFoundation()?COAST_FOUNDATION_DATA:COAST_DATA,dec=(s,C)=>new C(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),v=dec(D.positions,Float32Array),idx=dec(D.faces,Uint16Array),r=dec(D.role,Uint8Array),wall=coastFoundation()?dec(D.wallUV,Uint16Array):null;let wi=0;
 const p=new Float32Array(idx.length*3),slopes=new Float32Array(idx.length),smooth=new Float32Array(v.length),col=new Float32Array(p.length),uv=new Float32Array(idx.length*2),palette=['#657f61','#b5a58a','#789168','#c6bda1','#505c59','#8f8b78','#c2b79d'].map(c=>new T.Color(c)),norm=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),u=new T.Vector3(),w=new T.Vector3(),light=new T.Vector3(-.62,.83,.38).normalize();
 if(coastDusk())for(let i=0;i<idx.length;i+=3){if(r[i/3]===4)continue;a.fromArray(v,idx[i]*3);b.fromArray(v,idx[i+1]*3);c.fromArray(v,idx[i+2]*3);norm.crossVectors(u.subVectors(b,a),w.subVectors(c,a));for(let j=0;j<3;j++){const x=idx[i+j]*3;smooth[x]+=norm.x;smooth[x+1]+=norm.y;smooth[x+2]+=norm.z;}}
 for(let i=0;i<idx.length;i+=3){a.fromArray(v,idx[i]*3);b.fromArray(v,idx[i+1]*3);c.fromArray(v,idx[i+2]*3);norm.crossVectors(u.subVectors(b,a),w.subVectors(c,a)).normalize();const rr=r[i/3],shade=coastDusk()?.54+.29*Math.max(0,norm.dot(light)):.72+.28*Math.max(0,norm.dot(light)),color=(coastArt()||ridgeFinish()?new T.Color(0xffffff):palette[rr].clone()).multiplyScalar(ridgeFinish()?(rr===4?.68+.32*Math.max(0,norm.dot(light)):1):shade);for(let j=0;j<3;j++){const x=idx[i+j]*3;p.set(v.subarray(x,x+3),(i+j)*3);color.toArray(col,(i+j)*3);if(coastDusk()&&rr!==4&&rr!==3){const ny=smooth[x+1]/Math.max(1e-6,Math.hypot(smooth[x],smooth[x+1],smooth[x+2]));slopes[i+j]=T.MathUtils.smoothstep(1-ny,.18,.50);}if(ridgeFinish()){const X=v[x],Y=v[x+1],Z=v[x+2];let wrap=null,wu=0,wv=0;if(rr===4){wrap=(Math.atan2(Z,X)+Math.PI)/(2*Math.PI);const ang=[a,b,c].map(q=>(Math.atan2(q.z,q.x)+Math.PI)/(2*Math.PI));if(Math.max(...ang)-Math.min(...ang)>.5&&wrap<.5)wrap=1;}else if(rr===5){wu=wall[wi++]/65535;wv=wall[wi++]/65535;}uv.set(ridgeTerrainUV(X,Y,Z,rr,wu,wv,wrap),(i+j)*2);}else if(coastArt()){const X=v[x],Y=v[x+1],Z=v[x+2];if(coastFoundation()&&rr===5){const u=wall[wi++]/65535,w=wall[wi++]/65535;uv.set([(8+496*u)/1024,1-(776+224*(1-w))/1024],(i+j)*2);}else if(rr===4){let u=(Math.atan2(Z,X)+Math.PI)/(Math.PI*2),angle=[a,b,c].map(q=>(Math.atan2(q.z,q.x)+Math.PI)/(Math.PI*2));if(Math.max(...angle)-Math.min(...angle)>.5&&u<.5)u=1;uv.set([(coastFoundation()?520+496*u:8+1008*u)/1024,1-(776+(coastFoundation()?224:240)*T.MathUtils.clamp(coastDusk()?(3.50-Y)/7.2:(.3-Y)/3.9,0,1))/1024],(i+j)*2);}else uv.set([(8+752*(X+11.4)/26.3)/1024,1-(8+752*(Z+18.1)/27.2)/1024],(i+j)*2);}else uv.set([(v[x]+12)/27,(v[x+2]+18)/28],(i+j)*2)}}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(p,3));geo.setAttribute('color',new T.BufferAttribute(col,3));geo.setAttribute('uv',new T.BufferAttribute(uv,2));if(coastDusk()&&!coastFoundation())geo.setAttribute('coastSlope',new T.BufferAttribute(slopes,1));geo.computeVertexNormals();if(coastFoundation()){const old=geo;geo=mergeVertices(old,1e-6);old.dispose();}geo.computeBoundingSphere();
 const top=base.children.find(o=>o.isMesh&&o.userData.ground);if(!top)throw Error('coast terrain missing');top.geometry.dispose();top.geometry=geo;top.name='SignalAscentTerrain';top.material=ridgeFinish()?ridgeMaterial():coastArt()?coastTerrainMaterial():new T.MeshBasicMaterial({vertexColors:true,color:'#ffffff'});top.userData.coastOwnBake=coastArt()||ridgeFinish();top.castShadow=false;top.receiveShadow=false;
 // The exterior cliff and underside are already physically included in new
 // closed mesh, so no old shell, strata, or overset decoration survives.
 for(const ch of [...base.children])if(ch!==top)base.remove(ch);base.userData.underLod=null;
 return top;
}
