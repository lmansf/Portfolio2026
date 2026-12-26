// Native physical top/support exact audit, including boundary shoulder samples.
import * as T from '../assets/world/vendor/three.module.min.js';
import {SIGNAL_MORPHOLOGY_DATA as D} from '../assets/world/signal-morphology-data.js';
import {COASTLINE_ART_DATA as A} from '../assets/world/signal-coastline-art-data.js';
import {makeHomeTurfSupport} from '../assets/world/home-turf-support.js';
const d=D['nautilus-ridgewatch'],dec=(s,C)=>new C(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),P=dec(d.positions,Float32Array),Q=P.slice(),I=dec(d.faces,Uint16Array);Q.set(dec(A.positions,Float32Array),A.vertexStart*3);
function support(P){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setIndex(new T.BufferAttribute(I,1));return makeHomeTurfSupport(g,{maxSlope:.65,worldEdgeTolerance:2e-6});}
const old=support(P),now=support(Q);let n=0,changed=0,max=0,fail=[];
function check(x,z){let a=old.height(x,z),b=now.height(x,z);n++;if(a===null&&b===null)return;if(a===null||b===null||Math.abs(a-b)>1e-6){changed++;if(a!==null&&b!==null)max=Math.max(max,Math.abs(a-b));if(fail.length<50000)fail.push([x,z,a,b]);}}
for(let z=-18.8;z<=7.55;z+=.035)for(let x=-7.50;x<=8.12;x+=.035)check(x,z);
for(let i=A.sideStart*3;i<I.length;i+=18){const a=I[i],b=I[i+1];for(let k=0;k<=12;k++){let t=k/12,x=P[a*3]*(1-t)+P[b*3]*t,z=P[a*3+2]*(1-t)+P[b*3+2]*t;for(const dx of [-.045,0,.045])for(const dz of [-.045,0,.045])check(x+dx,z+dz);}}
const report={samples:n,changed,max,fail,oldExtent:old.maxExtent,newExtent:now.maxExtent};console.log(JSON.stringify(report));if(changed)process.exit(1);
