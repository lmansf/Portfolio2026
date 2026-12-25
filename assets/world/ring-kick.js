// A small front-loaded speed pulse, not an impulse/teleport. Integrate the
// linear decay across the simulation step so a 30/60Hz crossing travels
// the same extra distance even when the final frame is shorter than dt.
export const RING_KICK_DURATION=.24, RING_KICK_PEAK=2.8;
export function ringKickSpeed(remaining,dt){
  if(remaining<=0||dt<=0)return 0;
  const start=Math.min(RING_KICK_DURATION,remaining),end=Math.max(0,start-dt);
  return RING_KICK_PEAK*(start*start-end*end)/(2*RING_KICK_DURATION*dt);
}
