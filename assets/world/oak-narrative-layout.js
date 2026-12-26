import {OAK_ANCIENT,expandOakStory,oakExpansePoint} from './oak-expanse.js';
import {oakStories} from './oak-story-data.js';
import {oakSkyforms} from './oak-skyform-data.js';
export const OAK_STORY_ID=typeof location!=='undefined'?new URLSearchParams(location.search).get('oakStory'):(typeof process!=='undefined'?process.env.OAK_STORY:null);
export const OAK_STORY=expandOakStory(oakSkyforms[OAK_STORY_ID]??oakStories[OAK_STORY_ID]??null);
export const OAK_RADICAL=OAK_STORY?.radical??null;
// Root to Roost: an intentionally single-valued woodland terrain sketch.
// Existing project/flight XZ anchors stay unchanged. Heights are local to Oak.
export const OAK_NARRATIVE_DOCKS={data:oakExpansePoint(5.068634793048172,4.130538830965295),ai:oakExpansePoint(6.340535672146163,-3.411947446894796)};
export const OAK_NARRATIVE_SCENIC={data:oakExpansePoint(-6.566678705175494,4.46386586138334),ai:OAK_ANCIENT?[-10.3,-13]:oakExpansePoint(-3.8712268534528693,-4.293941047250337)};
const LEGACY_OAK_PADS=[
 {id:'owl-park',ring:[-3.83,-1.11],model:[-4.65,-2.20],level:-.48,inner:1.22,outer:4.6},
 {id:'crow-game',ring:[3.22,-3.25],model:[1.80,-4.50],level:-.87,inner:1.18,outer:4.9},
 {id:'patch-board',ring:[6.80,1.72],model:[7.05,-.10],level:1.20,inner:1.22,outer:4.65}
];
const s=(a,b,x)=>{let t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const seg=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);};
// Shared height-and-path graph. Three distinct landforms keep the old hero
// at mid-grade; each historic flight pad stays on its original level.
const LEGACY_OAK_PATHS=[
 {kind:'arrival',width:1.24,points:[[-5.68,3.55,0],[-4.18,4.05,0],[-3.62,3.73,0],[-2.64,3.83,0],[-1.50,3.63,0],[-.65,2.88,0],[0,2.45,0],[0,1.56,0]]},
 {kind:'sanctuary',width:1.12,points:[[-4.18,4.05,0],[-4.80,3.13,-.025],[-4.80,1.65,-.17],[-4.52,.18,-.29],[-4.20,-.40,-.40],[-3.83,-1.11,-.48]]},
 {kind:'watchpost',width:1.15,points:[[0,2.45,0],[1.17,2.64,.12],[2.34,2.98,.31],[3.61,2.66,.53],[4.70,2.48,.78],[5.75,2.24,1.01],[6.80,1.72,1.20]]},
 {kind:'ravine',width:1.12,points:[[1.17,2.64,.12],[2.17,1.55,-.08],[2.42,0,-.26],[2.30,-1.15,-.45],[2.80,-2.18,-.67],[3.22,-3.25,-.87]]},
 {kind:'data-dock',width:1.20,points:[[...OAK_NARRATIVE_DOCKS.data,0],[4.15,3.77,.10],[3.40,3.62,.21],[2.34,2.98,.31]]},
 {kind:'ai-dock',width:1.20,points:[[...OAK_NARRATIVE_DOCKS.ai,0],[5.72,-3.60,-.08],[4.78,-3.82,-.32],[3.85,-3.66,-.63],[3.22,-3.25,-.87]]},
 {kind:'data-scenic',width:1.16,points:[[...OAK_NARRATIVE_SCENIC.data,0],[-5.68,3.55,0],[-4.18,4.05,0]]},
 {kind:'ai-scenic',width:1.16,points:[[...OAK_NARRATIVE_SCENIC.ai,0],[-2.55,-4.18,-.02],[-2.30,-3.24,-.14],[-2.55,-2.30,-.27],[-3.15,-1.65,-.40],[-3.83,-1.11,-.48]]}
];
export const OAK_NARRATIVE_PATHS=OAK_STORY?OAK_STORY.layout.routes:LEGACY_OAK_PATHS;
export const OAK_NARRATIVE_PADS=OAK_STORY?OAK_STORY.layout.stations.map(s=>({...s,inner:s.pad,outer:s.pad+2.2})):LEGACY_OAK_PADS;
export const OAK_STORY_PATHS=OAK_STORY?OAK_NARRATIVE_PATHS:[];
export function oakStorySurface(x,z){
 let nearest=null;for(const r of OAK_STORY_PATHS)for(let i=1;i<r.points.length;i++){const d=seg(x,z,r.points[i-1],r.points[i]);if(!nearest||d<nearest.d)nearest={d,r};}return nearest;
}
const segments=OAK_NARRATIVE_PATHS.flatMap(p=>p.points.slice(1).map((b,i)=>[p.points[i],b]));
function grade(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));return [Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz),a[2]+(b[2]-a[2])*t];}
export function oakNarrativeOffset(x,z,shape,radius=8.3){
 let h=0;for(const p of OAK_NARRATIVE_PADS)h+=p.level*(1-s(p.inner,p.outer,seg(x,z,p.ring,p.model)));
 h*=s(1.85,3.8,Math.hypot(x,z+.2));
 const docks=[...Object.values(OAK_NARRATIVE_DOCKS),...Object.values(OAK_NARRATIVE_SCENIC)];
 h*=s(.85,2.9,Math.hypot(x+4.18,z-4.05));for(const p of docks)h*=s(.68,2.6,Math.hypot(x-p[0],z-p[1]));
 // Smooth local corridor grade. At actual centerline nodes use exact
 // interpolated height; the soft shoulders blend to the broad landform.
 let d=Infinity,y=0,weighted=0,weight=0;
 for(const [a,b] of segments){const [r,v]=grade(x,z,a,b);if(r<d){d=r;y=v;}const w=(1-s(.05,1.65,r))**2/Math.pow(.055+r*r,1.6);if(w){weighted+=v*w;weight+=w;}}
 if(weight){const blend=1-s(.73,1.65,d),v=weighted/weight;h=h*(1-blend)+v*blend;}
 // Flight pad collars and hero footprint remain on the existing level.
 if(d>.70){const protection=s(1.6,2.65,Math.hypot(x,z+.2))*docks.reduce((v,p)=>v*s(.52,1.6,Math.hypot(x-p[0],z-p[1])),1),mix=s(.70,1.4,d);h*=1-mix*(1-protection);}
 h*=s(.62,1.85,Math.hypot(x-OAK_NARRATIVE_SCENIC.ai[0],z-OAK_NARRATIVE_SCENIC.ai[1]));
 // Flatten the actual rigid foundations (not the entire landform).
 for(const p of OAK_NARRATIVE_PADS){const dd=Math.hypot(x-p.model[0],z-p.model[1]),lock=1-s(p.id==='patch-board'?1.32:1.44,p.id==='patch-board'?2.10:2.25,dd);h=h*(1-lock)+p.level*lock;}
 h*=1-s(.90,.965,Math.hypot(x,z)/(radius*shape(Math.atan2(z,x))));
 return h;
}
