// One shared, native-UV art atlas. Original world-space terrain painting,
// original material charts, and baked static contact; no additional lights,
// normal maps, runtime derivatives, or multiple texture samples.
import {THREE as T} from './kit.js';
export const ridgeFinish=()=>typeof location!=='undefined'&&new URLSearchParams(location.search).get('ridgeFinish')==='on'&&new URLSearchParams(location.search).get('spatial')==='B';
export const RIDGE_ATLAS={size:1536,top:1128,pad:12,minX:-8.65,maxX:8.25,minZ:-14.85,maxZ:8.20};
let mat;export function ridgeMaterial(){if(!mat){const tex=new T.TextureLoader().load('/assets/world/ridge-keeper-atlas.webp');tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;mat=new T.MeshBasicMaterial({map:tex,vertexColors:true,color:'#ffffff'});}return mat;}
const cl=x=>T.MathUtils.clamp(x,0,1),s=1536;
export function ridgeTerrainUV(x,y,z,role,wallU=0,wallV=0,wrap=null){
 if(role===4){const u=wrap===null?(Math.atan2(z,x)+Math.PI)/(2*Math.PI):wrap;return [(780+744*cl(u))/s,1-(1164+336*cl((2.5-y)/7.5))/s];}
 if(role===5)return [(12+744*cl(wallU))/s,1-(1164+336*(1-cl(wallV)))/s];
 const A=RIDGE_ATLAS;return [(A.pad+A.top*cl((x-A.minX)/(A.maxX-A.minX)))/s,1-(A.pad+A.top*cl((z-A.minZ)/(A.maxZ-A.minZ)))/s];
}
const slots={stone:0,foot:0,shade:0,warm:1,roof:2,ridge:3,brass:3,wood:4,light:5,leaf:6,rock:7,bark:4};
export function ridgeSurfaceUV(kind,u,v){const k=slots[kind]??(kind.startsWith('leaf')?6:0);return [(1152+k%2*192+12+168*cl(u))/s,1-(Math.floor(k/2)*192+12+168*(1-cl(v)))/s];}
