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


const segs=l.villageRoutes.flatMap(r=>r.p.slice(1).map((b,j)=>[r.p[j],b]));const near=(x,z)=>Math.min(...segs.map(([a,b])=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);}));for(let z=-18.5;z<=-10.5;z+=.5){let a=[];for(let x=.5;x<=8;x+=.5){let y=support.height(x,z),d=near(x,z);if(Number.isFinite(y)&&d>.90&&d<1.75)a.push(x.toFixed(1)+':'+y.toFixed(2)+'/'+d.toFixed(2));}if(a.length)console.log(z,a.join(' '));}
