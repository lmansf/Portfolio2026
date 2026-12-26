globalThis.location={search:'?spatial=B&morph=nautilus&nautilusArt=on&quay=on&terrace=on&panorama=on'};
const T=await import('../assets/world/vendor/three.module.min.js');
const {SIGNAL_MORPHOLOGY_DATA:D}=await import('../assets/world/signal-morphology-data.js');
const {spatialLayout:l}=await import('../assets/world/spatial-village-layout.js');
const {makeHomeTurfSupport}=await import('../assets/world/home-turf-support.js');
const {makeTrailPlanner}=await import('../assets/world/archipelago-route.js');
const {addNautilusEnvironment}=await import('../assets/world/nautilus-environment.js');
const {AI_SOLID_COLS}=await import('../assets/world/ai-solid-footprints.js');
const d=D['nautilus-panorama'],dec=(s,C)=>new C(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),geo=new T.BufferGeometry();
geo.setAttribute('position',new T.BufferAttribute(dec(d.positions,Float32Array),3));geo.setIndex(new T.BufferAttribute(dec(d.faces,Uint16Array),1));const support=makeHomeTurfSupport(geo,{maxSlope:.65,worldEdgeTolerance:2e-6});


const S=[[5.8,-8.8],[5.95,-9.15],[5.85,-9.55],[5.5,-9.88],[5.10,-10.05],[4.70,-10.05],[4.35,-9.95],[3.75,-8.35],[3.55,-8.62],[3.45,-8.95],[3.85,-9.35],[4.05,-9.65],[-1.48,-6.57],[-1.12,-6.47],[-1.58,-6.86],[-1.32,-6.80],[-1.05,-6.70],[-.82,-6.65],[-1.7,-6.95],[-.97,-6.83],[6.14,-9.27],[6.05,-9.70],[5.78,-10.04],[5.38,-10.20],[4.9,-10.25],[4.5,-10.15],[3.25,-8.55],[3.13,-8.92],[3.18,-9.28]];const paths=l.villageRoutes.flatMap(r=>r.p.slice(1).map((b,i)=>[r.p[i],b]));const dis=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);};for(const [x,z]of S)console.log(x,z,support.height(x,z),Math.min(...paths.map(([a,b])=>dis(x,z,a,b))));
