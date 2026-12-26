// Planar character-circle contacts. Authored prop footprints retain the same
// coordinate system and radius across movement, recovery and route planning.
export const PLAYER_RADIUS=.10;
const EPS=1e-7, SKIN=.002;
// A swept segment cannot enter any circle or deepen an existing overlap.
// Looking at the closest point rather than the end catches grazing and
// short through-and-out crossings. An exact-centre start may escape.
export function blocksSweep(circles,ox,oz,x,z,pad=PLAYER_RADIUS){
 const dx=x-ox,dz=z-oz,dd=dx*dx+dz*dz;if(dd<EPS*EPS)return false;
 for(let i=0;i<circles.length;i++){
  const c=circles[i],r=c[2]+pad,ax=ox-c[0],az=oz-c[1],old=ax*ax+az*az;
  const t=Math.max(0,Math.min(1,-(ax*dx+az*dz)/dd)),sx=ax+t*dx,sz=az+t*dz,m=sx*sx+sz*sz;
  if(m<r*r-EPS&&m<old-EPS)return true;
 }
 return false;
}
export function penetration(circles,x,z,pad=PLAYER_RADIUS){
 let v=0;for(const c of circles){const r=c[2]+pad,dx=x-c[0],dz=z-c[1],d=dx*dx+dz*dz;if(d<r*r)v+=r-Math.sqrt(d);}return v;
}
// Return a single bounded displacement, never a sum of push vectors using
// stale coordinates. Search only when embedded, testing radial exits of the
// connected solid union; exclude separate obstacles and unsupported turf. Return
// null if no safe correction can be proved within the local bound.
export function recoverSolid(circles,x,z,maxStep,onLand,pad=PLAYER_RADIUS){
 if(!(maxStep>0))return null;
 let initial=null,other=null;
 for(const c of circles){const dx=x-c[0],dz=z-c[1],r=c[2]+pad;if(dx*dx+dz*dz<(r-SKIN*.25)**2){(initial??=[]).push(c);}}
 if(!initial)return null;
 const old=penetration(initial,x,z,pad);other=circles.filter(c=>!initial.includes(c));
 const limit=4, dirs=[];
 // Exact radial normals first plus deterministic angles for center/overlap
 // cases. Angle set also covers the tangent at a nearby shoreline.
 for(const c of initial){const dx=x-c[0],dz=z-c[1],d=Math.hypot(dx,dz);if(d>EPS)dirs.push([dx/d,dz/d]);}
 for(let k=0;k<48;k++){const a=k*Math.PI/24;dirs.push([Math.cos(a),Math.sin(a)]);}
 let best=null,bd=Infinity;
 for(const [ux,uz] of dirs){
  // Intersect the ray with all nearby inflated tiles. Merge only the
  // continuous interval touching the current embedded point; stop before
  // any separate solid. This also escapes an interior spot in a tiled
  // plinth, where some tiles along the shortest exit were not initially
  // touching the player.
  const intervals=[];
  for(const c of circles){const ax=x-c[0],az=z-c[1],r=c[2]+pad+SKIN,b=ax*ux+az*uz,disc=b*b+r*r-ax*ax-az*az;if(disc<0)continue;const q=Math.sqrt(disc),lo=-b-q,hi=-b+q;if(hi>=0&&lo<=limit)intervals.push([lo,hi]);}
  intervals.sort((a,b)=>a[0]-b[0]);let end=0;
  for(const [lo,hi] of intervals){if(lo>end+EPS)break;end=Math.max(end,hi);}
  if(end<=EPS||end>limit||end>=bd)continue;
  const ex=x+ux*end,ez=z+uz*end;
  if(penetration(circles,ex,ez,pad)>SKIN*.5)continue;
  const step=Math.min(maxStep,end),nx=x+ux*step,nz=z+uz*step;
  const n=Math.max(1,Math.ceil(end/.055));let clear=true;
  for(let i=1;i<=n;i++)if(!onLand(x+ux*end*i/n,z+uz*end*i/n)){clear=false;break;}
  if(!clear)continue;bd=end;best=[nx,nz];
 }
 if(best)return best;
 // A curved corridor may have no straight exit. Make only a verified,
 // depth-reducing short step, never enter another obstacle or leave turf.
 let score=old;
 for(const [ux,uz] of dirs){const step=Math.min(maxStep,.06),nx=x+ux*step,nz=z+uz*step;if(!onLand(nx,nz)||blocksSweep(other,x,z,nx,nz,pad))continue;const dep=penetration(initial,nx,nz,pad);if(dep<score-EPS){score=dep;best=[nx,nz];}}
 return best;
}
