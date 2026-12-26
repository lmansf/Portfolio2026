// Original Keeper of Signals art direction prototypes. One metric material
// system supplies actual road/court, retaining-wall and living-ground faces.
// Three directions are non-production concept studies, not score claims.
import * as T from './vendor/three.module.min.js';
import {BAKE_SIZE,BAKE_RADIUS,BAKE_RGB565,BAKE_EXTERIOR,BAKE_VERTEX_COUNT} from './keeper-native-bake.js';
export const nativeKeeperLight=()=>new URLSearchParams(location.search).get('keeperLight')!=='legacy'&&keeperTheme().id==='copper';
export function applyKeeperNativeExterior(geo){if(!nativeKeeperLight()||geo.attributes.position.count!==BAKE_VERTEX_COUNT)return false;const a=geo.attributes.color,b=atob(BAKE_EXTERIOR);if(b.length!==a.count*3)throw Error('Native exterior bake mismatch');for(let i=0;i<a.array.length;i++)a.array[i]*=b.charCodeAt(i)*(1.20/255);a.needsUpdate=true;return true;}
function nativeGroundLight(){const c=document.createElement('canvas');c.width=c.height=BAKE_SIZE;const q=c.getContext('2d'),im=q.createImageData(BAKE_SIZE,BAKE_SIZE),b=atob(BAKE_RGB565);for(let i=0;i<BAKE_SIZE*BAKE_SIZE;i++){const k=(b.charCodeAt(i*2+1)<<8)|b.charCodeAt(i*2),j=i*4;im.data[j]=Math.round((k>>11)/31*255);im.data[j+1]=Math.round(((k>>5)&63)/63*255);im.data[j+2]=Math.round((k&31)/31*255);im.data[j+3]=255;}q.putImageData(im,0,0);const texture=new T.CanvasTexture(c);texture.colorSpace=T.LinearSRGBColorSpace;texture.channel=1;return {texture,radius:BAKE_RADIUS};}
export const KEEPER_THEMES={
 copper:{id:'copper',name:'The Copper Thread',wall:['#c2ae90','#c6b498','#b9a489','#d0bb9b','#a69885','#b8a487'],grout:'#615c51',flag:['#bfc6bc','#b3bdb6','#c8cdc1','#b3bbb7','#d0d2c1'],joint:'#818c86',turf:['#a5b09a','#b9c5a8','#91ad99','#c0c6ac'],copper:'#c38e49',shade:[.51,.50,.45],warm:[.18,.115,.055],leaf:['#486b52','#607d5b','#81936b','#a2a985','#597a68'],trunk:'#685343'},
 storm:{id:'storm',name:'Stormglass Ridge',wall:['#778993','#81969e','#5f7583','#8a9da5','#526878','#6e8591'],grout:'#344655',flag:['#a7c1bf','#95b3b9','#b5ccca','#8da9b4','#a0b8c0'],joint:'#667f88',turf:['#4d6f70','#668b83','#395b65','#82978b'],copper:'#9fcec8',shade:[.38,.46,.54],warm:[.055,.16,.17],leaf:['#416c70','#5a8990','#80a69e','#a4bfad','#6b9690'],trunk:'#53636b'},
 archive:{id:'archive',name:'The Living Scriptorium',wall:['#bb8868','#c49c7f','#ac775c','#d2aa89','#946c60','#b98c79'],grout:'#704e45',flag:['#cbbba0','#dec9a8','#d2b792','#c3ab8c','#e1c9a6'],joint:'#9c7e65',turf:['#5e7752','#758f5d','#4d6d48','#88975c'],copper:'#d4ae68',shade:[.51,.48,.42],warm:[.17,.11,.055],leaf:['#537548','#6d8b55','#8e9d60','#b5a875','#75956b'],trunk:'#705039'}
};
export function keeperTheme(){const key=typeof location==='undefined'?'copper':new URLSearchParams(location.search).get('keeperDirection')||'copper';return KEEPER_THEMES[key]||KEEPER_THEMES.copper;}
let seed=1;function r(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
const make=(size,draw)=>{const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=2;return t;};
// Seamless periodic row bonds: every row closes around the same world tile,
// without rotated mapping or an independent UV chart at a path junction.
function stones(q,S,{colors,joint,rows,width,wall=false,seed0}){
 seed=seed0;q.fillStyle=joint;q.fillRect(0,0,S,S);
 const hh=S/rows;for(let j=0;j<rows;j++){const Y=j*hh,ws=[];let total=0;while(total<S){const w=(width*.72+r()*width*.57)*S;ws.push(w);total+=w;}const norm=S/total,shift=j%2?S*.043:0;let x=-shift;
  for(let i=0;i<ws.length;i++){const W=ws[i]*norm,hex=colors[Math.floor(r()*colors.length)],corner=wall?2+r()*5:1+r()*3,grout=wall?2.3:1.5;
   for(const dx of [-S,0,S]){const X=x+dx;if(X+W<0||X>S)continue;
    q.save();q.beginPath();q.moveTo(X+grout+corner,Y+grout);q.lineTo(X+W-grout-corner,Y+grout);q.lineTo(X+W-grout,Y+grout+corner);q.lineTo(X+W-grout,Y+hh-grout-corner);q.lineTo(X+W-grout-corner,Y+hh-grout);q.lineTo(X+grout+corner,Y+hh-grout);q.lineTo(X+grout,Y+hh-grout-corner);q.lineTo(X+grout,Y+grout+corner);q.closePath();q.clip();
    q.fillStyle=hex;q.fillRect(X,Y,W,hh);
    // Hand-worn stone is shaded by age and worked faces rather than a flat
    // uniform CAD block. Crisp bevels, gentle broad pigment not noisy dots.
    const grad=q.createLinearGradient(X,Y,X+W*.24,Y+hh);grad.addColorStop(0,'rgba(255,248,232,.18)');grad.addColorStop(.46,'rgba(255,248,232,0)');grad.addColorStop(1,'rgba(32,30,28,.17)');q.fillStyle=grad;q.fillRect(X,Y,W,hh);
    for(let k=0;k<6;k++){const xx=X+W*r(),yy=Y+hh*r(),R=3+r()*10,G=q.createRadialGradient(xx,yy,0,xx,yy,R);G.addColorStop(0,k%2?'rgba(255,248,218,.10)':'rgba(35,36,27,.08)');G.addColorStop(1,'rgba(90,80,55,0)');q.fillStyle=G;q.fillRect(xx-R,yy-R,R*2,R*2);}
    q.strokeStyle='rgba(255,245,225,.42)';q.lineWidth=wall?1.6:.8;q.beginPath();q.moveTo(X+grout+corner,Y+grout+.55);q.lineTo(X+W-grout-corner,Y+grout+.55);q.stroke();
    q.strokeStyle='rgba(37,33,28,.32)';q.lineWidth=wall?1.8:1.0;q.beginPath();q.moveTo(X+grout+corner,Y+hh-grout-.6);q.lineTo(X+W-grout-corner,Y+hh-grout-.6);q.stroke();q.restore();
   }x+=W;
  }
 }
}
export function keeperStoryMaterials(theme=keeperTheme()){
 const turf=make(256,(q,S)=>{seed=82941;q.fillStyle=theme.turf[1];q.fillRect(0,0,S,S);for(let i=0;i<175;i++){const X=r()*S,Y=r()*S,R=7+r()*22,h=theme.turf[i%theme.turf.length],G=q.createRadialGradient(X,Y,0,X,Y,R);G.addColorStop(0,h+'96');G.addColorStop(1,h+'00');q.fillStyle=G;q.fillRect(X-R,Y-R,R*2,R*2);}for(let i=0;i<450;i++){q.fillStyle=theme.turf[i%4]+'62';q.fillRect(r()*S,r()*S,.6+r()*1.2,.9+r()*2.5);}});
 const flag=make(512,(q,S)=>stones(q,S,{colors:theme.flag,joint:theme.joint,rows:10,width:.13,seed0:5176}));
 const wall=make(512,(q,S)=>stones(q,S,{colors:theme.wall,joint:theme.grout,rows:7,width:.145,wall:true,seed0:89149}));
 return [turf,flag,wall].map(map=>new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide,color:'#ffffff'}));
}
// Three actual repeatable material roles in one WebGL2 texture-array draw.
// Each role retains its own mip chain and metric UVs; no packed-atlas seam
// or derivative trick. Query-off path preserves exact original 3 materials.
export function keeperSingleTerrainMaterial(geometry,theme=keeperTheme()){
 const ms=keeperStoryMaterials(theme),roles=new Float32Array(geometry.attributes.position.count).fill(-1);
 for(const g of geometry.groups)for(let i=g.start;i<g.start+g.count;i++){const v=geometry.index.getX(i);if(roles[v]>=0&&roles[v]!==g.materialIndex)return null;roles[v]=g.materialIndex;}
 const N=512,data=new Uint8Array(N*N*4*3);for(let k=0;k<3;k++){const c=document.createElement('canvas');c.width=c.height=N;const q=c.getContext('2d');q.drawImage(ms[k].map.image,0,0,N,N);const bytes=q.getImageData(0,0,N,N).data;for(let y=0;y<N;y++)data.set(bytes.subarray((N-1-y)*N*4,(N-y)*N*4),(k*N+y)*N*4);}
 const layers=new T.DataArrayTexture(data,N,N,3);layers.format=T.RGBAFormat;layers.type=T.UnsignedByteType;layers.colorSpace=T.SRGBColorSpace;layers.wrapS=layers.wrapT=T.RepeatWrapping;layers.magFilter=T.LinearFilter;layers.minFilter=T.LinearMipmapLinearFilter;layers.generateMipmaps=true;layers.anisotropy=2;layers.needsUpdate=true;
 geometry.setAttribute('keeperRole',new T.BufferAttribute(roles,1));
 const mat=new T.MeshBasicMaterial({map:ms[0].map,vertexColors:true,side:T.DoubleSide,color:'#ffffff'});mat.name='AiTerrainRoleArray';mat.userData.keeperSingleTerrain=true;
 mat.onBeforeCompile=s=>{s.uniforms.keeperLayers={value:layers};s.vertexShader='attribute float keeperRole; varying float vKeeperRole;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvKeeperRole=keeperRole;');s.fragmentShader='varying float vKeeperRole; uniform highp sampler2DArray keeperLayers;\n'+s.fragmentShader.replace('#include <map_pars_fragment>','').replace('#include <map_fragment>','#ifdef USE_MAP\ndiffuseColor *= texture(keeperLayers,vec3(vMapUv,floor(vKeeperRole+.5)));\n#endif');};mat.customProgramCacheKey=()=> 'KeeperTerrainRoleArray1';return mat;
}
// Baked directional story light: low village cool, working thresholds warm,
// summit has the strongest concentrated value. Same one light map, no new
// real lights or per-frame painting. Actual collider contacts remain.
export function keeperStoryLight(def,paths,colliders,theme=keeperTheme()){
 if(nativeKeeperLight())return nativeGroundLight();
 const R=def.r*Math.max(...Array.from({length:360},(_,i)=>def._slice.shape(i*Math.PI/180)))*1.055,N=256,c=document.createElement('canvas');c.width=c.height=N;const q=c.getContext('2d'),im=q.createImageData(N,N);
 const pools=[[.64,6.69,1.5,.62],[2.34,6.83,1.55,.65],[2.81,2.60,1.9,.45],[.60,-4.20,2.65,1.25],[0,0,1.7,.85],[-5.8,-4.15,2.1,.78],[-6.4,1.1,1.6,.58],[.6,-10.2,2.2,1],[8.4,-14.0,2.8,1.7], [2.8,3.5,1.15,.6],[3.1,-2.7,1.4,.42],[8.8,-8.6,1.4,.5]];
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i/(N-1)*2-1)*R,z=(1-j/(N-1)*2)*R,ratio=Math.hypot(x,z)/(def.r*def._slice.shape(Math.atan2(z,x)));
  // A clear side-light gradient from the southwest, not random flicker.
  let light=.89+.12*Math.max(-1,Math.min(1,(x-z*.35)/15));light*=1-.14*Math.max(0,ratio-.8)/.2;
  let oc=0;for(const [cx,cz,r]of colliders){const sigma=r*.78+.19,dx=x-cx-.16-r*.27,dz=z-cz+.13+r*.18,dd=(dx*dx+dz*dz)/(sigma*sigma);if(dd<8)oc=Math.max(oc,.46*Math.exp(-dd*.64));}
  let warm=0;for(const [xx,zz,s,a]of pools){const d=((x-xx)**2+(z-zz)**2)/(s*s);warm=Math.max(warm,a*Math.exp(-d*1.5));}const k=(j*N+i)*4;
  for(let m=0;m<3;m++){const f=theme.shade[m]*light*(1-oc)+theme.warm[m]*warm;im.data[k+m]=Math.round(Math.max(0,Math.min(.78,f))*255);}im.data[k+3]=255;
 }
 q.putImageData(im,0,0);const texture=new T.CanvasTexture(c);texture.colorSpace=T.LinearSRGBColorSpace;texture.channel=1;return {texture,radius:R};
}
