// Actual rooted sediment ledges in the G reservoir. Measured against the
// native wet bank, narrow non-walkable profiles, no painted fake platform.
import {reservoirBedAt,reservoirWetMask} from './data-reservoir.js';
const seg=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);};
export function wetBankLedges(plan,heightAt){const r=plan.reservoir,wet=reservoirWetMask(r),routes=plan.routes.flatMap(q=>q.p.slice(1).map((b,i)=>({a:q.p[i],b,w:q.kind==='main'?.78:q.kind==='dock'?.67:.70}))),roots=[...plan.stations.map(s=>[...s.pos.slice(0,2),s.r+.06]),[...plan.park.slice(0,2),1.12]],out=[];
 const safe=(x,z)=>!routes.some(q=>seg(x,z,q.a,q.b)<q.w+.06)&&!roots.some(q=>Math.hypot(x-q[0],z-q[1])<q[2]+.02);
 for(const side of [-1,1]){let strip=[];const flush=()=>{if(strip.length>1)out.push(strip);strip=[];};for(let z=-4.23;z<=-3.12;z+=.1){const list=[];for(let x=3.55;x<=6.00;x+=.028){const y=reservoirBedAt(x,z);if(y!=null&&wet(x,z,y))list.push({x,y});}if(!list.length){flush();continue;}const f=side<0?list[0]:list.at(-1),x=f.x+side*.115,y=reservoirBedAt(x,z),fy=f.y;if(y==null||y-fy<.13||!safe(x,z)||!safe(f.x,z)||Math.abs(heightAt(f.x,z)-fy)>.06||Math.abs(heightAt(x,z)-y)>.06){flush();continue;}
  // Back of ledge is embedded in existing rock; front toe is founded in
  // the wet bed. A narrow rounded shelf follows the native contour.
  const top=Math.max(fy+.065,Math.min(y-.065,r.waterY+.13)),front=f.x-side*.035,frontBed=reservoirBedAt(front,z);if(frontBed==null||!wet(front,z,frontBed)||top<=frontBed+.04||!safe(front,z)){flush();continue;}
  strip.push({side,z,back:[x,y-.035,z],lip:[front,top,z],toe:[front,frontBed-.025,z],base:[x,y-.22,z],frontBed});}
 flush();}return out;}
