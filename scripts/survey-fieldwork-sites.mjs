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


const segs=l.villageRoutes.flatMap(r=>r.p.slice(1).map((b,j)=>[r.p[j],b]));const near=(x,z)=>Math.min(...segs.map(([a,b])=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);}));for(const [x,z]of [[5.95,-9.15],[5.85,-9.55],[5.9,-9.39],[5.99,-9.48],[4.7,-10.05],[4.35,-9.95],[4.57,-10.03],[4.55,-10.25],[6.05,-9.45],[6.0,-9.2],[4.0,-10.1],[3.9,-10.2],[7.35,-11.15],[5.02,-11.5],[5.0,-14.0],[3.98,-18.35],[1.50,-16.1],[1.46,-15.55],[.52,-13.5],[3.48,-13.55]])console.log(x,z,support.height(x,z),near(x,z));
