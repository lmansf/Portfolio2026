// Deterministic held-flap controller for manual free flight. A fresh input is
// still a tap impulse in world.js; this controller only handles the sustained
// portion. No path, target, camera or horizontal-motion ownership.
export const LEVEL_HOLD_DELAY=.38;
export const CLIMB_REPEAT=.32;
export const LEVEL_FLAP_REPEAT=.78;
export function createLevelFlight(){
  let heldFor=0,wasHeld=false,wasMoving=false,altitude=null,climbTimer=CLIMB_REPEAT,flapTimer=0;
  function reset(){heldFor=0;wasHeld=false;wasMoving=false;altitude=null;climbTimer=CLIMB_REPEAT;flapTimer=0;}
  function step(dt,{held,moving,eligible,y,vy}){
    if(!held||!eligible){reset();return {mode:'glide',climb:false,pulse:false,vy};}
    if(!wasHeld){wasHeld=true;heldFor=0;climbTimer=CLIMB_REPEAT;}
    heldFor+=dt;
    if(!moving){
      // Releasing steering while continuing to hold flap climbs vertically.
      // Emit one immediate stroke on the transition, then the same cadence
      // regardless of the operating system's keyboard repeat rate.
      if(wasMoving)climbTimer=0;
      altitude=null;flapTimer=0;wasMoving=false;
      climbTimer-=dt;const climb=climbTimer<=1e-8;if(climb)climbTimer+=CLIMB_REPEAT;
      return {mode:'climb',climb,pulse:false,vy:climb?Math.max(vy,2.6):vy};
    }
    // If already holding to climb, steering captures the NEW height right
    // away. A fresh press while steering gets its normal tap impulse first,
    // then becomes a hold at the current altitude after a short gesture.
    if(altitude===null&&heldFor>=LEVEL_HOLD_DELAY){altitude=y;flapTimer=0;}
    wasMoving=true;
    if(altitude===null)return {mode:'tap',climb:false,pulse:false,vy};
    flapTimer-=dt;const pulse=flapTimer<=1e-8;if(pulse)flapTimer+=LEVEL_FLAP_REPEAT;
    // Level flight provides lift equal to gravity; correct any bounded
    // numerical deviation without forcing a world-position jump.
    const correction=Math.max(-1.2,Math.min(1.2,(altitude-y)*8));
    return {mode:'level',climb:false,pulse,vy:correction};
  }
  return {step,reset,get altitude(){return altitude;},get heldFor(){return heldFor;}};
}
