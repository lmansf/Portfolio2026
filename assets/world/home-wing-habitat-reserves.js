// Native envelope masterplan (toy exhibit planning units, not zoo standards).
// Kept separate from active hero assets so later habitat additions can be
// staged without moving career courts, the road, or the accepted family.
export const WING_HABITAT_RESERVES=[
 {id:'shoebill',p:[7.5,2.2],rx:3.8,rz:3.1,route:'A',min:25},
 {id:'duiker',p:[-4,21.6],rx:3,rz:2.9,route:'A',min:17},
 {id:'bongo',p:[-12.3,24.8],rx:4.6,rz:4.6,route:'A',min:40},
 {id:'okapi',p:[-8.3,13],rx:4.5,rz:4.6,route:'A',min:50},
 {id:'crane',p:[-6.5,2.1],rx:3.7,rz:3.5,route:'A',min:25},
 {id:'hippo',p:[9.5,25.2],rx:4.1,rz:4.6,route:'A',min:40},
 {id:'marabou',p:[23.1,17],rx:3.7,rz:3.4,route:'B',min:26},
 {id:'rhino',p:[37,21.7],rx:4,rz:4,route:'B',min:36},
 {id:'giraffe',p:[26,30.75],rx:5.2,rz:5.8,route:'B',min:82},
 {id:'aldabra',p:[35.8,38.2],rx:4,rz:3.7,route:'B',min:36},
 {id:'elephant',p:[15.6,46.8],rx:6.7,rz:6.8,route:'B',min:110},
 {id:'futureA',p:[.8,18.8],rx:2.8,rz:2.4,route:'A',future:true},
 {id:'futureB',p:[17.6,34.4],rx:4.2,rz:3.5,route:'B',future:true}
];
export const wingReserved=(x,z,margin=0)=>WING_HABITAT_RESERVES.some(q=>Math.hypot((x-q.p[0])/(q.rx+margin),(z-q.p[1])/(q.rz+margin))<1);
