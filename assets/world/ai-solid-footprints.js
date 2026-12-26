// AI research campus: exact lower visible footprint of named, continuous
// solid foundations. No moving parts or walkable paths are made collidable.
// Rectangle cells cover the entire solid through overlapping circles,
// conservatively overreaching at most ~.1u near the chamfered edges.
// Coordinates are in original model-local units; world.js transforms and
// scales these by the actual parent. One-time generation, never per frame.
export function tileSolidRect([x0,z0,x1,z1],cell=.36){
 const nx=Math.ceil((x1-x0)/cell),nz=Math.ceil((z1-z0)/cell),dx=(x1-x0)/nx,dz=(z1-z0)/nz,r=Math.hypot(dx/2,dz/2)+.003,out=[];
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)out.push([x0+(i+.5)*dx,z0+(j+.5)*dz,r]);
 return out;
}
export const SOLID_RECTS={
 // Factory procedural base + front stair; exported archive and beacon GLBs,
 // exact lower vertex ranges. Beacon also covers its procedural fallback.
 factory:[-1.12,-.74,1.12,.85],
 library:[-1.085,-.876,1.085,.967],
 lighthouse:[-.98,-.91,.98,.95],
 // Quack lower masonry, tower and request console lip; robot low continuous
 // deck, feeder shelves and front console. No duck/robot movement proxy.
 quack:[-1.025,-.70,1.025,.77],
 robot:[-.74,-.795,.74,.82],
 // Exact transformed child-vertex envelopes in props.glb, before station
 // placements and .8 miniature scale; physical y<=.55 band.
 factoryRelay:[-.633,-.29,.75,.26],
 learningRelay:[-.48,-.22,.48,.34],
 quackRelay:[-.52,-.24,.52,.24],
 lighthouseRelay:[-.36,-.44,.36,.500]
};
export const AI_SOLID_COLS=Object.fromEntries(Object.entries(SOLID_RECTS).map(([k,v])=>[k,tileSolidRect(v)]));
// The V3 independently-reviewed lightmap deliberately keeps its original
// coarse art shadow footprints. Physical collision coverage is a separate
// concern: do not turn the finer shape cells into many darker/lighter bake
// stamps, alter color grading, or make the lightmap loop 4x heavier.
// This is the frozen actual V3 shadow arrangement, not a ground truth or
// collider fallback. Adjust separately when authoring a new campus layout.
export const AI_V3_SHADOW_PROXIES=[
  [-0.8199999999999998,-5.739999999999998,0.24640000000000004],
  [-6.28,-2.7500000000000036,0.24639999999999998],
  [-0.43199999999999994,-1.5800000000000018,0.1536],
  [0.4320000000000004,-1.5800000000000018,0.1536],
  [-1.5980324129962642,-1.0428088525007375,0.11232000000000002],
  [-1.3654100497164205,-0.8969663699995785,0.11232000000000002],
  [-1.1974900254699987,-0.8358787488551833,0.09984000000000003],
  [0.741723858073148,-1.5017489483815467,0.12096],
  [1.0582761419268527,-1.2982510516184504,0.12096],
  [-0.9512501473205615,1.5352287591178744,0.12095999999999996],
  [-1.2274998737252334,1.3212324921846772,0.12095999999999996],
  [1.5298681904373197,1.5298681904373197,0.19712000000000005],
  [1.3506590478134015,1.3506590478134015,0.12672],
  [0,0,0.32],
  [-5.808443403696049,-3.92177030046523,0.35840000000000005],
  [-4.791556596303951,-5.478229699534769,0.35840000000000005],
  [-5.52503027456427,-4.847019779381991,0.6384],
  [2.7354828272509524,-5.902410269870071,0.345],
  [4.364517172749046,-5.097589730129936,0.345],
  [3.814877645990423,-6.036137885860139,0.6094999999999999],
  [5.461356136582106,2.4697882292668005,0.7245000000000001],
  [4.656379235909217,2.100840483125058,0.5060000000000001],
  [1.9399999999999995,0,0.22],
  [-1.94,0,0.22],
  [-0.7800000000000002,6.300000000000001,0.28800000000000003],
  [2.42,6.32,0.36479999999999996],
  [-2.15,5.400000000000002,0.28800000000000003],
  [0.54,-6.080000000000002,0.28800000000000003],
  [-1.62,-5.540000000000003,0.36479999999999996],
  [6.550000000000001,3.3599999999999994,0.28800000000000003],
  [-6.78,-0.019999999999999574,0.28800000000000003],
  [7.050000000000001,-0.5500000000000007,0.36479999999999996],
  [1.4500000000000002,5.129999999999999,0.384],
  [-4.55,-0.3000000000000007,0.32000000000000006],
  [4.76,-0.879999999999999,0.4],
  [0.780299937505208,6.131995000624965,0.22],
  [1.259700062494792,6.108004999375037,0.22],
  [-0.05999999999999961,-4.800000000000001,0.22],
  [0.41999999999999993,-4.800000000000001,0.22],
  [6.699999999999999,0.9899999999999984,0.22],
  [6.699999999999999,0.5100000000000016,0.22],
  [1.7599999999999998,6.449999999999999,0.12],
  [-6.1,4.699999999999999,0.18],
  [6.57,4.260000000000002,0.18],
  [-4.64,-6.559999999999999,0.18],
  [7.140000000000001,-4.389999999999997,0.18],
  [-5.8,2.25,0.45],
  [-5.8,1.5899999999999999,0.5],
  [-5.8,0.9299999999999997,0.45],
  [-5.67,-1.4499999999999993,0.51]
];
