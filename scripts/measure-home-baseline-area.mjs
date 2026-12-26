import fs from 'node:fs';import assert from 'node:assert/strict';
globalThis.location={search:'?nomodels'};globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
const ctx=new Proxy({measureText:()=>({width:20}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),getImageData:()=>({data:new Uint8ClampedArray(4)})},{get:(o,k)=>k in o?o[k]:(()=>{})});
globalThis.document={createElement:()=>({style:{},getContext(){return ctx},setAttribute(){},addEventListener(){}})};
const {THREE:T}=await import('../assets/world/kit.js'),{islandBase,withTwilightSeed}=await import('../assets/world/twilight.js'),
 {ABOUT_SLICE}=await import('../assets/world/about-slice.js'),{makeHomeTurfSupport}=await import('../assets/world/home-turf-support.js'),
 {makeTrailPlanner}=await import('../assets/world/archipelago-route.js'),{createSafariTruck}=await import('../assets/world/safari-truck.js'),
 {EXPEDITION_SCENES,CHERRY_MARKER,SCREENS,fieldCoreState,collectHomeCore}=await import('../assets/world/home-safari-expedition.js'),
 {HOME_R,homeShape,HOME_DOCKS,HOME_SCENIC_DOCKS}=await import('../assets/world/home-headland.js');
const fixture=JSON.parse(fs.readFileSync(process.argv[2])).runs.after.geometry,road=fixture.road.map(q=>[q[0],q[2]]);
const angles=[Math.atan2(-22.1,4.3),Math.atan2(-10.1,-20.5)],paths=ABOUT_SLICE.paths(angles),clear=ABOUT_SLICE.clearings(angles);
const out={};
const base=withTwilightSeed(19091+4*827,()=>islandBase(HOME_R,4,'grass',{footprint:ABOUT_SLICE.shape,clear,lawn:true,meadow:false,nativeDetail:.40,nativeFarSpacing:.72,nativeNearSpacing:.40}));
const old=base.children.find(o=>o.isMesh&&o.userData.ground).geometry.clone();
ABOUT_SLICE.terrain(base);
const top=base.children.find(o=>o.isMesh&&o.userData.ground),baseline=makeHomeTurfSupport(top.geometry,{maxSlope:.65}),baselineTris=top.geometry.index.count/3;
const P=makeTrailPlanner({radius:HOME_R,shape:ABOUT_SLICE.shape,paths,colliders:fixture.colliders,terrain:baseline});for(const step of [.10,.05]){let valid=0,clear=0;for(let z=-14;z<25;z+=step)for(let x=-15;x<15;x+=step){if(baseline.height(x,z)!==null){valid++;if(P.clear(x,z))clear++;}}console.log(JSON.stringify({step,actualSupportArea:valid*step*step,clearArea:clear*step*step,target:[1.9*clear*step*step,2.1*clear*step*step]}));}