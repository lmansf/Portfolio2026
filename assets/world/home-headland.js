// Rosestone Headland: a south-facing reserve, not a uniformly scaled circle.
// Data-side shoreline is kept at its original edge. The northern shoulder
// makes a wider launch terrace without relocating the established flight dock.
export const HOME_R=14.6;
const W=a=>Math.atan2(Math.sin(a),Math.cos(a));
const smooth=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const OLD=a=>1+.096*Math.cos(2*(a+.25))+.075*Math.cos(3*(a-1.18))-.15*Math.exp(-((W(a+.96)/.34)**2))-.067*Math.exp(-((W(a-2.60)/.40)**2));
const D_DATA=Math.atan2(-10.1,-20.5),D_WORK=Math.atan2(-22.1,4.3);
const headland=a=>(8.4*Math.exp(-((W(a-1.55)/1.07)**4))+2.6*Math.exp(-((W(a-.16)/.63)**2))+1.7*Math.exp(-((W(a-2.66)/.48)**2)))*smooth(Math.abs(W(a-D_DATA)),.50,1.00)*smooth(Math.abs(W(a-D_WORK)),.50,1.00);
const shoulder=a=>2.75*Math.exp(-((W(a-D_WORK)/.50)**4))+2.65*Math.exp(-((W(a+2.30)/.39)**4))*smooth(Math.abs(W(a-D_DATA)),.22,.48);
export const homeShape=a=>(11.2*OLD(a)+headland(a)+shoulder(a))/HOME_R;
export const HOME_SCENIC_DOCKS={workshop:[9.830537755863874,-1.5864468817784432]};
export const HOME_DOCKS={workshop:[1.6718513545169131,-8.592538356935759],data:[-9.024902077650067,-4.4464151699641805]};
// These are actual conservative collider rectangles in each station's local
// frame; the forward-facing interaction rings/positions remain unchanged.
export const HOME_REAR={esports:[-1.35,1.35,-2.90,-.78],zootampa:[-1.65,1.65,-2.70,-.62],itpos:[-1.27,1.27,-2.40,-.65],resume:[-1.05,1.05,-1.75,-.80],contact:[-.96,.96,-1.95,-.73]};
export const HOME_RESERVE=[[5.85,13.07,2.86],[-1.67,13.92,2.60],[-7.56,11.57,2.38],[10.18,8.75,2.00],[-10.50,7.36,1.40]];
export const HOME_EDGE_POCKETS=[[11.46,4.75],[9.41,12.27],[2.03,15.42],[-5.79,13.97]];
