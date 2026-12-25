// The crescent's invitation gates are physical, bidirectional landmarks.
// Selection is spatial (not the player's last landed island). A single
// instanced batch shows the nearest gates and faint forward invitations.
import * as THREE from './vendor/three.module.min.js';
import { routePoint, routeFractions } from './crescent-travel.js';
import { crossedGate } from './aerial-course.js';
export const INVITE_RADIUS=.84, INVITE_APERTURE=.68, INVITE_LIMIT=10;
const NEAR=8.5, FAR=26, HINT=34, CADENCE=.12;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

export function createRouteInvitations(scene,enabled,getRoutes,getEnd){
 const rings=new THREE.InstancedMesh(
  new THREE.TorusGeometry(INVITE_RADIUS,.044,5,32),
  new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false}),INVITE_LIMIT);
 rings.name='CrescentRouteInvitations';rings.visible=false;rings.count=0;rings.frustumCulled=false;rings.raycast=()=>{};
 if(enabled)scene.add(rings);
 const point=new THREE.Vector3(),ahead=new THREE.Vector3(),axis=new THREE.Vector3(0,0,1),scale=new THREE.Vector3(1,1,1),
  q=new THREE.Quaternion(),m=new THREE.Matrix4(),color=new THREE.Color(),gold=new THREE.Color('#d9b37a'),
  mint=new THREE.Color('#a0d8c8'),flashColor=new THREE.Color('#fff2c3');
 let routes=null,catalog=[],active=[],last=-Infinity,wasAir=null,wasCur=-1,passes=0;
 // A physical link is authored only once, even though the dock graph carries
 // both directions. The reverse visitor sees the same centers, aperture and
 // cooldown IDs, not overlapping direction-specific copies.
 function setup(){
  if(routes)return;
  routes=getRoutes().map(r=>{
   const a=getEnd(r.f),b=getEnd(r.dest),us=routeFractions(r.kind,r.fromId,r.toId,a,b);
   const gates=us.map((u,i)=>({key:r.kind+'-'+r.from+'-'+r.to+'-'+i,kind:r.kind,from:r.from,to:r.to,fromId:r.fromId,toId:r.toId,
      fraction:u,center:new THREE.Vector3(),normal:new THREE.Vector3(),cool:0,flash:0,distance:Infinity,strength:1,score:0,tier:0}));
   catalog.push(...gates);return {...r,gates};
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
 function clearDisplay(){active=[];rings.visible=false;rings.count=0;last=-Infinity;wasAir=null;wasCur=-1;}
 function update({visible,airborne,cur,player,heading,cameraPos=null,time,force=false,reduced=false}){
  if(!enabled)return;
  if(!visible){if(rings.visible||active.length)clearDisplay();return;}
  if(!force&&wasAir===airborne&&(airborne||wasCur===cur)&&time-last<CADENCE&&!active.some(g=>g.flash>time))return;
  last=time;wasAir=airborne;wasCur=cur;refresh();
  const old=new Set(active.map(g=>g.key)),candidates=[],rearHints=[],hx=Math.sin(heading),hz=Math.cos(heading);
  // Ground keeps the existing two visible invitations per outgoing route
  // family, plus any gates physically close enough to matter after landing.
  const outgoing=new Set();
  if(!airborne)for(const r of routes){if(r.from===cur)r.gates.slice(0,2).forEach(g=>outgoing.add(g.key));else if(r.to===cur)r.gates.slice(-2).forEach(g=>outgoing.add(g.key));}
  for(const g of catalog){
    const dx=g.center.x-player.x,dy=g.center.y-player.y,dz=g.center.z-player.z,d=Math.hypot(dx,dy,dz),horizontal=Math.hypot(dx,dz),
     facing=horizontal>.01?(dx*hx+dz*hz)/horizontal:1;
    g.distance=d;if(g.cool>0&&time>=g.cool&&d*d>1.8)g.cool=0;
    // Near gates (including behind/above/below the owl) always rank first.
    // Distant forward landmarks require no route selection. A little
    // previous-selection bias reduces distracting edge-of-range swapping.
    if(airborne){
      if(d<=NEAR){g.tier=0;g.score=d;g.strength=.96-.30*clamp((d-2.75)/(NEAR-2.75),0,1);}
      else if(d<=FAR&&(facing>-.42||d<=14||old.has(g.key)&&d<=22&&facing>-.85)){g.tier=1;g.score=d+(1-facing)*3.4-(old.has(g.key)?.85:0);g.strength=.57-.23*clamp((d-NEAR)/(FAR-NEAR),0,1);}
      else if(d<=HINT&&facing>.05){g.tier=2;g.score=d+(1-facing)*4;g.strength=.34-.07*clamp((d-FAR)/(HINT-FAR),0,1);}
      else if(g.flash>time&&d<12){g.tier=0;g.score=d;g.strength=.92;}
      else {if(d<=HINT){g.tier=3;g.score=d;g.strength=.28;rearHints.push(g);}continue;}
      if(g.tier>0&&facing<-.2)g.strength*=.82;
      // Don't put an enormous hoop in front of the orbit camera if the
      // player is safely outside its approach envelope. Fade from 3.0u as
      // the camera nears the ring; only cull once practically at the lens.
      // Every gate within 2.75u of the owl stays visible in either heading.
      if(cameraPos&&d>2.75){const lens=cameraPos.distanceTo(g.center),soft=clamp((lens-1.48)/(3.0-1.48),0,1);
        if(soft<=.015)continue;g.strength*=.08+.92*soft;}
    }else{
      if(d<=6.8){g.tier=0;g.score=d;g.strength=.94;}
      else if(outgoing.has(g.key)){g.tier=1;g.score=d;g.strength=d>18?.72:.84;}
      else continue;
    }
    candidates.push(g);
  }
  candidates.sort((a,b)=>a.tier-b.tier||a.score-b.score||a.key.localeCompare(b.key));
  const next=[],limit=airborne?INVITE_LIMIT:8;let farCount=0;
  for(const g of candidates){
    if(next.length>=limit)break;
    if(airborne&&g.tier>0&&farCount>=3)continue;
    // Extremely close, coplanar landmarks must never create a pair of
    // indistinguishable hoops or duplicate crossing credit. Ordinary
    // direct/scenic rings on separate arcs remain visually separate.
    if(next.some(h=>g.center.distanceToSquared(h.center)<.50*.50&&Math.abs(g.normal.dot(h.normal))>.92))continue;
    const slot=next.length;next.push(g);if(airborne&&g.tier>0)farCount++;
    q.setFromUnitVectors(axis,g.normal);m.compose(g.center,q,scale);rings.setMatrixAt(slot,m);
    color.copy(g.kind==='scenic'?mint:gold).multiplyScalar(g.strength);
    const flare=clamp((g.flash-time)/.30,0,1);
    if(flare>0)color.lerp(flashColor,reduced?.30:flare*.78);
    rings.setColorAt(slot,color);
  }
  active=next;rings.visible=next.length>0;rings.count=next.length;rings.instanceMatrix.needsUpdate=true;
  if(rings.instanceColor)rings.instanceColor.needsUpdate=true;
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
    center:g.center.toArray(),normal:g.normal.toArray(),fraction:g.fraction,flash:g.flash,cool:g.cool,distance:g.distance,strength:g.strength});
 return {rings,update,pass,reset:clearDisplay,get passes(){return passes;},get active(){return active.map(describe);},get catalog(){setup();return catalog.map(describe);}};
}
