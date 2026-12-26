// Terraces of Thought: the same four precincts around a walkable central
// courtyard. Space belongs to paths and planted quiet pockets, not scaled-up
// clutter. All coordinates are island-local; the course retains its neighbors.
import {villageRadius,villageShape,villagePerch,villageStations,villageRobot,villageQuackApproach,villageDocks,villageScenicDocks,villagePaths} from './signal-village-geometry.js';
const xz=p=>p.slice(0,2),station=id=>villageStations.find(s=>s.id===id);
export const radius=villageRadius,shape=villageShape;
export const QUACK_CENTER=xz(station('quack-query').pos),QUACK_APPROACH=xz(villageQuackApproach),QUACK_INFO=xz(station('quack-query').ring),YARD_CENTER=xz(villageRobot);
export const arrivalLamp=[1.76,6.45];
export const dockLamps=[[-7.2,3.9],[6.57,5.26],[-7.4,-10.2],[12.5,-5.45]];
export const perch=xz(villagePerch);
const meta={
 'software-factory':['SOFTWARE FACTORY','01 · ORCHESTRATION'],
 'learning-labs':['LEARNING LABS','02 · SKILLS ARCHIVE'],
 'quack-query':['QUACK QUERY','03 · THE QUERY MILL'],
 'lighthouse':['LIGHTHOUSE','04 · LOCAL KNOWLEDGE']
};
export const stations=['software-factory','learning-labs','quack-query','lighthouse'].map(id=>{const s=station(id);return {...s,pos:xz(s.pos),ring:xz(s.ring),title:meta[id][0],sub:meta[id][1]};});
export const spots=Object.fromEntries(stations.map(s=>[s.id,s.ring]));
export const docks=Object.fromEntries(Object.entries(villageDocks).map(([k,v])=>[k,xz(v)]));
export const scenicDocks=Object.fromEntries(Object.entries(villageScenicDocks).map(([k,v])=>[k,xz(v)]));
const WN=[-3.25,-3.20],WS=[-3.25,3.20],EN=[3.32,-3.20],ES=[3.02,3.58];
export const gardenTrees=[[-.78,6.30],[2.42,6.32],[-2.15,5.40],[.54,-6.08],[-1.62,-5.54],[6.55,3.36],[-6.78,-.02],[7.05,-.55]];
// The four small relay receivers form one central installation. Off-axis
// miniature placements leave the larger individual exhibits' approach and
// visitor camera cones free; courier endpoints remain connected to them.
const ridgeRoomLayout=typeof location!=='undefined'&&new URLSearchParams(location.search).get('spatial')==='B';
export const RELAY_MINIS = {
 factory:{at:[-1.45,-.95],yaw:-.56,scale:.78*.80},
 learning:ridgeRoomLayout?{at:[.60,1.38],yaw:Math.atan2(-.60,-1.38),scale:.74*.80}:{at:[.90,-1.40],yaw:Math.atan2(-.90,1.40),scale:.84*.80},
 lighthouse:{at:[1.50,1.50],yaw:Math.atan2(-1.50,-1.50),scale:.88*.80},
 quack:{at:[-1.10,1.42],yaw:Math.atan2(1.10,-1.42),scale:.84*.80}
};
export const relayStops=S=>Object.values(RELAY_MINIS).map(({at})=>{const n=Math.hypot(...at);return at.map(v=>v*(n-.32)/n/S);});
export const gardenBeds=[[1.45,5.13,.48],[-4.55,-.30,.40],[4.76,-.88,.50]];
export const benches=[[1.02,6.12,.05],[.18,-4.80,0],[6.70,.75,Math.PI/2]];
export const paths=villagePaths;
export function clearings(angles){
 const out=[[0,0,2.45],...stations.map(s=>[...s.pos,1.65]),[...perch,1.0],[...QUACK_CENTER,1.50]];
 for(const path of paths(angles))for(let i=1;i<path.length;i++){
   const [u,v]=[path[i-1],path[i]],n=Math.ceil(Math.hypot(v[0]-u[0],v[1]-u[1])/.22);
   for(let j=0;j<=n;j++)out.push([u[0]+(v[0]-u[0])*j/n,u[1]+(v[1]-u[1])*j/n,.80]);
 }
 return out;
}
