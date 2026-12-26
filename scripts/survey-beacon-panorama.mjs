globalThis.location={search:'?spatial=B&morph=nautilus&nautilusArt=on&quay=on&terrace=on&panorama=on&ridgewatch=on'};
const T=await import('../assets/world/vendor/three.module.min.js');
const {SIGNAL_MORPHOLOGY_DATA:D}=await import('../assets/world/signal-morphology-data.js');
const {spatialLayout:l}=await import('../assets/world/spatial-village-layout.js');
const {makeHomeTurfSupport}=await import('../assets/world/home-turf-support.js');
const {makeTrailPlanner}=await import('../assets/world/archipelago-route.js');
const {addNautilusEnvironment}=await import('../assets/world/nautilus-environment.js');
const {AI_SOLID_COLS}=await import('../assets/world/ai-solid-footprints.js');
const d=D['nautilus-ridgewatch'],dec=(s,C)=>new C(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),geo=new T.BufferGeometry();
geo.setAttribute('position',new T.BufferAttribute(dec(d.positions,Float32Array),3));geo.setIndex(new T.BufferAttribute(dec(d.faces,Uint16Array),1));const support=makeHomeTurfSupport(geo,{maxSlope:.65,worldEdgeTolerance:2e-6});

const trials=[[[3.8,-7.5],[4.7,-7.75],[5.1,-8.45],[5.1,-9.15],[4.35,-8.8]],[[3.8,-7.5],[4.85,-7.65],[5.45,-8.35],[5.25,-9.05],[4.42,-8.6]],[[3.8,-7.5],[4.5,-7.9],[4.75,-8.5],[4.7,-9.0],[4.05,-8.62]],[[3.8,-7.5],[4.85,-8.15],[5.35,-8.75],[5.3,-9.12],[4.55,-8.7]]];
function checkRoute(P){let N=0,holes=0,grades=0,maxgrade=0,maxshoulder=0,maxstep=0,extents=[],misses=[],steep=[];for(let j=1;j<P.length;j++){let a=P[j-1],b=P[j],dx=b[0]-a[0],dz=b[1]-a[1],D=Math.hypot(dx,dz),Nn=Math.ceil(D/.07),nx=-dz/D,nz=dx/D,prev=null;for(let k=0;k<=Nn;k++){let t=k/Nn,x=a[0]+dx*t,z=a[1]+dz*t,y=support.surface(x,z);N++;if(!Number.isFinite(y)){holes++;prev=null;continue;}if(prev){let g=Math.abs(y-prev)/Math.max(.001,D/Nn);maxgrade=Math.max(maxgrade,g);if(g>.235){grades++;steep.push([j,k,x,z,g]);}}prev=y;for(const s of [-.92,-.60,-.38,.38,.60,.92]){const h=support.height(x+nx*s,z+nz*s);if(!Number.isFinite(h)){holes++;misses.push([j,k,x+nx*s,z+nz*s,s]);continue;}maxshoulder=Math.max(maxshoulder,Math.abs(y-h)/Math.abs(s));maxstep=Math.max(maxstep,Math.abs(y-h));}extents.push([x,z,y]);}}return{P,N,holes,grades,maxgrade,maxshoulder,maxstep,end:extents.at(-1),misses,steep};}
for(const P of trials)console.log(JSON.stringify(checkRoute(P)));
console.log('existing route shoulder',JSON.stringify(l.villageRoutes.map(r=>({id:r.id,...checkRoute(r.p)}))));

// Sample actual rendered top triangle interiors by area, including all
// grass/court/road-looking faces, against exact player `height` eligibility.
const roles=dec(d.role,Uint8Array),P=geo.attributes.position,I=geo.index;let result={};for(let i=0;i<roles.length;i++){let role=roles[i];if(role>3)continue;const v=[0,1,2].map(j=>{const n=I.getX(i*3+j);return [P.getX(n),P.getY(n),P.getZ(n)];});const a=v[0],b=v[1],c=v[2],area=Math.abs((b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]))*.5;const q=result[role]??={n:0,area:0,rejected:0,failedArea:0,examples:[]};result[role]=q;const samples=[[1/3,1/3,1/3],[.65,.175,.175],[.175,.65,.175],[.175,.175,.65],[.45,.45,.10],[.45,.10,.45],[.10,.45,.45]];for(const s of samples){const x=v.reduce((n,p,i)=>n+p[0]*s[i],0),z=v.reduce((n,p,i)=>n+p[2]*s[i],0),y=v.reduce((n,p,i)=>n+p[1]*s[i],0),h=support.height(x,z);q.n++;q.area+=area/samples.length;if(!Number.isFinite(h)||Math.abs(y-h)>.035){q.rejected++;q.failedArea+=area/samples.length;if(q.examples.length<8)q.examples.push([x,z,y,h]);}}}
console.log('all top actual walk eligibility '+JSON.stringify(result));

const segs=l.villageRoutes.flatMap(r=>r.p.slice(1).map((b,j)=>[r.id,r.p[j],b]));const near=(x,z)=>{let v=[99,''];for(const [id,a,b]of segs){let dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1))),dd=Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);if(dd<v[0])v=[dd,id];}return v;};let rr={};for(let i=0;i<roles.length;i++){if(roles[i]!==8)continue;const q=[0,1,2].map(j=>I.getX(i*3+j)),x=q.reduce((a,j)=>a+P.getX(j),0)/3,z=q.reduce((a,j)=>a+P.getZ(j),0)/3,[dist,id]=near(x,z);if(dist<1.15){const a=rr[id]??=[];a.push([x,z,dist]);rr[id]=a;}}console.log('near exposed faces '+JSON.stringify(Object.fromEntries(Object.entries(rr).map(([k,v])=>[k,{n:v.length,min:Math.min(...v.map(p=>p[2])),extent:[Math.min(...v.map(p=>p[0])),Math.max(...v.map(p=>p[0])),Math.min(...v.map(p=>p[1])),Math.max(...v.map(p=>p[1]))]}]))));
