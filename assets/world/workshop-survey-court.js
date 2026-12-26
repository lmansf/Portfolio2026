// Conservative visible footprint inside the broader native survey-room foundation M.
// These are solid native foundations, not a separate elevated floor.
export const SURVEY_COURT_POLY=[[.18,-13.32],[2.30,-13.32],[2.91,-12.67],[2.91,-10.48],[2.62,-10.20],[.42,-10.20],[.18,-10.45]];
export const SURVEY_WALL_X=.51, SURVEY_WALL_NORTH=-12.78, SURVEY_WALL_SOUTH=-10.48;
export const SURVEY_WALL_COLLIDERS=Array.from({length:14},(_,i)=>[SURVEY_WALL_X,SURVEY_WALL_NORTH+(SURVEY_WALL_SOUTH-SURVEY_WALL_NORTH)*i/13,.195]);
export const SURVEY_INSTRUMENT=[2.39,-10.98];
export const SURVEY_M_BENCH_COLS=[[-.34,0,.19],[0,0,.19],[.34,0,.19]];
export function courtContains(x,z,padding=0){
 const a=SURVEY_COURT_POLY;let inside=false,min=Infinity;
 for(let i=0,j=a.length-1;i<a.length;j=i++){const [ax,az]=a[i],[bx,bz]=a[j],dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1)));min=Math.min(min,Math.hypot(x-ax-t*dx,z-az-t*dz));if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)inside=!inside;}return inside&&min>=padding;
}

// Shared exact visible slab rectangles, including edge cuts.  The native
// physical pad extends beyond this conservative visual boundary.
export function surveyRoomTiles(){
 const x0=.30,x1=2.79,z0=-13.19,z1=-10.36,rowN=10,dz=(z1-z0)/rowN,w=.40,out=[];
 for(let j=0;j<rowN;j++){const z=z0+(j+.5)*dz;let edges=[x0,x1];for(let x=x0+(j%2?.20:w);x<x1-.08;x+=w)edges.push(x);edges.sort((a,b)=>a-b);
  for(let i=1;i<edges.length;i++){const a=edges[i-1],c=edges[i],width=c-a-.012,depth=dz-.012,x=(a+c)*.5;if(width<.085)continue;
   const corners=[[-1,-1],[-1,1],[1,-1],[1,1]].map(([u,v])=>[x+u*(width/2+.005),z+v*(depth/2+.005)]);
   if(corners.every(([x,z])=>courtContains(x,z,.004)))out.push({x,z,width,depth,corners,shade:(i*7+j*3)%5});
  }
 }
 return out;
}
