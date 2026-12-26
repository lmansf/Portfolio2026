import * as T from '../assets/world/vendor/three.module.min.js';
import {SIGNAL_MORPHOLOGY_DATA as D} from '../assets/world/signal-morphology-data.js';
import {MORPHOLOGY_LAYOUTS as L} from '../assets/world/signal-morphology-layout.js';
import {AI_SOLID_COLS} from '../assets/world/ai-solid-footprints.js';
import {makeHomeTurfSupport} from '../assets/world/home-turf-support.js';
import {makeTrailPlanner} from '../assets/world/archipelago-route.js';
let result={};
for(const [id,M] of Object.entries(D)){
 const l=L[id],dec=(s,C)=>new C(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(dec(M.positions,Float32Array),3));geo.setIndex(new T.BufferAttribute(dec(M.faces,Uint16Array),1));geo.computeVertexNormals();
 const support=makeHomeTurfSupport(geo,{maxSlope:.65,worldEdgeTolerance:2e-6});
 const cols=[],add=(k,p,yaw,s)=>{const c=Math.cos(yaw),n=Math.sin(yaw);for(const [x,z,r]of AI_SOLID_COLS[k])cols.push([p[0]+s*(c*x+n*z),p[1]+s*(-n*x+c*z),r*s]);};
 const names={'software-factory':'factory','learning-labs':'library','lighthouse':'lighthouse','quack-query':'quack'};
 for(const st of l.villageStations)add(names[st.id],st.pos,st.id==='quack-query'?Math.PI/2:Math.atan2(st.ring[0]-st.pos[0],st.ring[1]-st.pos[1]),st.id==='quack-query'?1:st.scale);
 add('robot',l.villageRobot,Math.PI/2,1);
 add('factoryRelay',[-1.45,-.95],-.56,.78*.80);add('learningRelay',[-.94,-1.54],Math.atan2(.94,1.54),.74*.80);add('lighthouseRelay',[1.50,1.50],Math.atan2(-1.5,-1.5),.88*.80);add('quackRelay',[-1.10,1.42],Math.atan2(1.10,-1.42),.84*.80);
 cols.push([0,0,.32],[-.45*.96,-1.58*1.45,.19*.96],[.45*.96,-1.58*1.45,.19*.96],...l.treePos.map(p=>[...p,.27]),[...l.lamp,.12]);
 const paths=l.villageRoutes.map(r=>r.p.map(v=>v.slice(0,2)));
 const planner=makeTrailPlanner({radius:l.villageRadius,shape:()=>2,paths,colliders:cols,terrain:support,maxStep:.12});
 const targets=[...l.villageStations.map(s=>({id:s.id,at:s.ring})),...Object.entries(l.villageDocks).map(([k,v])=>({id:'direct-'+k,at:v})),...Object.entries(l.villageScenicDocks).map(([k,v])=>({id:'scenic-'+k,at:v})),{id:'robot',at:l.villageRobotApproach},{id:'quack',at:l.villageQuackApproach},{id:'relay',at:[1.8,.5,.15]}];
 if(id==='nautilus'&&l.villageRoutes.some(r=>r.id==='interior-overlook'))targets.push({id:'interior-overlook',at:l.villageRoutes.find(r=>r.id==='interior-overlook').p.at(-1)});
 const goals=targets.map(t=>({id:t.id,at:t.at,support:support.height(...t.at),clear:planner.clear(...t.at),route:!!planner.route(l.villagePerch.slice(0,2),t.at.slice(0,2))}));
 let samples=0,holes=0,blocked=0,steep=0,maxGrade=0,first=[],padErrors=[];
 for(const r of l.villageRoutes){for(let j=1;j<r.p.length;j++){let a=r.p[j-1],b=r.p[j],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(len<.0001)continue;const N=Math.max(1,Math.ceil(len/.065));for(const side of [0,-.7,.7]){let prev=null;for(let n=0;n<=N;n++){const t=n/N,x=a[0]+dx*t-side*dz/len,z=a[1]+dz*t+side*dx/len,h=support.height(x,z);samples++;if(h===null){holes++;if(first.length<25)first.push({r:r.id,j,side,x,z,kind:'hole'});}else if(prev!==null){const grade=Math.abs(h-prev)/(len/N);maxGrade=Math.max(grade,maxGrade);if(grade>.25){steep++;if(first.length<25)first.push({r:r.id,j,side,x,z,grade,kind:'grade'});}}prev=h;if(side===0&&!planner.clear(x,z)){blocked++;if(first.length<25)first.push({r:r.id,j,side,x,z,kind:'collision'});}}}}}
 for(const st of l.villageStations){let center=support.surface(...st.pos);for(let j=0;j<16;j++){const a=2*Math.PI*j/16,x=st.pos[0]+Math.cos(a)*1.04*st.scale,z=st.pos[1]+Math.sin(a)*1.04*st.scale,h=support.surface(x,z);if(h===null||Math.abs(h-center)>.16)padErrors.push({id:st.id,x,z,h,center});}}
 const relaySupport=[];for(let i=0;i<72;i++){const a=2*Math.PI*i/72,x=2.132*Math.cos(a),z=2.132*Math.sin(a),h=support.surface(x,z);if(h===null||Math.abs(h-.17)>.06)relaySupport.push({x,z,h});}
 const rootPoints=[...l.treePos,l.lamp,[-.45*.96,-1.58*1.45],[.45*.96,-1.58*1.45],...(id==='nautilus'?[[1.60,-5.52],[1.55,-5.16],[1.60,-4.80]]:[])].map(at=>({at,support:support.surface(...at)}));
 const voidPoints=id==='nautilus'?[[.2,-4.4],[-.25,-4.2],[-.5,-4.8],[.25,-5.2],[.25,-4.8]].map(at=>({at,surface:support.surface(...at),walk:support.height(...at)})):[];
 result[id]={relaySupport,rootPoints,voidPoints,goals,samples,holes,blocked,steep,maxGrade,padErrors,first,allColliders:cols.length,vertices:geo.attributes.position.count,triangles:geo.index.count/3};
}
console.log(JSON.stringify(result,null,2));
