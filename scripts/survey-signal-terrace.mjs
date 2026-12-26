globalThis.location={search:'?spatial=B&morph=nautilus&nautilusArt=on&quay=on'};
const T=await import('../assets/world/vendor/three.module.min.js');
const {SIGNAL_MORPHOLOGY_DATA:D}=await import('../assets/world/signal-morphology-data.js');
const {MORPHOLOGY_LAYOUTS:L}=await import('../assets/world/signal-morphology-layout.js');
const {makeHomeTurfSupport}=await import('../assets/world/home-turf-support.js');
const {makeTrailPlanner}=await import('../assets/world/archipelago-route.js');
const {addNautilusEnvironment}=await import('../assets/world/nautilus-environment.js');
const {AI_SOLID_COLS}=await import('../assets/world/ai-solid-footprints.js');
const d=D.nautilus,l=L.nautilus,dec=(s,C)=>new C(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),geo=new T.BufferGeometry();
geo.setAttribute('position',new T.BufferAttribute(dec(d.positions,Float32Array),3));geo.setIndex(new T.BufferAttribute(dec(d.faces,Uint16Array),1));const support=makeHomeTurfSupport(geo,{maxSlope:.65,worldEdgeTolerance:2e-6});


for(const P of [[[4.4,-5.5],[3.4,-5.3],[2.95,-5.05]],[[4.4,-5.5],[3.7,-5.5],[3.35,-4.85]],[[4.4,-5.5],[4.8,-5.15],[4.65,-4.45]],[[4.4,-5.5],[4.45,-4.95],[4.0,-4.5]]]){let max=0,holes=0,last;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.08);for(let k=0;k<=n;k++){const t=k/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,y=support.surface(x,z);if(!Number.isFinite(y)){holes++;continue}if(last){const d=Math.hypot(x-last[0],z-last[1]);if(d>.001)max=Math.max(max,Math.abs(y-last[2])/d);}last=[x,z,y];}}console.log(JSON.stringify({P,holes,max,end:last}));}
