import {EXPANSE_ON} from './spacious-world.js';
// The crescent's invitation gates are physical, bidirectional landmarks.
// Selection is spatial (not the player's last landed island). A single
// instanced batch shows whole direct/scenic routes, not scattered fragments.
import * as THREE from './vendor/three.module.min.js';
import { routePoint, routeFractions } from './crescent-travel.js';
import { crossedGate } from './aerial-course.js';
export const INVITE_RADIUS=.84, INVITE_APERTURE=.68, INVITE_LIMIT=EXPANSE_ON?32:28;
export const AIR_ROUTE_LIMIT=3, GROUND_ROUTE_LIMIT=4;
const NEAR=8.5, FAR=26, HINT=34, CADENCE=.12, CRITICAL=2.75;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,x)=>{const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u);};
// A small, foreground-only composition safeguard. A gate must lie in the
// camera-to-owl plane crossing, close enough to fill the player sight cone.
// Never reduce a critical aperture, a distant/background ring or airborne
// invitation. The caller opts in only inside a particular grounded vista.
export function foregroundInvitationOpacity({cameraPos,player,center,normal,distance,groundView=false,airborne=false}){
 if(!groundView||airborne||!cameraPos||distance<=CRITICAL)return 1;
 const vx=player.x-cameraPos.x,vy=player.y+.30-cameraPos.y,vz=player.z-cameraPos.z;
 const dx=center.x-cameraPos.x,dy=center.y-cameraPos.y,dz=center.z-cameraPos.z;
 const depth=Math.hypot(vx,vy,vz),lens=Math.hypot(dx,dy,dz);
 if(depth<2||lens<.20||lens>6.5)return 1;
 const den=vx*normal.x+vy*normal.y+vz*normal.z;
 if(Math.abs(den)<1e-5)return 1;
 const t=(dx*normal.x+dy*normal.y+dz*normal.z)/den;
 if(t<=.055||t>=.94)return 1;
 const radial=Math.hypot(vx*t-dx,vy*t-dy,vz*t-dz);
 if(radial>=INVITE_RADIUS+.66)return 1;
 const strength=(1-smooth(INVITE_RADIUS+.25,INVITE_RADIUS+.66,radial))*smooth(CRITICAL,CRITICAL+.42,distance)*
    smooth(.055,.14,t)*(1-smooth(.84,.94,t))*(1-smooth(5.3,6.5,lens));
 return 1-.84*strength;
}

export function createRouteInvitations(scene,enabled,getRoutes,getEnd,{foregroundOcclusion=false}={}){
 const rings=new THREE.InstancedMesh(
  new THREE.TorusGeometry(INVITE_RADIUS,.044,4,32),
  new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false}),INVITE_LIMIT);
 rings.name='CrescentRouteInvitations';rings.visible=false;rings.count=0;rings.frustumCulled=false;rings.raycast=()=>{};
 let fadeMode=false,opacityAttribute=null;
 if(foregroundOcclusion){
  opacityAttribute=new THREE.InstancedBufferAttribute(new Float32Array(INVITE_LIMIT).fill(1),1);
  rings.geometry.setAttribute('instanceRouteOpacity',opacityAttribute);
  const mat=rings.material;
  mat.onBeforeCompile=shader=>{
   shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute float instanceRouteOpacity;\nvarying float vRouteOpacity;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRouteOpacity=instanceRouteOpacity;');
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying float vRouteOpacity;').replace('#include <alphatest_fragment>','diffuseColor.a *= vRouteOpacity;\n#include <alphatest_fragment>');
  };
  mat.customProgramCacheKey=()=> 'route-invites-vista-alpha';
 }
 function setFadeMode(active){if(!foregroundOcclusion||fadeMode===active)return;fadeMode=active;rings.material.transparent=active;rings.material.depthWrite=!active;rings.material.needsUpdate=true;}
 if(enabled)scene.add(rings);
 const point=new THREE.Vector3(),ahead=new THREE.Vector3(),axis=new THREE.Vector3(0,0,1),scale=new THREE.Vector3(1,1,1),
  q=new THREE.Quaternion(),m=new THREE.Matrix4(),color=new THREE.Color(),gold=new THREE.Color('#d9b37a'),
  mint=new THREE.Color('#a0d8c8'),flashColor=new THREE.Color('#fff2c3');
 let routes=null,catalog=[],active=[],selected=[],last=-Infinity,wasAir=null,wasCur=-1,wasGroundView=false,passes=0;
 // A physical link is authored only once, even though the dock graph carries
 // both directions. The reverse visitor sees the same centers, aperture and
 // cooldown IDs, not overlapping direction-specific copies.
 function setup(){
  if(routes)return;
  routes=getRoutes().map(r=>{
   const a=getEnd(r.f),b=getEnd(r.dest),us=routeFractions(r.kind,r.fromId,r.toId,a,b);
   const gates=us.map((u,i)=>({key:r.kind+'-'+r.from+'-'+r.to+'-'+i,kind:r.kind,from:r.from,to:r.to,fromId:r.fromId,toId:r.toId,
      fraction:u,center:new THREE.Vector3(),normal:new THREE.Vector3(),cool:0,flash:0,distance:Infinity,strength:1,score:0,tier:0}));
   catalog.push(...gates);return {...r,gates,key:r.kind+'-'+r.from+'-'+r.to,until:0};
  });
 }
 function sample(r,a,b,u,out){const p=routePoint(a,b,u,r.kind,r.fromId,r.toId);return out.set(p.x,p.y,p.z);}
 function refresh(){
  setup();
  for(const r of routes){const a=getEnd(r.f),b=getEnd(r.dest);for(const g of r.gates){
    sample(r,a,b,g.fraction,g.center);
    // Symmetric tangent; one normal shared by both approach directions.
    sample(r,a,b,Math.max(0,g.fraction-.009),point);sample(r,a,b,Math.min(1,g.fraction+.009),ahead);
    g.normal.copy(ahead).sub(point).normalize();
  }}
 }
 function clearDisplay(){active=[];selected=[];rings.visible=false;rings.count=0;last=-Infinity;wasAir=null;wasCur=-1;wasGroundView=false;setFadeMode(false);}
 function update({visible,airborne,cur,player,heading,cameraPos=null,time,force=false,reduced=false,groundView=false}){
  if(!enabled)return;
  if(!visible){if(rings.visible||active.length)clearDisplay();return;}
  groundView=foregroundOcclusion&&groundView&&!airborne;
  if(!force&&wasAir===airborne&&wasGroundView===groundView&&(airborne||wasCur===cur)&&time-last<CADENCE&&!active.some(g=>g.flash>time))return;
  last=time;wasAir=airborne;wasCur=cur;wasGroundView=groundView;refresh();
  const old=new Set(selected.map(r=>r.key)),hx=Math.sin(heading),hz=Math.cos(heading),candidates=[];
  // Rank entire physical routes, not individual scattered invitations. On an
  // island all incident gold/mint routes are available from either endpoint.
  // Airborne, select at most three nearby or forward routes (a fourth only
  // if a physically imminent aperture demands it). Preserve previous route
  // identity with hysteresis so turning doesn't repeatedly swap whole paths.
  for(const r of routes){
    let near=Infinity,forward=Infinity;
    for(const g of r.gates){
      const dx=g.center.x-player.x,dy=g.center.y-player.y,dz=g.center.z-player.z,d=Math.hypot(dx,dy,dz),h=Math.hypot(dx,dz),
        facing=h>.01?(dx*hx+dz*hz)/h:1;
      g.distance=d;near=Math.min(near,d);
      if(g.cool>0&&time>=g.cool&&d*d>1.8)g.cool=0;
      if(d<=FAR&&(facing>-.42||d<=14||old.has(r.key)&&d<=22&&facing>-.85))
        forward=Math.min(forward,d+(1-facing)*3.4);
      else if(d<=HINT&&facing>.05)forward=Math.min(forward,d+(1-facing)*4+2);
    }
    const retained=old.has(r.key),local=r.from===cur||r.to===cur;
    const critical=airborne&&near<=CRITICAL;
    if(airborne){
      if(critical){r.tier=0;r.score=near;}
      else if(near<=NEAR||retained&&near<=NEAR+3.5){r.tier=1;r.score=near-(retained?3.0:0);}
      else if(Number.isFinite(forward)||retained&&near<=17&&time<r.until){r.tier=2;r.score=Math.min(forward,near+5)-(retained?4:0);}
      else continue;
    }else{
      if(!local)continue;
      r.tier=0;r.score=near;
    }
    r.near=near;candidates.push(r);
  }
  candidates.sort((a,b)=>a.tier-b.tier||a.score-b.score||a.key.localeCompare(b.key));
  const complete=[],next=[];let count=0,fadeSlot=-1,fadeAlpha=1;
  for(const r of candidates){
    const limit=airborne?AIR_ROUTE_LIMIT:GROUND_ROUTE_LIMIT;
    // A truly close extra route is preferable to an invisible usable
    // aperture; the shared 28-slot batch caps four seven-hoop routes.
    if(complete.length>=limit&&!(airborne&&r.tier===0&&complete.length<GROUND_ROUTE_LIMIT))continue;
    if(count+r.gates.length>INVITE_LIMIT)continue;
    count+=r.gates.length;complete.push(r);if(!old.has(r.key))r.until=time+1.15;
    for(const g of r.gates){
      const d=g.distance;
      // Maintain exact ring size and full route membership. Distant gates
      // stay readable but subordinate; no invisible charged apertures. The
      // camera-near ring dims instead of disappearing from its route.
      g.strength=d<=CRITICAL?.98:.94-.40*clamp((d-CRITICAL)/33,0,1);
      if(cameraPos&&d>CRITICAL){const lens=cameraPos.distanceTo(g.center),soft=clamp((lens-1.48)/(3-1.48),0,1);g.strength*=.40+.60*soft;}
      const slot=next.length;next.push(g);
      // The physical ring stays packed in exactly this slot. Only the
      // fragment alpha changes; matrix, route membership and pass are intact.
      g.opacity=1;
      if(opacityAttribute){const a=foregroundInvitationOpacity({cameraPos,player,center:g.center,normal:g.normal,distance:d,groundView,airborne});opacityAttribute.setX(slot,1);if(a<fadeAlpha){fadeAlpha=a;fadeSlot=slot;}}
      q.setFromUnitVectors(axis,g.normal);m.compose(g.center,q,scale);rings.setMatrixAt(slot,m);
      color.copy(g.kind==='scenic'?mint:gold).multiplyScalar(g.strength);
      const flare=clamp((g.flash-time)/.30,0,1);
      if(flare>0)color.lerp(flashColor,reduced?.30:flare*.78);
      rings.setColorAt(slot,color);
    }
  }
  selected=complete;
  active=next;rings.visible=next.length>0;rings.count=next.length;rings.instanceMatrix.needsUpdate=true;
  if(rings.instanceColor)rings.instanceColor.needsUpdate=true;
  const anyFade=fadeSlot>=0&&fadeAlpha<.9999;
  if(opacityAttribute){if(anyFade){next[fadeSlot].opacity=fadeAlpha;opacityAttribute.setX(fadeSlot,fadeAlpha);}opacityAttribute.needsUpdate=true;}setFadeMode(anyFade);
 }
 function pass(from,to,time,recharge){
  // Only the exact apertures packed in the last visible render can credit.
  // Unrendered distant catalog entries, map/travel resets and teleports
  // cannot. The caller separately checks genuine manual airborne movement.
  const d2=from.distanceToSquared(to);
  if(!enabled||!wasAir||!rings.visible||d2<1e-10||d2>=4)return null;
  for(const g of active){
   if(g.cool>0){if(time>=g.cool&&to.distanceToSquared(g.center)>1.8)g.cool=0;else continue;}
   const direction=crossedGate(from,to,g.center,g.normal,INVITE_APERTURE);
   if(!direction||!recharge())continue;
   g.cool=time+.55;g.flash=time+.30;passes++;last=-Infinity;
   // Suppress the rare overlapping arc pair as a single physical aperture.
   for(const h of catalog)if(h!==g&&g.center.distanceToSquared(h.center)<.50*.50&&Math.abs(g.normal.dot(h.normal))>.92)h.cool=Math.max(h.cool,g.cool);
   return {gate:g.key,kind:g.kind,route:[g.fromId,g.toId],direction,passes};
  }
  return null;
 }
 const describe=g=>({key:g.key,kind:g.kind,route:[g.fromId,g.toId],from:g.from,to:g.to,
    center:g.center.toArray(),normal:g.normal.toArray(),fraction:g.fraction,flash:g.flash,cool:g.cool,distance:g.distance,strength:g.strength,opacity:g.opacity??1});
 return {rings,update,pass,reset:clearDisplay,get passes(){return passes;},get active(){return active.map(describe);},get selectedRoutes(){return selected.map(r=>({key:r.key,kind:r.kind,route:[r.fromId,r.toId],count:r.gates.length,near:r.near,tier:r.tier}));},get catalog(){setup();return catalog.map(describe);}};
}
