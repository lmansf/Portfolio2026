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
 const ch=DATA_CIVIC_CHARTS[id],b=ch.box,r=ch.rect,du=(x-b[0])/(b[1]-b[0]),dv=(z-b[2])/(b[3]-b[2]);
 const u=ch.rotate?dv:du,v=ch.rotate?1-du:1-dv;
 return [(r[0]+G+.5+u*(r[2]-G*2-1))/N,1-(r[1]+G+.5+v*(r[3]-G*2-1))/N];
}
