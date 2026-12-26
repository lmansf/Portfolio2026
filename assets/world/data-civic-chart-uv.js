import {dataCatchmentArt} from './data-art-mode.js';
import {DATA_CIVIC_CHARTS} from './data-civic-precinct-chart.js';
const N=1024,G=8;
export function civicChartForTriangle(a,b,c){
 const inside=(ch,p)=>p.x>=ch.box[0]&&p.x<=ch.box[1]&&p.z>=ch.box[2]&&p.z<=ch.box[3];
 // Select a chart only for a physically complete triangle; no topology splits,
 // and the painted chart fades exactly to the macro chart at its border.
 for(const id of ['headwater','city']){const ch=DATA_CIVIC_CHARTS[id];if([a,b,c].every(p=>inside(ch,p)))return id;}
 return 'macro';
}
export function civicChartUv(id,x,z){
 const ch=DATA_CIVIC_CHARTS[id],b=ch.box,r=dataCatchmentArt&&id==='headwater'?[0,512,768,512]:ch.rect,du=(x-b[0])/(b[1]-b[0]),dv=(z-b[2])/(b[3]-b[2]);
 const u=ch.rotate?dv:du,v=ch.rotate?1-du:1-dv;
 return [(r[0]+G+.5+u*(r[2]-G*2-1))/N,1-(r[1]+G+.5+v*(r[3]-G*2-1))/N];
}

// Unified material atlas tiles for H rock and water. Rock coordinates use
// a per-face projection chosen once from the physical triangle normal.
export function catchmentRockUv(x,y,z,n,a,b,c){const horizontal=Math.abs(n.x)>Math.abs(n.z)?z:x,mid=Math.abs(n.x)>Math.abs(n.z)?(a.z+b.z+c.z)/3:(a.x+b.x+c.x)/3,my=(a.y+b.y+c.y)/3;const u=Math.max(.015,Math.min(.985,horizontal/3.7-Math.floor(mid/3.7))),v=Math.max(.015,Math.min(.985,1-(y/3.7-Math.floor(my/3.7))));return [(776+.5+u*239)/N,1-(520+.5+v*239)/N];}
export function catchmentWaterUv(x,z){return [(776+.5+Math.max(.015,Math.min(.985,(x-3.35)/2.9))*239)/N,1-(776+.5+Math.max(.015,Math.min(.985,(z+5.3)/2.95))*239)/N];}

// One actual geological datum, independent of triangle normal, orientation
// or index. Every shared native vertex therefore has exactly the same UV.
export function estuaryRockUv(x,y,z){const u=Math.max(.015,Math.min(.985,.5+(.79*x+.38*z)/22)),v=Math.max(.015,Math.min(.985,(1.70-y)/7.5));return[(776+.5+u*239)/N,1-(520+.5+v*239)/N];}
