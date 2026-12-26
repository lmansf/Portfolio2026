// Offline full authored Data build smoke, with a minimal Canvas API stub.
// It catches initialization/geometry errors, NOT browser performance or art.
globalThis.location={search:'?nomodels&dataEstuary='+(['F','G'].includes(process.argv[3])?process.argv[3]:'E')+'&dataArt='+(process.argv[2]==='off'?'off':['precinct','waterworks','reservoir','catchment','estuary','bluffs','municipal'].includes(process.argv[2])?process.argv[2]:'on'),href:'http://localhost/world'};if(process.env.DATA_EXPANSION==='oxbow')globalThis.location.search+='&dataExpansion=oxbow';globalThis.matchMedia=()=>({matches:false});
const noop=()=>{};const grad={addColorStop:(p,c)=>{if(typeof c!=='string'||!/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(c)&&!/^rgba?\(/.test(c)&&!['white','black'].includes(c))throw Error('bad gradient color '+c);}};
const ctx=new Proxy({createRadialGradient:()=>grad,createLinearGradient:()=>grad,measureText:s=>({width:s.length*10}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>k in o?o[k]:noop});
globalThis.document={createElement:()=>({width:1024,height:1024,getContext:()=>ctx}),createElementNS:()=>({width:1024,height:1024,getContext:()=>ctx})};
const {DATA_SLICE}=await import('../assets/world/data-slice.js');
const T=await import('../assets/world/vendor/three.module.min.js');
const {makeHomeTurfSupport}=await import('../assets/world/home-turf-support.js');
let base=new T.Group();const mesh=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial());mesh.userData.ground=true;base.add(mesh);
console.time('terrain');DATA_SLICE.terrainMaterial(base);console.timeEnd('terrain');const support=makeHomeTurfSupport(mesh.geometry,{maxSlope:.65});
const dress=new T.Group();console.time('build');DATA_SLICE.build(dress,[],{phone:true,heightAt:support.surface});console.timeEnd('build');
let n=0,m=0;dress.traverse(o=>{if(o.isMesh){m++;n+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});console.log('built actual authored fallback geometry',m,n);if(!m||!Number.isFinite(n))throw Error('missing authored geometry');
