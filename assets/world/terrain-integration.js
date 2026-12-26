// Shared multilevel single-surface contract. Each island authors only its
// local indexed top mesh, walk paths and rigid props. No invisible floor,
// per-frame raycast, stacked path, or broad collision box.
import {makeHomeTurfSupport} from './home-turf-support.js';
export function attachTerrainSupport(group,base,config={}){
 const top=base.children.find(o=>o.isMesh&&o.userData.ground);
 if(!top)return null;
 const opt=config.heightAware?{maxSlope:.65,...(config.id==='ai'?{worldEdgeTolerance:2e-6}:{}),...(config.firmNativeTerrain?{firmNativeTop:true,authoritativeTopCount:top.geometry.userData.authoritativeTopCount}:{}),...(config.nonWalkableTerrain?{nonWalkable:config.nonWalkableTerrain}:{}),...(Number.isFinite(config.minWalkY)?{minWalkY:config.minWalkY}:{})}:{};
 const support=makeHomeTurfSupport(top.geometry,opt);
 group.userData.turfSupport=support;group.userData.terracedTerrain=!!config.heightAware;
 if(config.heightAware){group.userData.terrainTop=top;top.userData.terrainCameraSolid=true;group.userData.terrainCameraNames=config.cameraSolidNames??[];}
 return support;
}
// Roots here are island-local children of dress/base (not nested model
// pieces). Their built-in Y offset is preserved, and the actual mesh height
// is applied once. Origin floor on old islands was .02.
export function anchorTerrainRoot(root,group,oldGround=.02){
 if(!root||!group?.userData?.terracedTerrain||root.userData.terrainAnchorApplied)return false;
 const y=group.userData.turfSupport?.surface(root.position.x,root.position.z);if(y==null)return false;
 root.position.y+=y-oldGround;root.userData.terrainAnchorApplied=true;return true;
}
export function terrainCameraSolid(o,g){
 if(!o?.isMesh||!g?.userData?.terracedTerrain)return false;
 if(o.userData.terrainCameraSolid||g.userData.terrainTop===o||g.userData.terrainCameraNames?.includes(o.name))return true;
 return g.userData.def.id==='ai'&&/^(SignalAscentTerrain|AiSliceExterior|AiSliceLearningArchiveArt|AiSliceKnowledgeBeaconArt|RobotYardStaticDeck)$/.test(o.name);
}
// A raw steep surface is physically solid for flight even though the walk
// support rejects it. Skip distant island bounds cheaply; never choose the
// first terraced island by order (the original AI-only implementation).
export function terracedAirFloor(isles,x,z){
 let floor=null;for(const g of isles){if(!g.userData.terracedTerrain)continue;const t=g.userData.turfSupport;if(!t)continue;
 const dx=x-g.position.x,dz=z-g.position.z,r=t.maxExtent+.001;if(dx*dx+dz*dz>r*r)continue;
 const h=t.surface(dx,dz);if(h!=null)floor=floor==null?g.position.y+h:Math.max(floor,g.position.y+h);}
 return floor;
}
