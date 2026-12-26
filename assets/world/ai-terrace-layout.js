// Terraces of Thought: the same four precincts around a walkable central
// courtyard. Space belongs to paths and planted quiet pockets, not scaled-up
// clutter. All coordinates are island-local; the course retains its neighbors.
export const radius = 9.4;
export const QUACK_CENTER=[-5.80,1.59], QUACK_APPROACH=[-4.12,1.59], QUACK_INFO=[-4.10,2.24], YARD_CENTER=[-5.60,-1.45];
export const arrivalLamp=[1.76,6.45];
export const dockLamps=[[-6.10,4.70],[6.57,4.26],[-4.64,-6.56],[7.14,-4.39]];
const wrap = a => Math.atan2(Math.sin(a),Math.cos(a));
export const shape = a => 1.10+.30*Math.exp(-((wrap(a-.10)/.76)**2))+.09*Math.cos(2*(a-.33))+.075*Math.cos(3*(a+.12))
  -.12*Math.exp(-((wrap(a-1.44)/.36)**2))+.075*Math.exp(-((wrap(a+.78)/.45)**2));
export const perch = [1.35,5.40];
export const stations = [
 {id:'software-factory', pos:[-5.3,-4.7], ring:[-3.80,-3.72], title:'SOFTWARE FACTORY', sub:'01 · ORCHESTRATION', scale:1.12},
 {id:'learning-labs', pos:[3.55,-5.50], ring:[2.72,-3.82], title:'LEARNING LABS', sub:'02 · SKILLS ARCHIVE', scale:1.15},
 {id:'quack-query', pos:QUACK_CENTER, ring:QUACK_INFO, title:'QUACK QUERY', sub:'03 · THE QUERY MILL', scale:1},
 {id:'lighthouse', pos:[8.65,-1.45], ring:[6.76,-1.45], title:'LIGHTHOUSE', sub:'04 · LOCAL KNOWLEDGE', scale:1.15},
];
export const spots = Object.fromEntries(stations.map(s=>[s.id,s.ring]));
// Reuse proven dock headings, scaled with the shoreline. Reservations keep
// vertical take-off circles and the path itself outside the four buildings.
const expand=p=>p.map(x=>x*radius/7.1);
export const docks={oak:expand([-5.104533396555177,2.7468341147382107]).map(x=>x*.95),workshop:expand([4.625586455254249,3.926574480070314]).map(x=>x*.95)};
export const scenicDocks={oak:expand([-3.0003702181900787,-5.575687988803231]),workshop:expand([4.65627785024971,-3.8191941917778536])};
const WN=[-3.25,-3.20],WS=[-3.25,3.20],EN=[3.32,-3.20],ES=[3.02,3.58];
export const gardenTrees=[[-.78,6.30],[2.42,6.32],[-2.15,5.40],[.54,-6.08],[-1.62,-5.54],[6.55,3.36],[-6.78,-.02],[7.05,-.55]];
// The four small relay receivers form one central installation. Off-axis
// miniature placements leave the larger individual exhibits' approach and
// visitor camera cones free; courier endpoints remain connected to them.
export const RELAY_MINIS = {
 factory:{at:[-1.45,-.95],yaw:-.56,scale:.78*.80},
 learning:{at:[.90,-1.40],yaw:Math.atan2(-.90,1.40),scale:.84*.80},
 lighthouse:{at:[1.50,1.50],yaw:Math.atan2(-1.50,-1.50),scale:.88*.80},
 quack:{at:[-1.10,1.42],yaw:Math.atan2(1.10,-1.42),scale:.84*.80}
};
export const relayStops=S=>Object.values(RELAY_MINIS).map(({at})=>{const n=Math.hypot(...at);return at.map(v=>v*(n-.32)/n/S);});
export const gardenBeds=[[1.45,5.13,.48],[-4.55,-.30,.40],[4.76,-.88,.50]];
export const benches=[[1.02,6.12,.05],[.18,-4.80,0],[6.70,.75,Math.PI/2]];
// Two broad, quiet walks frame (rather than slice through) the central
// signal sculpture. Primary nodes and exhibit thresholds share a single
// continuous ground material; no layered duplicate pavement strips.
const promenade=[WS,[-3.25,0],WN,[-.1,-3.40],EN,[3.32,0],[3.03,1.58],[2.97,2.45],ES,[.9,3.58],[-.1,3.58],WS];
export const paths = _angles => [
 promenade, [[-.1,3.58],perch],
 [WN,spots['software-factory']],
 [[-3.25,-1.45],[-4.00,-1.45]],
 [[-3.25,1.59],QUACK_APPROACH,QUACK_INFO],
 [EN,spots['learning-labs']],
 [[3.03,1.58],spots.lighthouse],
 [WS,[-4.90,3.62],docks.oak],
 [ES,[3.12,4.30],[4.65,4.75],docks.workshop],
 [WN,[-3.00,-5.52],scenicDocks.oak],
 [EN,[5.38,-3.19],scenicDocks.workshop]
];
export function clearings(angles){
 const out=[[0,0,2.45],...stations.map(s=>[...s.pos,1.65]),[...perch,1.0],[...QUACK_CENTER,1.50]];
 for(const path of paths(angles))for(let i=1;i<path.length;i++){
   const [u,v]=[path[i-1],path[i]],n=Math.ceil(Math.hypot(v[0]-u[0],v[1]-u[1])/.22);
   for(let j=0;j<=n;j++)out.push([u[0]+(v[0]-u[0])*j/n,u[1]+(v[1]-u[1])*j/n,.80]);
 }
 return out;
}
