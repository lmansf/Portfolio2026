import assert from 'node:assert/strict';import * as T from '../assets/world/vendor/three.module.min.js';
import {makeWorkshopSwitchbackGeometry,WS_FORM,WS_PATHS,WS_SHAPE,WS_RADIUS,WS_SPOTS,WS_OUTLOOK,WS_BENCH,WS_DOCKS,WS_SCENIC,WS_CENTERS} from '../assets/world/workshop-switchback.js';
import {WORKSHOP_STUDY as K} from '../assets/world/workshop-terrain-study-K.js';
import {attachTerrainSupport} from '../assets/world/terrain-integration.js';
import {makeTrailPlanner} from '../assets/world/archipelago-route.js';import {nativeRidgeMesh} from '../assets/world/workshop-native-ridge.js';
import {SURVEY_WALL_X,SURVEY_WALL_NORTH,SURVEY_WALL_SOUTH,SURVEY_WALL_COLLIDERS,SURVEY_INSTRUMENT,SURVEY_M_BENCH_COLS,courtContains,surveyRoomTiles} from '../assets/world/workshop-survey-court.js';
assert(['M','N'].includes(WS_FORM));assert.deepEqual(WS_CENTERS,K.centers);assert.deepEqual(WS_DOCKS,K.docks);assert.deepEqual(WS_SCENIC,K.scenic);for(let i=0;i<K.paths.length;i++)if(i!==8)assert.deepEqual(WS_PATHS[i],K.paths[i]);
const m=makeWorkshopSwitchbackGeometry(),base=new T.Group(),isle=new T.Group(),mesh=new T.Mesh(m.geometry,new T.MeshBasicMaterial({side:T.DoubleSide}));mesh.userData.ground=true;base.add(mesh);const s=attachTerrainSupport(isle,base,{id:'workshop',heightAware:true});
let foundation=0;for(let x=.18;x<2.92;x+=.035)for(let z=-13.32;z<-10.19;z+=.035)if(courtContains(x,z,.015)){assert(s.height(x,z)!==null);assert(Math.abs(s.surface(x,z)-2.82)<1e-5);foundation++;}
const tiles=surveyRoomTiles();assert(tiles.length>=50);for(const tile of tiles){for(const pt of [...tile.corners,[tile.x,tile.z]])assert(s.height(...pt)!==null&&Math.abs(s.surface(...pt)-2.82)<.006);}
let wall=0;for(let x=SURVEY_WALL_X-.23;x<SURVEY_WALL_X+.231;x+=.03)for(let z=SURVEY_WALL_NORTH-.07;z<SURVEY_WALL_SOUTH+.071;z+=.035){assert(s.height(x,z)!==null);assert(Math.abs(s.surface(x,z)-2.82)<1e-5);wall++;}
const cols=[...SURVEY_WALL_COLLIDERS,[...SURVEY_INSTRUMENT,.26],...SURVEY_M_BENCH_COLS.map(([x,z,r])=>[WS_BENCH[0]+x,WS_BENCH[1]+z,r])];
const p=makeTrailPlanner({radius:WS_RADIUS,shape:WS_SHAPE,paths:WS_PATHS,colliders:cols,terrain:s,maxStep:.045}),starts=[WS_SPOTS['owl-os'],[-.60,-12.30],[-.80,-12.30],[-.68,-12.10],[-.68,-12.50]],routes=[];
for(const a of starts){assert(!p.segmentClear(a,WS_OUTLOOK),'diagonal shortcut through real ledge');const r=p.route(a,WS_OUTLOOK);assert(r&&r.length>1);const b=r.at(-2),c=r.at(-1),heading=Math.abs(Math.atan2(c[0]-b[0],c[1]-b[1])*180/Math.PI),length=Math.hypot(c[0]-b[0],c[1]-b[1]);assert(heading<10&&length>1.5);routes.push({start:a,route:r,heading,length});}
const rock=nativeRidgeMesh(m.native.rock);rock.updateMatrixWorld();mesh.updateMatrixWorld();const ray=new T.Raycaster(),visibility={tv:0,key:0,mast:0,cat:0};
for(let dx of [-.12,0,.12])for(let dz of [-.12,0,.12])for(const k of Object.keys(visibility)){const x=WS_OUTLOOK[0]+dx,z=WS_OUTLOOK[1]+dz,h=s.height(x,z),v=WS_CENTERS[k],a=new T.Vector3(x,h+.65,z),b=new T.Vector3(v[0],s.surface(...v)+.8,v[1]),d=b.clone().sub(a);ray.set(a,d.clone().normalize());ray.far=d.length()-.25;visibility[k]+=!ray.intersectObjects([rock,mesh]).length;}
assert(Object.values(visibility).every(n=>n===9),'native vista lost a full landmark');
console.log(JSON.stringify({foundation,wall,tiles:tiles.length,visibility,routes,mainRoutesAndDocksUnchanged:true},null,2));
