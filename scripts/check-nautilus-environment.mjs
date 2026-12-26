globalThis.location={search:'?spatial=B&morph=nautilus&nautilusArt=on&quay=on&terrace=on&panorama=on&ridgewatch=on&fieldwork=on&windward=on&emberstone=on&coastline=on'};
const T=await import('../assets/world/vendor/three.module.min.js');
const {SIGNAL_MORPHOLOGY_DATA:D}=await import('../assets/world/signal-morphology-data.js');
const {spatialLayout:l}=await import('../assets/world/spatial-village-layout.js');
const {makeHomeTurfSupport}=await import('../assets/world/home-turf-support.js');
const {makeTrailPlanner}=await import('../assets/world/archipelago-route.js');
const {addNautilusEnvironment}=await import('../assets/world/nautilus-environment.js');
const {AI_SOLID_COLS}=await import('../assets/world/ai-solid-footprints.js');
const d=D['nautilus-ridgewatch'],dec=(s,C)=>new C(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),geo=new T.BufferGeometry();
geo.setAttribute('position',new T.BufferAttribute(dec(d.positions,Float32Array),3));geo.setIndex(new T.BufferAttribute(dec(d.faces,Uint16Array),1));const support=makeHomeTurfSupport(geo,{maxSlope:.65,worldEdgeTolerance:2e-6});
const parent=new T.Group(),g=addNautilusEnvironment(parent,support.surface),meta=g.userData.nautilusEnvironment,mesh=g.children[0],p=mesh.geometry.attributes.position,n=mesh.geometry.attributes.normal,c=mesh.geometry.attributes.color;
const cols=[...meta.colliders],add=(k,p,yaw,s)=>{let c=Math.cos(yaw),n=Math.sin(yaw);for(const [x,z,r]of AI_SOLID_COLS[k])cols.push([p[0]+s*(c*x+n*z),p[1]+s*(-n*x+c*z),r*s]);};
const names={'software-factory':'factory','learning-labs':'library','quack-query':'quack','lighthouse':'lighthouse'};
for(const st of l.villageStations)add(names[st.id],st.pos,st.id==='quack-query'?Math.PI/2:Math.atan2(st.ring[0]-st.pos[0],st.ring[1]-st.pos[1]),st.id==='quack-query'?1:st.scale);
add('robot',l.villageRobot,Math.PI/2,1);add('factoryRelay',[-1.45,-.95],-.56,.78*.80);add('learningRelay',[-.94,-1.54],Math.atan2(.94,1.54),.74*.80);add('lighthouseRelay',[1.50,1.50],Math.atan2(-1.5,-1.5),.88*.80);add('quackRelay',[-1.10,1.42],Math.atan2(1.10,-1.42),.84*.80);cols.push([0,0,.32],[-.45*.96,-1.58*1.45,.19*.96],[.45*.96,-1.58*1.45,.19*.96],[...l.lamp,.12]);
const paths=l.villageRoutes.map(r=>r.p.map(p=>p.slice(0,2))),planner=makeTrailPlanner({radius:l.villageRadius,shape:()=>2,paths,colliders:cols,terrain:support,maxStep:.12});let samples=0,blocked=[];
for(const [j,r]of paths.entries())for(let i=1;i<r.length;i++){let a=r[i-1],b=r[i],N=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.06);for(let k=0;k<=N;k++){const x=a[0]+(b[0]-a[0])*k/N,z=a[1]+(b[1]-a[1])*k/N;samples++;if(!planner.clear(x,z))blocked.push([j,i,x,z]);}}
const goals=[...l.villageStations.map(s=>s.ring),...Object.values(l.villageDocks),...Object.values(l.villageScenicDocks),l.villageRobotApproach,l.villageQuackApproach,l.villageRoutes.find(r=>r.id==='interior-overlook').p.at(-1),l.villageRoutes.find(r=>r.id==='beacon-vista').p.at(-1),l.villageRoutes.find(r=>r.id==='panorama-terrace').p.at(-1),l.villageRoutes.find(r=>r.id==='watchers-ridge').p.at(-1)];let deg=0,bad=0;for(let i=0;i<p.count;i+=3){let A=new T.Vector3().fromBufferAttribute(p,i),B=new T.Vector3().fromBufferAttribute(p,i+1),C=new T.Vector3().fromBufferAttribute(p,i+2);if(B.sub(A).cross(C.sub(A)).length()<1e-9)deg++;if(!Number.isFinite(A.length())||!Number.isFinite(n.getX(i)))bad++;}
console.log(JSON.stringify({meta,samples,blocked,goals:goals.map(at=>({at,route:!!planner.route(l.villagePerch.slice(0,2),at.slice(0,2))})),deg,bad,draws:1},null,2));
const fs=await import('node:fs');fs.writeFileSync('/tmp/wren-nautilus-environment-geometry.json',JSON.stringify({positions:Array.from(p.array),normals:Array.from(n.array),colors:Array.from(c.array)}));
