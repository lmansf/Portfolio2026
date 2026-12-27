export const wingOn=()=>typeof location!=='undefined'&&new URLSearchParams(location.search).get('livingWing')==='C';
export const wingCareerOn=()=>wingOn()&&new URLSearchParams(location.search).get('homeCareer')==='chapters';
const originalSpots={esports:[2.5,3],zootampa:[8,11.0],itpos:[17.05,12.1],resume:[-2.8,-3.35],contact:[2,-3.65]};
const originalStations={zootampa:[8,12.4],itpos:[18.4,11.9]};
// Two Chapters: actual route-side courts, distinct earlier esports studio,
// working zoo admissions and guide pavilion, field archive, return posthouse.
// Front +Z faces pedestrian paths; the rear framed interpretation faces road.
export const WING_CAREER_COURTS=[
 {id:'esports',p:[-1.28,4.05],yaw:-3.454,half:1.60,z0:-3.00,z1:1.70,y:.13,blend:1.0,route:'A',at:14},
 {id:'zootampa',p:[7.51,13.97],yaw:3.502,half:1.80,z0:-2.79,z1:1.78,y:.55,blend:1.85,route:'A',at:68},
 {id:'itpos',p:[18.4,11.9],yaw:Math.atan2(17.05-18.4,12.1-11.9),half:1.43,z0:-2.48,z1:1.50,y:1.27,blend:2.0,route:'common',at:3.4},
 {id:'resume',p:[26.54,22.53],yaw:-2.02,half:1.47,z0:-1.81,z1:1.72,y:.30,blend:1.25,route:'B',at:26},
 {id:'contact',p:[17.21,16.50],yaw:6.011,half:1.27,z0:-2.02,z1:1.72,y:1.18,blend:1.9,route:'B',at:90},
];
const chapterSpots=Object.fromEntries(WING_CAREER_COURTS.map(c=>[c.id,c.id==='itpos'?originalSpots.itpos:[c.p[0]+Math.sin(c.yaw)*1.50,c.p[1]+Math.cos(c.yaw)*1.50]]));
const chapterStations=Object.fromEntries(WING_CAREER_COURTS.map(c=>[c.id,c.p]));
export const WING_SPOTS=wingCareerOn()?chapterSpots:originalSpots;
export const WING_STATIONS=wingCareerOn()?chapterStations:originalStations;
export const WING_CHERRY=[11.4,14.0],WING_CHERRY_MARKER=[12.25,14.2];
const P=[4.4,-.55],C=[2.85,-.55],N=[4.7,5.9],G=[6.2,9.7],S=[8,11.0],SOUTH=[1.15,-2.15];
const originalPaths=[[P,C,[2.5,1.0],[2.5,3]],[P,[4.8,1.0],[4.7,4.2],N,G,S],[S,[9.5,11.4],[11.7,12.6],[13.0,13.0],[15.8,13.0],[17.05,12.1]],[C,[2.55,-1.5],SOUTH,[-.7,-2.2],[-2.8,-3.35]],[[1.15,-2.15],[2,-3.65]],[[1.6718513545,-8.592538357],[.6,-7.65],[.3,-6.1],[.4,-4.4],[.9,-3.3],SOUTH],[[-9.024902,-4.4464],[-7.8,-3.1],[-6.2,-1.4],[-4.7,-.45],C],[[12.05142,2.34485],[10.6,4.8],[8.4,6.5],G],[[-5.92562,14.93212],[-4.9,11.0],[-2.5,8.4],[.5,6.6],N]];
const chapterPaths=[
 [P,[2.53,-.33],[.45,.52],[-.27,.52],[-.81,.81],[-1.35,1.71],chapterSpots.esports],
 [P,[4.8,1.0],[4.7,4.2],N,G,[7.11,9.81],[7.37,10.01],S],[S,[9.5,11.4],[9.99,11.79],[11.7,12.6],[13.0,13.0],[15.8,13.0],[17.05,12.1]],
 [C,[2.55,-1.5],SOUTH],
 ...originalPaths.slice(5,8),[[-5.92562,14.93212],[-5.39,12.65],[-4.51,10.67],[-2.97,8.91],[-.99,7.59],[.99,6.49],[1.35,7.29],[1.35,7.47],[1.53,7.65],[1.71,7.83],[2.25,6.57],[3.19,6.05],N],
 [S,[7.2,11.7],chapterSpots.zootampa],
 [[15.8,13.0],[15.22,14.20],[15.17,15.38],[15.10,15.55],[15.95,16.17],[15.95,17.49],chapterSpots.contact],
 [chapterSpots.contact,[18.37,18.15],[19.03,19.03],[20.13,21.01],[21.67,22.11],[22.77,21.15],[23.43,21.67],[24.31,22.11],chapterSpots.resume],
];
export const WING_PATHS=wingCareerOn()?chapterPaths:originalPaths;
