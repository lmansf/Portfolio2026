// The enlarged Home shoreline is a warped, hand-painted mesh, not a circle.
// Index the actual top triangles once in island-local XZ. No invisible floor,
// rendered geometry change, extra draw call, or raycast per movement step.
const CELL=1.4, MIN_WALK_Y=-.045, MAX_SLOPE=.95, FOOT_MARGIN=.045;
export function makeHomeTurfSupport(geometry,{maxSlope=MAX_SLOPE,minWalkY=MIN_WALK_Y,worldEdgeTolerance=0,footMargin=FOOT_MARGIN,firmNativeTop=false,authoritativeTopCount=null,nonWalkable=null}={}){
  const p=geometry?.attributes?.position;if(!p?.count)return null;
  const index=geometry.index, n=index?index.count:p.count;
  let minX=Infinity,minZ=Infinity,maxX=-Infinity,maxZ=-Infinity,maxExtent=0;
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);minX=Math.min(minX,x);maxX=Math.max(maxX,x);minZ=Math.min(minZ,z);maxZ=Math.max(maxZ,z);maxExtent=Math.max(maxExtent,Math.hypot(x,z));}
  const nx=Math.ceil((maxX-minX)/CELL)+1,nz=Math.ceil((maxZ-minZ)/CELL)+1,bins=Array.from({length:nx*nz},()=>[]);
  const gx=x=>Math.max(0,Math.min(nx-1,Math.floor((x-minX)/CELL))),gz=z=>Math.max(0,Math.min(nz-1,Math.floor((z-minZ)/CELL)));
  for(let i=0;i+2<n;i+=3){const a=index?index.getX(i):i,b=index?index.getX(i+1):i+1,c=index?index.getX(i+2):i+2;
    const ax=p.getX(a),ay=p.getY(a),az=p.getZ(a),bx=p.getX(b),by=p.getY(b),bz=p.getZ(b),cx=p.getX(c),cy=p.getY(c),cz=p.getZ(c);
    const ux=bx-ax,uz=bz-az,vx=cx-ax,vz=cz-az,uy=by-ay,vy=cy-ay,det=ux*vz-uz*vx;if(Math.abs(det)<1e-9)continue;
    const inv=1/det,slope=Math.hypot((uy*vz-vy*uz)*inv,(ux*vy-vx*uy)*inv);
    const e=Math.abs(inv)*worldEdgeTolerance,tri={authoredTop:!Number.isFinite(authoritativeTopCount)||i/3<authoritativeTopCount,ax,ay,az,ux,uz,vx,vz,uy,vy,inv,slope,tu:Math.max(1e-7,e*Math.hypot(vx,vz)),tv:Math.max(1e-7,e*Math.hypot(ux,uz)),tw:Math.max(1e-7,e*Math.hypot(vx-ux,vz-uz))};
    for(let z=gz(Math.min(az,bz,cz));z<=gz(Math.max(az,bz,cz));z++)for(let x=gx(Math.min(ax,bx,cx));x<=gx(Math.max(ax,bx,cx));x++)bins[z*nx+x].push(tri);
  }
  function raw(x,z,walk=false,authoredOnly=false){
    if(x<minX||x>maxX||z<minZ||z>maxZ)return null;
    let best=-Infinity,bestSlope=Infinity;
    for(const t of bins[gz(z)*nx+gx(x)]){if(authoredOnly&&!t.authoredTop)continue;const dx=x-t.ax,dz=z-t.az,u=(dx*t.vz-dz*t.vx)*t.inv,v=(t.ux*dz-t.uz*dx)*t.inv;
      if(u< -t.tu||v< -t.tv||u+v>1+t.tw)continue;
      const y=t.ay+u*t.uy+v*t.vy;if(y>best+1e-8||(Math.abs(y-best)<1e-8&&t.slope<bestSlope)){best=y;bestSlope=t.slope;}}
    if(best===-Infinity)return null;
    // Painted shoulder stays walkable. The steep, dark rolled lip below
    // the shallow turf is a real cliff, not an invisible grass extension.
    if(walk&&(best<minWalkY||bestSlope>maxSlope))return null;
    return best;
  }
  function height(x,z){const y=raw(x,z,true,firmNativeTop);if(y===null||nonWalkable?.(x,z,y))return null;if(firmNativeTop)return y;
    const r=Math.hypot(x,z);if(footMargin>0&&r>.001&&raw(x+x/r*footMargin,z+z/r*footMargin,true)===null)return null;return y;}
  // A firm native face is supported by its exact authored triangle, not
  // by an outward radial sample on a different slope. No tolerance or
  // invented floor is introduced. True off-island XZ still returns null.
  const topSurface=(x,z)=>raw(x,z,false,true);
  const blocksNativeCliff=(x,z,oldX,oldZ)=>firmNativeTop&&height(oldX,oldZ)!==null&&height(x,z)===null&&topSurface(x,z)!==null;
  const support={height,surface:(x,z)=>raw(x,z),topSurface,blocksNativeCliff,maxExtent};Object.defineProperty(support,'sourceGeometry',{value:geometry});return support;
}
