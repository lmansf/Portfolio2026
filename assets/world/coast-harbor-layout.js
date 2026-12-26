// Original composed landing and village. Named project rings, both direct
// and scenic flight anchors, and the existing long climb stay untouched.
import {villageOutline,villageCourts,villageLandShelves,villageRoutes,villageStations,villageDocks,villageScenicDocks,villageRobot} from './signal-village-geometry.js';
const clone=x=>JSON.parse(JSON.stringify(x));
export const harborPerch=[1.00,5.76,.12];
export const harborRoutes=clone(villageRoutes);
harborRoutes.find(r=>r.id==='arrival').p=[harborPerch,[.95,4.85,.09],[.8,3.7,0],[-.1,2.4,0],[-.1,1.15,0]];
harborRoutes.find(r=>r.id==='workshop-direct').p[0]=harborPerch;
export const harborPaths=()=>harborRoutes.map(r=>r.p.map(p=>p.slice(0,2)));
export const harborCourts=clone(villageCourts);
const orchard=harborCourts.find(c=>c.id==='orchard');orchard.poly=[[6.65,-6.55],[8.05,-6.35],[9.80,-6.55],[10.35,-7.80],[9.80,-8.74],[8.07,-8.95],[6.60,-8.15]];orchard.garden=[[6.95,-6.82],[8.04,-6.69],[9.40,-7.0],[9.65,-7.7],[8.76,-8.45],[7.15,-8.03]];
const recv=harborCourts.find(c=>c.id==='receiving');recv.poly=[[-.88,-2.20],[1.32,-2.18],[1.95,-2.80],[1.95,-5.55],[1.28,-6.18],[-1.00,-6.12],[-1.22,-5.48],[-1.22,-3.05]];
const garden=harborCourts.find(c=>c.id==='arrival-garden');garden.h=.48;garden.poly=[[4.62,.25],[7.30,-.64],[10.8,-.24],[12.55,1.45],[11.85,3.37],[9.24,4.45],[6.40,3.82],[4.25,2.50]];garden.garden=[[4.98,.67],[7.43,-.14],[10.47,.25],[11.88,1.52],[11.10,3.00],[9.25,3.86],[6.65,3.18],[4.84,2.24]];
harborCourts.push({id:'harbor-landing',name:'Stone Landing Quay',h:.12,color:'#b7a383',wall:'#8c8877',poly:[[-.77,5.05],[.15,4.58],[2.18,4.62],[3.15,5.32],[3.18,6.75],[2.22,7.91],[.25,8.00],[-.90,6.88]]});
harborCourts.push({id:'windbreak',name:'Harbor windbreak garden',h:.58,color:'#a9a18a',wall:'#8d8d75',poly:[[-3.75,5.42],[-2.63,4.96],[-1.45,5.04],[-.75,5.91],[-.90,7.35],[-2.35,7.65],[-3.82,7.09]],garden:[[-3.36,5.60],[-2.60,5.28],[-1.66,5.40],[-1.08,6.02],[-1.19,7.12],[-2.35,7.28],[-3.35,6.88]]});
harborCourts.push({id:'quay-edge-bed',name:'Low harbor planted edge',h:.34,color:'#a5a18a',wall:'#828775',poly:[[2.65,6.25],[3.45,6.12],[3.82,6.67],[3.55,7.55],[2.82,7.67],[2.57,7.02]],garden:[[2.79,6.42],[3.43,6.31],[3.62,6.73],[3.37,7.32],[2.95,7.45],[2.76,7.01]]});
// Selective structural banks only. The rest of the terrain remains natural
// exposed geology, not a repeated enclosing fence around every precinct.
export const harborBanks=[
 {id:'orchard',chain:[6,0,1,2,3],width:.36,toe:.55},
 {id:'receiving',chain:[7,0,1,2],width:.32,toe:.02},
 {id:'windbreak',chain:[1,2,3,4],width:.30,toe:.02},
 {id:'arrival-garden',chain:[7,0,1],width:.33,toe:.05},
 {id:'beacon',chain:[0,7],width:.39,toe:1.80}
];
export const harborLayout={villageOutline,villageCourts:harborCourts,villageLandShelves,villageRoutes:harborRoutes,villageStations,villageDocks,villageScenicDocks,villageRobot,villagePerch:harborPerch,banks:harborBanks};
