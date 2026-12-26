import {dataEstuary} from './data-estuary-plan.js';
// Signal Harbour review: spatially authored east civic green / west skyline.
// Shared real coordinates prevent model, collider, park and path drift.
export const DATA_RADIUS=dataEstuary?.nativeExpansion?dataEstuary.radius:10.4;
export const DATA_PARK=dataEstuary?dataEstuary.park.slice(0,2):[7.35,-.70];
export const DATA_PARK_RADIUS=.94;
export const DATA_CITY_ROOTS=dataEstuary?.city??{
 CityHQ:{from:[.50,-1.35],to:[.50,-1.35],r:.546,sy:1,half:[.53,.57]},
 CityTowerA:{from:[-3.05,.50],to:[-4.30,-1.25],r:.303,sy:1,half:[.38,.38]},
 CityTowerB:{from:[2.95,-.35],to:[-3.23,-3.65],r:.458,sy:1,half:[.52,.54]},
 CityBlock1:{from:[-2.55,-1.75],to:[-3.02,-1.85],r:.356,sy:1,half:[.36,.36]},
 CityBlock2:{from:[-.60,-2.75],to:[-2.08,-5.12],r:.284,sy:1,half:[.34,.34]},
 CityBlock3:{from:[-1.45,-1.25],to:[-1.45,-1.25],r:.372,sy:1,half:[.52,.43]},
 CityBlock4:{from:[1.90,-2.50],to:[-.54,-3.43],r:.282,sy:1,half:[.38,.38]},
 CityBlock5:{from:[-1.60,-2.60],to:[-4.60,-3.14],r:.314,sy:1,half:[.39,.40]},
 CityBlock6:{from:[2.75,-1.45],to:[-0.93,-5.02],r:.306,sy:1,half:[.39,.39]},
 CityKiosk:{from:[2.05,1.90],to:[-3.15,.64],r:.186,sy:1,half:[.36,.36]},
 CityBillboard:{from:[-1.55,2.05],to:[-3.75,-5.75],r:.54,sy:1,half:[.58,.27]},
};
// Conservative visible body radii (not exact oriented shapes) used by path
// authoring and placement; HQ's original exact collision radius remains.
export const DATA_CITY_KEEP=Object.values(dataEstuary?.cityWorld??DATA_CITY_ROOTS).map(p=>[...p.to,Math.max(p.r,Math.hypot(...p.half)*.85)]);
// The billboard is a sign above open ground, not a solid circular wall.
// Its two original rotated posts provide the precise body-level collision.
export const DATA_CITY_COLLIDERS=[...Object.entries(DATA_CITY_ROOTS).filter(([n])=>n!=='CityBillboard').map(([,p])=>[...p.to,p.r]),...[-.46,.46].map(dx=>[DATA_CITY_ROOTS.CityBillboard.to[0]+Math.cos(.35)*dx,DATA_CITY_ROOTS.CityBillboard.to[1]-Math.sin(.35)*dx,.075])];
