// An original low-memory correlated PBR material bake for the Field Signal
// Repair House. The high-resolution procedural height source is sampled at
// 2x, then filtered into the existing normalized 4x4 material UV atlas.
// Albedo = neutral painted grain/AO; normal = height derivatives;
// packed G roughness / B metalness. No extra normal-map geometry or texture source.
import * as T from './vendor/three.module.min.js';
export const FIELD_MATERIAL_FAMILIES=['wood','endgrain','brick','plaster','copper','brass','slate','stone','foliage','enamel','roof','soil','cloth','pegboard','pcb','painted'];
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const sm=(x)=>{x=clamp(x);return x*x*(3-2*x);};
const fract=x=>x-Math.floor(x);
function hash(x,y,seed){let n=(Math.imul(x+17,0x1f123bb5)^Math.imul(y+31,0x5f356495)^Math.imul(seed+19,0x6c8e9cf5))|0;n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967295;}
function noise(x,y,seed){const a=Math.floor(x),b=Math.floor(y),u=sm(fract(x)),v=sm(fract(y)),p=hash(a,b,seed),q=hash(a+1,b,seed),r=hash(a,b+1,seed),s=hash(a+1,b+1,seed);return (p+(q-p)*u)*(1-v)+(r+(s-r)*u)*v;}
function field(kind,u,v,seed){
 const broad=noise(u*7,v*7,seed),mid=noise(u*28,v*28,seed+7),fine=noise(u*103,v*103,seed+13);
 let h=.5,al=.88,rough=.84,metal=0;
 if(kind==='wood'||kind==='endgrain'){
  const warp=noise(u*6,v*3,seed+11),stretch=noise(u*36,v*5,seed+51);
  const cross=kind==='endgrain'?Math.hypot((u-.44)*1.1,v-.50)*23:u*24+warp*.60+.10*Math.sin(v*18);
  const grain=.5+.5*Math.sin(cross*Math.PI*2),pore=Math.pow(1-grain,7);
  h=.47+.18*grain-.17*pore+.13*stretch+.045*fine;al=.81+.14*grain-.08*pore+.05*broad+.05*stretch;rough=.76+.13*pore+.06*mid;
 }else if(kind==='brick'){
  const y=v*6,row=Math.floor(y),x=u*4+.5*(row%2),g=Math.min(fract(x),1-fract(x),fract(y),1-fract(y));const block=sm((g-.025)/.045);
  h=.20+.56*block+.10*mid+.045*fine;al=.66+.25*block+.07*broad;rough=.88+.08*(1-block);
 }else if(kind==='stone'||kind==='slate'){
  const strata=.5+.5*Math.sin(v*32+noise(u*6,v*4,seed+31)*2.5),grain=Math.pow(Math.abs(mid-.5)*2,2);
  h=.42+.24*mid+.10*broad+.07*fine+(kind==='slate'?.07*strata:0);al=.76+.17*broad+.08*mid-.055*grain+(kind==='slate'?.045*strata:0);rough=.78+.13*mid+.04*fine;
 }else if(kind==='plaster'){
  const drag=noise(u*7,v*39,seed+4);h=.45+.16*mid+.09*drag+.055*fine;al=.87+.09*broad+.035*drag;rough=.88+.07*mid;
 }else if(kind==='copper'||kind==='brass'||kind==='roof'){
  const brush=noise(u*140,v*5,seed+43),oxide=noise(u*11,v*8,seed+17);
  h=.49+.08*brush+.055*mid+.035*fine;al=.86+.08*brush+.075*oxide;rough=(kind==='brass'?.34:kind==='copper'?.41:.58)+.28*oxide+.07*brush;metal=kind==='roof'?.63:.82;
 }else if(kind==='enamel'||kind==='painted'){
  const hammered=noise(u*43,v*43,seed+6);h=.46+.075*hammered+.035*fine;al=.91+.055*broad+.035*hammered;rough=(kind==='enamel'?.39:.59)+.16*mid;metal=kind==='enamel'?.28:.05;
 }else if(kind==='pegboard'){
  const dx=fract(u*10)-.5,dy=fract(v*10)-.5,hole=1-sm((Math.hypot(dx,dy)-.12)/.045);
  h=.62-.48*hole+.07*fine;al=.91-.33*hole+.04*mid;rough=.82;
 }else if(kind==='pcb'){
  const a=fract(u*12+.025*Math.sin(v*40)),b=fract(v*10),trace=(a<.06||b<.05)?1:0;
  h=.49+.06*trace+.026*fine;al=.91+.05*trace+.03*broad;rough=.65-.22*trace;metal=.1+.42*trace;
 }else if(kind==='cloth'){
  const cross=.5+.5*Math.sin(u*70*6.283)*Math.sin(v*70*6.283);h=.46+.18*cross+.035*fine;al=.82+.13*cross+.04*broad;rough=.94;
 }else{
  h=.39+.22*mid+.10*fine;al=.76+.17*broad+.08*fine;rough=.93;
 }
 return [h,clamp(al),clamp(rough),metal];
}
export function bakeWorkshopFieldMaterial({size=512}={}){
 if(size%4!==0||size<128||size>1024)throw Error('field atlas size');
 const cell=size/4,pad=Math.round(cell*18/256),inner=cell-2*pad,N=inner*2;
 const albedo=new Uint8Array(size*size*4),normal=new Uint8Array(size*size*4),packed=new Uint8Array(size*size*4);
 const summary=[];
 for(let k=0;k<FIELD_MATERIAL_FAMILIES.length;k++){
  const kind=FIELD_MATERIAL_FAMILIES[k],hi=new Float32Array(N*N*4),lo=new Float32Array(inner*inner*4),seed=201+k*197;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const v=field(kind,(x+.5)/N,(y+.5)/N,seed);hi.set(v,(y*N+x)*4);}
  for(let y=0;y<inner;y++)for(let x=0;x<inner;x++){const i=(y*inner+x)*4;for(let c=0;c<4;c++){const a=((y*2)*N+x*2)*4;lo[i+c]=(hi[a+c]+hi[a+4+c]+hi[a+N*4+c]+hi[a+N*4+4+c])*.25;}}
  const get=(x,y,c)=>lo[(clamp(y,0,inner-1)*inner+clamp(x,0,inner-1))*4+c];let normalRange=0,roughLo=1,roughHi=0;
  for(let y=0;y<cell;y++)for(let x=0;x<cell;x++){
   const xx=clamp(x-pad,0,inner-1),yy=clamp(y-pad,0,inner-1),h=get(xx,yy,0),dx=(get(xx+1,yy,0)-get(xx-1,yy,0))*1.85,dy=(get(xx,yy+1,0)-get(xx,yy-1,0))*1.85;
   const mag=Math.hypot(dx,dy,1),nx=-dx/mag,ny=dy/mag,nz=1/mag;normalRange=Math.max(normalRange,Math.hypot(nx,ny));
   const ao=1-.12*clamp(((get(xx-1,yy,0)+get(xx+1,yy,0)+get(xx,yy-1,0)+get(xx,yy+1,0))*.25-h)*3.5);
   const av=Math.round(clamp(get(xx,yy,1)*ao)*255),rv=get(xx,yy,2),mv=get(xx,yy,3);roughLo=Math.min(roughLo,rv);roughHi=Math.max(roughHi,rv);
   // DataTexture row zero is the UV bottom; normalized cell placement matches
   // the old CanvasTexture atlas exactly without WebGL flipY dependence.
   const i=((size-1-(Math.floor(k/4)*cell+y))*size+(k%4)*cell+x)*4;
   albedo.set([av,av,av,255],i);normal.set([Math.round((nx*.5+.5)*255),Math.round((ny*.5+.5)*255),Math.round((nz*.5+.5)*255),255],i);packed.set([255,Math.round(rv*255),Math.round(mv*255),255],i);
  }
  summary.push({kind,normalRange,roughLo,roughHi});
 }
 return {size,highSamples:FIELD_MATERIAL_FAMILIES.length*N*N,albedo,normal,packed,summary};
}
function configureTexture(t,srgb=false){t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=2;t.needsUpdate=true;return t;}
function makeTexture(data,size,srgb=false){return configureTexture(new T.DataTexture(data,size,size,T.RGBAFormat),srgb);}
let fieldMaterial,prebakedMaps=null;
// The source bake is retained and independently reproducible, but browsers
// use offline-baked compact PNGs. N preloads at initial module load, not as a
// player reaches the shed. Older variants do not download these textures.
if(typeof location!=='undefined'&&new URLSearchParams(location.search).get('tinkeringTerrain')==='N'){
 try{const loader=new T.TextureLoader(),base=new URL('./field-material/',import.meta.url),files=['albedo.png','normal.png','packed.png'];
  const maps=await Promise.all(files.map(f=>loader.loadAsync(new URL(f,base).href)));prebakedMaps=maps.map((v,i)=>configureTexture(v,i===0));
 }catch(e){console.warn('Field lab material preload failed; using procedural source',e);}
}
export function workshopFieldMaterial(){
 if(fieldMaterial)return fieldMaterial;
 const maps=prebakedMaps??(()=>{const b=bakeWorkshopFieldMaterial();return [makeTexture(b.albedo,b.size,true),makeTexture(b.normal,b.size),makeTexture(b.packed,b.size)];})();
 fieldMaterial=new T.MeshStandardMaterial({vertexColors:true,map:maps[0],normalMap:maps[1],roughnessMap:maps[2],roughness:1,metalness:1,emissive:0x201b17,emissiveIntensity:.07});
 fieldMaterial.metalnessMap=fieldMaterial.roughnessMap;fieldMaterial.normalScale.set(.65,.65);
 fieldMaterial.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n#ifdef USE_COLOR\ntotalEmissiveRadiance += diffuseColor.rgb * .23;\n#endif');};
 fieldMaterial.customProgramCacheKey=()=> 'field-lab-pbr-height-bake-v1';
 return fieldMaterial;
}
